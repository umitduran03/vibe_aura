import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import { TOKEN_PACKAGE_AMOUNTS } from "@/lib/economy";

const MAX_AD_REWARDS_PER_DAY = 10;

export async function POST(req: NextRequest) {
  try {
    if (!adminDb) {
      return NextResponse.json({ error: "Backend admin configuration is missing" }, { status: 500 });
    }

    // ─── Firebase Auth Verification ───────────────────────────────
    const verifiedUser = await verifyRequest(req);
    if (!verifiedUser) {
      return NextResponse.json({ error: "Unauthorized. Nice try bestie 💅" }, { status: 401 });
    }

    const { source, packageId } = await req.json();
    const userId = verifiedUser.uid;
    const userRef = adminDb.collection("users").doc(userId);

    // ─── AdMob Reward Flow ────────────────────────────────────────
    if (source === "admob" || source === "admob_fallback") {
      const rewardAmount = 1;
      const now = Date.now();
      const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;
      const adRewardsRef = userRef.collection("ad_rewards");

      const txResult = await adminDb.runTransaction(async (tx) => {
        const [recentAdsSnap, userSnap] = await Promise.all([
          tx.get(adRewardsRef.where("timestamp", ">", twentyFourHoursAgo)),
          tx.get(userRef),
        ]);

        if (recentAdsSnap.size >= MAX_AD_REWARDS_PER_DAY) {
          return { limited: true as const, balance: userSnap.exists ? (userSnap.data()?.token_balance || 0) : 0 };
        }

        const currentBalance = userSnap.exists ? (userSnap.data()?.token_balance || 0) : 0;
        const newBalance = currentBalance + rewardAmount;

        tx.set(userRef, { token_balance: newBalance }, { merge: true });
        tx.set(adRewardsRef.doc(), {
          amount: rewardAmount,
          source,
          timestamp: now,
          createdAt: FieldValue.serverTimestamp(),
        });

        return { limited: false as const, balance: newBalance };
      });

      if (txResult.limited) {
        return NextResponse.json(
          { error: "Daily ad reward limit reached. Come back tomorrow! ⏰", limited: true },
          { status: 429 }
        );
      }

      return NextResponse.json({ success: true, balance: txResult.balance, rewarded: rewardAmount });
    }

    // ─── Native RevenueCat Token Package Flow ─────────────────────
    if (source === "revenuecat") {
      if (typeof packageId !== "string" || !TOKEN_PACKAGE_AMOUNTS[packageId]) {
        return NextResponse.json({ error: "Invalid token package" }, { status: 400 });
      }

      const txResult = await adminDb.runTransaction(async (tx) => {
        const userSnap = await tx.get(userRef);
        const userData = userSnap.exists ? userSnap.data() || {} : {};

        if (packageId === "token_welcome" && userData.welcomeOfferClaimed === true) {
          return { error: "Welcome offer already claimed" as const };
        }

        const currentBalance = typeof userData.token_balance === "number" ? userData.token_balance : 0;
        const rewardAmount = TOKEN_PACKAGE_AMOUNTS[packageId];
        const newBalance = currentBalance + rewardAmount;

        const updatePayload: Record<string, unknown> = {
          token_balance: newBalance,
        };
        if (packageId === "token_welcome") {
          updatePayload.welcomeOfferClaimed = true;
        }

        tx.set(userRef, updatePayload, { merge: true });
        return { balance: newBalance, rewarded: rewardAmount };
      });

      if ("error" in txResult) {
        return NextResponse.json({ error: txResult.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, balance: txResult.balance, rewarded: txResult.rewarded });
    }

    return NextResponse.json({ error: "Invalid reward source" }, { status: 400 });
  } catch (error) {
    console.error("[reward-token] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
