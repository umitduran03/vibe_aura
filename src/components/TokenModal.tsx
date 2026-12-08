"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Tv, Loader2, Check, Sparkles, Zap, Crown, Gift, Flame, Coins } from "lucide-react";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import { useAppStore } from "@/store/useAppStore";
import { auth } from "@/lib/firebase";
import { useT } from "@/hooks/useT";
import { getApiUrl } from "@/lib/api";
import { linkGuestAccount, type LinkProvider } from "@/lib/auth";
import { TOKEN_PACKAGE_AMOUNTS, VIP_PACKAGE_DAYS, buildShareUrl } from "@/lib/economy";

interface TokenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const getTokensConfig = (
  isTr: boolean,
  welcomeOfferClaimed: boolean,
  t: ReturnType<typeof useT>
) => {
  const tokenPackages = [
    ...(!welcomeOfferClaimed
      ? [
          {
            id: "token_welcome",
            name: isTr ? "Hoş Geldin Kriz Paketi" : "Welcome Crisis Pack",
            tokens: TOKEN_PACKAGE_AMOUNTS.token_welcome,
            price: "$0.99",
            icon: <Gift className="h-5 w-5" />,
            color: "#f59e0b",
            glowColor: "rgba(245,158,11,0.22)",
            popular: false,
            badge: t.tokenModalWelcomeBadge,
            badgeColor: "#ec4899",
          },
        ]
      : []),
    {
      id: "token_rookie",
      name: isTr ? "Çaylak Dedikodusu" : "Rookie Gossip",
      tokens: TOKEN_PACKAGE_AMOUNTS.token_rookie,
      price: "$0.99",
      icon: <Sparkles className="h-5 w-5" />,
      color: "#8b5cf6",
      glowColor: "rgba(139,92,246,0.15)",
      popular: false,
      badge: null as string | null,
      badgeColor: null as string | null,
    },
    {
      id: "token_chaos",
      name: isTr ? "Kaos Getiren" : "Chaos Bringer",
      tokens: TOKEN_PACKAGE_AMOUNTS.token_chaos,
      price: "$2.99",
      icon: <Zap className="h-5 w-5" />,
      color: "#ec4899",
      glowColor: "rgba(236,72,153,0.20)",
      popular: true,
      badge: null as string | null,
      badgeColor: null as string | null,
    },
    {
      id: "token_master",
      name: isTr ? "Vibe Ustası" : "Vibe Master",
      tokens: TOKEN_PACKAGE_AMOUNTS.token_master,
      price: "$7.99",
      icon: <Crown className="h-5 w-5" />,
      color: "#f59e0b",
      glowColor: "rgba(245,158,11,0.15)",
      popular: false,
      badge: null as string | null,
      badgeColor: null as string | null,
    },
  ];

  const vipPackages = [
    {
      id: "vip_24h",
      name: isTr ? "Dedikodu Pass" : "Gossip Pass",
      desc: isTr ? "✦ 24 Saat Sınırsız" : "✦ 24h Unlimited",
      price: "$1.99",
      icon: <Flame className="h-5 w-5" />,
      color: "#ec4899",
      glowColor: "rgba(236,72,153,0.22)",
      badge: t.tokenModalNoSubBadge,
      badgeColor: "#ec4899",
    },
    {
      id: "aura_vip",
      name: isTr ? "Vibe VIP" : "Vibe VIP",
      desc: isTr ? "✦ Haftalık Sınırsız" : "✦ Weekly Unlimited",
      price: "$4.99",
      icon: <Sparkles className="h-5 w-5" />,
      color: "#3b82f6",
      glowColor: "rgba(59,130,246,0.15)",
      badge: null,
      badgeColor: null,
    },
    {
      id: "mcs_monthly",
      name: isTr ? "Ana Karakter Sendromu" : "Main Character Syndrome",
      desc: isTr ? "✦ Aylık Sınırsız" : "✦ Monthly Unlimited",
      price: "$9.99",
      icon: <Zap className="h-5 w-5" />,
      color: "#10b981",
      glowColor: "rgba(16,185,129,0.25)",
      badge: isTr ? "%50 İNDİRİM" : "50% OFF",
      badgeColor: "#10b981",
    },
    {
      id: "god_mode_lifetime",
      name: isTr ? "Tanrı Modu" : "God Mode",
      desc: isTr ? "✦ Ömür Boyu (Tek Sefer)" : "✦ Lifetime (One-time)",
      price: "$49.99",
      icon: <Crown className="h-5 w-5" />,
      color: "#eab308",
      glowColor: "rgba(234,179,8,0.25)",
      badge: null,
      badgeColor: null,
    },
  ];

  return { TOKEN_PACKAGES: tokenPackages, VIP_PACKAGES: vipPackages };
};

type ModalView = "gate" | "store" | "loading" | "success";

export default function TokenModal({ isOpen, onClose }: TokenModalProps) {
  const t = useT();
  const tokenModalInitialView = useAppStore((s) => s.tokenModalInitialView);
  const tokenBalance = useAppStore((s) => s.tokenBalance);
  const [view, setView] = useState<ModalView>(tokenModalInitialView);
  const [toast, setToast] = useState<{ show: boolean; msg: string }>({ show: false, msg: "" });
  const [isNativePlatform, setIsNativePlatform] = useState(false);
  const [isNativeIOS, setIsNativeIOS] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const purchaseLockRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setView(tokenModalInitialView);
      purchaseLockRef.current = false;
    }
  }, [isOpen, tokenModalInitialView]);

  const preserveActiveFeatureForRedirect = () => {
    try {
      const s = useAppStore.getState();
      if (s.isExtrasModalOpen && s.extrasType) {
        localStorage.setItem(
          "vibecheckr_pending_feature",
          JSON.stringify({ feature: s.extrasType, ts: Date.now() })
        );
      } else if (s.analysisMode === "duo") {
        const duoFeatureMap: Record<string, string> = {
          flirt: "duo-compatibility",
          battle: "aura-battle",
          platonic: "crush-calculator",
          bff: "bff-vibe-check",
          ex: "ex-compatibility",
        };
        const mapped = duoFeatureMap[s.duoRelationType];
        if (mapped) {
          localStorage.setItem(
            "vibecheckr_pending_feature",
            JSON.stringify({ feature: mapped, ts: Date.now() })
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  };

  const triggerToast = (msg: string) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: "" }), 3500);
  };

  const locale = useAppStore((s) => s.locale);
  const isTr = locale === "tr";
  const welcomeOfferClaimed = useAppStore((s) => s.welcomeOfferClaimed);
  const isGuest = useAppStore((s) => s.isGuest);
  const userId = useAppStore((s) => s.userId);

  const { TOKEN_PACKAGES: storeTokenPackages, VIP_PACKAGES: storeVipPackages } = getTokensConfig(
    isTr,
    welcomeOfferClaimed,
    t
  );

  const [purchasedTokens, setPurchasedTokens] = useState<number | string>(0);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    const initMonetization = async () => {
      let isNative = false;
      let platform = "web";
      try {
        const { Capacitor } = await import("@capacitor/core");
        isNative = Capacitor.isNativePlatform();
        platform = Capacitor.getPlatform();
      } catch {
        isNative = false;
      }

      setIsNativePlatform(isNative);
      setIsNativeIOS(isNative && platform === "ios");

      if (!isNative) return; // Web'de boşuna initialize etme

      try {
        const [{ AdMob }, { Purchases }] = await Promise.all([
          import("@capacitor-community/admob"),
          import("@revenuecat/purchases-capacitor"),
        ]);

        // iOS'ta: App Tracking Transparency (ATT) izni iste.
        // Apple, AdMob kullanan uygulamalarda ATT pop-up'ının gösterilmesini zorunlu kılar.
        // Info.plist'te NSUserTrackingUsageDescription zaten mevcut.
        if (platform === "ios") {
          try {
            await AdMob.requestConsentInfo({
              tagForUnderAgeOfConsent: false,
            });
            await AdMob.showConsentForm();
          } catch (attErr) {
            console.warn("[ATT] Consent/Tracking authorization failed (non-blocking):", attErr);
          }
        }

        // Initialize AdMob safely
        await AdMob.initialize({
          testingDevices: [],
          initializeForTesting: process.env.NODE_ENV !== "production",
        });

        // Initialize RevenueCat depending on platform
        const rcKey = platform === "ios" ? process.env.NEXT_PUBLIC_RC_IOS_KEY : process.env.NEXT_PUBLIC_RC_ANDROID_KEY;
        if (rcKey) {
          await Purchases.configure({ apiKey: rcKey });
          if (userId) {
            await Purchases.logIn({ appUserID: userId });
          }
          const offerings = await Purchases.getOfferings();
          if (offerings.current && offerings.current.availablePackages.length > 0) {
            console.log("RevenueCat Offerings loaded:", offerings.current);
          }
        }
      } catch (e) {
        console.warn("Monetization initialization error:", e);
      }
    };
    initMonetization();
  }, [userId]);

  /* Reset on close */
  const handleClose = () => {
    hapticLight();
    onClose();
    setTimeout(() => setView("gate"), 400);
  };

  const handleWatchAd = async () => {
    hapticLight();
    if (!isNativePlatform) return;

    try {
      const [{ Capacitor }, { AdMob }] = await Promise.all([
        import("@capacitor/core"),
        import("@capacitor-community/admob"),
      ]);
      const platform = Capacitor.getPlatform();
      const adUnitId =
        platform === "ios"
          ? process.env.NEXT_PUBLIC_ADMOB_IOS_AD_UNIT
          : process.env.NEXT_PUBLIC_ADMOB_ANDROID_AD_UNIT;

      // AdMob Reward Video Akışı (Native Only)
      await AdMob.prepareRewardVideoAd({ adId: adUnitId || "test" });
      await AdMob.showRewardVideoAd();

      if (userId) {
        const idToken = await auth.currentUser?.getIdToken();
        const res = await fetch(getApiUrl("/api/reward-token"), {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
          body: JSON.stringify({ amount: 1, source: "admob" }),
        });
        const data = await res.json().catch(() => ({}));
        if (typeof data?.balance === "number") {
          useAppStore.getState().setTokenBalance(data.balance);
        }
      }

      triggerToast(t.toastAdLoading);
    } catch (e) {
      console.warn("AdMob Reward failed/skipped:", e);
      triggerToast(t.toastAdLoading);
    }
  };

  const handleInviteFriend = async () => {
    hapticLight();
    const shareUrl = buildShareUrl(userId);
    const shareText = isTr
      ? `VibeCheckr'da yapay zeka auramı okudu 👀 Bu linkten Google ile giriş yap, ikimize de +5 Jeton gelsin: ${shareUrl}`
      : `AI just read my aura on VibeCheckr 👀 Sign in with Google from my link & we both get +5 Tokens: ${shareUrl}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "VibeCheckr.",
          text: shareText,
          url: shareUrl,
        });
        triggerToast(t.inviteCopiedToast);
        return;
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      triggerToast(t.inviteCopiedToast);
    } catch {
      triggerToast(shareUrl);
    }
  };

  const handleLinkAccount = async (provider: LinkProvider) => {
    if (isLinking) return;
    hapticMedium();
    setIsLinking(true);
    preserveActiveFeatureForRedirect();
    try {
      const result = await linkGuestAccount(provider);
      if (result.status === "linked") {
        useAppStore.getState().setIsGuest(false);
        if (auth.currentUser?.displayName) {
          useAppStore.getState().setDisplayName(auth.currentUser.displayName);
        }
        if (auth.currentUser?.photoURL) {
          useAppStore.getState().setProfilePhotoUrl(auth.currentUser.photoURL);
        }
        triggerToast(result.awarded > 0 ? t.settingsLinkRewardSuccess : t.settingsLinkSuccessNoBonus);
      } else if (result.status === "switched") {
        useAppStore.getState().setIsGuest(false);
        if (auth.currentUser?.displayName) {
          useAppStore.getState().setDisplayName(auth.currentUser.displayName);
        }
        if (auth.currentUser?.photoURL) {
          useAppStore.getState().setProfilePhotoUrl(auth.currentUser.photoURL);
        }
        triggerToast(t.settingsLinkSwitchedNotice);
      }
    } catch (err: unknown) {
      console.error("[TokenModal] Guest link failed:", err);
      triggerToast(t.onboardingGenericError);
    } finally {
      setIsLinking(false);
    }
  };

  const handleRestorePurchases = async () => {
    if (isRestoring) return;
    hapticLight();

    if (!isNativePlatform) {
      triggerToast(t.tokenModalRestoreError);
      return;
    }

    setIsRestoring(true);
    try {
      const { Purchases } = await import("@revenuecat/purchases-capacitor");
      const result = await Purchases.restorePurchases();
      const activeEntitlements = Object.keys(result.customerInfo.entitlements.active ?? {});
      if (activeEntitlements.length > 0) {
        triggerToast(t.tokenModalRestoreSuccess);
      } else {
        triggerToast(t.tokenModalRestoreEmpty);
      }
    } catch (err) {
      console.warn("[RestorePurchases] Error:", err);
      triggerToast(t.tokenModalRestoreError);
    } finally {
      setIsRestoring(false);
    }
  };

  const handlePurchase = async (pkg: {
    id: string;
    tokens?: number;
    rcPackage?: Parameters<typeof import("@revenuecat/purchases-capacitor").Purchases.purchasePackage>[0]["aPackage"];
  }) => {
    if (purchaseLockRef.current || view === "loading") return;
    purchaseLockRef.current = true;
    hapticMedium();
    setPurchasedTokens(pkg.tokens || (isTr ? "Sınırsız VIP ✦" : "Unlimited VIP ✦"));
    setView("loading");

    try {
      let isNative = false;
      try {
        const { Capacitor } = await import("@capacitor/core");
        isNative = Capacitor.isNativePlatform();
      } catch {
        isNative = false;
      }

      if (isNative && pkg.rcPackage) {
        // ─── Native: RevenueCat Flow ────────────────────────────────
        const { Purchases } = await import("@revenuecat/purchases-capacitor");
        await Purchases.purchasePackage({ aPackage: pkg.rcPackage });

        const idToken = await auth.currentUser?.getIdToken();
        if (userId && pkg.tokens) {
          const res = await fetch(getApiUrl("/api/reward-token"), {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ amount: pkg.tokens, source: "revenuecat", packageId: pkg.id }),
          });
          const resData = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(resData?.error || "Failed to credit tokens");
          }
          if (typeof resData?.balance === "number") {
            useAppStore.getState().setTokenBalance(resData.balance);
          } else {
            useAppStore.getState().setTokenBalance(useAppStore.getState().tokenBalance + pkg.tokens);
          }
          if (pkg.id === "token_welcome") {
            useAppStore.getState().setWelcomeOfferClaimed(true);
          }
        } else if (userId && VIP_PACKAGE_DAYS[pkg.id]) {
          const res = await fetch(getApiUrl("/api/purchase-vip"), {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ vipPackageId: pkg.id }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data?.error || "Failed to activate VIP");
          }
          if (data.vipExpiry) {
            useAppStore.getState().setVipExpiry(data.vipExpiry);
          }
        }
      } else {
        // ─── Web: Polar Checkout Flow ────────────────────────────────
        const idToken = await auth.currentUser?.getIdToken();
        if (!idToken) {
          triggerToast(t.toastSignIn);
          purchaseLockRef.current = false;
          setView("store");
          return;
        }

        preserveActiveFeatureForRedirect();
        const res = await fetch(getApiUrl("/api/polar/checkout"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ packageId: pkg.id, locale }),
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
          return;
        } else {
          triggerToast(data?.error || t.tokenModalCheckoutError);
          purchaseLockRef.current = false;
          setView("store");
          return;
        }
      }
    } catch (err: unknown) {
      console.error("[Purchase] Error:", err);
      const errMsg = err instanceof Error ? err.message : "";
      triggerToast(errMsg || t.tokenModalCheckoutError);
      purchaseLockRef.current = false;
      setView("store");
      return;
    }

    purchaseLockRef.current = false;
    setView("success");

    setTimeout(() => {
      onClose();
      setTimeout(() => setView("gate"), 400);
    }, 2000);
  };

  const renderGuestLinkCard = (compact: boolean) => {
    if (!isGuest) return null;
    return (
      <div
        className={`${compact ? "mb-4 p-3.5" : "mt-3 p-4"} rounded-2xl text-left border`}
        style={{
          background: "linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(236,72,153,0.14) 100%)",
          borderColor: "rgba(236,72,153,0.35)",
        }}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <p className="text-[13px] font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-pink-400 shrink-0" />
              {t.settingsLinkGoogleTitle}
            </p>
            <p className="text-[11px] text-white/70 mt-0.5 leading-snug">
              {t.settingsLinkGoogleSub}
            </p>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/40">
            {t.settingsLinkGoogleBadge}
          </span>
        </div>

        <button
          onClick={() => handleLinkAccount("google")}
          disabled={isLinking}
          className="w-full mt-1.5 py-2.5 px-3 rounded-xl text-[12px] font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95 disabled:opacity-60"
          style={{
            background: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
            boxShadow: "0 0 16px rgba(139,92,246,0.35)",
          }}
        >
          {isLinking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.onboardingConnecting}
            </>
          ) : (
            <>
              <svg className="h-4 w-4 bg-white rounded-full p-[1.5px] shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              {t.settingsLinkGoogleBtn}
            </>
          )}
        </button>

        {isNativeIOS && (
          <button
            onClick={() => handleLinkAccount("apple")}
            disabled={isLinking}
            className="w-full mt-2 py-2.5 px-3 rounded-xl text-[12px] font-bold text-white flex items-center justify-center gap-2 cursor-pointer bg-white/10 border border-white/15 active:scale-95 disabled:opacity-60"
          >
            <svg className="h-4 w-4 fill-white shrink-0" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.1 2.48-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91 1.65.17 2.47.81 3.01 1.59-4.32 1.51-3.61 7.33.68 9.07zM13 3.5c.73-.89 1.22-2.13 1.08-3.38-1.08.04-2.39.71-3.16 1.61-.69.79-1.3 2.05-1.14 3.26 1.2.1 2.43-.59 3.22-1.5z"/>
            </svg>
            {t.settingsLinkAppleBtn}
          </button>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal Container */}
          <motion.div
            className="fixed inset-0 z-[110] flex items-center justify-center px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={`relative w-full ${view === "store" ? "max-w-[400px] md:max-w-2xl" : "max-w-[390px] sm:max-w-md"} surface-modal rounded-3xl overflow-hidden`}
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 30 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* ── Top Bar ── */}
              <div className="flex items-center justify-between px-6 pt-5 pb-0">
                {isNativePlatform ? (
                  <motion.button
                    onClick={handleWatchAd}
                    whileTap={{ scale: 0.9 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-text-secondary hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <Tv className="h-3.5 w-3.5" />
                    {t.tokenModalWatchToEarn}
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={handleInviteFriend}
                    whileTap={{ scale: 0.9 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-[11px] font-semibold text-amber-200 hover:text-white hover:bg-amber-400/20 transition-all cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5 text-amber-300" />
                    {t.inviteBtn}
                  </motion.button>
                )}

                {/* Close */}
                <motion.button
                  onClick={handleClose}
                  whileTap={{ scale: 0.85 }}
                  className="p-1.5 rounded-full bg-white/5 border border-white/10 text-text-secondary hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Decorative glow */}
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full bg-accent/15 blur-[60px] pointer-events-none" />

              {/* ── Content Area ── */}
              <div className="relative px-6 pt-4 pb-6 max-h-[80vh] overflow-y-auto [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
                <AnimatePresence mode="wait">
                  {/* ═══════ GATE VIEW ═══════ */}
                  {view === "gate" && (
                    <motion.div
                      key="gate"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="text-center"
                    >
                      <motion.div
                        className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-amber-400/15 border border-amber-400/30 shadow-[0_0_28px_rgba(245,158,11,0.2)]"
                        animate={{ scale: [1, 1.06, 1] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Coins className="w-8 h-8 text-amber-300" />
                      </motion.div>

                      <h2 className="text-[22px] font-bold text-foreground mb-2 tracking-tight">
                        {tokenBalance === 0 ? t.tokenModalOut : t.tokenModalNeedMore}
                      </h2>
                      {tokenBalance > 0 && (
                        <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-semibold text-purple-200/90 mb-2">
                          {t.tokenModalBalanceHint.replace("{balance}", String(tokenBalance))}
                        </div>
                      )}
                      <p className="text-[14px] leading-relaxed text-text-secondary mb-6">
                        {t.tokenModalRefillDesc}
                      </p>

                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => { hapticMedium(); setView("store"); }}
                        className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-[15px] font-bold text-white cursor-pointer transition-transform duration-200 border border-white/20"
                        style={{
                          background: "linear-gradient(135deg, #c084fc, #8b5cf6)",
                          boxShadow: "0 0 30px rgba(192,132,252,0.25)",
                        }}
                      >
                        <Sparkles className="h-5 w-5" />
                        {t.tokenModalGetTokens}
                      </motion.button>

                      {isGuest ? (
                        renderGuestLinkCard(false)
                      ) : (
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={handleInviteFriend}
                          className="mt-3 w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-[13px] font-semibold text-amber-200 bg-amber-400/10 border border-amber-400/25 hover:bg-amber-400/15 transition-colors cursor-pointer"
                        >
                          <Gift className="h-4 w-4 text-amber-300" />
                          {t.inviteTitle}
                        </motion.button>
                      )}
                    </motion.div>
                  )}

                  {/* ═══════ STORE VIEW ═══════ */}
                  {view === "store" && (
                    <motion.div
                      key="store"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h2 className="text-center text-[16px] font-bold text-foreground mb-0.5 tracking-tight">
                        {t.tokenModalPackages}
                      </h2>
                      <p className="text-center text-[11px] text-text-secondary/60 mb-3.5">
                        {t.tokenModalChooseDesc}
                      </p>

                      {renderGuestLinkCard(true)}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {storeTokenPackages.map((pkg) => {
                          const hasBadge = !!pkg.badge || pkg.popular;
                          const badgeLabel = pkg.badge || t.tokenModalPopular;
                          const badgeCol = pkg.badgeColor || pkg.color;
                          return (
                            <motion.button
                              key={pkg.id}
                              whileTap={{ scale: 0.97 }}
                              whileHover={{ scale: 1.01 }}
                              onClick={() => handlePurchase(pkg)}
                              className="relative w-full flex items-center gap-3 p-3 rounded-[14px] border transition-all duration-300 cursor-pointer text-left group"
                              style={{
                                background: hasBadge
                                  ? `linear-gradient(135deg, ${pkg.glowColor}, rgba(15,15,22,0.6))`
                                  : "rgba(255,255,255,0.03)",
                                borderColor: hasBadge
                                  ? `${pkg.color}40`
                                  : "rgba(255,255,255,0.08)",
                                boxShadow: hasBadge
                                  ? `0 0 20px ${pkg.glowColor}`
                                  : "none",
                              }}
                            >
                              {/* Badge */}
                              {hasBadge && (
                                <div
                                  className="absolute -top-2.5 -right-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-white"
                                  style={{
                                    background: `linear-gradient(135deg, ${badgeCol}, ${badgeCol}cc)`,
                                    boxShadow: `0 2px 10px ${pkg.glowColor}`,
                                  }}
                                >
                                  {badgeLabel}
                                </div>
                              )}

                              {/* Icon */}
                              <div
                                className="flex-shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center transition-transform group-hover:scale-110"
                                style={{
                                  background: `${pkg.color}15`,
                                  color: pkg.color,
                                }}
                              >
                                {pkg.icon}
                              </div>

                              {/* Info */}
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-bold text-foreground truncate">
                                  {pkg.name}
                                </p>
                                <p className="text-[11px] text-text-secondary/70 mt-0.5">
                                  {t.tokenModalTokensLabel.replace("{count}", pkg.tokens.toString())}
                                </p>
                              </div>

                              {/* Price */}
                              <div
                                className="flex-shrink-0 px-3 py-1.5 rounded-[10px] text-[12px] font-bold text-white border transition-all"
                                style={{
                                  background: `${pkg.color}15`,
                                  borderColor: `${pkg.color}30`,
                                }}
                              >
                                {pkg.price}
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>

                      {/* VIP Section Divider */}
                      <div className="flex items-center gap-3 my-4 opacity-80">
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-text-secondary/30"></div>
                        <p className="text-[10px] font-bold text-text-secondary tracking-widest uppercase">{t.tokenModalVipPass}</p>
                        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-text-secondary/30"></div>
                      </div>

                      {/* VIP Packages */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {storeVipPackages.map((pkg) => (
                          <motion.button
                            key={pkg.id}
                            whileTap={{ scale: 0.97 }}
                            whileHover={{ scale: 1.01 }}
                            onClick={() => handlePurchase(pkg)}
                            className="relative w-full flex items-center gap-3 p-3 rounded-[14px] border transition-all duration-300 cursor-pointer text-left group"
                            style={{
                              background: pkg.badge
                                ? `linear-gradient(135deg, ${pkg.glowColor}, rgba(15,15,22,0.6))`
                                : "rgba(255,255,255,0.03)",
                              borderColor: pkg.badge
                                ? `${pkg.color}40`
                                : "rgba(255,255,255,0.08)",
                              boxShadow: pkg.badge ? `0 0 20px ${pkg.glowColor}` : "none",
                            }}
                          >
                            {/* Neon Badge */}
                            {pkg.badge && (
                              <div
                                className="absolute -top-2.5 -right-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-white"
                                style={{
                                  background: `linear-gradient(135deg, ${pkg.badgeColor}, ${pkg.badgeColor}cc)`,
                                  boxShadow: `0 2px 10px ${pkg.badgeColor}80`,
                                }}
                              >
                                {pkg.badge}
                              </div>
                            )}

                            {/* Icon */}
                            <div
                              className="flex-shrink-0 w-10 h-10 rounded-[10px] flex items-center justify-center transition-transform group-hover:scale-110"
                              style={{
                                background: `${pkg.color}15`,
                                color: pkg.color,
                              }}
                            >
                              {pkg.icon}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-bold text-foreground truncate">
                                {pkg.name}
                              </p>
                              <p className="text-[11px] text-text-secondary/70 mt-0.5">
                                {pkg.desc}
                              </p>
                            </div>

                            {/* Price */}
                            <div
                              className="flex-shrink-0 px-3 py-1.5 rounded-[10px] text-[12px] font-bold text-white border transition-all"
                              style={{
                                background: `${pkg.color}15`,
                                borderColor: `${pkg.color}30`,
                              }}
                            >
                              {pkg.price}
                            </div>
                          </motion.button>
                        ))}
                      </div>

                      {/* Geri butonu */}
                      <motion.button
                        onClick={() => { hapticLight(); setView("gate"); }}
                        className="mt-4 w-full text-center text-[12px] text-text-secondary/40 hover:text-text-secondary transition-colors cursor-pointer"
                        whileTap={{ scale: 0.95 }}
                      >
                        {t.tokenModalGoBack}
                      </motion.button>

                      {/* Restore Purchases — Apple Guideline 3.1.1 zorunlu */}
                      {isNativePlatform && (
                        <motion.button
                          onClick={handleRestorePurchases}
                          disabled={isRestoring}
                          className="mt-2 w-full text-center text-[11px] text-text-secondary/30 hover:text-text-secondary/60 transition-colors cursor-pointer disabled:opacity-40 underline underline-offset-2"
                          whileTap={!isRestoring ? { scale: 0.95 } : {}}
                        >
                          {isRestoring ? t.tokenModalRestoring : t.tokenModalRestorePurchases}
                        </motion.button>
                      )}

                      {/* Legal links — Apple Guideline 3.1.2 zorunlu */}
                      <div className="mt-4 flex items-center justify-center gap-3 text-[11px] text-white/45">
                        <a href={`/${locale}/privacy`} className="hover:text-white/75 transition-colors underline underline-offset-2">Privacy Policy</a>
                        <span>·</span>
                        <a href={`/${locale}/terms`} className="hover:text-white/75 transition-colors underline underline-offset-2">Terms of Service</a>
                      </div>
                    </motion.div>
                  )}

                  {/* ═══════ LOADING VIEW ═══════ */}
                  {view === "loading" && (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center justify-center py-10"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Loader2 className="h-10 w-10 text-accent" />
                      </motion.div>
                      <p className="mt-4 text-[14px] font-semibold text-foreground">
                        {t.tokenModalProcessing}
                      </p>
                      <p className="mt-1 text-[12px] text-text-secondary/50">
                        {t.tokenModalSecureConn}
                      </p>
                    </motion.div>
                  )}

                  {/* ═══════ SUCCESS VIEW ═══════ */}
                  {view === "success" && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className="flex flex-col items-center justify-center py-10"
                    >
                      <motion.div
                        className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                        style={{
                          background: "linear-gradient(135deg, #22c55e, #16a34a)",
                          boxShadow: "0 0 40px rgba(34,197,94,0.3)",
                        }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
                      >
                        <Check className="h-8 w-8 text-white" strokeWidth={3} />
                      </motion.div>

                      <motion.p
                        className="text-[18px] font-bold text-foreground"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        {t.tokenModalSuccess}
                      </motion.p>
                      <motion.p
                        className="mt-1 text-[13px] text-text-secondary"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                      >
                        {typeof purchasedTokens === "number"
                          ? t.tokenModalAdded.replace("{count}", purchasedTokens.toString())
                          : t.tokenModalActivated.replace("{count}", purchasedTokens.toString())}
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Entertainment Badge */}
              <div className="w-full text-center pb-3 opacity-20">
                <span className="text-[9px] text-white select-none">
                  {t.tokenModalEntertainmentOnly}
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* Toast notification */}
          <AnimatePresence>
            {toast.show && (
              <motion.div
                className="fixed bottom-8 left-1/2 z-[120] -translate-x-1/2 px-5 py-3 rounded-2xl text-[13px] font-medium text-white/90 border border-white/10 backdrop-blur-xl pointer-events-none text-center min-w-[280px] max-w-[90vw]"
                style={{
                  background: "linear-gradient(135deg, rgba(30,30,40,0.95), rgba(20,20,30,0.98))",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                }}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                {toast.msg}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}
