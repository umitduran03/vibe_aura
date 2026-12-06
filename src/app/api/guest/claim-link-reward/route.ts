import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import { GUEST_INITIAL_TOKENS, GUEST_LINK_REWARD_TOKENS } from "@/lib/economy";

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
    const userRecord = await adminAuth.getUser(uid);

    const linkedProvider = userRecord.providerData.find(
      (p) => p.providerId === "google.com" || p.providerId === "apple.com"
    );

    if (!linkedProvider) {
      return NextResponse.json(
        { error: "No linked Google or Apple provider found on this account" },
        { status: 400 }
      );
    }

    const resolvedDisplayName =
      linkedProvider.displayName || userRecord.displayName || null;
    const resolvedEmail = linkedProvider.email || userRecord.email || null;
    const resolvedPhotoURL =
      linkedProvider.photoURL || userRecord.photoURL || null;

    const userRef = adminDb.collection("users").doc(uid);

    const result = await adminDb.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      const data = userSnap.exists ? userSnap.data() || {} : {};

      const resolvedAuthProvider =
        linkedProvider.providerId === "apple.com" ? "apple" : "google";

      if (data.linkRewardClaimed === true) {
        tx.set(
          userRef,
          {
            displayName: resolvedDisplayName,
            email: resolvedEmail,
            photoURL: resolvedPhotoURL,
            isGuest: false,
            authProvider: resolvedAuthProvider,
          },
          { merge: true }
        );
        return { awarded: 0, alreadyClaimed: true };
      }

      // Daha önce silinmiş bir Google/Apple hesabı tekrar bağlanıyorsa +6 ödül suistimalini önle
      let isPreviouslyDeletedEmail = false;
      let deletedData: Record<string, any> | null = null;
      if (resolvedEmail) {
        const emailKey = resolvedEmail
          .replace(/\./g, "_dot_")
          .replace(/@/g, "_at_");
        const deletedRef = adminDb!.collection("deleted_accounts").doc(emailKey);
        const deletedSnap = await tx.get(deletedRef);
        if (deletedSnap.exists) {
          isPreviouslyDeletedEmail = true;
          deletedData = deletedSnap.data() || {};
          tx.delete(deletedRef);
        }
      }

      const awarded = isPreviouslyDeletedEmail ? 0 : GUEST_LINK_REWARD_TOKENS;
      const currentBalance =
        typeof data.token_balance === "number" ? data.token_balance : GUEST_INITIAL_TOKENS;

      const updatePayload: Record<string, any> = {
        displayName: resolvedDisplayName,
        email: resolvedEmail,
        photoURL: resolvedPhotoURL,
        isGuest: false,
        authProvider: resolvedAuthProvider,
        linkRewardClaimed: true,
        linkedAt: FieldValue.serverTimestamp(),
        token_balance: currentBalance + awarded,
      };

      if (isPreviouslyDeletedEmail) {
        updatePayload.wasPreviouslyDeleted = true;
        if (deletedData?.welcomeOfferClaimed === true) {
          updatePayload.welcomeOfferClaimed = true;
        }
        if (Array.isArray(deletedData?.claimedStreakMilestones)) {
          const existingMilestones = Array.isArray(data.claimedStreakMilestones)
            ? data.claimedStreakMilestones
            : [];
          updatePayload.claimedStreakMilestones = Array.from(
            new Set([...existingMilestones, ...deletedData.claimedStreakMilestones])
          );
        }
      }

      tx.set(userRef, updatePayload, { merge: true });

      return { awarded, alreadyClaimed: false };
    });

    return NextResponse.json({
      success: true,
      awarded: result.awarded,
      alreadyClaimed: result.alreadyClaimed,
      displayName: resolvedDisplayName,
      photoURL: resolvedPhotoURL,
    });
  } catch (error) {
    console.error("[claim-link-reward] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
