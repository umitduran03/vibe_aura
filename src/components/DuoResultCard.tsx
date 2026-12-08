"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Share2, RotateCcw, Sparkles, AlertTriangle, Loader2, Download, Lock, Trophy, Swords, Flag, Radar, ChevronRight } from "lucide-react";
import { ZODIAC_SIGNS } from "@/lib/constants";
import { resultCardVariants, resultItemVariants } from "@/lib/animations";
import GlassButton from "@/components/ui/GlassButton";
import { useAppStore } from "@/store/useAppStore";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useT } from "@/hooks/useT";
import { WaveLogoIcon } from "@/components/ui/WaveLogoIcon";
import { auth } from "@/lib/firebase";
import { ZodiacIcon } from "@/components/ZodiacIcon";
import { getApiUrl } from "@/lib/api";
import { DUO_TOKEN_COST, buildShareUrl } from "@/lib/economy";
import { ensureReadableAccent, ensureButtonGradientColor } from "@/lib/color-contrast";



export default function DuoResultCard() {
  const tryAgain = useAppStore((s) => s.tryAgain);
  const newAnalysis = useAppStore((s) => s.newAnalysis);
  const resetWizard = useAppStore((s) => s.resetWizard);
  const setAnalysisMode = useAppStore((s) => s.setAnalysisMode);
  const setExtrasShowcaseOpen = useAppStore((s) => s.setExtrasShowcaseOpen);
  const duoResult = useAppStore((s) => s.duoResult);
  const duoRelationType = useAppStore((s) => s.duoRelationType);
  const person1 = useAppStore((s) => s.duoPerson1);
  const person2 = useAppStore((s) => s.duoPerson2);
  const tokenBalance = useAppStore((s) => s.tokenBalance);
  const vipExpiry = useAppStore((s) => s.vipExpiry);
  const openTokenModal = useAppStore((s) => s.openTokenModal);
  const triggerUnlockAnalysis = useAppStore((s) => s.triggerUnlockAnalysis);
  const userId = useAppStore((s) => s.userId);
  const locale = useAppStore((s) => s.locale);
  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const actionLockRef = useRef(false);
  const t = useT();
  const cardRef = useRef<HTMLDivElement>(null);

  // Anti-cheat chronometer state
  const [shareToast, setShareToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const shareStartTimeRef = useRef<number | null>(null);
  const hasRewardedRef = useRef(false);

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

  /* =============================================
     ANTI-CHEAT VISIBILITY LISTENER
     ============================================= */
  useEffect(() => {
    const handleVisibility = async () => {
      if (document.visibilityState === "visible" && shareStartTimeRef.current !== null) {
        const elapsed = Date.now() - shareStartTimeRef.current;
        shareStartTimeRef.current = null;

        if (elapsed >= 12000) {
          if (!hasRewardedRef.current) {
            hasRewardedRef.current = true;
            setShareToast({ message: t.resultShareSuccess, type: "success" });
            setTimeout(() => setShareToast(null), 4000);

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
          setShareToast({ message: t.resultShareError, type: "error" });
          setTimeout(() => setShareToast(null), 4000);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const handleShare = useCallback(async () => {
    if (!cardRef.current || isExporting || !duoResult) return;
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

      const battleScoreLabel =
        duoRelationType === "battle" && typeof duoResult.person1Score === "number" && typeof duoResult.person2Score === "number"
          ? `${duoResult.person1Score}-${duoResult.person2Score}`
          : duoResult.duoScore.toString();
      const file = new File([blob], "vibecheckr-duo-result.png", { type: "image/png" });
      const filename = `vibecheckr-duo-${battleScoreLabel}.png`;

      // Reset reward flag for new share attempt
      hasRewardedRef.current = false;

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          shareStartTimeRef.current = Date.now();
          await navigator.share({
            title: t.resultShareTitle.replace("{name}", duoResult.title),
            text: t.resultDuoShareText
              .replace("{score}", battleScoreLabel)
              .replace(/thevibecheckr\.com/g, buildShareUrl(userId)),
            files: [file],
          });
        } catch (e: unknown) {
          if ((e as { name?: string })?.name !== 'AbortError') {
            shareStartTimeRef.current = Date.now();
            setIsDownloading(true);
            downloadBlob(blob, filename);
            setTimeout(() => setIsDownloading(false), 2000);
          } else {
            shareStartTimeRef.current = null;
          }
        }
      } else {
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
  }, [duoResult, isExporting, downloadBlob, userId]);

  if (!duoResult) return null;

  const z1 = ZODIAC_SIGNS.find((z) => z.id === person1.zodiac) || ZODIAC_SIGNS[0];
  const z2 = ZODIAC_SIGNS.find((z) => z.id === person2.zodiac) || ZODIAC_SIGNS[1];
  const themeColor = ensureReadableAccent(duoResult.theme_color_hex, "#f472b6");
  const shareGrad1 = ensureButtonGradientColor(duoResult.theme_color_hex, "#8b5cf6");
  const shareGrad2 = ensureButtonGradientColor(z2.gradient[0], "#ec4899");

  const z1Name = locale === "tr" ? (z1.nameTr || z1.name) : z1.name;
  const z2Name = locale === "tr" ? (z2.nameTr || z2.name) : z2.name;

  const handleReset = () => {
    if (actionLockRef.current || isNavigating) return;
    actionLockRef.current = true;
    setIsNavigating(true);
    hapticLight();
    tryAgain();
  };

  const handleUnlockClick = () => {
    if (actionLockRef.current || isNavigating) return;
    hapticMedium();
    const isVip = vipExpiry ? new Date(vipExpiry) > new Date() : false;
    if (isVip || tokenBalance >= DUO_TOKEN_COST) {
      actionLockRef.current = true;
      setIsNavigating(true);
      if (person1.zodiac && person2.zodiac) {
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

  // Score color
  const scoreColor = duoResult.duoScore > 70 ? "#22c55e" : duoResult.duoScore > 40 ? "#eab308" : "#ef4444";
  const p1Score = typeof duoResult.person1Score === "number" ? duoResult.person1Score : duoResult.duoScore;
  const p2Score = typeof duoResult.person2Score === "number" ? duoResult.person2Score : Math.max(12, duoResult.duoScore - 27);
  const isP1Winner = p1Score >= p2Score;
  const isBattleLocked = duoResult.isUnlocked === false;

  const stripEmoji = (text: string) =>
    text
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s{2,}/g, " ")
      .trim();

  const renderActionStudio = () => (
    <div className="glass-panel p-5 flex flex-col gap-2.5">
      {duoResult.isUnlocked === false && (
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

      {duoResult.isUnlocked !== false && (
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

      {duoResult.isUnlocked !== false && (
        <m.button
          onClick={() => {
            if (actionLockRef.current || isNavigating) return;
            actionLockRef.current = true;
            setIsNavigating(true);
            hapticLight();
            newAnalysis();
          }}
          disabled={isNavigating}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold cursor-pointer transition-all duration-200 bg-white/[0.05] hover:bg-white/[0.09] border border-white/12 text-white/85 disabled:opacity-60 disabled:cursor-wait"
        >
          <Trophy className="h-4 w-4 text-amber-300" />
          <span>{stripEmoji(t.resultChallengeDuoBtn)}</span>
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

  const duoTier =
    duoResult.duoScore >= 85
      ? locale === "tr" ? "Kusursuz Kimya" : "Electric Chemistry"
      : duoResult.duoScore >= 70
      ? locale === "tr" ? "Güçlü Uyum" : "Strong Match"
      : duoResult.duoScore >= 45
      ? locale === "tr" ? "Karışık Sinyaller" : "Mixed Signals"
      : locale === "tr" ? "Yüksek Risk" : "High Tension";

  return (
    <m.div
      className="flex flex-col min-h-dvh"
      variants={resultCardVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          background: `
            radial-gradient(ellipse at 30% 20%, ${themeColor}22 0%, transparent 60%),
            radial-gradient(ellipse at 70% 80%, ${z2.gradient[0]}16 0%, transparent 50%),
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
          <span>{duoRelationType === "battle" ? stripEmoji(t.duoBattle) : t.resultDuoSoulmate}</span>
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
            className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-32 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${z1.gradient[0]}, ${themeColor}, ${z2.gradient[0]}, transparent)`,
            }}
          />

          <div className="text-center mt-4 mb-5">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="flex flex-col items-center justify-center relative w-20 h-20">
                <div className="relative z-10 mb-2 flex items-center justify-center text-white">
                  <ZodiacIcon id={z1.id} className="w-10 h-10" />
                </div>
                <span className="absolute bottom-[-5px] z-10 text-[10px] font-semibold tracking-[0.14em] uppercase text-white">
                  {z1Name}
                </span>
              </div>
              <div className="text-2xl font-black select-none" style={{ color: themeColor }}>×</div>
              <div className="flex flex-col items-center justify-center relative w-20 h-20">
                <div className="relative z-10 mb-2 flex items-center justify-center text-white">
                  <ZodiacIcon id={z2.id} className="w-10 h-10" />
                </div>
                <span className="absolute bottom-[-5px] z-10 text-[10px] font-semibold tracking-[0.14em] uppercase text-white">
                  {z2Name}
                </span>
              </div>
            </div>
            <p className="font-display text-2xl font-bold mb-1" style={{ color: themeColor }}>
              {duoResult.title}
            </p>
          </div>

          {duoRelationType === "battle" ? (
            <div className="mb-5 grid grid-cols-2 gap-3 w-full">
              <div className="rounded-2xl p-3.5 border border-white/15 bg-white/[0.04]">
                <p className="text-[10px] font-bold uppercase text-white/80 mb-1">{t.duoP1Title} · {z1Name}</p>
                <p className="font-display text-2xl font-black" style={{ color: isP1Winner ? "#4ade80" : "#f87171" }}>{p1Score}/100</p>
              </div>
              <div className="rounded-2xl p-3.5 border border-white/15 bg-white/[0.04]">
                <p className="text-[10px] font-bold uppercase text-white/80 mb-1">{t.duoP2Title} · {z2Name}</p>
                <p className="font-display text-2xl font-black" style={{ color: !isP1Winner ? "#4ade80" : "#f87171" }}>{p2Score}/100</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto mb-5 flex flex-col items-center gap-1">
              <span className="font-display text-4xl font-black tabular-nums" style={{ color: scoreColor }}>
                {duoResult.duoScore}/100
              </span>
              <span className="text-xs font-medium text-white/70">{t.resultVibeScore}</span>
            </div>
          )}

          <div
            className="rounded-2xl p-4 mb-4 border"
            style={{
              backgroundColor: duoRelationType === "battle" ? "rgba(245,158,11,0.08)" : "rgba(239,68,68,0.08)",
              borderColor: duoRelationType === "battle" ? "rgba(245,158,11,0.22)" : "rgba(239,68,68,0.22)",
            }}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider mb-1" style={{ color: duoRelationType === "battle" ? "#f59e0b" : "#ef4444" }}>
              {duoRelationType === "battle" ? t.resultBattleVerdict : t.resultRedFlag}
            </p>
            <p className="text-[13px] leading-relaxed font-medium text-[#ebebf5]">
              {duoResult.redFlag.replace(/<\/?blur>/g, "")}
            </p>
          </div>

          <div className="rounded-2xl p-5 bg-black/25 border border-white/10">
            <p className="text-[14px] leading-relaxed whitespace-pre-line font-medium text-[#ebebf5]">
              {duoResult.analysis_text.replace(/<\/?blur>/g, "")}
            </p>
          </div>

          <div className="mt-5 pt-4 flex items-center justify-center gap-2 select-none border-t border-white/10">
            <WaveLogoIcon size={13} className="opacity-65" />
            <span className="text-[12px] font-bold tracking-widest uppercase text-white/60">
              thevibecheckr.com
            </span>
          </div>
        </div>
      </div>

      {/* Main Responsive Bento Result Studio */}
      <div className="flex-1 px-4 sm:px-6 pb-10 pt-2 w-full max-w-[460px] md:max-w-3xl lg:max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Duo Identity, Score/Battle Board & Actions */}
        <m.div variants={resultItemVariants} className="lg:col-span-5 flex flex-col gap-4 w-full">
          <div className="glass-panel p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-32 rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${z1.gradient[0]}, ${themeColor}, ${z2.gradient[0]}, transparent)`,
              }}
            />

            {/* Zodiac Match Header */}
            <div className="flex items-center justify-center gap-4 mt-2 mb-4">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
                  <ZodiacIcon id={z1.id} className="w-8 h-8 text-white" />
                </div>
                <span className="text-[10px] font-semibold tracking-widest uppercase text-white/75">{z1Name}</span>
              </div>
              <span className="text-xl font-black select-none pb-4" style={{ color: themeColor }}>×</span>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
                  <ZodiacIcon id={z2.id} className="w-8 h-8 text-white" />
                </div>
                <span className="text-[10px] font-semibold tracking-widest uppercase text-white/75">{z2Name}</span>
              </div>
            </div>

            {duoRelationType === "battle" ? (
              <div className="mb-4 grid grid-cols-2 gap-3 w-full text-left">
                <div
                  onClick={isBattleLocked ? handleUnlockClick : undefined}
                  className={`rounded-2xl p-3.5 flex flex-col justify-between ${isBattleLocked ? "cursor-pointer" : ""}`}
                  style={{
                    backgroundColor: !isBattleLocked && isP1Winner ? "rgba(34,197,94,0.09)" : "rgba(239,68,68,0.06)",
                    border: !isBattleLocked && isP1Winner ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(239,68,68,0.22)",
                  }}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider truncate text-zinc-200">
                      {t.duoP1Title}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${isBattleLocked ? "blur-[5px] select-none" : ""}`}
                      style={{
                        backgroundColor: isP1Winner ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.18)",
                        color: isP1Winner ? "#4ade80" : "#f87171",
                      }}
                    >
                      {isP1Winner ? t.resultBattleWinner : t.resultBattleLoser}
                    </span>
                  </div>
                  <div className={`flex items-baseline gap-0.5 ${isBattleLocked ? "blur-[6px] select-none" : ""}`}>
                    <span className="font-display text-2xl font-black tabular-nums leading-none" style={{ color: isP1Winner ? "#4ade80" : "#f87171" }}>
                      {p1Score}
                    </span>
                    <span className="text-xs font-semibold text-white/50">/100</span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden bg-white/10">
                    <div
                      className={`h-full rounded-full ${isBattleLocked ? "blur-[4px]" : ""}`}
                      style={{ width: `${Math.max(8, Math.min(100, p1Score))}%`, backgroundColor: isP1Winner ? "#22c55e" : "#ef4444" }}
                    />
                  </div>
                </div>

                <div
                  onClick={isBattleLocked ? handleUnlockClick : undefined}
                  className={`rounded-2xl p-3.5 flex flex-col justify-between ${isBattleLocked ? "cursor-pointer" : ""}`}
                  style={{
                    backgroundColor: !isBattleLocked && !isP1Winner ? "rgba(34,197,94,0.09)" : "rgba(239,68,68,0.06)",
                    border: !isBattleLocked && !isP1Winner ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(239,68,68,0.22)",
                  }}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider truncate text-zinc-200">
                      {t.duoP2Title}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0 ${isBattleLocked ? "blur-[5px] select-none" : ""}`}
                      style={{
                        backgroundColor: !isP1Winner ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.18)",
                        color: !isP1Winner ? "#4ade80" : "#f87171",
                      }}
                    >
                      {!isP1Winner ? t.resultBattleWinner : t.resultBattleLoser}
                    </span>
                  </div>
                  <div className={`flex items-baseline gap-0.5 ${isBattleLocked ? "blur-[6px] select-none" : ""}`}>
                    <span className="font-display text-2xl font-black tabular-nums leading-none" style={{ color: !isP1Winner ? "#4ade80" : "#f87171" }}>
                      {p2Score}
                    </span>
                    <span className="text-xs font-semibold text-white/50">/100</span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden bg-white/10">
                    <div
                      className={`h-full rounded-full ${isBattleLocked ? "blur-[4px]" : ""}`}
                      style={{ width: `${Math.max(8, Math.min(100, p2Score))}%`, backgroundColor: !isP1Winner ? "#22c55e" : "#ef4444" }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-4 flex flex-col items-center gap-2">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                    <m.circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={scoreColor}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - Math.max(0, Math.min(100, duoResult.duoScore)) / 100) }}
                      transition={{ delay: 0.3, duration: 1.1, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="font-display text-3xl font-black tabular-nums leading-none" style={{ color: scoreColor }}>
                      {duoResult.duoScore}
                    </span>
                    <span className="text-[10px] font-semibold mt-0.5 text-white/55">/100</span>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border"
                  style={{
                    backgroundColor: `${scoreColor}18`,
                    borderColor: `${scoreColor}40`,
                    color: "#f5f5f7",
                  }}
                >
                  <Sparkles className="h-3 w-3" style={{ color: scoreColor }} />
                  {duoTier}
                </span>
              </div>
            )}

            <h1 className="font-display text-2xl sm:text-[26px] font-bold leading-snug" style={{ color: themeColor }}>
              {duoResult.title}
            </h1>
          </div>

          {/* Action Studio Panel (Desktop Left Column) */}
          <div className="hidden lg:block">{renderActionStudio()}</div>
        </m.div>

        {/* Right Column: Verdict/Red Flag, Detailed Reading & Next Steps */}
        <m.div variants={resultItemVariants} className="lg:col-span-7 flex flex-col gap-4 w-full">
          {/* Red Flag / Battle Verdict Card */}
          <div
            className="glass-panel p-5 flex items-start gap-3 border-l-4"
            style={{
              borderLeftColor: duoRelationType === "battle" ? "#f59e0b" : "#ef4444",
            }}
          >
            {duoRelationType === "battle" ? (
              <Swords className="h-5 w-5 shrink-0 mt-0.5 text-amber-400" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-red-400" />
            )}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest mb-1.5 flex items-center gap-1.5" style={{ color: duoRelationType === "battle" ? "#f59e0b" : "#ef4444" }}>
                <Flag className="w-3.5 h-3.5" />
                <span>{duoRelationType === "battle" ? t.resultBattleVerdict : t.resultRedFlag}</span>
              </p>
              <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-white/95">
                {renderTextWithBlurs(duoResult.redFlag)}
              </p>
            </div>
          </div>

          {/* Detailed Reading Panel */}
          <div className="glass-panel p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-300" />
                <h2 className="font-display text-base font-bold text-white">
                  {locale === "tr" ? "Detaylı İkili Analiz" : "Detailed Compatibility Read"}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-white/45 uppercase tracking-wider">
                {z1Name} × {z2Name}
              </span>
            </div>
            <p className="text-[15px] leading-[1.78] whitespace-pre-line font-normal text-white/90">
              {renderTextWithBlurs(duoResult.analysis_text)}
            </p>
          </div>

          {/* Action Studio Panel (Mobile & Tablet natural reading flow) */}
          <div className="lg:hidden">{renderActionStudio()}</div>

          {/* Next Step Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isNavigating}
              onClick={() => {
                if (actionLockRef.current || isNavigating) return;
                actionLockRef.current = true;
                setIsNavigating(true);
                hapticLight();
                setAnalysisMode("solo");
                resetWizard();
              }}
              className="group glass-panel p-4 text-left flex items-center justify-between gap-3 hover:border-purple-400/35 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center shrink-0 text-purple-300">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {locale === "tr" ? "Bireysel Aura Testi" : "Solo Aura Reading"}
                  </p>
                  <p className="text-xs text-white/55 truncate">
                    {locale === "tr" ? "Kendi fotoğrafınla skor al" : "Get your own 0–100 aura score"}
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
              className="group glass-panel p-4 text-left flex items-center justify-between gap-3 hover:border-amber-400/35 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center shrink-0 text-amber-300">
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
