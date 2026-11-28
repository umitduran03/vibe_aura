import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import { GUEST_INITIAL_TOKENS, REFERRAL_REWARD_TOKENS } from "@/lib/economy";

const NEW_USER_WINDOW_MS = 30 * 60 * 1000;

function toMillis(val: any): number | null {
  if (!val) return null;
  if (typeof val.toMillis === "function") return val.toMillis();
  if (typeof val.toDate === "function") return val.toDate().getTime();
  const parsed = new Date(val).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}

export async function POST(req: NextRequest) {
  try {
    if (!adminDb || !adminAuth) {
      return NextResponse.json(
        { error: "Backend admin configuration is missing" },
        { status: 500 }
      );
    }

    const verifiedUser = await verifyRequest(req);
    if (!verifiedUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = verifiedUser.uid;
    const body = await req.json().catch(() => ({}));
    const bodyReferrer =
      typeof body?.referrerUid === "string" ? body.referrerUid.trim() : "";

    const userRecord = await adminAuth.getUser(uid);
    const linkedProvider = userRecord.providerData.find(
      (p) => p.providerId === "google.com" || p.providerId === "apple.com"
    );

    if (!linkedProvider) {
      return NextResponse.json({
        success: false,
        status: "pending_oauth",
        awarded: 0,
      });
    }

    const resolvedEmail = linkedProvider.email || userRecord.email || null;
    const userRef = adminDb.collection("users").doc(uid);

    const txResult = await adminDb.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      const userData = userSnap.exists ? userSnap.data() || {} : {};

      if (userData.referralClaimed === true) {
        return { success: false, status: "already_claimed", awarded: 0 };
      }

      const candidateReferrer =
        bodyReferrer ||
        (typeof userData.referredByPending === "string"
          ? userData.referredByPending.trim()
          : "");

      if (!candidateReferrer || candidateReferrer === uid) {
        return { success: false, status: "invalid_referrer", awarded: 0 };
      }

      const referrerRef = adminDb!.collection("users").doc(candidateReferrer);
      const deletedRef = resolvedEmail
        ? adminDb!
            .collection("deleted_accounts")
            .doc(resolvedEmail.replace(/\./g, "_dot_").replace(/@/g, "_at_"))
        : null;

      const [referrerSnap, deletedSnap] = await Promise.all([
        tx.get(referrerRef),
        deletedRef ? tx.get(deletedRef) : Promise.resolve(null),
      ]);

      if (!referrerSnap.exists) {
        return { success: false, status: "invalid_referrer", awarded: 0 };
      }

      if (userData.wasPreviouslyDeleted === true || (deletedSnap && deletedSnap.exists)) {
        return { success: false, status: "not_eligible", awarded: 0 };
      }

      const now = Date.now();
      const createdAtMs = toMillis(userData.createdAt);
      const linkedAtMs = toMillis(userData.linkedAt);
      const isWithinWindow =
        (createdAtMs !== null && now - createdAtMs <= NEW_USER_WINDOW_MS) ||
        (linkedAtMs !== null && now - linkedAtMs <= NEW_USER_WINDOW_MS);
      const hasPendingMatch = userData.referredByPending === candidateReferrer;

      if (!hasPendingMatch && !isWithinWindow) {
        return { success: false, status: "not_new_user", awarded: 0 };
      }

      const currentBalance =
        typeof userData.token_balance === "number"
          ? userData.token_balance
          : GUEST_INITIAL_TOKENS;
      const referrerBalance =
        typeof referrerSnap.data()?.token_balance === "number"
          ? referrerSnap.data()!.token_balance
          : 0;

      tx.set(
        userRef,
        {
          token_balance: currentBalance + REFERRAL_REWARD_TOKENS,
          referralClaimed: true,
          referredBy: candidateReferrer,
          referredAt: FieldValue.serverTimestamp(),
          referredByPending: FieldValue.delete(),
        },
        { merge: true }
      );

      tx.set(
        referrerRef,
        {
          token_balance: referrerBalance + REFERRAL_REWARD_TOKENS,
          referralCount: FieldValue.increment(1),
        },
        { merge: true }
      );

      tx.set(referrerRef.collection("referrals").doc(uid), {
        referredUid: uid,
        rewarded: REFERRAL_REWARD_TOKENS,
        createdAt: FieldValue.serverTimestamp(),
      });

      return {
        success: true,
        status: "rewarded",
        awarded: REFERRAL_REWARD_TOKENS,
      };
    });

    return NextResponse.json(txResult);
  } catch (error) {
    console.error("[referral/claim] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
