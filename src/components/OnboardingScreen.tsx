"use client";

import { useState, useEffect, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Sparkles, ExternalLink, Loader2, ArrowRight, UserRound, ChevronDown } from "lucide-react";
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
    } catch (err: any) {
      console.error("[Onboarding] Login failed:", err);
      localStorage.removeItem("pending_terms_accept");
      setLoginError(err?.code === "auth/unauthorized-domain"
        ? t.onboardingDomainError
        : t.onboardingGenericError);
      setIsLoggingIn(false);
    }
  }, [isLoggingIn, view, hasConsented]);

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
    } catch (err: any) {
      console.error("[Onboarding] Apple login failed:", err);
      localStorage.removeItem("pending_terms_accept");
      setLoginError(err?.code === "auth/unauthorized-domain"
        ? t.onboardingDomainError
        : t.onboardingGenericError);
      setIsAppleLoggingIn(false);
    }
  }, [isAppleLoggingIn, view, hasConsented]);

  const handleGuestLogin = useCallback(async () => {
    if (isGuestLoggingIn || isLoggingIn || isAppleLoggingIn || !hasConsented) return;
    hapticMedium();
    setIsGuestLoggingIn(true);
    setIsConnecting(true);
    setLoginError(null);
    try {
      localStorage.setItem("pending_terms_accept", "true");
      await signInAsGuest();
    } catch (err: any) {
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
        
        {/* Background glow effects consistent with the rest of the screen */}
        <div className="fixed -bottom-20 -left-20 w-80 h-80 bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="fixed -top-20 -right-20 w-80 h-80 bg-pink-600/10 blur-[100px] rounded-full pointer-events-none" />
      </div>
    );
  }

  // Already logged in + terms accepted → null (useEffect handles redirect)
  if (userId && hasAcceptedTerms === true) return null;

  return (
    <div className={`min-h-dvh flex flex-col items-center ${view === "landing" ? "" : "justify-center"} p-4 bg-transparent w-full overflow-hidden relative`}>
      <AnimatePresence mode="wait">
        {/* ═══ LANDING VIEW ═══ */}
        {view === "landing" && (
          <m.div
            key="landing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-full max-w-sm z-10 flex flex-1 flex-col items-center justify-center pt-6"
          >
            {/* Logo */}
            <div className="flex items-center justify-center relative mb-8">
              {/* GPU-Friendly Animated Glow */}
              <m.div
                className="absolute inset-0 rounded-full blur-2xl z-0"
                style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.4), rgba(236,72,153,0.5))" }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Actual Logo */}
              <m.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10"
              >
                <Image 
                  src="/vibecheckr-markalogo.png" 
                  alt="VibeCheckr" 
                  width={220} 
                  height={66} 
                  priority 
                  sizes="220px"
                  className="object-contain" 
                  style={{ width: "auto", height: "auto" }}
                />
              </m.div>
            </div>

            <p className={`text-sm text-white/40 ${hasPendingFeature ? "mb-5" : "mb-10"}`}>{t.onboardingTagline}</p>

            {hasPendingFeature && (
              <div
                className="w-full mb-5 px-4 py-3 rounded-2xl text-center text-[13px] font-medium text-purple-100/90 leading-snug"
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
              className="w-full py-4 rounded-2xl text-[15px] font-bold text-white mb-3 flex items-center justify-center gap-2"
              style={{
                background: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
                boxShadow: "0 0 20px rgba(139,92,246,0.5), 0 0 40px rgba(236,72,153,0.2)",
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              {t.onboardingSignUp} <ArrowRight className="w-4 h-4" />
            </m.button>

            {/* Log In Button */}
            <m.button
              onClick={() => { hapticLight(); setView("login"); }}
              className="w-full py-4 rounded-2xl text-[15px] font-semibold text-white/70 flex items-center justify-center gap-2"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              {t.onboardingLogIn}
            </m.button>

            {/* Guest Button on Landing → opens Terms */}
            <m.button
              onClick={() => { hapticLight(); setView("terms"); }}
              className="w-full py-3.5 mt-2.5 rounded-2xl text-[14px] font-medium text-white/55 hover:text-white/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              <UserRound className="w-4 h-4 text-purple-400/80" />
              {t.onboardingGuestBtn}
            </m.button>

            {/* Language Toggle */}
            <div className="flex items-center justify-center gap-2 mt-6">
              {(["en", "tr"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => {
                    hapticLight();
                    setLocale(lang);
                    if (typeof window !== "undefined") {
                      document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000`;
                      const currentPath = window.location.pathname;
                      const newPath = currentPath.replace(/^\/(en|tr)/, `/${lang}`);
                      window.location.href = newPath;
                    }
                  }}
                  className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                    locale === lang
                      ? "text-white"
                      : "text-white/30 hover:text-white/60"
                  }`}
                  style={locale === lang ? {
                    background: "rgba(139,92,246,0.2)",
                    border: "1px solid rgba(139,92,246,0.4)",
                  } : {
                    border: "1px solid rgba(255,255,255,0.08)",
                    background: "transparent",
                  }}
                >
                  {lang === "en" ? "🇬🇧 English" : "🇹🇷 Türkçe"}
                </button>
              ))}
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
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm z-10"
          >
            <div
              className="rounded-3xl overflow-hidden relative"
              style={{
                background: "linear-gradient(170deg, rgba(25,18,40,0.85) 0%, rgba(10,8,18,0.95) 100%)",
                boxShadow: "0 30px 60px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, #8b5cf6, #ec4899, #8b5cf6)" }} />
              <div className="p-7">
                <div className="flex flex-col items-center justify-center mb-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center relative mb-4 bg-white/5 border border-white/10">
                    <Sparkles className="h-8 w-8 text-pink-400" />
                  </div>
                  <h2 className="text-xl font-bold text-center text-white mb-2">{t.onboardingLegalTitle}</h2>
                  <p className="text-sm text-center text-white/50 leading-relaxed">
                    {t.onboardingLegalSubtitle}
                  </p>
                </div>

                <div className="space-y-2.5 mb-6">
                  {[
                    { emoji: "🎭", text: t.onboardingLegalPoint1 },
                    { emoji: "📷", text: t.onboardingLegalPoint2 },
                    { emoji: "🤖", text: t.onboardingLegalPoint3 },
                    { emoji: "💳", text: t.onboardingLegalPoint4 }
                  ].map((item) => (
                    <div key={item.text} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                      <span className="text-base shrink-0">{item.emoji}</span>
                      <span className="text-[13px] text-white/65 leading-snug">{item.text}</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-center gap-4 mb-6">
                  <a href={`/${locale}/terms`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 underline">
                    {t.onboardingTermsLink} <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                  </a>
                  <span className="text-white/15">|</span>
                  <a href={`/${locale}/privacy`} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 underline">
                    {t.onboardingPrivacyLink} <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                  </a>
                </div>

                {/* Checkbox */}
                <div
                  className="w-full p-4 rounded-2xl mb-6 transition-all duration-300 border cursor-pointer select-none"
                  style={{
                    background: hasConsented ? "rgba(139,92,246,0.08)" : "rgba(255,255,255,0.02)",
                    borderColor: hasConsented ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)",
                  }}
                  onClick={() => { hapticLight(); setHasConsented((p) => !p); }}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <div className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${hasConsented ? "bg-purple-500 border-purple-500 shadow-[0_0_12px_rgba(139,92,246,0.5)]" : "bg-transparent border-white/20"}`}>
                      <AnimatePresence>
                        {hasConsented && (
                          <m.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                            <polyline points="20 6 9 17 4 12" />
                          </m.svg>
                        )}
                      </AnimatePresence>
                    </div>
                    <p className="text-[13px] text-white/65 leading-snug flex-1">{t.onboardingCheckbox}</p>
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
                  <button onClick={() => setView("landing")} className="w-full mt-3 text-xs text-white/30 hover:text-white/50 transition-colors">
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
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm z-10"
          >
            <div
              className="rounded-3xl overflow-hidden relative"
              style={{
                background: "linear-gradient(170deg, rgba(25,18,40,0.85) 0%, rgba(10,8,18,0.95) 100%)",
                boxShadow: "0 30px 60px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.08)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div className="h-[3px] w-full" style={{ background: "linear-gradient(90deg, #8b5cf6, #ec4899, #8b5cf6)" }} />
              <div className="p-7">
                <div className="flex flex-col items-center justify-center mb-8">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center relative mb-4 bg-white/5 border border-white/10">
                    <Sparkles className="h-8 w-8 text-pink-400" />
                  </div>
                  <h2 className="text-xl font-bold text-center text-white mb-2">{t.onboardingLoginTitle}</h2>
                  <p className="text-sm text-center text-white/50">{t.onboardingLoginSubtitle}</p>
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
                  className="w-full py-3.5 mt-2.5 rounded-2xl text-[14px] font-medium text-white/60 hover:text-white/85 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  <UserRound className="w-4 h-4 text-purple-400/80" />
                  {t.onboardingGuestBtn}
                </button>

                <button onClick={() => setView("landing")} className="w-full mt-3 text-xs text-white/30 hover:text-white/50 transition-colors">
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
          className="z-10 w-full max-w-sm flex flex-col items-center gap-2.5 pt-8 pb-2"
        >
          <nav
            aria-label={locale === "tr" ? "Hızlı Bağlantılar" : "Quick Links"}
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-white/35"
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
            className="group flex flex-col items-center gap-1 px-4 py-1.5 text-[11px] font-medium text-white/55 hover:text-white transition-colors cursor-pointer"
          >
            <span>{locale === "tr" ? "13 YZ Aracı ve 30 Rehberi Keşfet" : "Explore 13 AI Tools & 30 Guides"}</span>
            <m.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.1] group-hover:bg-white/[0.1] group-hover:border-purple-400/40 transition-colors"
            >
              <ChevronDown className="w-4 h-4 text-purple-300" />
            </m.span>
          </button>
        </m.div>
      )}

      <div className="fixed -bottom-20 -left-20 w-80 h-80 bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-pink-600/10 blur-[100px] rounded-full pointer-events-none" />
    </div>
  );
}
