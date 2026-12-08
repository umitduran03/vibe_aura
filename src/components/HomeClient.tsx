"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, LazyMotion, m } from "framer-motion";

const loadFeatures = () =>
  import("framer-motion").then((mod) => mod.domAnimation);

// ─── Kritik yol: ilk render'da hemen gösterilecekler ───
import AuthProvider from "@/components/AuthProvider";
import AmbientBackground from "@/components/AmbientBackground";
import SplashScreen from "@/components/SplashScreen";
import OnboardingBanner from "@/components/OnboardingBanner";

// ─── Lazy Chunk Yükleme Kalkanları: Çift tıklamayı anında engeller ───
function ModalLoadingShield() {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[95] bg-black/45 flex items-center justify-center cursor-wait select-none"
      aria-busy="true"
    >
      <div className="px-4 py-3 rounded-2xl bg-[#121022]/95 border border-white/12 shadow-2xl flex items-center gap-2.5 text-white/85 text-xs font-semibold">
        <span className="w-4 h-4 rounded-full border-2 border-purple-400/35 border-t-purple-300 animate-spin" />
      </div>
    </div>
  );
}

function ScreenLoadingShield() {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[80] bg-[#06060e]/80 flex items-center justify-center cursor-wait select-none"
      aria-busy="true"
    >
      <span className="w-6 h-6 rounded-full border-2 border-purple-400/30 border-t-purple-300 animate-spin" />
    </div>
  );
}

// ─── Lazy: Splash sırasında arka planda prefetch edilecekler ───
const WizardFlow = dynamic(() => import("@/components/WizardFlow"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const AnalyzingScreen = dynamic(() => import("@/components/AnalyzingScreen"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const ResultCard = dynamic(() => import("@/components/ResultCard"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const DuoResultCard = dynamic(() => import("@/components/DuoResultCard"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const ExtrasResultCard = dynamic(() => import("@/components/ExtrasResultCard"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const OnboardingScreen = dynamic(() => import("@/components/OnboardingScreen"), { ssr: false, loading: () => <ScreenLoadingShield /> });
const WelcomeTour = dynamic(() => import("@/components/WelcomeTour"), { ssr: false });

// ─── Lazy: Modal bileşenler — sadece açıldıklarında yüklenecekler ───
const TokenModal = dynamic(() => import("@/components/TokenModal"), { ssr: false, loading: () => <ModalLoadingShield /> });
const ExtrasModal = dynamic(() => import("@/components/ExtrasModal"), { ssr: false, loading: () => <ModalLoadingShield /> });
const ExtrasShowcaseModal = dynamic(() => import("@/components/ExtrasShowcaseModal"), { ssr: false, loading: () => <ModalLoadingShield /> });
const StreakRecoveryModal = dynamic(() => import("@/components/StreakRecoveryModal"), { ssr: false, loading: () => <ModalLoadingShield /> });
const StreakInfoModal = dynamic(() => import("@/components/StreakInfoModal"), { ssr: false, loading: () => <ModalLoadingShield /> });
const NotificationPrompt = dynamic(() => import("@/components/NotificationPrompt"), { ssr: false });

import { useAppStore, type ExtrasType } from "@/store/useAppStore";
import { useStreakStore } from "@/store/useStreakStore";
import { auth } from "@/lib/firebase";
import { useT } from "@/hooks/useT";
import {
  AUTH_INITIAL_TOKENS,
  REFERRAL_REWARD_TOKENS,
  GUEST_INITIAL_TOKENS,
  captureReferralFromUrl,
} from "@/lib/economy";

const PENDING_FEATURE_KEY = "vibecheckr_pending_feature";
const PENDING_FEATURE_TTL_MS = 15 * 60 * 1000;

function savePendingFeature(feature: string) {
  try {
    localStorage.setItem(PENDING_FEATURE_KEY, JSON.stringify({ feature, ts: Date.now() }));
  } catch {
    // ignore storage errors
  }
}

function readPendingFeature(): string | null {
  try {
    const raw = localStorage.getItem(PENDING_FEATURE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.feature || typeof parsed?.ts !== "number") {
      localStorage.removeItem(PENDING_FEATURE_KEY);
      return null;
    }
    if (Date.now() - parsed.ts > PENDING_FEATURE_TTL_MS) {
      localStorage.removeItem(PENDING_FEATURE_KEY);
      return null;
    }
    return parsed.feature;
  } catch {
    return null;
  }
}

function clearPendingFeature() {
  try {
    localStorage.removeItem(PENDING_FEATURE_KEY);
  } catch {
    // ignore storage errors
  }
}

function applyFeatureToStore(feature: string) {
  const store = useAppStore.getState();
  store.setSettingsOpen(false);
  store.setExtrasShowcaseOpen(false);

  const normalizedFeature =
    feature === "reply-guru"
      ? "rizz-architect"
      : feature === "situationship-clarifier"
      ? "situationship"
      : feature === "toxic-ex-scanner"
      ? "toxic-ex"
      : feature;

  if (["toxic-ex", "situationship", "mood-reset", "delulu-check", "rizz-architect"].includes(normalizedFeature)) {
    store.setExtrasType(normalizedFeature as ExtrasType);
    store.setExtrasModalOpen(true);
    store.setScreen("wizard");
  } else if (feature === "duo-compatibility") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("duo");
    store.setDuoRelationType("flirt");
    store.setScreen("wizard");
  } else if (feature === "aura-battle") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("duo");
    store.setDuoRelationType("battle");
    store.setScreen("wizard");
  } else if (feature === "ai-roast-me") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("solo");
    store.setSoloScenario("roast");
    store.setScreen("wizard");
  } else if (feature === "soulmate-radar") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("solo");
    store.setSoloScenario("soulmate");
    store.setScreen("wizard");
  } else if (feature === "crush-calculator") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("duo");
    store.setDuoRelationType("platonic");
    store.setScreen("wizard");
  } else if (feature === "bff-vibe-check") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("duo");
    store.setDuoRelationType("bff");
    store.setScreen("wizard");
  } else if (feature === "ex-compatibility") {
    store.setExtrasModalOpen(false);
    store.setAnalysisMode("duo");
    store.setDuoRelationType("ex");
    store.setScreen("wizard");
  } else if (feature === "profile-autopsy") {
    store.setExtrasType("profile-autopsy");
    store.setExtrasModalOpen(true);
    store.setScreen("wizard");
  }
}

export default function HomeClient() {
  const screen = useAppStore((s) => s.currentScreen);
  const setScreen = useAppStore((s) => s.setScreen);
  const setLocale = useAppStore((s) => s.setLocale);
  const locale = useAppStore((s) => s.locale);
  const hasAcceptedTerms = useAppStore((s) => s.hasAcceptedTerms);

  // Tarayıcının yenilemede veya geri dönüşte sayfanın alt kısmında kalmasını engelle
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  // Ekran (result -> wizard vb.) her değiştiğinde anında en üste çık
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [screen]);

  // Pathname'den locale'yi ve query'den feature'ı tespit et
  // ÖNEMLİ: Giriş yapmamış kullanıcıyı doğrudan wizard'a ("Vibe Seeker" / 0 jeton) sokma!
  // Seçilen aracı 15 dk TTL ile localStorage'a kaydet (Google OAuth redirect geçişlerinde de korunur);
  // giriş (Google veya Misafir) tamamlanınca otomatik aç.
  useEffect(() => {
    const pathLocale = window.location.pathname.startsWith("/tr") ? "tr" : "en";
    setLocale(pathLocale);

    // ÖNCE referral parametresini (?ref=uid) yakala (replaceState'ten önce!)
    captureReferralFromUrl();

    // Deep linking for SEO feature pages
    const params = new URLSearchParams(window.location.search);
    const feature = params.get("feature");
    
    if (feature) {
      savePendingFeature(feature);
      // Clean up URL so it doesn't trigger again on refresh
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [setLocale]);

  const analysisMode = useAppStore((s) => s.analysisMode);
  const soloScenario = useAppStore((s) => s.soloScenario);
  const userData = useAppStore((s) => s.userData);
  const photoUrl = useAppStore((s) => s.photoUrl);
  const setPhotoUrl = useAppStore((s) => s.setPhotoUrl);
  
  const duoPerson1 = useAppStore((s) => s.duoPerson1);
  const duoPerson2 = useAppStore((s) => s.duoPerson2);
  const duoRelationType = useAppStore((s) => s.duoRelationType);
  const updateDuoPerson1 = useAppStore((s) => s.updateDuoPerson1);
  const updateDuoPerson2 = useAppStore((s) => s.updateDuoPerson2);
  const duoMagicText = useAppStore((s) => s.duoMagicText);
  
  const setAuraResult = useAppStore((s) => s.setAuraResult);
  const setDuoResult = useAppStore((s) => s.setDuoResult);
  const setIsAnalyzing = useAppStore((s) => s.setIsAnalyzing);
  const tokenBalance = useAppStore((s) => s.tokenBalance);
  const setTokenBalance = useAppStore((s) => s.setTokenBalance);
  const userId = useAppStore((s) => s.userId);
  const isTokenModalOpen = useAppStore((s) => s.isTokenModalOpen);
  const setTokenModalOpen = useAppStore((s) => s.setTokenModalOpen);

  // Extras
  const extrasAnalysisTrigger = useAppStore((s) => s.extrasAnalysisTrigger);
  const unlockAnalysisTrigger = useAppStore((s) => s.unlockAnalysisTrigger);
  const extrasType = useAppStore((s) => s.extrasType);
  const extrasFormData = useAppStore((s) => s.extrasFormData);
  const setExtrasResult = useAppStore((s) => s.setExtrasResult);
  const setExtrasModalOpen = useAppStore((s) => s.setExtrasModalOpen);
  const isExtrasModalOpen = useAppStore((s) => s.isExtrasModalOpen);
  const isExtrasShowcaseOpen = useAppStore((s) => s.isExtrasShowcaseOpen);
  const isStreakInfoModalOpen = useStreakStore((s) => s.isStreakInfoModalOpen);
  const isRecoveryModalOpen = useStreakStore((s) => s.isRecoveryModalOpen);

  // Lazy modallar ilk açılana kadar DOM'a & network'e yüklenmez; açıldığı anda ModalLoadingShield tıklamayı kilitler
  const [mountedTokenModal, setMountedTokenModal] = useState(false);
  const [mountedExtrasModal, setMountedExtrasModal] = useState(false);
  const [mountedExtrasShowcase, setMountedExtrasShowcase] = useState(false);
  const [mountedStreakRecovery, setMountedStreakRecovery] = useState(false);
  const [mountedStreakInfo, setMountedStreakInfo] = useState(false);
  const analysisInFlightRef = useRef(false);

  useEffect(() => { if (isTokenModalOpen) setMountedTokenModal(true); }, [isTokenModalOpen]);
  useEffect(() => { if (isExtrasModalOpen) setMountedExtrasModal(true); }, [isExtrasModalOpen]);
  useEffect(() => { if (isExtrasShowcaseOpen) setMountedExtrasShowcase(true); }, [isExtrasShowcaseOpen]);
  useEffect(() => { if (isRecoveryModalOpen) setMountedStreakRecovery(true); }, [isRecoveryModalOpen]);
  useEffect(() => { if (isStreakInfoModalOpen) setMountedStreakInfo(true); }, [isStreakInfoModalOpen]);

  // Wizard ekranı açıldığında sık kullanılan modalları tarayıcı boşta iken arka planda önceden indir
  useEffect(() => {
    if (screen !== "wizard") return;
    const prefetchModals = () => {
      void import("@/components/ExtrasShowcaseModal");
      void import("@/components/ExtrasModal");
      void import("@/components/TokenModal");
      void import("@/components/StreakInfoModal");
      void import("@/components/ExtrasResultCard");
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(prefetchModals, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = setTimeout(prefetchModals, 1200);
    return () => clearTimeout(timer);
  }, [screen]);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const t = useT();

  // Aktif toast bildirimlerini her koşulda 4 sn sonra güvenle kapat
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Splash → Onboarding after 1.8 seconds
  // Splash gösterilirken ağır chunk'ları arka planda indir (prefetch)
  useEffect(() => {
    if (screen === "splash") {
      // Splash'in 3 saniyesini kullanarak kritik bileşenleri önceden indir
      // Kullanıcı onboarding'i bitirdiğinde WizardFlow anında açılır
      import("@/components/WizardFlow");
      import("@/components/AnalyzingScreen");
      import("@/components/ResultCard");
      import("@/components/DuoResultCard");
      import("@/lib/services"); // Groq'un hızını kesmemek için bunu da prefetch et

      const timer = setTimeout(() => {
        const store = useAppStore.getState();
        if (store.userId && store.hasAcceptedTerms === true) {
          setScreen("wizard");
        } else {
          setScreen("onboarding");
        }
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [screen, setScreen]);


  const isConnecting = useAppStore((s) => s.isConnecting);
  const isAuthSettling = useAppStore((s) => s.isAuthSettling);
  const isGuest = useAppStore((s) => s.isGuest);
  const rewardToastMessage = useAppStore((s) => s.rewardToastMessage);
  const setRewardToastMessage = useAppStore((s) => s.setRewardToastMessage);
  const [prevIsConnecting, setPrevIsConnecting] = useState(false);

  // Auth Guard & Deep Link (?feature=...) Yönlendiricisi:
  // 1) Kullanıcı giriş yapmışsa ve bekleyen bir landing page aracı varsa anında o aracı açar.
  // 2) Kullanıcı giriş yapmamışsa asla "Vibe Seeker / 0 jeton" olarak wizard'da kalmasına izin vermez;
  //    doğrudan giriş seçeneklerine (Google / Misafir) yönlendirir.
  useEffect(() => {
    if (isAuthSettling) return;
    // userId var ama Firestore'dan hasAcceptedTerms henüz gelmediyse bekle
    if (userId && hasAcceptedTerms === null) return;

    const pendingFeature = readPendingFeature();

    if (userId && hasAcceptedTerms === true) {
      if (pendingFeature) {
        clearPendingFeature();
        applyFeatureToStore(pendingFeature);
      }
      return;
    }

    // Giriş yapmamış (veya sözleşmeyi onaylamamış) kullanıcı:
    // Landing page'den geldiyse beklemeden giriş ekranını göster; ayrıca hiçbir koşulda wizard'a sızmasın.
    if (pendingFeature || screen === "wizard") {
      useAppStore.getState().setExtrasModalOpen(false);
      if (screen !== "onboarding") {
        setScreen("onboarding");
      }
    }
  }, [isAuthSettling, userId, hasAcceptedTerms, screen, setScreen]);

  // Login Success Toast — ONLY after isConnecting becomes false
  useEffect(() => {
    if (prevIsConnecting && !isConnecting && userId) {
      const welcomeCount = isGuest ? GUEST_INITIAL_TOKENS : AUTH_INITIAL_TOKENS;
      setToast({
        message: t.toastWelcome.replace("{count}", String(welcomeCount)),
        type: "success",
      });
    }
    setPrevIsConnecting(isConnecting);
  }, [isConnecting, prevIsConnecting, userId, isGuest, t.toastWelcome]);

  // Referral & Streak Milestone Reward Toast
  useEffect(() => {
    if (!rewardToastMessage) return;
    let formatted = "";
    if (rewardToastMessage.startsWith("referral:")) {
      const count = rewardToastMessage.split(":")[1] || String(REFERRAL_REWARD_TOKENS);
      formatted = t.referralRewardToast.replace("{count}", count);
    } else if (rewardToastMessage.startsWith("streak:")) {
      const [, days = "", count = ""] = rewardToastMessage.split(":");
      const formattedDays = days.split(",").filter(Boolean).join(", ");
      formatted = t.streakRewardToast.replace("{days}", formattedDays).replace("{count}", count);
    }
    setRewardToastMessage(null);
    if (formatted) {
      setToast({ message: formatted, type: "success" });
    }
  }, [rewardToastMessage, setRewardToastMessage, t.referralRewardToast, t.streakRewardToast]);

  // Redirect ile misafir hesabı Google/Apple'a bağlandığında bilgilendirme toast'ı göster
  useEffect(() => {
    if (!userId || isAuthSettling) return;
    try {
      const raw = localStorage.getItem("guest_link_notice");
      if (!raw) return;
      localStorage.removeItem("guest_link_notice");
      const parsed = JSON.parse(raw);
      if (parsed?.status === "linked") {
        setToast({
          message: parsed.awarded > 0 ? t.settingsLinkRewardSuccess : t.settingsLinkSuccessNoBonus,
          type: "success",
        });
      } else if (parsed?.status === "switched") {
        setToast({
          message: t.settingsLinkSwitchedNotice,
          type: "success",
        });
      }
    } catch (_) {
      // ignore
    }
  }, [userId, isAuthSettling, tokenBalance, t.settingsLinkRewardSuccess, t.settingsLinkSuccessNoBonus, t.settingsLinkSwitchedNotice]);

  // ===== EXTRAS ANALYSIS TRIGGER =====
  useEffect(() => {
    if (extrasAnalysisTrigger === 0) return;
    if (!extrasType || !extrasFormData) return;

    const runExtras = async () => {
      if (analysisInFlightRef.current || useAppStore.getState().isAnalyzing) return;
      analysisInFlightRef.current = true;
      setExtrasModalOpen(false);
      setScreen("analyzing");
      setIsAnalyzing(true);

      try {
        const { analyzeExtras, saveExtrasSession } = await import("@/lib/services");
        const result = await analyzeExtras(userId, extrasType, extrasFormData, locale);
        setExtrasResult(result);
        useStreakStore.getState().triggerAnalysis();
        setScreen("extras-result");

        // Kaydet
        try {
          await saveExtrasSession(userId, extrasType, extrasFormData, result);
        } catch (firestoreErr) {
          console.error("Database Error:", firestoreErr);
        }

        // Backend token düşürüyor. Client bakiyesini senkronize edelim
        if (userId && auth.currentUser) {
          try {
            const { doc, getDoc } = await import("firebase/firestore");
            const { db } = await import("@/lib/firebase");
            const snap = await getDoc(doc(db, "users", userId));
            if (snap.exists()) setTokenBalance(snap.data()?.token_balance ?? 0);
          } catch { /* silent */ }
        }
      } catch (err: unknown) {
        console.error("[Extras] Analysis failed:", err);
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("402")) {
          setToast({ message: t.toastTokenInsufficient, type: "error" });
        } else {
          setToast({ message: t.toastServerBusy, type: "error" });
        }
        useAppStore.getState().resetWizard();
      } finally {
        analysisInFlightRef.current = false;
        setIsAnalyzing(false);
      }
    };

    runExtras();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extrasAnalysisTrigger]);

  const handleWizardComplete = async () => {
    if (analysisInFlightRef.current || useAppStore.getState().isAnalyzing) return;
    analysisInFlightRef.current = true;
    // ===== TOKEN GATE: Bakiye kontrolü =====
    // We no longer block the analysis here. If the user doesn't have enough tokens,
    // the backend will generate a censored (teaser) analysis.
    // However, if they are out of tokens and click "Unlock", that's handled elsewhere.

    setScreen("analyzing");
    setIsAnalyzing(true);
    useAppStore.getState().setExtrasType(null);
    
    try {
      if (analysisMode === "duo") {
        /* =====================
           DUO MODE
           ===================== */
        const { analyzeDuo, saveDuoSession } = await import("@/lib/services");
        const result = await analyzeDuo(userId, duoPerson1, duoPerson2, duoRelationType, duoMagicText, locale);
        
        // Analiz kilidi açıldıysa bellekteki fotoğrafları temizle, Firestore'a kaydet ve seriyi ilerlet
        if (result.isUnlocked !== false) {
          updateDuoPerson1({ photoBase64: null });
          updateDuoPerson2({ photoBase64: null });
          try {
            await saveDuoSession(userId, duoPerson1, duoPerson2, duoRelationType, duoMagicText, result);
          } catch (firestoreErr) {
            console.error("Database Error:", firestoreErr);
          }
          useStreakStore.getState().triggerAnalysis();
        }

        // ===== TOKEN DEDUCTION: ARTIK BACKEND'DE (route.ts) YAPILIYOR =====
        // Token düşürme işlemi /api/analyze içinde başarılı olursa yapılıyor.
        
        setDuoResult(result);
        setScreen("result");

      } else {
        /* =====================
           SOLO MODE (mevcut akış)
           ===================== */
        // Fotoğraf referansını temizlemeden önce sakla
        const capturedPhoto = photoUrl;
        const { analyzeAura, saveAuraSession } = await import("@/lib/services");
        const result = await analyzeAura({ userId, ...userData, photoUrl, soloScenario, locale });
        
        // Analiz kilidi açıldıysa bellekteki fotoğrafı temizle, Firestore'a kaydet ve seriyi ilerlet
        if (result.isUnlocked !== false) {
          setPhotoUrl(null);
          try {
            await saveAuraSession(userId, userData, capturedPhoto, result);
          } catch (firestoreErr) {
            console.error("Database Error:", firestoreErr);
          }
          useStreakStore.getState().triggerAnalysis();
        }

        // ===== TOKEN DEDUCTION: ARTIK BACKEND'DE (route.ts) YAPILIYOR =====
        // Token düşürme işlemi /api/analyze içinde başarılı olursa yapılıyor.

        setAuraResult(result);
        setScreen("result");
      }
    } catch (err: unknown) {
      console.error("Analysis failed", err);

      const errMsg = err instanceof Error ? err.message : String(err ?? "");
      if (errMsg.includes("503") || errMsg.includes("429") || errMsg.includes("high demand") || errMsg.includes("UNAVAILABLE")) {
        setToast({ message: t.toastServerBusy, type: "error" });
      } else {
        setToast({ message: t.toastServerBusy, type: "error" });
      }
      
      // Kullanıcıyı tamamen en başa (ana sayfaya) güvenle döndür
      useAppStore.getState().resetWizard();
      // Analiz başarısız olursa jeton düşMEZ — kullanıcı korunur
    } finally {
      analysisInFlightRef.current = false;
      setIsAnalyzing(false);
    }
  };

  // Teaser sonuç ekranında jeton tamamlanıp "Tüm Analizi Aç" tıklandığında tam analizi çalıştır
  useEffect(() => {
    if (unlockAnalysisTrigger === 0) return;
    void handleWizardComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlockAnalysisTrigger]);

  return (
    <AuthProvider>
      <LazyMotion features={loadFeatures}>
        <AmbientBackground />
        <main className="relative z-10 mx-auto w-full max-w-[460px] md:max-w-[760px] lg:max-w-[1100px] xl:max-w-[1180px] min-h-dvh overflow-x-clip flex flex-col">
          <OnboardingBanner />
          <WelcomeTour />
          <AnimatePresence
            mode="wait"
            onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
          >
            {screen === "splash" && <SplashScreen key="splash" />}
            
            {screen === "onboarding" && <OnboardingScreen key="onboarding" />}
            
            {screen === "wizard" && (
              <WizardFlow key="wizard" onComplete={handleWizardComplete} />
            )}
            
            {screen === "analyzing" && <AnalyzingScreen key="analyzing" />}
            
            {screen === "result" && (
              analysisMode === "duo"
                ? <DuoResultCard key="duo-result" />
                : <ResultCard key="solo-result" />
            )}
            
            {screen === "extras-result" && (
              <ExtrasResultCard key="extras-result" />
            )}
          </AnimatePresence>


          {/* Token Gate Modal */}
          {mountedTokenModal && (
            <TokenModal
              isOpen={isTokenModalOpen}
              onClose={() => setTokenModalOpen(false)}
            />
          )}

          {/* Extras Showcase Modal */}
          {mountedExtrasShowcase && <ExtrasShowcaseModal />}
          {mountedStreakRecovery && <StreakRecoveryModal />}
          {mountedStreakInfo && <StreakInfoModal />}
          
          {/* Toast Bildirimleri */}
          {mountedExtrasModal && <ExtrasModal />}

          {/* Custom Toast */}
          <AnimatePresence>
            {toast && (
              <m.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                onClick={() => setToast(null)}
                role="status"
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[130] w-[90%] max-w-[380px] cursor-pointer"
              >
                <div className={`border p-4 rounded-2xl flex items-center gap-3 w-full backdrop-blur-xl shadow-2xl ${
                  toast.type === "success" 
                    ? "border-emerald-500/40 bg-[#0b1612]/95 shadow-emerald-950/60" 
                    : "border-red-500/40 bg-[#190b0e]/95 shadow-red-950/60"
                }`}>
                  <div className={`p-2 rounded-full shrink-0 ${
                    toast.type === "success" ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                  }`}>
                    {toast.type === "success" ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    )}
                  </div>
                  <p className={`text-[14px] font-medium leading-snug flex-1 ${
                    toast.type === "success" ? "text-emerald-50" : "text-red-50"
                  }`}>
                    {toast.message}
                  </p>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={(e) => {
                      e.stopPropagation();
                      setToast(null);
                    }}
                    className="p-1 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/10 transition-colors shrink-0"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          {/* Cihaz Native Bildirim İsteği */}
          <NotificationPrompt />
        </main>
      </LazyMotion>
    </AuthProvider>
  );
}
