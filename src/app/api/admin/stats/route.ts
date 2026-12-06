import { NextRequest, NextResponse } from "next/server";
import type { UserRecord } from "firebase-admin/auth";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { getUtcDateKey, type AccountProvider } from "@/lib/admin-metrics";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_AUTH_PAGES = 10;
const MAX_USERS_IN_RESPONSE = 2000;
const DAY_MS = 24 * 60 * 60 * 1000;

function toIso(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") {
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  if (typeof val === "number") {
    const parsed = new Date(val);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? null : val.toISOString();
  }
  if (typeof (val as { toDate?: () => Date }).toDate === "function") {
    const d = (val as { toDate: () => Date }).toDate();
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

function resolveProvider(
  authUser: UserRecord | undefined,
  fsData: Record<string, unknown> | undefined
): AccountProvider {
  const providers = authUser?.providerData ?? [];
  if (providers.some((p) => p.providerId === "google.com")) return "google";
  if (providers.some((p) => p.providerId === "apple.com")) return "apple";
  if (authUser && providers.length === 0) return "guest";

  const fsProvider = fsData?.authProvider;
  if (
    fsProvider === "google" ||
    fsProvider === "apple" ||
    fsProvider === "guest" ||
    fsProvider === "other"
  ) {
    return fsProvider;
  }

  if (fsData?.isGuest === true) return "guest";
  if (typeof fsData?.email === "string" && fsData.email.length > 0) return "google";
  return "other";
}

async function listAllAuthUsers(): Promise<UserRecord[]> {
  if (!adminAuth) return [];
  const all: UserRecord[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_AUTH_PAGES; page++) {
    const res = await adminAuth.listUsers(1000, pageToken);
    all.push(...res.users);
    if (!res.pageToken) break;
    pageToken = res.pageToken;
  }

  return all;
}

function sortDescByIso(a: string | null, b: string | null): number {
  const ta = a ? Date.parse(a) : 0;
  const tb = b ? Date.parse(b) : 0;
  return tb - ta;
}

export async function GET(req: NextRequest) {
  if (!verifyAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!adminDb || !adminAuth) {
    return NextResponse.json(
      { error: "Firebase Admin SDK (FIREBASE_SERVICE_ACCOUNT_KEY) yapılandırılmamış." },
      { status: 503 }
    );
  }

  try {
    const now = new Date();
    const nowMs = now.getTime();
    const todayKey = getUtcDateKey(now);

    const [
      authUsers,
      usersSnap,
      resultsSnap,
      deletedAccountsSnap,
      deletionLogsSnap,
      paymentsSnap,
      globalStatsSnap,
      dailyStatsSnap,
    ] = await Promise.all([
      listAllAuthUsers(),
      adminDb.collection("users").get(),
      adminDb.collection("results").get(),
      adminDb.collection("deleted_accounts").get(),
      adminDb
        .collection("deletion_logs")
        .orderBy("deletedAt", "desc")
        .limit(200)
        .get()
        .catch(() => null),
      adminDb.collection("processed_payments").get(),
      adminDb.collection("admin_stats").doc("global").get(),
      adminDb
        .collection("admin_stats_daily")
        .orderBy("date", "desc")
        .limit(30)
        .get()
        .catch(() => null),
    ]);

    const authByUid = new Map<string, UserRecord>();
    for (const u of authUsers) {
      authByUid.set(u.uid, u);
    }

    const fsByUid = new Map<string, Record<string, unknown>>();
    for (const d of usersSnap.docs) {
      fsByUid.set(d.id, d.data() || {});
    }

    // Count surviving results per user & overall
    const resultsCountByUid = new Map<string, number>();
    let survivingSolo = 0;
    let survivingDuo = 0;
    let survivingExtras = 0;
    const survivingBySubType: Record<string, number> = {};

    type RawResultItem = {
      id: string;
      userId: string;
      type: string;
      subType: string | null;
      title: string;
      score: string | number | null;
      createdAt: string | null;
      expiresAt: string | null;
    };

    const rawResults: RawResultItem[] = [];

    for (const d of resultsSnap.docs) {
      const data = d.data() || {};
      const uid = typeof data.userId === "string" ? data.userId : "anonymous";
      resultsCountByUid.set(uid, (resultsCountByUid.get(uid) || 0) + 1);

      const type = typeof data.type === "string" ? data.type : "solo";
      if (type === "solo") survivingSolo++;
      else if (type === "duo") survivingDuo++;
      else if (type === "extras") survivingExtras++;

      const subType =
        typeof data.extrasType === "string"
          ? data.extrasType
          : typeof data.duoRelationType === "string"
            ? data.duoRelationType
            : null;
      const subKey = subType ? `${type}_${subType}` : type;
      survivingBySubType[subKey] = (survivingBySubType[subKey] || 0) + 1;

      rawResults.push({
        id: d.id,
        userId: uid,
        type,
        subType,
        title: typeof data.title === "string" ? data.title : "—",
        score:
          typeof data.score === "number" || typeof data.score === "string"
            ? data.score
            : null,
        createdAt: toIso(data.createdAt),
        expiresAt: toIso(data.expiresAt),
      });
    }

    // Merge all UIDs from Auth and Firestore
    const allUids = new Set<string>([...authByUid.keys(), ...fsByUid.keys()]);

    type MergedUser = {
      uid: string;
      displayName: string | null;
      email: string | null;
      photoURL: string | null;
      provider: AccountProvider;
      convertedFromGuest: boolean;
      tokenBalance: number;
      isVipActive: boolean;
      vipExpiry: string | null;
      streakCount: number;
      analysisCount: number;
      hasAcceptedTerms: boolean;
      wasPreviouslyDeleted: boolean;
      welcomeOfferClaimed: boolean;
      createdAt: string | null;
      lastLoginAt: string | null;
      linkedAt: string | null;
      inAuth: boolean;
      inFirestore: boolean;
    };

    const mergedUsers: MergedUser[] = [];
    const userLookup = new Map<
      string,
      { displayName: string | null; email: string | null; provider: AccountProvider }
    >();

    let googleCount = 0;
    let appleCount = 0;
    let guestCount = 0;
    let otherCount = 0;
    let convertedFromGuestCount = 0;
    let newToday = 0;
    let newLast7d = 0;
    let newLast30d = 0;
    let activeLast24h = 0;
    let activeLast7d = 0;
    let activeLast30d = 0;
    let activeVipCount = 0;
    let activeStreaksCount = 0;
    let totalTokensInCirculation = 0;
    let reRegisteredDeletedCount = 0;
    let termsAcceptedCount = 0;

    for (const uid of allUids) {
      const authUser = authByUid.get(uid);
      const fsData = fsByUid.get(uid);
      const provider = resolveProvider(authUser, fsData);

      const linkedProviderData = authUser?.providerData.find(
        (p) => p.providerId === "google.com" || p.providerId === "apple.com"
      );

      const displayName =
        (typeof fsData?.displayName === "string" ? fsData.displayName : null) ||
        linkedProviderData?.displayName ||
        authUser?.displayName ||
        null;

      const email =
        (typeof fsData?.email === "string" ? fsData.email : null) ||
        linkedProviderData?.email ||
        authUser?.email ||
        null;

      const photoURL =
        (typeof fsData?.photoURL === "string" ? fsData.photoURL : null) ||
        linkedProviderData?.photoURL ||
        authUser?.photoURL ||
        null;

      const createdAt =
        toIso(fsData?.createdAt) || toIso(authUser?.metadata.creationTime);
      const lastLoginAt =
        toIso(fsData?.lastLoginAt) ||
        toIso(authUser?.metadata.lastSignInTime) ||
        createdAt;
      const linkedAt = toIso(fsData?.linkedAt);

      const vipExpiry = toIso(fsData?.vipExpiry);
      const isVipActive = Boolean(vipExpiry && Date.parse(vipExpiry) > nowMs);

      const tokenBalance =
        typeof fsData?.token_balance === "number" ? fsData.token_balance : 0;
      const streakCount =
        typeof fsData?.streakCount === "number" ? fsData.streakCount : 0;
      const fsAnalysisCount =
        typeof fsData?.analysisCount === "number" ? fsData.analysisCount : 0;
      const resultsCount = resultsCountByUid.get(uid) || 0;
      const analysisCount = Math.max(fsAnalysisCount, resultsCount);

      const convertedFromGuest = Boolean(linkedAt) && provider !== "guest";
      const wasPreviouslyDeleted = Boolean(fsData?.wasPreviouslyDeleted);
      const hasAcceptedTerms = Boolean(fsData?.hasAcceptedTerms);
      const welcomeOfferClaimed = Boolean(fsData?.welcomeOfferClaimed);

      if (provider === "google") googleCount++;
      else if (provider === "apple") appleCount++;
      else if (provider === "guest") guestCount++;
      else otherCount++;

      if (convertedFromGuest) convertedFromGuestCount++;
      if (isVipActive) activeVipCount++;
      if (streakCount > 0) activeStreaksCount++;
      if (wasPreviouslyDeleted) reRegisteredDeletedCount++;
      if (hasAcceptedTerms) termsAcceptedCount++;
      totalTokensInCirculation += tokenBalance;

      if (createdAt) {
        const createdMs = Date.parse(createdAt);
        const ageMs = nowMs - createdMs;
        if (createdAt.slice(0, 10) === todayKey) newToday++;
        if (ageMs <= 7 * DAY_MS) newLast7d++;
        if (ageMs <= 30 * DAY_MS) newLast30d++;
      }

      if (lastLoginAt) {
        const loginAgeMs = nowMs - Date.parse(lastLoginAt);
        if (loginAgeMs <= DAY_MS) activeLast24h++;
        if (loginAgeMs <= 7 * DAY_MS) activeLast7d++;
        if (loginAgeMs <= 30 * DAY_MS) activeLast30d++;
      }

      const userRow: MergedUser = {
        uid,
        displayName,
        email,
        photoURL,
        provider,
        convertedFromGuest,
        tokenBalance,
        isVipActive,
        vipExpiry,
        streakCount,
        analysisCount,
        hasAcceptedTerms,
        wasPreviouslyDeleted,
        welcomeOfferClaimed,
        createdAt,
        lastLoginAt,
        linkedAt,
        inAuth: Boolean(authUser),
        inFirestore: Boolean(fsData),
      };

      mergedUsers.push(userRow);
      userLookup.set(uid, { displayName, email, provider });
    }

    // Sort users by lastLoginAt desc, then createdAt desc
    mergedUsers.sort((a, b) => {
      const loginDiff = sortDescByIso(a.lastLoginAt, b.lastLoginAt);
      if (loginDiff !== 0) return loginDiff;
      return sortDescByIso(a.createdAt, b.createdAt);
    });

    const usersTruncated = mergedUsers.length > MAX_USERS_IN_RESPONSE;
    const usersForResponse = mergedUsers.slice(0, MAX_USERS_IN_RESPONSE);

    // Enrich recent results
    rawResults.sort((a, b) => sortDescByIso(a.createdAt, b.createdAt));
    const recentResults = rawResults.slice(0, 100).map((r) => {
      const owner = userLookup.get(r.userId);
      return {
        ...r,
        userDisplayName: owner?.displayName ?? null,
        userEmail: owner?.email ?? null,
        userProvider: owner?.provider ?? null,
      };
    });

    // Global stats from admin_stats/global
    const gData = globalStatsSnap.exists ? globalStatsSnap.data() || {} : {};
    const permanentAnalysesTotal =
      typeof gData.totalAnalyses === "number" ? gData.totalAnalyses : 0;
    const permanentSolo =
      typeof gData.analysesSolo === "number" ? gData.analysesSolo : 0;
    const permanentDuo =
      typeof gData.analysesDuo === "number" ? gData.analysesDuo : 0;
    const permanentExtras =
      typeof gData.analysesExtras === "number" ? gData.analysesExtras : 0;
    const permanentUnlocked =
      typeof gData.analysesUnlocked === "number" ? gData.analysesUnlocked : 0;
    const permanentLocked =
      typeof gData.analysesLocked === "number" ? gData.analysesLocked : 0;
    const dailyVibeCount =
      typeof gData.dailyVibeCount === "number" ? gData.dailyVibeCount : 0;
    const byScenario: Record<string, number> =
      gData.byScenario && typeof gData.byScenario === "object"
        ? (gData.byScenario as Record<string, number>)
        : {};

    const permanentDeletedTotal =
      typeof gData.totalDeletedAccounts === "number"
        ? gData.totalDeletedAccounts
        : 0;
    const deletedGoogle =
      typeof gData.deletedGoogle === "number" ? gData.deletedGoogle : 0;
    const deletedApple =
      typeof gData.deletedApple === "number" ? gData.deletedApple : 0;
    const deletedGuest =
      typeof gData.deletedGuest === "number" ? gData.deletedGuest : 0;
    const deletedOther =
      typeof gData.deletedOther === "number" ? gData.deletedOther : 0;

    // Payments
    let tokenPayments = 0;
    let vipPayments = 0;
    let totalTokensPurchased = 0;
    const byPackage: Record<string, number> = {};

    type PaymentItem = {
      transactionId: string;
      firebaseUid: string;
      userDisplayName: string | null;
      userEmail: string | null;
      packageId: string;
      packageType: string;
      tokens: number;
      vipDays: number;
      fulfilledAt: string | null;
    };

    const payments: PaymentItem[] = [];
    for (const d of paymentsSnap.docs) {
      const data = d.data() || {};
      const meta = (data.metadata as Record<string, unknown>) || {};
      const uid =
        typeof data.firebaseUid === "string"
          ? data.firebaseUid
          : typeof meta.firebaseUid === "string"
            ? meta.firebaseUid
            : "unknown";
      const packageId =
        typeof data.packageId === "string"
          ? data.packageId
          : typeof meta.packageId === "string"
            ? meta.packageId
            : "unknown";
      const packageType =
        typeof meta.packageType === "string" ? meta.packageType : "unknown";
      const tokens = typeof meta.tokens === "number" ? meta.tokens : 0;
      const vipDays = typeof meta.vipDays === "number" ? meta.vipDays : 0;
      const fulfilledAt = toIso(data.fulfilledAt);

      if (packageType === "token") tokenPayments++;
      else if (packageType === "vip") vipPayments++;
      totalTokensPurchased += tokens;
      byPackage[packageId] = (byPackage[packageId] || 0) + 1;

      const owner = userLookup.get(uid);
      payments.push({
        transactionId: d.id,
        firebaseUid: uid,
        userDisplayName: owner?.displayName ?? null,
        userEmail: owner?.email ?? null,
        packageId,
        packageType,
        tokens,
        vipDays,
        fulfilledAt,
      });
    }
    payments.sort((a, b) => sortDescByIso(a.fulfilledAt, b.fulfilledAt));

    // Deletions list (unified: deletion_logs + deleted_accounts + wasPreviouslyDeleted)
    type DeletionItem = {
      id: string;
      uid: string | null;
      email: string | null;
      displayName: string | null;
      provider: AccountProvider;
      wasGuestLinked: boolean;
      remainingTokens: number;
      analysisCount: number | null;
      deletedAt: string | null;
      source: "log" | "deleted_accounts" | "reregistered";
    };

    const deletions: DeletionItem[] = [];
    const loggedEmails = new Set<string>();
    const loggedUids = new Set<string>();

    if (deletionLogsSnap) {
      for (const d of deletionLogsSnap.docs) {
        const data = d.data() || {};
        const uid = typeof data.uid === "string" ? data.uid : null;
        const email = typeof data.email === "string" ? data.email : null;
        const provider: AccountProvider =
          data.provider === "google" ||
          data.provider === "apple" ||
          data.provider === "guest"
            ? data.provider
            : "other";

        if (uid) loggedUids.add(uid);
        if (email) loggedEmails.add(email.toLowerCase());

        deletions.push({
          id: `log_${d.id}`,
          uid,
          email,
          displayName: typeof data.displayName === "string" ? data.displayName : null,
          provider,
          wasGuestLinked: Boolean(data.wasGuestLinked),
          remainingTokens:
            typeof data.remainingTokens === "number" ? data.remainingTokens : 0,
          analysisCount:
            typeof data.analysisCount === "number" ? data.analysisCount : null,
          deletedAt: toIso(data.deletedAt),
          source: "log",
        });
      }
    }

    for (const d of deletedAccountsSnap.docs) {
      const data = d.data() || {};
      const email = typeof data.email === "string" ? data.email : d.id;
      const deletedAt = toIso(data.deletedAt);

      if (email && loggedEmails.has(email.toLowerCase())) {
        continue;
      }

      deletions.push({
        id: `da_${d.id}`,
        uid: null,
        email,
        displayName: null,
        provider: "google",
        wasGuestLinked: false,
        remainingTokens:
          typeof data.token_balance === "number" ? data.token_balance : 0,
        analysisCount: null,
        deletedAt,
        source: "deleted_accounts",
      });
    }

    for (const u of mergedUsers) {
      if (!u.wasPreviouslyDeleted) continue;
      if (u.email && loggedEmails.has(u.email.toLowerCase())) continue;
      if (loggedUids.has(u.uid)) continue;

      deletions.push({
        id: `re_${u.uid}`,
        uid: u.uid,
        email: u.email,
        displayName: u.displayName,
        provider: u.provider,
        wasGuestLinked: false,
        remainingTokens: u.tokenBalance,
        analysisCount: u.analysisCount,
        deletedAt: u.createdAt,
        source: "reregistered",
      });
    }

    deletions.sort((a, b) => sortDescByIso(a.deletedAt, b.deletedAt));

    // Daily series for last 30 UTC days (oldest -> newest)
    const dailyStatsByDate = new Map<string, Record<string, unknown>>();
    if (dailyStatsSnap) {
      for (const d of dailyStatsSnap.docs) {
        const data = d.data() || {};
        const key = typeof data.date === "string" ? data.date : d.id;
        dailyStatsByDate.set(key, data);
      }
    }

    const dayKeys: string[] = [];
    for (let i = 29; i >= 0; i--) {
      dayKeys.push(getUtcDateKey(new Date(nowMs - i * DAY_MS)));
    }

    type DailyPoint = {
      date: string;
      signupsTotal: number;
      signupsGoogle: number;
      signupsApple: number;
      signupsGuest: number;
      activeLogins: number;
      analyses: number;
      analysesSolo: number;
      analysesDuo: number;
      analysesExtras: number;
      deletions: number;
    };

    const dailyMap = new Map<string, DailyPoint>();
    for (const key of dayKeys) {
      dailyMap.set(key, {
        date: key,
        signupsTotal: 0,
        signupsGoogle: 0,
        signupsApple: 0,
        signupsGuest: 0,
        activeLogins: 0,
        analyses: 0,
        analysesSolo: 0,
        analysesDuo: 0,
        analysesExtras: 0,
        deletions: 0,
      });
    }

    for (const u of mergedUsers) {
      if (u.createdAt) {
        const key = u.createdAt.slice(0, 10);
        const point = dailyMap.get(key);
        if (point) {
          point.signupsTotal++;
          if (u.provider === "google") point.signupsGoogle++;
          else if (u.provider === "apple") point.signupsApple++;
          else if (u.provider === "guest") point.signupsGuest++;
        }
      }
      if (u.lastLoginAt) {
        const key = u.lastLoginAt.slice(0, 10);
        const point = dailyMap.get(key);
        if (point) {
          point.activeLogins++;
        }
      }
    }

    // Count surviving results per day & deletion events per day
    const survivingResultsByDay = new Map<
      string,
      { total: number; solo: number; duo: number; extras: number }
    >();
    for (const r of rawResults) {
      if (!r.createdAt) continue;
      const key = r.createdAt.slice(0, 10);
      const curr = survivingResultsByDay.get(key) || {
        total: 0,
        solo: 0,
        duo: 0,
        extras: 0,
      };
      curr.total++;
      if (r.type === "solo") curr.solo++;
      else if (r.type === "duo") curr.duo++;
      else if (r.type === "extras") curr.extras++;
      survivingResultsByDay.set(key, curr);
    }

    const deletionsByDay = new Map<string, number>();
    for (const del of deletions) {
      if (!del.deletedAt) continue;
      const key = del.deletedAt.slice(0, 10);
      deletionsByDay.set(key, (deletionsByDay.get(key) || 0) + 1);
    }

    const dailySeries: DailyPoint[] = dayKeys.map((key) => {
      const point = dailyMap.get(key)!;
      const ds = dailyStatsByDate.get(key) || {};
      const resDay = survivingResultsByDay.get(key) || {
        total: 0,
        solo: 0,
        duo: 0,
        extras: 0,
      };

      const dsAnalyses = typeof ds.analyses === "number" ? ds.analyses : 0;
      const dsSolo = typeof ds.analysesSolo === "number" ? ds.analysesSolo : 0;
      const dsDuo = typeof ds.analysesDuo === "number" ? ds.analysesDuo : 0;
      const dsExtras = typeof ds.analysesExtras === "number" ? ds.analysesExtras : 0;
      const dsDeletions = typeof ds.deletions === "number" ? ds.deletions : 0;

      point.analyses = Math.max(dsAnalyses, resDay.total);
      point.analysesSolo = Math.max(dsSolo, resDay.solo);
      point.analysesDuo = Math.max(dsDuo, resDay.duo);
      point.analysesExtras = Math.max(dsExtras, resDay.extras);
      point.deletions = Math.max(dsDeletions, deletionsByDay.get(key) || 0);
      return point;
    });

    const todayAnalyses = dailySeries[dailySeries.length - 1]?.analyses ?? 0;
    const last7dAnalyses = dailySeries
      .slice(-7)
      .reduce((sum, d) => sum + d.analyses, 0);

    return NextResponse.json({
      generatedAt: now.toISOString(),
      hasPermanentTrackingData: globalStatsSnap.exists,
      summary: {
        users: {
          total: mergedUsers.length,
          google: googleCount,
          apple: appleCount,
          guest: guestCount,
          other: otherCount,
          convertedFromGuest: convertedFromGuestCount,
          newToday,
          newLast7d,
          newLast30d,
          activeLast24h,
          activeLast7d,
          activeLast30d,
          activeVip: activeVipCount,
          activeStreaks: activeStreaksCount,
          totalTokensInCirculation,
          reRegisteredDeleted: reRegisteredDeletedCount,
          termsAcceptedCount,
        },
        analyses: {
          effectiveTotal: Math.max(permanentAnalysesTotal, resultsSnap.size),
          permanentTotal: permanentAnalysesTotal,
          permanentSolo,
          permanentDuo,
          permanentExtras,
          permanentUnlocked,
          permanentLocked,
          dailyVibeCount,
          byScenario,
          survivingResultsTotal: resultsSnap.size,
          survivingSolo,
          survivingDuo,
          survivingExtras,
          survivingBySubType,
          todayAnalyses,
          last7dAnalyses,
        },
        deletions: {
          estimatedTotalDeleted: Math.max(
            permanentDeletedTotal,
            deletedAccountsSnap.size + reRegisteredDeletedCount
          ),
          activeDeletedAccounts: deletedAccountsSnap.size,
          reRegisteredDeleted: reRegisteredDeletedCount,
          permanentTotal: permanentDeletedTotal,
          permanentGoogle: deletedGoogle,
          permanentApple: deletedApple,
          permanentGuest: deletedGuest,
          permanentOther: deletedOther,
        },
        payments: {
          totalPayments: paymentsSnap.size,
          tokenPayments,
          vipPayments,
          totalTokensPurchased,
          byPackage,
        },
      },
      dailySeries,
      users: usersForResponse,
      usersTruncated,
      recentResults,
      deletions: deletions.slice(0, 200),
      payments: payments.slice(0, 200),
    });
  } catch (error: unknown) {
    console.error("[Admin Stats] Failed to aggregate metrics:", error);
    return NextResponse.json(
      { error: "İstatistikler yüklenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
