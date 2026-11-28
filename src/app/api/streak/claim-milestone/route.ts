import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { verifyRequest } from "@/lib/api-auth";
import { STREAK_MILESTONE_DAYS, STREAK_MILESTONE_REWARDS } from "@/lib/economy";

export async function POST(req: NextRequest) {
  try {
    if (!adminDb) {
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
    const userRef = adminDb.collection("users").doc(uid);

    const txResult = await adminDb.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists) {
        return { notFound: true as const };
      }

      const data = userSnap.data() || {};
      const streakCount = typeof data.streakCount === "number" ? data.streakCount : 0;
      const lastAnalysisDate =
        typeof data.lastAnalysisDate === "string" ? data.lastAnalysisDate : null;

      if (!lastAnalysisDate || streakCount < STREAK_MILESTONE_DAYS[0]) {
        return { rewarded: 0, milestones: [] as number[] };
      }

      const lastDateMs = new Date(lastAnalysisDate).getTime();
      if (!Number.isFinite(lastDateMs)) {
        return { rewarded: 0, milestones: [] as number[] };
      }

      // Allow up to 2 days tolerance for client/server timezone differences
      const diffDays = Math.floor((Date.now() - lastDateMs) / (1000 * 60 * 60 * 24));
      if (diffDays > 2) {
        return { rewarded: 0, milestones: [] as number[] };
      }

      const claimed: number[] = Array.isArray(data.claimedStreakMilestones)
        ? data.claimedStreakMilestones
        : [];

      const newlyClaimed = STREAK_MILESTONE_DAYS.filter(
        (day) => streakCount >= day && !claimed.includes(day)
      );

      if (newlyClaimed.length === 0) {
        return { rewarded: 0, milestones: [] as number[] };
      }

      const totalReward = newlyClaimed.reduce(
        (sum, day) => sum + (STREAK_MILESTONE_REWARDS[day] || 0),
        0
      );
      const currentBalance =
        typeof data.token_balance === "number" ? data.token_balance : 0;

      tx.set(
        userRef,
        {
          token_balance: currentBalance + totalReward,
          claimedStreakMilestones: [...claimed, ...newlyClaimed],
        },
        { merge: true }
      );

      return { rewarded: totalReward, milestones: newlyClaimed };
    });

    if ("notFound" in txResult) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      rewarded: txResult.rewarded,
      milestones: txResult.milestones,
    });
  } catch (error) {
    console.error("[streak/claim-milestone] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
