"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Info,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type Provider = "google" | "apple" | "guest" | "other";

interface DailyPoint {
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
}

interface AdminUserRow {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  provider: Provider;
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
}

interface AdminResultRow {
  id: string;
  userId: string;
  type: string;
  subType: string | null;
  title: string;
  score: string | number | null;
  createdAt: string | null;
  expiresAt: string | null;
  userDisplayName: string | null;
  userEmail: string | null;
  userProvider: Provider | null;
}

interface AdminDeletionRow {
  id: string;
  uid: string | null;
  email: string | null;
  displayName: string | null;
  provider: Provider;
  wasGuestLinked: boolean;
  remainingTokens: number;
  analysisCount: number | null;
  deletedAt: string | null;
  source: "log" | "deleted_accounts" | "reregistered";
}

interface AdminPaymentRow {
  transactionId: string;
  firebaseUid: string;
  userDisplayName: string | null;
  userEmail: string | null;
  packageId: string;
  packageType: string;
  tokens: number;
  vipDays: number;
  fulfilledAt: string | null;
}

interface AdminStatsPayload {
  generatedAt: string;
  hasPermanentTrackingData: boolean;
  summary: {
    users: {
      total: number;
      google: number;
      apple: number;
      guest: number;
      other: number;
      convertedFromGuest: number;
      newToday: number;
      newLast7d: number;
      newLast30d: number;
      activeLast24h: number;
      activeLast7d: number;
      activeLast30d: number;
      activeVip: number;
      activeStreaks: number;
      totalTokensInCirculation: number;
      reRegisteredDeleted: number;
      termsAcceptedCount: number;
    };
    analyses: {
      effectiveTotal: number;
      permanentTotal: number;
      permanentSolo: number;
      permanentDuo: number;
      permanentExtras: number;
      permanentUnlocked: number;
      permanentLocked: number;
      dailyVibeCount: number;
      byScenario: Record<string, number>;
      survivingResultsTotal: number;
      survivingSolo: number;
      survivingDuo: number;
      survivingExtras: number;
      survivingBySubType: Record<string, number>;
      todayAnalyses: number;
      last7dAnalyses: number;
    };
    deletions: {
      estimatedTotalDeleted: number;
      activeDeletedAccounts: number;
      reRegisteredDeleted: number;
      permanentTotal: number;
      permanentGoogle: number;
      permanentApple: number;
      permanentGuest: number;
      permanentOther: number;
    };
    payments: {
      totalPayments: number;
      tokenPayments: number;
      vipPayments: number;
      totalTokensPurchased: number;
      byPackage: Record<string, number>;
    };
  };
  dailySeries: DailyPoint[];
  users: AdminUserRow[];
  usersTruncated: boolean;
  recentResults: AdminResultRow[];
  deletions: AdminDeletionRow[];
  payments: AdminPaymentRow[];
}

type UserFilter =
  | "all"
  | "google"
  | "guest"
  | "apple"
  | "converted"
  | "vip"
  | "active24h"
  | "reregistered";

type UserSort = "lastLogin" | "createdAt" | "tokens" | "analyses" | "streak";
type ExplorerTab = "users" | "results" | "deletions" | "payments";
type ChartMetric = "signups" | "analyses" | "deletions";

const PAGE_SIZE = 25;

const SCENARIO_LABELS: Record<string, string> = {
  solo_general: "Solo • Genel Aura",
  solo_roast: "Solo • Roast",
  solo_soulmate: "Solo • Ruh Eşi",
  solo: "Solo",
  duo_flirt: "Duo • Flört / Sevgili",
  duo_ex: "Duo • Ex Analizi",
  duo_platonic: "Duo • Platonik / Crush",
  duo_bff: "Duo • BFF",
  duo_battle: "Duo • Aura Savaşı",
  duo: "Duo",
  "extras_toxic-ex": "Extras • Toxic Ex",
  extras_toxic_ex: "Extras • Toxic Ex",
  extras_situationship: "Extras • Situationship",
  "extras_delulu-check": "Extras • Delulu Check",
  extras_delulu_check: "Extras • Delulu Check",
  "extras_rizz-architect": "Extras • Reply Guru",
  extras_rizz_architect: "Extras • Reply Guru",
  "extras_profile-autopsy": "Extras • Profil Otopsisi",
  extras_profile_autopsy: "Extras • Profil Otopsisi",
  "extras_mood-reset": "Extras • Mood Reset",
  extras_mood_reset: "Extras • Mood Reset",
  extras: "Extras",
};

function formatDateTr(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function formatShortDay(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateKey.slice(5);
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(d);
}

function formatRelativeTr(iso: string | null | undefined): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "—";
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return "az önce";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} sa önce`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} gün önce`;
  const diffMonth = Math.floor(diffDay / 30);
  return `${diffMonth} ay önce`;
}

function formatNum(n: number | null | undefined): string {
  return (n ?? 0).toLocaleString("tr-TR");
}

function ProviderBadge({
  provider,
  converted,
}: {
  provider: Provider | null | undefined;
  converted?: boolean;
}) {
  const styles: Record<Provider, { label: string; cls: string }> = {
    google: {
      label: "Google",
      cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    apple: {
      label: "Apple",
      cls: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    },
    guest: {
      label: "Misafir",
      cls: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    },
    other: {
      label: "Diğer",
      cls: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
    },
  };

  const info = styles[provider || "other"] ?? styles.other;

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${info.cls}`}
      >
        {info.label}
      </span>
      {converted && (
        <span
          title="Misafir olarak başlayıp sonradan bağlandı"
          className="inline-flex items-center gap-0.5 rounded-full border border-purple-500/30 bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-medium text-purple-300"
        >
          <ArrowRightLeft className="h-2.5 w-2.5" />
          Bağlandı
        </span>
      )}
    </span>
  );
}

export default function AdminDashboardClient({
  initialAuthenticated,
  isConfigured,
}: {
  initialAuthenticated: boolean;
  isConfigured: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [showNote, setShowNote] = useState(true);

  const [chartMetric, setChartMetric] = useState<ChartMetric>("signups");
  const [chartDays, setChartDays] = useState<14 | 30>(14);
  const [hoveredDay, setHoveredDay] = useState<DailyPoint | null>(null);

  const [activeTab, setActiveTab] = useState<ExplorerTab>("users");
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState<UserFilter>("all");
  const [userSort, setUserSort] = useState<UserSort>("lastLogin");
  const [userPage, setUserPage] = useState(1);
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  const [resultTypeFilter, setResultTypeFilter] = useState<
    "all" | "solo" | "duo" | "extras"
  >("all");
  const [deletionSourceFilter, setDeletionSourceFilter] = useState<
    "all" | "log" | "deleted_accounts" | "reregistered"
  >("all");

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    setStatsError(null);
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setStats(null);
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatsError(data.error || "İstatistikler yüklenemedi.");
        return;
      }
      setStats(data as AdminStatsPayload);
    } catch {
      setStatsError("Sunucuya bağlanılamadı.");
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchStats();
    }
  }, [authenticated, fetchStats]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || loginLoading) return;
    setLoginLoading(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data.error || "Giriş başarısız.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
    } catch {
      setLoginError("Bağlantı hatası oluştu.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setAuthenticated(false);
    setStats(null);
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(uid);
      setTimeout(() => setCopiedUid((cur) => (cur === uid ? null : cur)), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  useEffect(() => {
    setUserPage(1);
  }, [userSearch, userFilter, userSort]);

  const filteredUsers = useMemo(() => {
    if (!stats) return [];
    const q = userSearch.trim().toLowerCase();
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;

    const list = stats.users.filter((u) => {
      if (userFilter === "google" && u.provider !== "google") return false;
      if (userFilter === "guest" && u.provider !== "guest") return false;
      if (userFilter === "apple" && u.provider !== "apple") return false;
      if (userFilter === "converted" && !u.convertedFromGuest) return false;
      if (userFilter === "vip" && !u.isVipActive) return false;
      if (
        userFilter === "active24h" &&
        (!u.lastLoginAt || Date.parse(u.lastLoginAt) < dayAgo)
      ) {
        return false;
      }
      if (userFilter === "reregistered" && !u.wasPreviouslyDeleted) return false;

      if (!q) return true;
      return (
        u.uid.toLowerCase().includes(q) ||
        (u.displayName && u.displayName.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q))
      );
    });

    list.sort((a, b) => {
      if (userSort === "tokens") return b.tokenBalance - a.tokenBalance;
      if (userSort === "analyses") return b.analysisCount - a.analysisCount;
      if (userSort === "streak") return b.streakCount - a.streakCount;
      if (userSort === "createdAt") {
        return (
          (b.createdAt ? Date.parse(b.createdAt) : 0) -
          (a.createdAt ? Date.parse(a.createdAt) : 0)
        );
      }
      return (
        (b.lastLoginAt ? Date.parse(b.lastLoginAt) : 0) -
        (a.lastLoginAt ? Date.parse(a.lastLoginAt) : 0)
      );
    });

    return list;
  }, [stats, userSearch, userFilter, userSort]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers = useMemo(() => {
    const start = (userPage - 1) * PAGE_SIZE;
    return filteredUsers.slice(start, start + PAGE_SIZE);
  }, [filteredUsers, userPage]);

  const filteredResults = useMemo(() => {
    if (!stats) return [];
    if (resultTypeFilter === "all") return stats.recentResults;
    return stats.recentResults.filter((r) => r.type === resultTypeFilter);
  }, [stats, resultTypeFilter]);

  const filteredDeletions = useMemo(() => {
    if (!stats) return [];
    if (deletionSourceFilter === "all") return stats.deletions;
    return stats.deletions.filter((d) => d.source === deletionSourceFilter);
  }, [stats, deletionSourceFilter]);

  const visibleSeries = useMemo(() => {
    if (!stats) return [];
    return stats.dailySeries.slice(-chartDays);
  }, [stats, chartDays]);

  const scenarioRows = useMemo(() => {
    if (!stats) return [];
    const { byScenario, survivingBySubType, permanentTotal } = stats.summary.analyses;
    const source =
      permanentTotal > 0 && Object.keys(byScenario).length > 0
        ? byScenario
        : survivingBySubType;

    return Object.entries(source)
      .map(([key, count]) => ({
        key,
        label: SCENARIO_LABELS[key] || key.replace(/_/g, " • "),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [stats]);

  if (!authenticated) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md glass-panel p-7 sm:p-8 border border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/20 border border-purple-400/30 text-purple-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                VibeCheckr Admin
              </h1>
              <p className="text-xs text-zinc-400">
                Yönetim ve Firestore Analitik Paneli
              </p>
            </div>
          </div>

          {!isConfigured && (
            <div className="mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 leading-relaxed">
              <div className="flex items-center gap-2 font-semibold text-amber-300 mb-1">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>ADMIN_PASSWORD ayarlanmamış</span>
              </div>
              Paneli aktif etmek için{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-amber-100">
                .env.local
              </code>{" "}
              dosyasına ve Vercel Environment Variables kısmına{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 text-amber-100">
                ADMIN_PASSWORD=güçlü_şifre
              </code>{" "}
              ekleyip sunucuyu yeniden başlatın.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                Admin Şifresi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  disabled={!isConfigured || loginLoading}
                  className="w-full rounded-xl border border-white/10 bg-black/40 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-purple-400/60 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={!isConfigured || loginLoading || !password.trim()}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 hover:from-purple-500 hover:to-fuchsia-500 transition disabled:opacity-40 cursor-pointer"
            >
              {loginLoading ? "Doğrulanıyor..." : "Panele Giriş Yap"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const usersSummary = stats?.summary.users;
  const analysesSummary = stats?.summary.analyses;
  const deletionsSummary = stats?.summary.deletions;
  const paymentsSummary = stats?.summary.payments;

  const totalAccountsForSplit = Math.max(1, usersSummary?.total ?? 0);
  const googlePct = Math.round(((usersSummary?.google ?? 0) / totalAccountsForSplit) * 100);
  const guestPct = Math.round(((usersSummary?.guest ?? 0) / totalAccountsForSplit) * 100);
  const applePct = Math.max(0, 100 - googlePct - guestPct);

  const guestPlusConverted =
    (usersSummary?.guest ?? 0) + (usersSummary?.convertedFromGuest ?? 0);
  const conversionPct =
    guestPlusConverted > 0
      ? Math.round(
          ((usersSummary?.convertedFromGuest ?? 0) / guestPlusConverted) * 100
        )
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Bar */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-500/30 to-fuchsia-500/20 border border-purple-400/30 text-purple-200">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              VibeCheckr Kontrol Paneli
            </h1>
            <p className="text-xs text-zinc-400">
              {stats
                ? `Son güncelleme: ${formatDateTr(stats.generatedAt)}`
                : "Firestore & Firebase Auth canlı özeti"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchStats}
            disabled={loadingStats}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingStats ? "animate-spin" : ""}`}
            />
            <span>Yenile</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Çıkış</span>
          </button>
        </div>
      </header>

      {/* Transparency Info Banner */}
      {showNote && (
        <div className="rounded-2xl border border-purple-500/25 bg-purple-500/10 px-4 py-3 text-xs text-purple-100/90 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 leading-relaxed">
            <Info className="h-4 w-4 text-purple-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white">Veri Takibi Notu:</span>{" "}
              <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">
                results
              </code>{" "}
              koleksiyonu 48 saatlik{" "}
              <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">
                expiresAt
              </code>{" "}
              taşıdığı için 2 günden eski analiz kayıtları temizlenmiş olabilir; bundan
              sonraki her analiz kalıcı{" "}
              <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">
                admin_stats
              </code>{" "}
              sayacına işlenir. Ayrıca artık hem Google/Apple hem de{" "}
              <strong>Misafir</strong> hesap silmeleri kalıcı{" "}
              <code className="rounded bg-black/40 px-1 py-0.5 text-[11px]">
                deletion_logs
              </code>{" "}
              koleksiyonuna kaydedilir.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowNote(false)}
            className="text-purple-200/70 hover:text-white shrink-0"
            aria-label="Notu kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {statsError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 flex items-center justify-between gap-3">
          <span>{statsError}</span>
          <button
            type="button"
            onClick={fetchStats}
            className="rounded-lg bg-rose-500/20 px-3 py-1 text-xs font-medium hover:bg-rose-500/30"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {!stats && loadingStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-3xl border border-white/10 bg-white/[0.03] animate-pulse"
            />
          ))}
        </div>
      )}

      {stats && usersSummary && analysesSummary && deletionsSummary && paymentsSummary && (
        <>
          {/* KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Toplam Kullanıcı */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Toplam Kullanıcı</span>
                <Users className="h-4 w-4 text-purple-300" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                {formatNum(usersSummary.total)}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Bugün: <strong className="text-white">+{formatNum(usersSummary.newToday)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  7 gün: <strong className="text-white">+{formatNum(usersSummary.newLast7d)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  30 gün: <strong className="text-white">+{formatNum(usersSummary.newLast30d)}</strong>
                </span>
              </div>
            </div>

            {/* 2. Aktif Girişler */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Aktif Giriş Yapanlar</span>
                <Activity className="h-4 w-4 text-emerald-300" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                {formatNum(usersSummary.activeLast24h)}
                <span className="ml-2 text-xs font-normal text-zinc-400">
                  son 24 saat
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  7 gün aktif: <strong className="text-white">{formatNum(usersSummary.activeLast7d)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  30 gün aktif: <strong className="text-white">{formatNum(usersSummary.activeLast30d)}</strong>
                </span>
              </div>
            </div>

            {/* 3. Hesap Türleri */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Google / Misafir Dağılımı</span>
                <UserCheck className="h-4 w-4 text-sky-300" />
              </div>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-emerald-300">
                  {formatNum(usersSummary.google)}
                  <span className="ml-1 text-xs font-normal text-zinc-400">Google</span>
                </span>
                <span className="text-zinc-600">/</span>
                <span className="text-2xl font-bold text-amber-300">
                  {formatNum(usersSummary.guest)}
                  <span className="ml-1 text-xs font-normal text-zinc-400">Misafir</span>
                </span>
                {usersSummary.apple > 0 && (
                  <>
                    <span className="text-zinc-600">/</span>
                    <span className="text-xl font-bold text-sky-300">
                      {formatNum(usersSummary.apple)}
                      <span className="ml-1 text-xs font-normal text-zinc-400">Apple</span>
                    </span>
                  </>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-purple-500/15 border border-purple-500/20 px-2 py-0.5 text-purple-200">
                  Guest → Kalıcı:{" "}
                  <strong>{formatNum(usersSummary.convertedFromGuest)}</strong> (%{conversionPct})
                </span>
              </div>
            </div>

            {/* 4. Analizler */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Alınan Analizler</span>
                <Sparkles className="h-4 w-4 text-fuchsia-300" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                {formatNum(analysesSummary.effectiveTotal)}
                <span className="ml-2 text-xs font-normal text-zinc-400">
                  bugün {formatNum(analysesSummary.todayAnalyses)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Kalıcı sayaç: <strong className="text-white">{formatNum(analysesSummary.permanentTotal)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Son 48s results: <strong className="text-white">{formatNum(analysesSummary.survivingResultsTotal)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Daily Vibe: <strong className="text-white">{formatNum(analysesSummary.dailyVibeCount)}</strong>
                </span>
              </div>
            </div>

            {/* 5. Silinen Hesaplar */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Silinen Hesaplar</span>
                <Trash2 className="h-4 w-4 text-rose-300" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                {formatNum(deletionsSummary.estimatedTotalDeleted)}
                <span className="ml-2 text-xs font-normal text-zinc-400">
                  ({formatNum(deletionsSummary.activeDeletedAccounts)} aktif +{" "}
                  {formatNum(deletionsSummary.reRegisteredDeleted)} geri dönen)
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Google: <strong className="text-emerald-300">{formatNum(deletionsSummary.permanentGoogle)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Misafir: <strong className="text-amber-300">{formatNum(deletionsSummary.permanentGuest)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Apple: <strong className="text-sky-300">{formatNum(deletionsSummary.permanentApple)}</strong>
                </span>
              </div>
            </div>

            {/* 6. Ödemeler & Ekonomi */}
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Ödemeler & Ekonomi</span>
                <CreditCard className="h-4 w-4 text-amber-300" />
              </div>
              <div className="mt-2 text-3xl font-bold text-white tracking-tight">
                {formatNum(paymentsSummary.totalPayments)}
                <span className="ml-2 text-xs font-normal text-zinc-400">
                  Polar işlemi
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-zinc-300">
                <span className="rounded-lg bg-amber-500/15 border border-amber-500/20 px-2 py-0.5 text-amber-200 inline-flex items-center gap-1">
                  <Crown className="h-3 w-3" />
                  Aktif VIP: <strong>{formatNum(usersSummary.activeVip)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5">
                  Dolaşımdaki Jeton: <strong className="text-white">{formatNum(usersSummary.totalTokensInCirculation)}</strong>
                </span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5 inline-flex items-center gap-1">
                  <Flame className="h-3 w-3 text-orange-400" />
                  Seri: <strong className="text-white">{formatNum(usersSummary.activeStreaks)}</strong>
                </span>
              </div>
            </div>
          </section>

          {/* Charts & Breakdowns Row */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Trend Chart (2 cols) */}
            <div className="glass-panel p-5 lg:col-span-2 flex flex-col justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Günlük Trend ({chartDays} Gün • UTC)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {hoveredDay
                      ? `${formatShortDay(hoveredDay.date)} — Kayıt: ${hoveredDay.signupsTotal} (Google: ${hoveredDay.signupsGoogle}, Misafir: ${hoveredDay.signupsGuest}) • Analiz: ${hoveredDay.analyses} • Silinen: ${hoveredDay.deletions}`
                      : "Detay görmek için çubukların üzerine gelin"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "signups", label: "Kayıtlar" },
                      { id: "analyses", label: "Analizler" },
                      { id: "deletions", label: "Silinenler" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setChartMetric(m.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                        chartMetric === m.id
                          ? "bg-purple-500/30 text-purple-100 border border-purple-400/40"
                          : "bg-white/5 text-zinc-400 hover:text-white border border-transparent"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}

                  <div className="ml-1 flex rounded-lg border border-white/10 bg-black/30 p-0.5 text-[11px]">
                    {([14, 30] as const).map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setChartDays(days)}
                        className={`rounded-md px-2 py-0.5 cursor-pointer ${
                          chartDays === days
                            ? "bg-white/15 text-white font-semibold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        {days}G
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bar Chart */}
              {(() => {
                const maxVal = Math.max(
                  1,
                  ...visibleSeries.map((d) =>
                    chartMetric === "signups"
                      ? d.signupsTotal
                      : chartMetric === "analyses"
                        ? d.analyses
                        : d.deletions
                  )
                );

                return (
                  <div className="space-y-2">
                    <div className="h-44 flex items-end gap-1.5 pt-4 border-b border-white/10 pb-1">
                      {visibleSeries.map((d) => {
                        const val =
                          chartMetric === "signups"
                            ? d.signupsTotal
                            : chartMetric === "analyses"
                              ? d.analyses
                              : d.deletions;
                        const totalPct = Math.max(
                          val > 0 ? 6 : 2,
                          Math.round((val / maxVal) * 100)
                        );

                        return (
                          <div
                            key={d.date}
                            onMouseEnter={() => setHoveredDay(d)}
                            onMouseLeave={() => setHoveredDay(null)}
                            className="group flex-1 h-full flex flex-col justify-end items-center gap-1 cursor-pointer"
                          >
                            <span className="text-[10px] text-zinc-400 opacity-0 group-hover:opacity-100 transition tabular-nums">
                              {val}
                            </span>

                            {chartMetric === "signups" && val > 0 ? (
                              <div
                                style={{ height: `${totalPct}%` }}
                                className="w-full max-w-[22px] rounded-t-md overflow-hidden flex flex-col-reverse bg-white/5 transition-all group-hover:brightness-125"
                              >
                                <div
                                  style={{
                                    height: `${(d.signupsGoogle / val) * 100}%`,
                                  }}
                                  className="w-full bg-emerald-400/85"
                                />
                                <div
                                  style={{
                                    height: `${(d.signupsGuest / val) * 100}%`,
                                  }}
                                  className="w-full bg-amber-400/85"
                                />
                                <div
                                  style={{
                                    height: `${(d.signupsApple / val) * 100}%`,
                                  }}
                                  className="w-full bg-sky-400/85"
                                />
                              </div>
                            ) : (
                              <div
                                style={{ height: `${totalPct}%` }}
                                className={`w-full max-w-[22px] rounded-t-md transition-all group-hover:brightness-125 ${
                                  val === 0
                                    ? "bg-white/5"
                                    : chartMetric === "analyses"
                                      ? "bg-gradient-to-t from-purple-500 to-fuchsia-400"
                                      : "bg-gradient-to-t from-rose-600 to-rose-400"
                                }`}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>
                        {visibleSeries[0] ? formatShortDay(visibleSeries[0].date) : ""}
                      </span>
                      {chartMetric === "signups" && (
                        <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            Google
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-amber-400" />
                            Misafir
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-sky-400" />
                            Apple
                          </span>
                        </div>
                      )}
                      <span>
                        {visibleSeries[visibleSeries.length - 1]
                          ? formatShortDay(
                              visibleSeries[visibleSeries.length - 1].date
                            )
                          : ""}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Breakdown Panel */}
            <div className="glass-panel p-5 space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-white mb-2">
                  Hesap Türü Oranları
                </h2>
                <div className="h-3 w-full rounded-full overflow-hidden bg-white/5 flex">
                  <div
                    style={{ width: `${googlePct}%` }}
                    className="bg-emerald-400"
                    title={`Google %${googlePct}`}
                  />
                  <div
                    style={{ width: `${guestPct}%` }}
                    className="bg-amber-400"
                    title={`Misafir %${guestPct}`}
                  />
                  <div
                    style={{ width: `${applePct}%` }}
                    className="bg-sky-400"
                    title={`Apple %${applePct}`}
                  />
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2">
                    <div className="text-zinc-400">Google</div>
                    <div className="font-semibold text-emerald-300">
                      %{googlePct} ({formatNum(usersSummary.google)})
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2">
                    <div className="text-zinc-400">Misafir</div>
                    <div className="font-semibold text-amber-300">
                      %{guestPct} ({formatNum(usersSummary.guest)})
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-2">
                    <div className="text-zinc-400">Apple</div>
                    <div className="font-semibold text-sky-300">
                      %{applePct} ({formatNum(usersSummary.apple)})
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-sm font-semibold text-white">
                    Analiz Modları
                  </h2>
                  <span className="text-[11px] text-zinc-400">
                    {analysesSummary.permanentTotal > 0
                      ? "Kalıcı sayaç"
                      : "Son 48s results"}
                  </span>
                </div>
                {scenarioRows.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    Henüz analiz verisi kaydedilmedi.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {scenarioRows.slice(0, 8).map((row) => {
                      const topCount = Math.max(1, scenarioRows[0].count);
                      const pct = Math.round((row.count / topCount) * 100);
                      return (
                        <div key={row.key} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-300 truncate pr-2">
                              {row.label}
                            </span>
                            <span className="font-semibold text-white tabular-nums">
                              {formatNum(row.count)}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-400"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Tabbed Explorer */}
          <section className="glass-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    {
                      id: "users",
                      label: "Kullanıcılar",
                      count: stats.users.length,
                    },
                    {
                      id: "results",
                      label: "Son Analizler",
                      count: stats.recentResults.length,
                    },
                    {
                      id: "deletions",
                      label: "Silinen Hesaplar",
                      count: stats.deletions.length,
                    },
                    {
                      id: "payments",
                      label: "Ödemeler",
                      count: stats.payments.length,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-purple-500/25 text-white border border-purple-400/40"
                        : "bg-white/5 text-zinc-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="rounded-md bg-black/40 px-1.5 py-0.5 text-[10px] text-zinc-300 tabular-nums">
                      {formatNum(tab.count)}
                    </span>
                  </button>
                ))}
              </div>

              {stats.usersTruncated && activeTab === "users" && (
                <span className="text-[11px] text-amber-300">
                  İlk 2.000 kullanıcı listeleniyor
                </span>
              )}
            </div>

            {/* TAB 1: USERS */}
            {activeTab === "users" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="İsim, e-posta veya UID ara..."
                      className="w-full rounded-xl border border-white/10 bg-black/40 pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-purple-400/50 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: "all", label: "Tümü" },
                          { id: "google", label: "Google" },
                          { id: "guest", label: "Misafir" },
                          { id: "apple", label: "Apple" },
                          { id: "converted", label: "Dönüşen" },
                          { id: "vip", label: "VIP" },
                          { id: "active24h", label: "24s Aktif" },
                          { id: "reregistered", label: "Önceden Silmiş" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setUserFilter(f.id)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                            userFilter === f.id
                              ? "bg-white/15 text-white border border-white/20"
                              : "bg-white/[0.03] text-zinc-400 hover:text-white border border-white/5"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <select
                      value={userSort}
                      onChange={(e) => setUserSort(e.target.value as UserSort)}
                      className="rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-[11px] text-zinc-200 focus:outline-none"
                    >
                      <option value="lastLogin">Sırala: Son Giriş</option>
                      <option value="createdAt">Sırala: Kayıt Tarihi</option>
                      <option value="tokens">Sırala: Jeton</option>
                      <option value="analyses">Sırala: Analiz</option>
                      <option value="streak">Sırala: Seri</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-3.5 py-3">Kullanıcı</th>
                        <th className="px-3.5 py-3">Tür</th>
                        <th className="px-3.5 py-3">Jeton</th>
                        <th className="px-3.5 py-3">Analiz</th>
                        <th className="px-3.5 py-3">Seri</th>
                        <th className="px-3.5 py-3">Kayıt</th>
                        <th className="px-3.5 py-3">Son Giriş</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {pagedUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="px-4 py-8 text-center text-zinc-500"
                          >
                            Filtreye uygun kullanıcı bulunamadı.
                          </td>
                        </tr>
                      ) : (
                        pagedUsers.map((u) => (
                          <tr
                            key={u.uid}
                            className="hover:bg-white/[0.025] transition"
                          >
                            <td className="px-3.5 py-3">
                              <div className="flex items-center gap-2.5">
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-medium text-white truncate max-w-[180px]">
                                      {u.displayName || "İsimsiz"}
                                    </span>
                                    {u.isVipActive && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                        <Crown className="h-2.5 w-2.5" />
                                        VIP
                                      </span>
                                    )}
                                    {u.wasPreviouslyDeleted && (
                                      <span
                                        title="Daha önce hesap silip geri dönen kullanıcı"
                                        className="rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[10px] text-rose-300"
                                      >
                                        Geri dönen
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-zinc-400 truncate max-w-[210px]">
                                    {u.email || "E-posta yok"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyUid(u.uid)}
                                    className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-zinc-500 hover:text-zinc-300 w-fit cursor-pointer"
                                    title="UID kopyala"
                                  >
                                    <span className="font-mono">
                                      {u.uid.slice(0, 12)}...
                                    </span>
                                    {copiedUid === u.uid ? (
                                      <Check className="h-2.5 w-2.5 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-2.5 w-2.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <ProviderBadge
                                provider={u.provider}
                                converted={u.convertedFromGuest}
                              />
                            </td>
                            <td className="px-3.5 py-3 font-semibold text-white tabular-nums">
                              {formatNum(u.tokenBalance)}
                            </td>
                            <td className="px-3.5 py-3 text-zinc-200 tabular-nums">
                              {formatNum(u.analysisCount)}
                            </td>
                            <td className="px-3.5 py-3 tabular-nums">
                              {u.streakCount > 0 ? (
                                <span className="inline-flex items-center gap-1 text-orange-300 font-medium">
                                  <Flame className="h-3 w-3" />
                                  {u.streakCount}
                                </span>
                              ) : (
                                <span className="text-zinc-600">0</span>
                              )}
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap text-zinc-400">
                              <div>{formatDateTr(u.createdAt)}</div>
                              <div className="text-[10px] text-zinc-500">
                                {formatRelativeTr(u.createdAt)}
                              </div>
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap text-zinc-300">
                              <div>{formatDateTr(u.lastLoginAt)}</div>
                              <div className="text-[10px] text-zinc-500">
                                {formatRelativeTr(u.lastLoginAt)}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>
                    Toplam {formatNum(filteredUsers.length)} kullanıcı • Sayfa{" "}
                    {userPage} / {totalUserPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={userPage <= 1}
                      onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      Önceki
                    </button>
                    <button
                      type="button"
                      disabled={userPage >= totalUserPages}
                      onClick={() =>
                        setUserPage((p) => Math.min(totalUserPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      Sonraki
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: RECENT RESULTS */}
            {activeTab === "results" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {(["all", "solo", "duo", "extras"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setResultTypeFilter(t)}
                        className={`rounded-lg px-3 py-1 text-xs font-medium capitalize cursor-pointer ${
                          resultTypeFilter === t
                            ? "bg-white/15 text-white border border-white/20"
                            : "bg-white/[0.03] text-zinc-400 hover:text-white border border-white/5"
                        }`}
                      >
                        {t === "all" ? "Tümü" : t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    Son 48 saat içinde Firestore&apos;da tutulan en güncel 100 sonuç
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-3.5 py-3">Tarih</th>
                        <th className="px-3.5 py-3">Kullanıcı</th>
                        <th className="px-3.5 py-3">Mod</th>
                        <th className="px-3.5 py-3">Başlık</th>
                        <th className="px-3.5 py-3">Skor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredResults.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-8 text-center text-zinc-500"
                          >
                            Aktif analiz kaydı bulunmuyor.
                          </td>
                        </tr>
                      ) : (
                        filteredResults.map((r) => (
                          <tr key={r.id} className="hover:bg-white/[0.025]">
                            <td className="px-3.5 py-3 whitespace-nowrap text-zinc-300">
                              <div>{formatDateTr(r.createdAt)}</div>
                              <div className="text-[10px] text-zinc-500">
                                {formatRelativeTr(r.createdAt)}
                              </div>
                            </td>
                            <td className="px-3.5 py-3">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-white font-medium">
                                  {r.userDisplayName ||
                                    r.userEmail ||
                                    `${r.userId.slice(0, 10)}...`}
                                </span>
                                {r.userProvider && (
                                  <div>
                                    <ProviderBadge provider={r.userProvider} />
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <span className="rounded-lg border border-purple-500/25 bg-purple-500/15 px-2 py-0.5 text-[11px] text-purple-200">
                                {r.subType ? `${r.type} / ${r.subType}` : r.type}
                              </span>
                            </td>
                            <td className="px-3.5 py-3 text-zinc-200 max-w-[280px] truncate">
                              {r.title}
                            </td>
                            <td className="px-3.5 py-3 font-semibold text-white tabular-nums">
                              {r.score ?? "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: DELETIONS */}
            {activeTab === "deletions" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: "all", label: "Tümü" },
                        { id: "log", label: "Kalıcı Log" },
                        { id: "deleted_accounts", label: "deleted_accounts" },
                        { id: "reregistered", label: "Silip Geri Dönen" },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setDeletionSourceFilter(s.id)}
                        className={`rounded-lg px-3 py-1 text-xs font-medium cursor-pointer ${
                          deletionSourceFilter === s.id
                            ? "bg-white/15 text-white border border-white/20"
                            : "bg-white/[0.03] text-zinc-400 hover:text-white border border-white/5"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    Google, Apple ve Misafir silmeleri burada birleştirilir
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-3.5 py-3">Tarih</th>
                        <th className="px-3.5 py-3">Hesap</th>
                        <th className="px-3.5 py-3">Tür</th>
                        <th className="px-3.5 py-3">Kalan Jeton</th>
                        <th className="px-3.5 py-3">Kaynak</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredDeletions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-8 text-center text-zinc-500"
                          >
                            Silinen hesap kaydı bulunamadı.
                          </td>
                        </tr>
                      ) : (
                        filteredDeletions.map((d) => (
                          <tr key={d.id} className="hover:bg-white/[0.025]">
                            <td className="px-3.5 py-3 whitespace-nowrap text-zinc-300">
                              <div>{formatDateTr(d.deletedAt)}</div>
                              <div className="text-[10px] text-zinc-500">
                                {formatRelativeTr(d.deletedAt)}
                              </div>
                            </td>
                            <td className="px-3.5 py-3">
                              <div className="font-medium text-white">
                                {d.email || d.displayName || "Anonim Misafir"}
                              </div>
                              {d.uid && (
                                <div className="font-mono text-[10px] text-zinc-500">
                                  {d.uid}
                                </div>
                              )}
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <ProviderBadge
                                provider={d.provider}
                                converted={d.wasGuestLinked}
                              />
                            </td>
                            <td className="px-3.5 py-3 text-zinc-200 tabular-nums">
                              {formatNum(d.remainingTokens)}
                            </td>
                            <td className="px-3.5 py-3 whitespace-nowrap">
                              <span
                                className={`rounded-lg border px-2 py-0.5 text-[11px] ${
                                  d.source === "log"
                                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                                    : d.source === "reregistered"
                                      ? "border-purple-500/25 bg-purple-500/10 text-purple-300"
                                      : "border-rose-500/25 bg-rose-500/10 text-rose-300"
                                }`}
                              >
                                {d.source === "log"
                                  ? "Kalıcı Log"
                                  : d.source === "reregistered"
                                    ? "Silip Geri Döndü"
                                    : "deleted_accounts"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4: PAYMENTS */}
            {activeTab === "payments" && (
              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-3.5 py-3">Tarih</th>
                      <th className="px-3.5 py-3">Kullanıcı</th>
                      <th className="px-3.5 py-3">Paket</th>
                      <th className="px-3.5 py-3">İçerik</th>
                      <th className="px-3.5 py-3">İşlem ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {stats.payments.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-zinc-500"
                        >
                          Henüz kaydedilmiş ödeme işlemi yok.
                        </td>
                      </tr>
                    ) : (
                      stats.payments.map((p) => (
                        <tr
                          key={p.transactionId}
                          className="hover:bg-white/[0.025]"
                        >
                          <td className="px-3.5 py-3 whitespace-nowrap text-zinc-300">
                            <div>{formatDateTr(p.fulfilledAt)}</div>
                            <div className="text-[10px] text-zinc-500">
                              {formatRelativeTr(p.fulfilledAt)}
                            </div>
                          </td>
                          <td className="px-3.5 py-3">
                            <div className="font-medium text-white">
                              {p.userDisplayName ||
                                p.userEmail ||
                                `${p.firebaseUid.slice(0, 12)}...`}
                            </div>
                            {p.userEmail && (
                              <div className="text-[11px] text-zinc-400">
                                {p.userEmail}
                              </div>
                            )}
                          </td>
                          <td className="px-3.5 py-3 whitespace-nowrap">
                            <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200">
                              {p.packageId}
                            </span>
                          </td>
                          <td className="px-3.5 py-3 text-zinc-200 tabular-nums">
                            {p.packageType === "vip"
                              ? `${p.vipDays} gün VIP`
                              : `+${formatNum(p.tokens)} Jeton`}
                          </td>
                          <td className="px-3.5 py-3 font-mono text-[11px] text-zinc-400">
                            {p.transactionId}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
