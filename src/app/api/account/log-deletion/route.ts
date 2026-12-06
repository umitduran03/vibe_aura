import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import {
  recordAccountDeletionMetric,
  type AccountProvider,
} from "@/lib/admin-metrics";

export async function POST(req: NextRequest) {
  try {
    if (!adminDb || !adminAuth) {
      return NextResponse.json({ ok: false, skipped: "admin_unavailable" });
    }

    const verifiedUser = await verifyRequest(req);
    if (!verifiedUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const uid = verifiedUser.uid;
    const [userRecord, userSnap] = await Promise.all([
      adminAuth.getUser(uid).catch(() => null),
      adminDb.collection("users").doc(uid).get().catch(() => null),
    ]);

    const userData = userSnap && userSnap.exists ? userSnap.data() || {} : {};
    const providers = userRecord?.providerData ?? [];

    let provider: AccountProvider = "other";
    if (providers.some((p) => p.providerId === "google.com")) {
      provider = "google";
    } else if (providers.some((p) => p.providerId === "apple.com")) {
      provider = "apple";
    } else if (providers.length === 0 || userData.isGuest === true) {
      provider = "guest";
    } else if (
      userData.authProvider === "google" ||
      userData.authProvider === "apple" ||
      userData.authProvider === "guest"
    ) {
      provider = userData.authProvider;
    }

    const linkedProvider = providers.find(
      (p) => p.providerId === "google.com" || p.providerId === "apple.com"
    );

    const email =
      linkedProvider?.email ||
      userRecord?.email ||
      (typeof userData.email === "string" ? userData.email : null);

    const displayName =
      linkedProvider?.displayName ||
      userRecord?.displayName ||
      (typeof userData.displayName === "string" ? userData.displayName : null);

    const remainingTokens =
      typeof userData.token_balance === "number" ? userData.token_balance : 0;
    const analysisCount =
      typeof userData.analysisCount === "number" ? userData.analysisCount : 0;
    const wasGuestLinked = Boolean(userData.linkedAt) && provider !== "guest";

    await recordAccountDeletionMetric({
      uid,
      email,
      displayName,
      provider,
      wasGuestLinked,
      remainingTokens,
      analysisCount,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.warn("[account/log-deletion] Error (non-blocking):", err);
    return NextResponse.json({ ok: false });
  }
}
