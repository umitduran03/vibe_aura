"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { auth } from "@/lib/firebase";
import { m, AnimatePresence } from "framer-motion";
import { Share2, RotateCcw, Sparkles, Download, Loader2, Lock, Swords, Users, Radar, ChevronRight } from "lucide-react";
import { ZODIAC_SIGNS } from "@/lib/constants";
import { resultCardVariants, resultItemVariants } from "@/lib/animations";
import GlassButton from "@/components/ui/GlassButton";
import { useAppStore } from "@/store/useAppStore";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useT } from "@/hooks/useT";
import { WaveLogoIcon } from "@/components/ui/WaveLogoIcon";
import { ZodiacIcon } from "@/components/ZodiacIcon";
import { getApiUrl } from "@/lib/api";
import { SOLO_TOKEN_COST, buildShareUrl } from "@/lib/economy";
import { ensureReadableAccent, ensureButtonGradientColor } from "@/lib/color-contrast";
import { useRouter } from "next/navigation";

function AnimatedCounter({ target, duration = 2 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      // ease-out quad
      const eased = 1 - (1 - progress) * (1 - progress);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return <span>{count}</span>;
}

export default function ResultCard() {
  const resetWizard = useAppStore((s) => s.resetWizard);
  const tryAgain = useAppStore((s) => s.tryAgain);
  const setAnalysisMode = useAppStore((s) => s.setAnalysisMode);
  const setExtrasShowcaseOpen = useAppStore((s) => s.setExtrasShowcaseOpen);
  const auraResult = useAppStore((s) => s.auraResult);
  const zodiacId = useAppStore((s) => s.userData.zodiac);
  const tokenBalance = useAppStore((s) => s.tokenBalance);
  const vipExpiry = useAppStore((s) => s.vipExpiry);
  const openTokenModal = useAppStore((s) => s.openTokenModal);
  const triggerUnlockAnalysis = useAppStore((s) => s.triggerUnlockAnalysis);
  const userId = useAppStore((s) => s.userId);
  const locale = useAppStore((s) => s.locale);
  const [isExporting, setIsExporting] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const actionLockRef = useRef(false);
  const t = useT();
  const router = useRouter();

  // Anti-cheat chronometer state
  const [shareToast, setShareToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const shareStartTimeRef = useRef<number | null>(null);
  const hasRewardedRef = useRef(false);

  // Ref for the shareable card area only
  const cardRef = useRef<HTMLDivElement>(null);

  /* =============================================
     ANTI-CHEAT VISIBILITY LISTENER
     ============================================= */
  useEffect(() => {
    const handleVisibility = async () => {
      if (document.visibilityState === "visible" && shareStartTimeRef.current !== null) {
        const elapsed = Date.now() - shareStartTimeRef.current;
        shareStartTimeRef.current = null; // Reset timer

        if (elapsed >= 12000) {
          // User actually shared — reward tokens
          if (!hasRewardedRef.current) {
            hasRewardedRef.current = true;
            setShareToast({ message: t.resultShareSuccess, type: "success" });
            setTimeout(() => setShareToast(null), 4000);

            // Call backend to add tokens
            try {
              const idToken = await auth.currentUser?.getIdToken();
              if (idToken) {
                await fetch(getApiUrl("/api/add-tokens"), {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${idToken}`,
                  },
                  body: JSON.stringify({ amount: 2, source: "share_story" }),
                });
              }
            } catch (err) {
              console.error("[Share Reward] Token grant failed:", err);
            }
          }
        } else {
          // Too fast — cheater detected
          setShareToast({ message: t.resultShareError, type: "error" });
          setTimeout(() => setShareToast(null), 4000);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  /* =============================================
     SHARE / DOWNLOAD ENGINE
     ============================================= */
  const [isDownloading, setIsDownloading] = useState(false);

  /** Download blob as PNG — universal fallback */
  const downloadBlob = useCallback((blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const handleShare = useCallback(async () => {
    if (!cardRef.current || isExporting || !auraResult) return;

    setIsExporting(true);
    hapticMedium();

    try {
      const filter = (node: HTMLElement) => {
        const exclusionClasses = ['google-translate', 'skiptranslate'];
        return !exclusionClasses.some(cls => node.classList?.contains?.(cls));
      };

      const htmlToImage = await import("html-to-image");
      const blob = await htmlToImage.toBlob(cardRef.current, {
        backgroundColor: "#06060e",
        pixelRatio: 3,
        filter,
      });

      if (!blob) throw new Error("Canvas blob failed");

      const file = new File([blob], "vibecheckr-result.png", { type: "image/png" });
      const filename = `vibecheckr-${auraResult.aura_score}.png`;

      // Reset reward flag for new share attempt
      hasRewardedRef.current = false;

      // Try Web Share API first (works on mobile, enables direct IG share)
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          shareStartTimeRef.current = Date.now();
          await navigator.share({
            title: t.resultShareTitle.replace("{name}", auraResult.aura_name),
            text: t.resultShareText
              .replace("{score}", auraResult.aura_score.toString())
              .replace("{name}", auraResult.aura_name)
              .replace(/thevibecheckr\.com/g, buildShareUrl(userId)),
            files: [file],
          });
        } catch (shareErr: unknown) {
          if ((shareErr as { name?: string })?.name !== "AbortError") {
            // Share failed — fallback to download
            shareStartTimeRef.current = Date.now();
            setIsDownloading(true);
            downloadBlob(blob, filename);
            setTimeout(() => setIsDownloading(false), 2000);
          } else {
            // User cancelled — reset timer
            shareStartTimeRef.current = null;
          }
        }
      } else {
        // Device doesn't support sharing — download directly
        shareStartTimeRef.current = Date.now();
        setIsDownloading(true);
        downloadBlob(blob, filename);
        setTimeout(() => setIsDownloading(false), 2000);
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== "AbortError") {
        console.error("[Share] Export error:", err);
      }
    } finally {
      setIsExporting(false);
    }
  }, [auraResult, isExporting, downloadBlob, userId]);

  if (!auraResult) return null;

  const zodiac = ZODIAC_SIGNS.find((z) => z.id === zodiacId) || ZODIAC_SIGNS[0];
  const grad1 = ensureReadableAccent(auraResult.theme_color_hex, "#c084fc");
  const grad2 = ensureReadableAccent(zodiac.gradient[1], "#ec4899");
  const shareGrad1 = ensureButtonGradientColor(auraResult.theme_color_hex, "#8b5cf6");
  const shareGrad2 = ensureButtonGradientColor(zodiac.gradient[1], "#ec4899");
  const normalizedScore = Math.max(0, Math.min(100, auraResult.aura_score));
  const ringCircumference = 2 * Math.PI * 44;

  const stripEmoji = (text: string) =>
    text
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s{2,}/g, " ")
      .trim();

  const renderActionStudio = () => (
    <div className="glass-panel p-5 flex flex-col gap-2.5">
      {auraResult.isUnlocked === false && (
        <m.button
          onClick={handleUnlockClick}
          disabled={isNavigating}
          whileTap={{ scale: 0.98 }}
          whileHover={{ y: -2 }}
          className="group relative w-full flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 cursor-pointer transition-all duration-300 overflow-hidden bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 disabled:opacity-60 disabled:cursor-wait"
        >
          <Lock className="relative h-4 w-4 text-purple-300" strokeWidth={2} />
          <span className="relative text-[13px] font-semibold tracking-[0.12em] text-white uppercase">
            {stripEmoji(t.resultUnlock)}
          </span>
        </m.button>
      )}

      {auraResult.isUnlocked !== false && (
        <m.button
          onClick={handleShare}
          disabled={isExporting}
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.01 }}
          className="w-full flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold tracking-wide text-white cursor-pointer transition-all duration-200 border border-white/20 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            background: `linear-gradient(135deg, ${shareGrad1}, ${shareGrad2})`,
            boxShadow: `0 10px 28px -6px ${shareGrad1}55`,
          }}
        >
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{stripEmoji(t.resultPreparing)}</span>
            </>
          ) : isDownloading ? (
            <>
              <Download className="h-4 w-4 animate-bounce" />
              <span>{stripEmoji(t.resultDownloading)}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              <span>{stripEmoji(t.resultShare)}</span>
            </>
          )}
        </m.button>
      )}

      {auraResult.isUnlocked !== false && (
        <m.button
          onClick={() => {
            if (actionLockRef.current || isNavigating) return;
            actionLockRef.current = true;
            setIsNavigating(true);
            hapticLight();
            router.push(`/${locale}/aura-battle`);
          }}
          disabled={isNavigating}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold cursor-pointer transition-all duration-200 bg-white/[0.05] hover:bg-white/[0.09] border border-white/12 text-white/85 disabled:opacity-60 disabled:cursor-wait"
        >
          <Swords className="h-4 w-4 text-amber-300" />
          <span>{stripEmoji(t.resultChallengeBtn)}</span>
        </m.button>
      )}

      <GlassButton
        variant="ghost"
        onClick={handleReset}
        disabled={isNavigating}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-medium"
      >
        <RotateCcw className="h-4 w-4" />
        <span>{t.resultTryAgain}</span>
      </GlassButton>
    </div>
  );

  const energyTier =
    normalizedScore >= 85
      ? locale === "tr" ? "Efsanevi Aura" : "Iconic Aura"
      : normalizedScore >= 70
      ? locale === "tr" ? "Yüksek Çekim" : "High Magnetism"
      : normalizedScore >= 50
      ? locale === "tr" ? "Dengeli Frekans" : "Balanced Frequency"
      : locale === "tr" ? "Kaotik Enerji" : "Chaotic Energy";

  const handleReset = () => {
    if (actionLockRef.current || isNavigating) return;
    actionLockRef.current = true;
    setIsNavigating(true);
    hapticLight();
    resetWizard();
  };

  const handleUnlockClick = () => {
    if (actionLockRef.current || isNavigating) return;
    hapticMedium();
    const isVip = vipExpiry ? new Date(vipExpiry) > new Date() : false;
    if (isVip || tokenBalance >= SOLO_TOKEN_COST) {
      actionLockRef.current = true;
      setIsNavigating(true);
      if (zodiacId) {
        triggerUnlockAnalysis();
      } else {
        tryAgain();
      }
      return;
    }
    void import("@/components/TokenModal");
    openTokenModal("gate");
  };

  const renderTextWithBlurs = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(<blur>|<\/blur>)/g);
    let isBlurred = false;

    return parts.map((part, index) => {
      if (part === "<blur>") {
        isBlurred = true;
        return null;
      }
      if (part === "</blur>") {
        isBlurred = false;
        return null;
      }
      if (!part) return null;
      if (isBlurred) {
        return (
          <span
            key={index}
            onClick={handleUnlockClick}
            className="blur-[6px] select-none cursor-pointer opacity-70 transition-opacity hover:opacity-100"
            style={{ textShadow: "0 0 10px rgba(255,255,255,0.5)" }}
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <m.div
      className="flex flex-col min-h-dvh"
      variants={resultCardVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background Aura */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse at 50% 20%, ${grad1}25 0%, transparent 60%),
            radial-gradient(ellipse at 80% 80%, ${grad2}20 0%, transparent 50%),
            linear-gradient(180deg, #06060e 0%, #0d0b1a 100%)
          `,
        }}
      />

      {/* Header */}
      <m.div variants={resultItemVariants} className="pt-6 md:pt-8 px-4 sm:px-6 pb-3 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <WaveLogoIcon size={18} />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white/95">
            VibeCheckr<span className="text-accent">.</span>
          </span>
        </div>
        <p className="hidden sm:block text-center text-xs font-semibold text-white/55 uppercase tracking-widest">
          <span>{t.resultYourVibe}</span>
        </p>
        <div>
          <SettingsDrawer />
        </div>
      </m.div>

      {/* Off-screen Vertical Story Card for PNG Share/Download */}
      <div className="fixed top-0 left-[-9999px] z-[-1] pointer-events-none" aria-hidden="true">
        <div
          ref={cardRef}
          className="glass-panel p-6 w-[420px] flex flex-col relative overflow-hidden"
          style={{
            background: "linear-gradient(170deg, rgba(24,20,40,0.96) 0%, rgba(8,8,16,0.99) 100%)",
          }}
        >
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-28 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${grad1}, ${grad2}, transparent)`,
            }}
          />

          <div className="mx-auto mt-3 mb-4 relative w-28 h-28 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={grad1}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${ringCircumference}`}
                strokeDashoffset={ringCircumference * (1 - normalizedScore / 100)}
              />
            </svg>
            <div className="relative z-10 flex flex-col items-center">
              <span className="font-display text-3xl font-black tabular-nums leading-none" style={{ color: grad1 }}>
                {auraResult.aura_score}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>
                / 100
              </span>
            </div>
          </div>

          <div className="text-center mb-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60 mb-1.5">
              {t.resultYourVibe}
            </p>
            <p className="font-display text-2xl font-extrabold leading-tight" style={{ color: grad1 }}>
              {auraResult.aura_name}
            </p>
          </div>

          {Array.isArray(auraResult.traits) && auraResult.traits.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
              {auraResult.traits.slice(0, 3).map((trait, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full text-[11px] font-semibold border"
                  style={{
                    backgroundColor: `${grad1}18`,
                    borderColor: `${grad1}40`,
                    color: "#f5f5f7",
                  }}
                >
                  {trait}
                </span>
              ))}
            </div>
          )}

          {auraResult.toxicComment && (
            <div
              className="rounded-xl px-4 py-3 mb-3 border-l-2"
              style={{
                backgroundColor: "rgba(255,255,255,0.04)",
                borderLeftColor: grad1,
              }}
            >
              <p className="text-[13px] italic font-medium leading-snug" style={{ color: "#ebebf5" }}>
                {auraResult.toxicComment}
              </p>
            </div>
          )}

          <div
            className="rounded-2xl p-5"
            style={{
              backgroundColor: "rgba(0,0,0,0.24)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <p className="text-[14px] leading-relaxed whitespace-pre-line font-medium" style={{ color: "#ebebf5" }}>
              {auraResult.analysis_text.replace(/<\/?blur>/g, "")}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center relative w-20 h-20 mx-auto">
            <div
              className="relative z-10 mb-2 flex items-center justify-center"
              style={{ color: "white" }}
            >
              <ZodiacIcon id={zodiac.id} className="w-10 h-10" />
            </div>
            <span className="absolute bottom-[-5px] z-10 text-[10px] font-semibold tracking-[0.14em] uppercase text-white">
              {locale === "tr" ? (zodiac.nameTr || zodiac.name) : zodiac.name}
            </span>
          </div>

          <div
            className="mt-5 pt-4 flex items-center justify-center gap-2 select-none"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
          >
            <WaveLogoIcon size={13} className="opacity-65" />
            <span className="text-[12px] font-bold tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.6)" }}>
              thevibecheckr.com
            </span>
          </div>
        </div>
      </div>

      {/* Main Responsive Bento Result Studio */}
      <div className="flex-1 px-4 sm:px-6 pb-10 pt-2 w-full max-w-[460px] md:max-w-3xl lg:max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Identity, Score, Traits & Actions */}
        <m.div variants={resultItemVariants} className="lg:col-span-5 flex flex-col gap-4 w-full">
          {/* Identity & Score Card */}
          <div className="glass-panel p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-28 rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${grad1}, ${grad2}, transparent)`,
              }}
            />

            {/* Circular SVG Score Gauge */}
            <div className="mt-2 mb-4 relative w-28 h-28 flex items-center justify-center">
              <div
                className="absolute inset-3 rounded-full blur-xl opacity-30 pointer-events-none"
                style={{ backgroundColor: grad1 }}
              />
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                <m.circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke={grad1}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${ringCircumference}`}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringCircumference * (1 - normalizedScore / 100) }}
                  transition={{ delay: 0.25, duration: 1.2, ease: "easeOut" }}
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center">
                <span className="font-display text-3xl font-black tabular-nums leading-none" style={{ color: grad1 }}>
                  <AnimatedCounter target={auraResult.aura_score} duration={1.4} />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest mt-1 text-white/55">
                  / 100
                </span>
              </div>
            </div>

            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55 mb-1">
              {t.resultYourVibe}
            </span>
            <h1 className="font-display text-2xl sm:text-[26px] font-extrabold leading-tight mb-3" style={{ color: grad1 }}>
              {auraResult.aura_name}
            </h1>

            {/* Energy Tier & Zodiac Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: `${grad1}18`,
                  borderColor: `${grad1}40`,
                  color: "#f5f5f7",
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: grad1 }} />
                {energyTier}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/[0.05] border border-white/10 text-white/85">
                <ZodiacIcon id={zodiac.id} className="w-3.5 h-3.5" />
                {locale === "tr" ? (zodiac.nameTr || zodiac.name) : zodiac.name}
              </span>
            </div>

            {/* Traits Pills */}
            {Array.isArray(auraResult.traits) && auraResult.traits.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-3 border-t border-white/[0.07] w-full">
                {auraResult.traits.slice(0, 3).map((trait, idx) => (
                  <span
                    key={idx}
                    onClick={auraResult.isUnlocked === false ? handleUnlockClick : undefined}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] border border-white/10 text-white/85 ${
                      auraResult.isUnlocked === false ? "blur-[5px] select-none cursor-pointer" : ""
                    }`}
                  >
                    {trait}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Studio Panel (Desktop Left Column) */}
          <div className="hidden lg:block">{renderActionStudio()}</div>
        </m.div>

        {/* Right Column: AI Observation, Full Reading & Next Steps */}
        <m.div variants={resultItemVariants} className="lg:col-span-7 flex flex-col gap-4 w-full">
          {/* AI Observation Callout */}
          {auraResult.toxicComment && (
            <div
              onClick={auraResult.isUnlocked === false ? handleUnlockClick : undefined}
              className={`glass-panel p-5 border-l-4 ${
                auraResult.isUnlocked === false ? "cursor-pointer" : ""
              }`}
              style={{ borderLeftColor: grad1 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: grad1 }} />
                <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: grad1 }}>
                  {locale === "tr" ? "Yapay Zeka Gözlemi" : "AI Observation"}
                </span>
              </div>
              <p
                className={`text-sm sm:text-[15px] italic font-medium leading-relaxed text-white/95 ${
                  auraResult.isUnlocked === false ? "blur-[6px] select-none opacity-75" : ""
                }`}
              >
                {auraResult.toxicComment}
              </p>
            </div>
          )}

          {/* Detailed Reading Panel */}
          <div className="glass-panel p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-300" />
                <h2 className="font-display text-base font-bold text-white">
                  {locale === "tr" ? "Detaylı Analiz" : "Detailed Breakdown"}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-white/45 uppercase tracking-wider">
                {locale === "tr" ? "Kişisel Okuma" : "Personal Read"}
              </span>
            </div>
            <p className="text-[15px] leading-[1.78] whitespace-pre-line font-normal text-white/90">
              {renderTextWithBlurs(auraResult.analysis_text)}
            </p>
          </div>

          {/* Action Studio Panel (Mobile & Tablet natural reading flow) */}
          <div className="lg:hidden">{renderActionStudio()}</div>

          {/* Next Step / Explore Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isNavigating}
              onClick={() => {
                if (actionLockRef.current || isNavigating) return;
                actionLockRef.current = true;
                setIsNavigating(true);
                hapticLight();
                setAnalysisMode("duo");
                resetWizard();
              }}
              className="group glass-panel p-4 text-left flex items-center justify-between gap-3 hover:border-pink-400/35 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-500/25 flex items-center justify-center shrink-0 text-pink-300">
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {locale === "tr" ? "İkili Uyumluluk" : "Duo Compatibility"}
                  </p>
                  <p className="text-xs text-white/55 truncate">
                    {locale === "tr" ? "2 fotoğrafla kimyanızı test et" : "Compare 2 photos & chemistry"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors shrink-0" />
            </button>

            <button
              type="button"
              disabled={isNavigating}
              onPointerEnter={() => { void import("@/components/ExtrasShowcaseModal"); }}
              onClick={() => {
                if (actionLockRef.current || isNavigating) return;
                actionLockRef.current = true;
                setIsNavigating(true);
                hapticLight();
                void import("@/components/ExtrasShowcaseModal");
                resetWizard();
                setExtrasShowcaseOpen(true);
              }}
              className="group glass-panel p-4 text-left flex items-center justify-between gap-3 hover:border-purple-400/35 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center shrink-0 text-purple-300">
                  <Radar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {locale === "tr" ? "Kriz Merkezi" : "Crisis Center"}
                  </p>
                  <p className="text-xs text-white/55 truncate">
                    {locale === "tr" ? "Delulu Check & Mesaj Gurusu" : "Delulu Check & Reply Guru"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors shrink-0" />
            </button>
          </div>

          {/* Share Anti-Cheat Toast */}
          <AnimatePresence>
            {shareToast && (
              <m.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] px-5 py-3 rounded-2xl backdrop-blur-xl border shadow-2xl max-w-[90vw] text-center"
                style={{
                  backgroundColor: shareToast.type === "success" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
                  borderColor: shareToast.type === "success" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)",
                  color: shareToast.type === "success" ? "#4ade80" : "#f87171",
                }}
              >
                <p className="text-sm font-semibold">{shareToast.message}</p>
              </m.div>
            )}
          </AnimatePresence>
        </m.div>
      </div>
    </m.div>
  );
}
