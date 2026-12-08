"use client";

import { useState, useEffect, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Sparkles, ExternalLink, Loader2, ArrowRight, UserRound, ChevronDown, ShieldCheck, Cpu, CreditCard, SlidersHorizontal, Upload } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { signInWithGoogle, signInWithApple, signInAsGuest, acceptTerms } from "@/lib/auth";
import { hapticLight, hapticMedium, hapticHeavy } from "@/lib/haptics";
import Image from "next/image";
import Link from "next/link";

import { useT } from "@/hooks/useT";

type OnboardingView = "landing" | "terms" | "login";

export default function OnboardingScreen() {
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const t = useT();

  const setIsConnecting = useAppStore((s) => s.setIsConnecting);
  const setScreen = useAppStore((s) => s.setScreen);
  const userId = useAppStore((s) => s.userId);
  const isAuthSettling = useAppStore((s) => s.isAuthSettling);
  const hasAcceptedTerms = useAppStore((s) => s.hasAcceptedTerms);
  const setHasAcceptedTerms = useAppStore((s) => s.setHasAcceptedTerms);

  const [view, setView] = useState<OnboardingView>("landing");
  const [hasConsented, setHasConsented] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isAppleLoggingIn, setIsAppleLoggingIn] = useState(false);
  const [isGuestLoggingIn, setIsGuestLoggingIn] = useState(false);
  const [isSwitchingLocale, setIsSwitchingLocale] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasPendingFeature, setHasPendingFeature] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isNativeIOS, setIsNativeIOS] = useState(false);
  const [isNativeApp, setIsNativeApp] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const urlFeature = new URLSearchParams(window.location.search).get("feature");
      if (urlFeature) {
        setHasPendingFeature(true);
        return;
      }
      const raw = localStorage.getItem("vibecheckr_pending_feature");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.feature && typeof parsed?.ts === "number" && Date.now() - parsed.ts <= 15 * 60 * 1000) {
          setHasPendingFeature(true);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Detect native mobile platforms (Capacitor) & iOS for Apple Sign-In requirement
  useEffect(() => {
    import("@capacitor/core").then(({ Capacitor }) => {
      if (Capacitor.isNativePlatform()) {
        setIsNativeApp(true);
        if (Capacitor.getPlatform() === "ios") {
          setIsNativeIOS(true);
        }
      }
    }).catch(() => {});
  }, []);

  // User logged in + terms accepted → go to wizard
  useEffect(() => {
    if (mounted && userId && hasAcceptedTerms === true) {
      setScreen("wizard");
    }
  }, [mounted, userId, hasAcceptedTerms, setScreen]);

  // User logged in but terms NOT accepted → show terms
  useEffect(() => {
    if (mounted && userId && hasAcceptedTerms === false) {
      setView("terms");
    }
  }, [mounted, userId, hasAcceptedTerms]);

  const handleGoogleLogin = useCallback(async () => {
    if (isLoggingIn) return;
    hapticMedium();
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      if (view === "terms" && hasConsented) {
        localStorage.setItem("pending_terms_accept", "true");
      }
      await signInWithGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      console.error("[Onboarding] Login failed:", err);
      localStorage.removeItem("pending_terms_accept");
      setLoginError(code === "auth/unauthorized-domain"
        ? t.onboardingDomainError
        : t.onboardingGenericError);
      setIsLoggingIn(false);
    }
  }, [isLoggingIn, view, hasConsented, t.onboardingDomainError, t.onboardingGenericError]);

  const handleAppleLogin = useCallback(async () => {
    if (isAppleLoggingIn) return;
    hapticMedium();
    setIsAppleLoggingIn(true);
    setLoginError(null);
    try {
      if (view === "terms" && hasConsented) {
        localStorage.setItem("pending_terms_accept", "true");
      }
      await signInWithApple();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      console.error("[Onboarding] Apple login failed:", err);
      localStorage.removeItem("pending_terms_accept");
      setLoginError(code === "auth/unauthorized-domain"
        ? t.onboardingDomainError
        : t.onboardingGenericError);
      setIsAppleLoggingIn(false);
    }
  }, [isAppleLoggingIn, view, hasConsented, t.onboardingDomainError, t.onboardingGenericError]);

  const handleGuestLogin = useCallback(async () => {
    if (isGuestLoggingIn || isLoggingIn || isAppleLoggingIn || !hasConsented) return;
    hapticMedium();
    setIsGuestLoggingIn(true);
    setIsConnecting(true);
    setLoginError(null);
    try {
      localStorage.setItem("pending_terms_accept", "true");
      await signInAsGuest();
    } catch (err: unknown) {
      console.error("[Onboarding] Guest login failed:", err);
      localStorage.removeItem("pending_terms_accept");
      setLoginError(t.onboardingGenericError);
      setIsGuestLoggingIn(false);
    } finally {
      setIsConnecting(false);
    }
  }, [isGuestLoggingIn, isLoggingIn, isAppleLoggingIn, hasConsented, setIsConnecting, t.onboardingGenericError]);

  const handleAcceptTerms = useCallback(async () => {
    if (!hasConsented || !userId) return;
    hapticHeavy();
    try {
      await acceptTerms(userId);
      setHasAcceptedTerms(true);
    } catch (err) {
      console.error("[Onboarding] Terms accept failed:", err);
    }
  }, [hasConsented, userId, setHasAcceptedTerms]);

  if (!mounted) return null;

  // Auth settling veya Firestore'dan sözleşme bilgisi beklenirken → loading screen
  // hasAcceptedTerms null = henüz Firestore'dan gelmedi, undefined = hiç set edilmedi
  // Her iki durumda da userId varsa loader göster, login ekranını asla gösterme
  if (isAuthSettling || (userId && hasAcceptedTerms == null)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-transparent w-full overflow-hidden relative">
        <m.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="flex flex-col items-center gap-4 z-10"
        >
          <Loader2 className="w-8 h-8 text-white/40 animate-spin" />
          <p className="text-[13px] text-white/30 tracking-wide font-medium">{t.onboardingWait}</p>
        </m.div>
        
      {/* Background subtle atmospheric glow */}
      </div>
    );
  }

  // Already logged in + terms accepted → null (useEffect handles redirect)
  if (userId && hasAcceptedTerms === true) return null;

  return (
    <div className={`min-h-dvh flex flex-col items-center ${view === "landing" ? "justify-between" : "justify-center"} px-4 py-2 sm:py-3 lg:py-4 bg-transparent w-full overflow-x-clip relative`}>
      <AnimatePresence mode="wait">
        {/* ═══ LANDING VIEW ═══ */}
        {view === "landing" && (
          <m.div
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full z-10 flex flex-1 flex-col lg:grid lg:grid-cols-12 lg:gap-8 xl:gap-12 items-center justify-center py-1 sm:py-2 lg:py-0 lg:px-6"
          >
            {/* Desktop Left Column — Editorial Hero & 3-Step Guide */}
            <div className="hidden lg:flex lg:col-span-7 flex-col items-start text-left space-y-3.5 xl:space-y-4 pr-2">
              <div className="inline-flex items-center">
                <Image
                  src="/vibecheckr-markalogo.png"
                  alt="VibeCheckr"
                  width={165}
                  height={120}
                  priority
                  unoptimized
                  className="object-contain h-auto w-[148px] xl:w-[165px]"
                />
              </div>

              <h1 className="font-display text-[28px] xl:text-[36px] font-bold leading-[1.14] text-white tracking-tight max-w-xl">
                {locale === "tr" ? (
                  <>
                    Auranı ölç, uyumunu gör,{" "}
                    <span className="bg-gradient-to-r from-purple-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                      mesajların arkasındaki gerçeği yakala.
                    </span>
                  </>
                ) : (
                  <>
                    Read your aura, test your chemistry,{" "}
                    <span className="bg-gradient-to-r from-purple-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                      decode every signal.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm xl:text-[15px] text-white/60 leading-relaxed max-w-lg">
                {locale === "tr"
                  ? "Ücretsiz misafir girişiyle saniyeler içinde başla — hesap zorunluluğu yok."
                  : "Start in seconds as a guest — no account required."}
              </p>

              {/* 3-Step Guide Card */}
              <div className="rounded-2xl bg-white/[0.025] border border-white/[0.08] divide-y divide-white/[0.06] w-full max-w-xl">
                {[
                  {
                    step: "01",
                    Icon: SlidersHorizontal,
                    tint: "text-purple-300 bg-purple-500/15 border-purple-500/25",
                    title: locale === "tr" ? "Modunu seç" : "Pick your mode",
                    desc:
                      locale === "tr"
                        ? "Bireysel Aura & Roast, İkili Uyum / Aura Savaşı veya Kriz Merkezi (Delulu Check, Mesaj Gurusu, Profil Otopsisi)."
                        : "Solo Aura & Roast, 2-Photo Duo Match / Aura Battle, or Crisis Center (Delulu Check, Reply Guru, Profile Autopsy).",
                  },
                  {
                    step: "02",
                    Icon: Upload,
                    tint: "text-pink-300 bg-pink-500/15 border-pink-500/25",
                    title: locale === "tr" ? "Fotoğrafını veya mesajını ekle" : "Drop a selfie or chat",
                    desc:
                      locale === "tr"
                        ? "Selfie'ni ya da sohbet ekran görüntünü yükle. Görseller anlık analiz edilir, asla kaydedilmez."
                        : "Upload a selfie or confusing chat screenshot. Images are processed in memory and deleted instantly.",
                  },
                  {
                    step: "03",
                    Icon: Sparkles,
                    tint: "text-cyan-300 bg-cyan-500/15 border-cyan-500/25",
                    title: locale === "tr" ? "Skorunu ve Story kartını al" : "Get your score & Story card",
                    desc:
                      locale === "tr"
                        ? "0–100 aura puanı, keskin yapay zeka yorumu ve tek tıkla indirip paylaşabileceğin hikâye kartı hazır."
                        : "Receive your 0–100 score, honest AI breakdown, and a ready-to-share Story card in seconds.",
                  },
                ].map((item) => {
                  const StepIcon = item.Icon;
                  return (
                    <div key={item.step} className="flex items-start gap-3.5 px-4 py-2.5 xl:py-3">
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${item.tint}`}>
                        <StepIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold tracking-widest text-white/40">{item.step}</span>
                          <p className="text-sm font-bold text-white leading-snug">{item.title}</p>
                        </div>
                        <p className="text-xs text-white/60 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile/Tablet Centered Flow + Desktop Right Auth Card */}
            <div className="w-full max-w-sm sm:max-w-md md:max-w-lg mx-auto lg:max-w-none lg:col-span-5 flex flex-col items-center">
              {/* Mobile & Tablet Header (logo + crisp 1-line subtitle, no glow smudge) */}
              <div className="flex lg:hidden flex-col items-center text-center mb-2.5 sm:mb-4">
                <m.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="mb-2 sm:mb-2.5"
                >
                  <Image
                    src="/vibecheckr-markalogo.png"
                    alt="VibeCheckr"
                    width={162}
                    height={118}
                    priority
                    unoptimized
                    className="object-contain h-auto w-[148px] sm:w-[162px]"
                  />
                </m.div>
                <p className="text-xs sm:text-sm text-white/70 max-w-xs sm:max-w-sm leading-relaxed">
                  {locale === "tr"
                    ? "Auranı ölç, uyumunu gör, mesajların arkasındaki gerçeği yakala."
                    : "Read your aura, test your chemistry, decode every signal."}
                </p>
              </div>

              {/* Clean Auth Card */}
              <div className="w-full glass-panel rounded-3xl p-4 sm:p-6 lg:p-6 xl:p-7 flex flex-col items-center">
                <div className="flex flex-col items-center text-center mb-3 sm:mb-4">
                  <span className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-[11px] font-bold uppercase tracking-widest text-purple-200 mb-2.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                    {locale === "tr" ? "Hemen Başla" : "Instant Access"}
                  </span>
                  <h2 className="font-display text-lg lg:text-2xl font-bold text-white">
                    {locale === "tr" ? "Vibe'ını Keşfet" : "Check Your Vibe"}
                  </h2>
                  <p className="text-xs text-white/60 mt-1">
                    {locale === "tr"
                      ? "Misafir ile 4 · Google ile 10 ücretsiz jeton"
                      : "4 free tokens as Guest · 10 with Google"}
                  </p>
                </div>

                {hasPendingFeature && (
                  <div
                    className="w-full mb-4 px-4 py-3 rounded-2xl text-center text-[13px] font-medium text-purple-100/95 leading-snug"
                    style={{
                      background: "linear-gradient(135deg, rgba(139,92,246,0.16) 0%, rgba(236,72,153,0.12) 100%)",
                      border: "1px solid rgba(139,92,246,0.32)",
                    }}
                  >
                    {t.onboardingFeatureLoginNotice}
                  </div>
                )}

                {/* Sign Up Button */}
                <m.button
                  onClick={() => { hapticMedium(); setView("terms"); }}
                  className="w-full py-2.5 sm:py-3.5 rounded-2xl text-[15px] font-bold text-white mb-2 sm:mb-2.5 flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    background: "linear-gradient(135deg, var(--mood-primary, #8b5cf6) 0%, var(--mood-secondary, #ec4899) 100%)",
                    boxShadow: "0 10px 28px -6px rgba(139,92,246,0.45)",
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {t.onboardingSignUp} <ArrowRight className="w-4 h-4" />
                </m.button>

                {/* Log In Button */}
                <m.button
                  onClick={() => { hapticLight(); setView("login"); }}
                  className="w-full py-2.5 sm:py-3.5 rounded-2xl text-[15px] font-semibold text-white/85 hover:text-white flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {t.onboardingLogIn}
                </m.button>

                {/* Guest Button on Landing → opens Terms */}
                <m.button
                  onClick={() => { hapticLight(); setView("terms"); }}
                  className="w-full py-2.5 sm:py-3 mt-1.5 sm:mt-2 rounded-2xl text-[14px] font-medium text-white/70 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <UserRound className="w-4 h-4 text-purple-400" />
                  {t.onboardingGuestBtn}
                </m.button>

                {/* Language Toggle */}
                <div className="flex items-center justify-center gap-2 mt-3 sm:mt-4">
                  {(["en", "tr"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      disabled={isSwitchingLocale}
                      onClick={() => {
                        if (isSwitchingLocale || locale === lang) return;
                        setIsSwitchingLocale(true);
                        hapticLight();
                        setLocale(lang);
                        if (typeof window !== "undefined") {
                          document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000`;
                          const currentPath = window.location.pathname;
                          const newPath = currentPath.replace(/^\/(en|tr)/, `/${lang}`);
                          window.location.href = newPath;
                        }
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
                        locale === lang
                          ? "text-white"
                          : "text-white/55 hover:text-white/85"
                      }`}
                      style={locale === lang ? {
                        background: "rgba(139,92,246,0.22)",
                        border: "1px solid rgba(139,92,246,0.45)",
                      } : {
                        border: "1px solid rgba(255,255,255,0.1)",
                        background: "transparent",
                      }}
                    >
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white/10 tracking-wider">
                        {lang === "en" ? "EN" : "TR"}
                      </span>
                      <span>{lang === "en" ? "English" : "Türkçe"}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact 3-Step Guide (Phone & Tablet only — shown cleanly below auth card) */}
              <div className="lg:hidden w-full mt-2.5 sm:mt-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] divide-y divide-white/[0.06]">
                {[
                  {
                    step: "01",
                    Icon: SlidersHorizontal,
                    tint: "text-purple-300 bg-purple-500/15 border-purple-500/25",
                    title: locale === "tr" ? "Modunu seç" : "Pick your mode",
                    mobileTitle: locale === "tr" ? "Modunu seç" : "Pick mode",
                    desc:
                      locale === "tr"
                        ? "Bireysel Aura & Roast, İkili Uyum veya Kriz Merkezi."
                        : "Solo Aura & Roast, 2-Photo Duo Match, or Crisis Center.",
                    shortDesc: locale === "tr" ? "Aura, İkili veya Kriz" : "Solo, Duo, or Crisis",
                  },
                  {
                    step: "02",
                    Icon: Upload,
                    tint: "text-pink-300 bg-pink-500/15 border-pink-500/25",
                    title: locale === "tr" ? "Fotoğrafını veya mesajını ekle" : "Drop a selfie or chat",
                    mobileTitle: locale === "tr" ? "Foto / mesaj ekle" : "Add photo / chat",
                    desc:
                      locale === "tr"
                        ? "Görseller anlık analiz edilir, asla kaydedilmez."
                        : "Images are processed in memory and deleted instantly.",
                    shortDesc: locale === "tr" ? "Anlık, kaydedilmez" : "Never stored",
                  },
                  {
                    step: "03",
                    Icon: Sparkles,
                    tint: "text-cyan-300 bg-cyan-500/15 border-cyan-500/25",
                    title: locale === "tr" ? "Skorunu ve Story kartını al" : "Get your score & Story card",
                    mobileTitle: locale === "tr" ? "Skor & kartını al" : "Get score & card",
                    desc:
                      locale === "tr"
                        ? "0–100 aura puanı, keskin yorum ve paylaşılabilir kart."
                        : "0–100 score, sharp AI breakdown & shareable Story card.",
                    shortDesc: locale === "tr" ? "0–100 + Story kartı" : "0–100 + Story card",
                  },
                ].map((item) => {
                  const StepIcon = item.Icon;
                  return (
                    <div key={item.step} className="flex items-center sm:items-start gap-2.5 sm:gap-3 px-3 py-1.5 sm:px-3.5 sm:py-2.5 text-left">
                      <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center shrink-0 sm:mt-0.5 ${item.tint}`}>
                        <StepIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </div>
                      <div className="flex sm:hidden items-center gap-1.5 flex-1 min-w-0">
                        <span className="text-[10px] font-bold tracking-wider text-white/40 shrink-0">{item.step}</span>
                        <span className="text-xs font-bold text-white shrink-0">{item.mobileTitle}</span>
                        <span className="text-white/30 text-[11px] shrink-0" aria-hidden="true">·</span>
                        <span className="text-[11px] text-white/60 truncate">{item.shortDesc}</span>
                      </div>
                      <div className="hidden sm:block flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold tracking-widest text-white/40">{item.step}</span>
                          <p className="text-xs font-bold text-white leading-snug">{item.title}</p>
                        </div>
                        <p className="text-[11px] text-white/60 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </m.div>
        )}

        {/* ═══ TERMS VIEW (Sign Up flow) ═══ */}
        {view === "terms" && (
          <m.div
            key="terms"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-sm md:max-w-md z-10"
          >
            <div className="rounded-3xl overflow-hidden relative glass-panel">
              <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, #8b5cf6, #ec4899, #8b5cf6)" }} />
              <div className="p-7">
                <div className="flex flex-col items-center justify-center mb-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center relative mb-4 bg-white/5 border border-white/10">
                    <Sparkles className="h-8 w-8 text-pink-400" />
                  </div>
                  <h2 className="text-xl font-bold text-center text-white mb-2">{t.onboardingLegalTitle}</h2>
                  <p className="text-sm text-center text-white/65 leading-relaxed">
                    {t.onboardingLegalSubtitle}
                  </p>
                </div>

                <div className="space-y-2.5 mb-6">
                  {[
                    { Icon: Sparkles, tint: "text-pink-300 bg-pink-500/15 border-pink-500/25", text: t.onboardingLegalPoint1 },
                    { Icon: ShieldCheck, tint: "text-emerald-300 bg-emerald-500/15 border-emerald-500/25", text: t.onboardingLegalPoint2 },
                    { Icon: Cpu, tint: "text-purple-300 bg-purple-500/15 border-purple-500/25", text: t.onboardingLegalPoint3 },
                    { Icon: CreditCard, tint: "text-amber-300 bg-amber-500/15 border-amber-500/25", text: t.onboardingLegalPoint4 }
                  ].map((item) => {
                    const LegalIcon = item.Icon;
                    return (
                      <div key={item.text} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${item.tint}`}>
                          <LegalIcon className="w-4 h-4" />
                        </div>
                        <span className="text-[13px] text-white/75 leading-snug">{item.text}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-center gap-4 mb-6">
                  <a href={`/${locale}/terms`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 underline">
                    {t.onboardingTermsLink} <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                  </a>
                  <span className="text-white/20">|</span>
                  <a href={`/${locale}/privacy`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 underline">
                    {t.onboardingPrivacyLink} <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                  </a>
                </div>

                {/* Checkbox */}
                <div
                  role="checkbox"
                  aria-checked={hasConsented}
                  tabIndex={0}
                  className="w-full p-4 rounded-2xl mb-6 transition-all duration-300 border cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  style={{
                    background: hasConsented ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.03)",
                    borderColor: hasConsented ? "rgba(139,92,246,0.35)" : "rgba(255,255,255,0.08)",
                  }}
                  onClick={() => { hapticLight(); setHasConsented((p) => !p); }}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      hapticLight();
                      setHasConsented((p) => !p);
                    }
                  }}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${hasConsented ? "bg-purple-500 border-purple-500 shadow-[0_0_12px_rgba(139,92,246,0.5)]" : "bg-transparent border-white/25"}`}>
                      <AnimatePresence>
                        {hasConsented && (
                          <m.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                            <polyline points="20 6 9 17 4 12" />
                          </m.svg>
                        )}
                      </AnimatePresence>
                    </div>
                    <p className="text-[13px] text-white/75 leading-snug flex-1">{t.onboardingCheckbox}</p>
                  </label>
                </div>

                {/* Action Button — if logged in: accept terms, else: Google login */}
                {userId ? (
                  <m.button
                    onClick={handleAcceptTerms}
                    disabled={!hasConsented}
                    className={`w-full py-4 rounded-2xl text-[15px] font-bold text-white flex items-center justify-center gap-3 ${hasConsented ? "cursor-pointer" : "cursor-not-allowed grayscale opacity-50"}`}
                    style={{
                      background: hasConsented ? "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)" : "rgba(255,255,255,0.1)",
                      boxShadow: hasConsented ? "0 0 20px rgba(139,92,246,0.6), 0 0 40px rgba(236,72,153,0.3)" : "none",
                    }}
                    whileHover={hasConsented ? { scale: 1.02 } : {}}
                    whileTap={hasConsented ? { scale: 0.96 } : {}}
                  >
                    {t.onboardingAcceptBtn} <ArrowRight className="w-4 h-4" />
                  </m.button>
                ) : (
                  <>
                    {loginError && (
                      <div className="mb-4 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
                        <p className="text-sm text-red-400 font-medium">{loginError}</p>
                      </div>
                    )}
                    <m.button
                      onClick={handleGoogleLogin}
                      disabled={!hasConsented || isLoggingIn}
                      className={`w-full py-4 rounded-2xl text-[15px] font-bold text-white flex items-center justify-center gap-3 ${hasConsented ? "cursor-pointer" : "cursor-not-allowed grayscale opacity-50"}`}
                      style={{
                        background: hasConsented ? "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)" : "rgba(255,255,255,0.1)",
                        boxShadow: hasConsented ? "0 0 20px rgba(139,92,246,0.6), 0 0 40px rgba(236,72,153,0.3)" : "none",
                      }}
                      whileHover={hasConsented && !isLoggingIn ? { scale: 1.02 } : {}}
                      whileTap={hasConsented && !isLoggingIn ? { scale: 0.96 } : {}}
                    >
                      {isLoggingIn ? (<><Loader2 className="h-5 w-5 animate-spin" /> {t.onboardingConnecting}</>) : (
                        <>
                          <svg className="h-5 w-5 bg-white rounded-full p-[2px]" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                          </svg>
                          {t.onboardingGoogleBtn}
                        </>
                      )}
                    </m.button>

                    {/* Apple Sign-In — iOS native için App Store Guideline 4.8 zorunlu */}
                    {isNativeIOS && (
                      <m.button
                        onClick={handleAppleLogin}
                        disabled={!hasConsented || isAppleLoggingIn || isGuestLoggingIn}
                        className={`w-full py-4 rounded-2xl text-[15px] font-bold flex items-center justify-center gap-3 mt-2 ${hasConsented ? "cursor-pointer text-white" : "cursor-not-allowed opacity-50 text-white/50"}`}
                        style={{
                          background: hasConsented ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.15)",
                        }}
                        whileHover={hasConsented && !isAppleLoggingIn ? { scale: 1.02 } : {}}
                        whileTap={hasConsented && !isAppleLoggingIn ? { scale: 0.96 } : {}}
                      >
                        {isAppleLoggingIn ? (<><Loader2 className="h-5 w-5 animate-spin" /> {t.onboardingConnecting}</>) : (
                          <>
                            <svg className="h-5 w-5 fill-white" viewBox="0 0 24 24">
                              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.1 2.48-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91 1.65.17 2.47.81 3.01 1.59-4.32 1.51-3.61 7.33.68 9.07zM13 3.5c.73-.89 1.22-2.13 1.08-3.38-1.08.04-2.39.71-3.16 1.61-.69.79-1.3 2.05-1.14 3.26 1.2.1 2.43-.59 3.22-1.5z"/>
                            </svg>
                            {t.settingsSignInApple}
                          </>
                        )}
                      </m.button>
                    )}

                    {/* Misafir Girişi — Sözleşme onaylandıktan sonra aktif */}
                    <m.button
                      onClick={handleGuestLogin}
                      disabled={!hasConsented || isGuestLoggingIn || isLoggingIn || isAppleLoggingIn}
                      className={`w-full py-3.5 rounded-2xl text-[14px] font-semibold flex items-center justify-center gap-2.5 mt-2.5 transition-all ${hasConsented ? "cursor-pointer text-white/85 hover:text-white" : "cursor-not-allowed opacity-40 text-white/40"}`}
                      style={{
                        background: hasConsented ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.12)",
                      }}
                      whileHover={hasConsented && !isGuestLoggingIn ? { scale: 1.02 } : {}}
                      whileTap={hasConsented && !isGuestLoggingIn ? { scale: 0.96 } : {}}
                    >
                      {isGuestLoggingIn ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> {t.onboardingConnecting}
                        </>
                      ) : (
                        <>
                          <UserRound className="h-4 w-4 text-purple-400" />
                          {t.onboardingGuestBtn}
                        </>
                      )}
                    </m.button>
                  </>
                )}

                {/* Back button */}
                {!userId && (
                  <button onClick={() => setView("landing")} className="w-full mt-3 text-xs text-white/55 hover:text-white/80 transition-colors cursor-pointer">
                    {t.onboardingBack}
                  </button>
                )}
              </div>
            </div>
          </m.div>
        )}

        {/* ═══ LOGIN VIEW (Returning users) ═══ */}
        {view === "login" && (
          <m.div
            key="login"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="w-full max-w-sm md:max-w-md z-10"
          >
            <div className="rounded-3xl overflow-hidden relative glass-panel">
              <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, #8b5cf6, #ec4899, #8b5cf6)" }} />
              <div className="p-7">
                <div className="flex flex-col items-center justify-center mb-8">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center relative mb-4 bg-white/5 border border-white/10">
                    <Sparkles className="h-8 w-8 text-pink-400" />
                  </div>
                  <h2 className="text-xl font-bold text-center text-white mb-2">{t.onboardingLoginTitle}</h2>
                  <p className="text-sm text-center text-white/65">{t.onboardingLoginSubtitle}</p>
                </div>

                {loginError && (
                  <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-center">
                    <p className="text-sm text-red-400 font-medium">{loginError}</p>
                  </div>
                )}

                <m.button
                  onClick={handleGoogleLogin}
                  disabled={isLoggingIn}
                  className="w-full py-4 rounded-2xl text-[15px] font-bold text-white cursor-pointer flex items-center justify-center gap-3"
                  style={{
                    background: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
                    boxShadow: "0 0 20px rgba(139,92,246,0.6), 0 0 40px rgba(236,72,153,0.3)",
                  }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {isLoggingIn ? (<><Loader2 className="h-5 w-5 animate-spin" /> {t.onboardingConnecting}</>) : (
                    <>
                      <svg className="h-5 w-5 bg-white rounded-full p-[2px]" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      {t.onboardingLoginBtn}
                    </>
                  )}
                </m.button>

                {/* Apple Sign-In — iOS native için App Store Guideline 4.8 zorunlu */}
                {isNativeIOS && (
                  <m.button
                    onClick={handleAppleLogin}
                    disabled={isAppleLoggingIn}
                    className="w-full py-4 rounded-2xl text-[15px] font-bold text-white cursor-pointer flex items-center justify-center gap-3 mt-2"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      border: "1px solid rgba(255,255,255,0.15)",
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    {isAppleLoggingIn ? (<><Loader2 className="h-5 w-5 animate-spin" /> {t.onboardingConnecting}</>) : (
                      <>
                        <svg className="h-5 w-5 fill-white" viewBox="0 0 24 24">
                          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.1 2.48-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91 1.65.17 2.47.81 3.01 1.59-4.32 1.51-3.61 7.33.68 9.07zM13 3.5c.73-.89 1.22-2.13 1.08-3.38-1.08.04-2.39.71-3.16 1.61-.69.79-1.3 2.05-1.14 3.26 1.2.1 2.43-.59 3.22-1.5z"/>
                        </svg>
                        {t.settingsSignInApple}
                      </>
                    )}
                  </m.button>
                )}

                <button
                  onClick={() => { hapticLight(); setView("terms"); }}
                  className="w-full py-3.5 mt-2.5 rounded-2xl text-[14px] font-medium text-white/70 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <UserRound className="w-4 h-4 text-purple-400/80" />
                  {t.onboardingGuestBtn}
                </button>

                <button onClick={() => setView("landing")} className="w-full mt-3 text-xs text-white/55 hover:text-white/80 transition-colors cursor-pointer">
                  {t.onboardingBack}
                </button>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Web Discovery Cue — Ekranın en altında; basınca içerik bölümüne yumuşak kaydırma */}
      {view === "landing" && !isNativeApp && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="z-10 w-full max-w-2xl flex flex-col items-center gap-1 sm:gap-1.5 pt-1.5 sm:pt-2 lg:pt-3 pb-0.5 sm:pb-1 shrink-0"
        >
          <nav
            aria-label={locale === "tr" ? "Hızlı Bağlantılar" : "Quick Links"}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-white/55"
          >
            <Link href={`/${locale}/trends`} className="hover:text-white/75 transition-colors">
              {locale === "tr" ? "Rehberler" : "Trends"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={`/${locale}/vibe-dictionary`} className="hover:text-white/75 transition-colors">
              {locale === "tr" ? "Sözlük" : "Dictionary"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={`/${locale}/about`} className="hover:text-white/75 transition-colors">
              {locale === "tr" ? "Hakkımızda" : "About"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={`/${locale}/contact`} className="hover:text-white/75 transition-colors">
              {locale === "tr" ? "İletişim" : "Contact"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={`/${locale}/privacy`} className="hover:text-white/75 transition-colors">
              {locale === "tr" ? "Gizlilik" : "Privacy"}
            </Link>
          </nav>
          <button
            type="button"
            onClick={() => {
              hapticLight();
              document.getElementById("vibe-seo-hub")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="group flex flex-col items-center gap-1 px-4 py-1 text-[11px] font-medium text-white/55 hover:text-white transition-colors cursor-pointer"
          >
            <span>{locale === "tr" ? "13 YZ Aracı ve 30 Rehberi Keşfet" : "Explore 13 AI Tools & 30 Guides"}</span>
            <m.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/[0.05] border border-white/[0.1] group-hover:bg-white/[0.1] group-hover:border-purple-400/40 transition-colors"
            >
              <ChevronDown className="w-4 h-4 text-purple-300" />
            </m.span>
          </button>
        </m.div>
      )}

    </div>
  );
}
