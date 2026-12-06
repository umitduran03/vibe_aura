import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";

export type AnalysisMode = "solo" | "duo" | "extras";
export type AccountProvider = "google" | "apple" | "guest" | "other";

export function getUtcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function sanitizeKey(str: string): string {
  return str.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/**
 * Permanently records an AI analysis event in `admin_stats/global` and `admin_stats_daily/{YYYY-MM-DD}`,
 * and increments the user's `analysisCount` if `userId` is provided.
 * Wrapped in try/catch so metrics tracking can never break `/api/analyze`.
 */
export async function recordAnalysisMetric(params: {
  userId?: string | null;
  mode: AnalysisMode;
  subType?: string | null;
  isUnlocked: boolean;
  locale?: string;
}): Promise<void> {
  try {
    if (!adminDb) return;

    const today = getUtcDateKey();
    const scenarioKey = sanitizeKey(`${params.mode}_${params.subType || "default"}`);
    const modeField =
      params.mode === "solo"
        ? "analysesSolo"
        : params.mode === "duo"
          ? "analysesDuo"
          : "analysesExtras";

    const globalUpdate: Record<string, unknown> = {
      totalAnalyses: FieldValue.increment(1),
      [modeField]: FieldValue.increment(1),
      [params.isUnlocked ? "analysesUnlocked" : "analysesLocked"]: FieldValue.increment(1),
      byScenario: {
        [scenarioKey]: FieldValue.increment(1),
      },
      updatedAt: FieldValue.serverTimestamp(),
    };

    const dailyUpdate: Record<string, unknown> = {
      date: today,
      analyses: FieldValue.increment(1),
      [modeField]: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await Promise.all([
      adminDb.collection("admin_stats").doc("global").set(globalUpdate, { merge: true }),
      adminDb.collection("admin_stats_daily").doc(today).set(dailyUpdate, { merge: true }),
    ]);

    if (params.userId) {
      try {
        await adminDb.collection("users").doc(params.userId).update({
          analysisCount: FieldValue.increment(1),
          lastAnalysisAt: FieldValue.serverTimestamp(),
        });
      } catch {
        // User document may not exist yet or may have been deleted; ignore safely.
      }
    }
  } catch (err) {
    console.warn("[AdminMetrics] recordAnalysisMetric failed (non-blocking):", err);
  }
}

/**
 * Permanently increments Daily Vibe generation counts.
 */
export async function recordDailyVibeMetric(): Promise<void> {
  try {
    if (!adminDb) return;
    const today = getUtcDateKey();

    await Promise.all([
      adminDb
        .collection("admin_stats")
        .doc("global")
        .set(
          {
            dailyVibeCount: FieldValue.increment(1),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        ),
      adminDb
        .collection("admin_stats_daily")
        .doc(today)
        .set(
          {
            date: today,
            dailyVibe: FieldValue.increment(1),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        ),
    ]);
  } catch (err) {
    console.warn("[AdminMetrics] recordDailyVibeMetric failed (non-blocking):", err);
  }
}

/**
 * Permanently logs an account deletion (Google, Apple, or Guest) in `deletion_logs`
 * and updates permanent deletion counters.
 */
export async function recordAccountDeletionMetric(params: {
  uid: string;
  email: string | null;
  displayName: string | null;
  provider: AccountProvider;
  wasGuestLinked: boolean;
  remainingTokens: number;
  analysisCount: number;
}): Promise<void> {
  try {
    if (!adminDb) return;
    const today = getUtcDateKey();

    const providerField =
      params.provider === "google"
        ? "deletedGoogle"
        : params.provider === "apple"
          ? "deletedApple"
          : params.provider === "guest"
            ? "deletedGuest"
            : "deletedOther";

    await Promise.all([
      adminDb.collection("deletion_logs").add({
        uid: params.uid,
        email: params.email,
        displayName: params.displayName,
        provider: params.provider,
        wasGuestLinked: params.wasGuestLinked,
        remainingTokens: params.remainingTokens,
        analysisCount: params.analysisCount,
        deletedAt: FieldValue.serverTimestamp(),
      }),
      adminDb
        .collection("admin_stats")
        .doc("global")
        .set(
          {
            totalDeletedAccounts: FieldValue.increment(1),
            [providerField]: FieldValue.increment(1),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        ),
      adminDb
        .collection("admin_stats_daily")
        .doc(today)
        .set(
          {
            date: today,
            deletions: FieldValue.increment(1),
            [providerField]: FieldValue.increment(1),
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        ),
    ]);
  } catch (err) {
    console.warn("[AdminMetrics] recordAccountDeletionMetric failed (non-blocking):", err);
  }
}
