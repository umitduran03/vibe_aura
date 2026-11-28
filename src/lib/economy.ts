// ============================================
// VibeCheckr — Shared Token Economy Constants
// ============================================
// Pure TypeScript module (client + server safe, no server-only imports).

export const GUEST_INITIAL_TOKENS = 4;
export const AUTH_INITIAL_TOKENS = 10;
export const GUEST_LINK_REWARD_TOKENS = 6;

export const SOLO_TOKEN_COST = 1;
export const DUO_TOKEN_COST = 2;

export const EXTRAS_TOKEN_COSTS: Record<string, number> = {
  "rizz-architect": 2,
  "mood-reset": 2,
  "toxic-ex": 3,
  situationship: 3,
  "profile-autopsy": 4,
  "delulu-check": 5,
};

export function getAnalysisTokenCost(mode: string, extrasType?: string | null): number {
  if (mode === "duo") return DUO_TOKEN_COST;
  if (mode === "extras") {
    return extrasType && EXTRAS_TOKEN_COSTS[extrasType] ? EXTRAS_TOKEN_COSTS[extrasType] : 3;
  }
  return SOLO_TOKEN_COST;
}

// ─── Streak Milestone Rewards (aligned with VIBE_RANKS minDays) ───
export const STREAK_MILESTONE_REWARDS: Record<number, number> = {
  3: 3,
  7: 8,
  15: 15,
  30: 30,
  70: 50,
};

export const STREAK_MILESTONE_DAYS = [3, 7, 15, 30, 70] as const;

// ─── Store Package Maps ───
export const TOKEN_PACKAGE_AMOUNTS: Record<string, number> = {
  token_welcome: 25,
  token_rookie: 10,
  token_chaos: 50,
  token_master: 150,
};

export const VIP_PACKAGE_DAYS: Record<string, number> = {
  vip_24h: 1,
  aura_vip: 7,
  mcs_monthly: 30,
  god_mode_lifetime: 36500,
};

// ─── Referral (?ref=uid) Helpers ───
export const REFERRAL_REWARD_TOKENS = 5;
export const PENDING_REFERRAL_KEY = "vibecheckr_pending_ref";
export const REFERRAL_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function captureReferralFromUrl(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref")?.trim();
    if (!ref) return;

    if (ref.length >= 10 && ref.length <= 64 && !readPendingReferral()) {
      localStorage.setItem(PENDING_REFERRAL_KEY, JSON.stringify({ ref, ts: Date.now() }));
    }

    params.delete("ref");
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, document.title, nextUrl);
  } catch {
    // ignore storage or history errors
  }
}

export function readPendingReferral(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PENDING_REFERRAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed?.ref ||
      typeof parsed.ref !== "string" ||
      typeof parsed.ts !== "number" ||
      parsed.ref.length < 10 ||
      parsed.ref.length > 64
    ) {
      localStorage.removeItem(PENDING_REFERRAL_KEY);
      return null;
    }
    if (Date.now() - parsed.ts > REFERRAL_TTL_MS) {
      localStorage.removeItem(PENDING_REFERRAL_KEY);
      return null;
    }
    return parsed.ref;
  } catch {
    return null;
  }
}

export function clearPendingReferral(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PENDING_REFERRAL_KEY);
  } catch {
    // ignore storage errors
  }
}

export function buildShareUrl(userId?: string | null): string {
  if (userId) {
    return `https://thevibecheckr.com?ref=${encodeURIComponent(userId)}`;
  }
  return "https://thevibecheckr.com";
}
