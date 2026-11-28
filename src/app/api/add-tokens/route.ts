import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import { FieldValue } from "firebase-admin/firestore";

const SHARE_SOURCE_CONFIG: Record<string, { reward: number; maxPerDay: number; limitError: string }> = {
  share_story: {
    reward: 2,
    maxPerDay: 3,
    limitError: "Daily share reward limit reached (3/day). Come back tomorrow! ⏰",
  },
  daily_vibe_share: {
    reward: 1,
    maxPerDay: 1,
    limitError: "Daily vibe share reward already claimed today. Come back tomorrow! ⏰",
  },
};

/**
 * POST /api/add-tokens
 *
 * Adds reward tokens to a user's balance after a verified share action.
 * Protected by Firebase Auth + server-side rate limiting.
 *
 * Body: { amount?: number, source: "share_story" | "daily_vibe_share" }
 * Headers: Authorization: Bearer <Firebase ID Token>
 */
export async function POST(req: NextRequest) {
  try {
    if (!adminDb) {
      return NextResponse.json(
        { error: "Backend admin configuration is missing" },
        { status: 500 }
      );
    }

    // ─── Firebase Auth Verification ───────────────────────────────
    const verifiedUser = await verifyRequest(req);
    if (!verifiedUser) {
      return NextResponse.json(
        { error: "Unauthorized. Nice try bestie 💅" },
        { status: 401 }
      );
    }

    const { source } = await req.json();
    const config = typeof source === "string" ? SHARE_SOURCE_CONFIG[source] : undefined;

    if (!config) {
      return NextResponse.json(
        { error: "Invalid reward source" },
        { status: 400 }
      );
    }

    const userId = verifiedUser.uid;
    const rewardAmount = config.reward;
    const now = Date.now();
    const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

    const userRef = adminDb.collection("users").doc(userId);
    const rewardsRef = userRef.collection("share_rewards");

    const txResult = await adminDb.runTransaction(async (tx) => {
      const recentQuery = rewardsRef.where("timestamp", ">", twentyFourHoursAgo);
      const [recentSnap, userSnap] = await Promise.all([
        tx.get(recentQuery),
        tx.get(userRef),
      ]);

      const sameSourceCount = recentSnap.docs.filter(
        (docSnap) => (docSnap.data()?.source || "share_story") === source
      ).length;

      if (sameSourceCount >= config.maxPerDay) {
        return { limited: true as const, balance: userSnap.exists ? (userSnap.data()?.token_balance || 0) : 0 };
      }

      const currentBalance = userSnap.exists ? (userSnap.data()?.token_balance || 0) : 0;
      const newBalance = currentBalance + rewardAmount;

      tx.set(userRef, { token_balance: newBalance }, { merge: true });
      tx.set(rewardsRef.doc(), {
        amount: rewardAmount,
        source,
        timestamp: now,
        createdAt: FieldValue.serverTimestamp(),
      });

      return { limited: false as const, balance: newBalance };
    });

    if (txResult.limited) {
      return NextResponse.json(
        {
          error: config.limitError,
          limited: true,
        },
        { status: 429 }
      );
    }

    return NextResponse.json({
      success: true,
      balance: txResult.balance,
      rewarded: rewardAmount,
    });
  } catch (error) {
    console.error("[add-tokens] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
