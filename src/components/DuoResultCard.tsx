"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Share2, RotateCcw, Sparkles, AlertTriangle, Loader2, Download, Lock, Trophy } from "lucide-react";
import { ZODIAC_SIGNS } from "@/lib/constants";
import { resultCardVariants, resultItemVariants } from "@/lib/animations";
import GlassButton from "@/components/ui/GlassButton";
import { useAppStore } from "@/store/useAppStore";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useT } from "@/hooks/useT";
import Image from "next/image";
import { WaveLogoIcon } from "@/components/ui/WaveLogoIcon";
import { auth } from "@/lib/firebase";
import { ZodiacIcon } from "@/components/ZodiacIcon";
import { getApiUrl } from "@/lib/api";
import { DUO_TOKEN_COST, buildShareUrl } from "@/lib/economy";
import { useRouter } from "next/navigation";



export default function DuoResultCard() {
  const tryAgain = useAppStore((s) => s.tryAgain);
  const newAnalysis = useAppStore((s) => s.newAnalysis);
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
  const t = useT();
  const cardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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
        backgroundColor: "#050510",
        pixelRatio: 3,
        filter: filter as any,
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
        } catch (e: any) {
          if (e.name !== 'AbortError') {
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
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("[Share] Export error:", err);
      }
    } finally {
      setIsExporting(false);
    }
  }, [duoResult, isExporting, downloadBlob, userId]);

  if (!duoResult) return null;

  const z1 = ZODIAC_SIGNS.find((z) => z.id === person1.zodiac) || ZODIAC_SIGNS[0];
  const z2 = ZODIAC_SIGNS.find((z) => z.id === person2.zodiac) || ZODIAC_SIGNS[1];
  const themeColor = duoResult.theme_color_hex || "#ec4899";

  const z1Name = locale === "tr" ? (z1.nameTr || z1.name) : z1.name;
  const z2Name = locale === "tr" ? (z2.nameTr || z2.name) : z2.name;

  const handleReset = () => {
    hapticLight();
    tryAgain();
  };

  const handleUnlockClick = () => {
    hapticMedium();
    const isVip = vipExpiry ? new Date(vipExpiry) > new Date() : false;
    if (isVip || tokenBalance >= DUO_TOKEN_COST) {
      if (person1.zodiac && person2.zodiac) {
        triggerUnlockAnalysis();
      } else {
        tryAgain();
      }
      return;
    }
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
            radial-gradient(ellipse at 30% 20%, ${themeColor}30 0%, transparent 60%),
            radial-gradient(ellipse at 70% 80%, ${z2.gradient[0]}20 0%, transparent 50%),
            linear-gradient(180deg, #050510 0%, #0d0d18 100%)
          `,
        }}
      />

      {/* Header */}
      <m.div variants={resultItemVariants} className="pt-8 px-5 flex items-center justify-between">
        <div />{/* Spacer for centering */}
        <p className="text-center text-xs font-medium text-text-secondary/50 uppercase tracking-widest mb-2">
          <span>{duoRelationType === "battle" ? t.duoBattle.replace("⚔️", "").trim() : t.resultDuoSoulmate}</span>
        </p>
        <div className="mb-2">
          <SettingsDrawer />
        </div>
      </m.div>

      <div className="flex-1 px-5 pb-4 flex flex-col">
        {/* Shareable Card */}
        <m.div
          ref={cardRef}
          variants={resultItemVariants}
          className="glass-panel p-6 flex-1 flex flex-col relative overflow-hidden"
          style={{
            background: `linear-gradient(170deg, rgba(30,30,40,0.85) 0%, rgba(10,10,18,0.95) 100%)`,
          }}
        >
          {/* Top gradient line */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-32 rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${z1.gradient[0]}, ${themeColor}, ${z2.gradient[0]}, transparent)`,
            }}
          />

          {/* Zodiac Faces */}
          <div className="text-center mt-4 mb-5">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="flex flex-col items-center justify-center relative w-20 h-20">
                <div
                  className="absolute inset-0 rounded-full blur-xl z-0"
                  style={{
                    background: `radial-gradient(circle, ${z1.gradient[0]}60 0%, transparent 70%)`,
                  }}
                />
                <div 
                  className="relative z-10 mb-2 flex items-center justify-center"
                  style={{
                    color: "white",
                    filter: `drop-shadow(0 0 10px ${z1.gradient[0]})`
                  }}
                >
                  <ZodiacIcon id={z1.id} className="w-10 h-10" />
                </div>
                <span className="absolute bottom-[-5px] z-10 text-[9px] font-medium tracking-[0.15em] uppercase"
                  style={{
                    color: "white",
                    textShadow: `0 0 10px ${z1.gradient[1]}`
                  }}>
                  {z1Name}
                </span>
              </div>
              
              <div className="text-2xl font-black select-none" style={{ color: themeColor }}>
                <span>×</span>
              </div>
              
              <div className="flex flex-col items-center justify-center relative w-20 h-20">
                <div
                  className="absolute inset-0 rounded-full blur-xl z-0"
                  style={{
                    background: `radial-gradient(circle, ${z2.gradient[0]}60 0%, transparent 70%)`,
                  }}
                />
                <div 
                  className="relative z-10 mb-2 flex items-center justify-center"
                  style={{
                    color: "white",
                    filter: `drop-shadow(0 0 10px ${z2.gradient[0]})`
                  }}
                >
                  <ZodiacIcon id={z2.id} className="w-10 h-10" />
                </div>
                <span className="absolute bottom-[-5px] z-10 text-[9px] font-medium tracking-[0.15em] uppercase"
                  style={{
                    color: "white",
                    textShadow: `0 0 10px ${z2.gradient[1]}`
                  }}>
                  {z2Name}
                </span>
              </div>
            </div>

            <h1
              className="text-2xl font-bold mb-1"
              style={{ color: themeColor }}
            >
              <span>{duoResult.title}</span>
            </h1>
          </div>

          {/* Score Ring / Aura Battle Dual Scoreboard */}
          {duoRelationType === "battle" ? (
            <div className="mb-5 grid grid-cols-2 gap-3 w-full">
              {/* Person 1 Score Box */}
              <div
                onClick={isBattleLocked ? handleUnlockClick : undefined}
                className={`rounded-2xl p-3.5 flex flex-col justify-between relative overflow-hidden ${isBattleLocked ? "cursor-pointer" : ""}`}
                style={{
                  backgroundColor: !isBattleLocked && isP1Winner ? "rgba(34,197,94,0.09)" : "rgba(239,68,68,0.06)",
                  border: !isBattleLocked && isP1Winner ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(239,68,68,0.22)",
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider truncate" style={{ color: "#e4e4e7" }}>
                    {t.duoP1Title} · {z1Name}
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
                  <span
                    className="text-2xl font-black tabular-nums leading-none"
                    style={{ color: isP1Winner ? "#4ade80" : "#f87171" }}
                  >
                    {p1Score}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: "rgba(161,161,170,0.65)" }}>
                    /100
                  </span>
                </div>
                <div
                  className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                >
                  <div
                    className={`h-full rounded-full ${isBattleLocked ? "blur-[4px]" : ""}`}
                    style={{
                      width: `${Math.max(8, Math.min(100, p1Score))}%`,
                      backgroundColor: isP1Winner ? "#22c55e" : "#ef4444",
                    }}
                  />
                </div>
              </div>

              {/* Person 2 Score Box */}
              <div
                onClick={isBattleLocked ? handleUnlockClick : undefined}
                className={`rounded-2xl p-3.5 flex flex-col justify-between relative overflow-hidden ${isBattleLocked ? "cursor-pointer" : ""}`}
                style={{
                  backgroundColor: !isBattleLocked && !isP1Winner ? "rgba(34,197,94,0.09)" : "rgba(239,68,68,0.06)",
                  border: !isBattleLocked && !isP1Winner ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(239,68,68,0.22)",
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider truncate" style={{ color: "#e4e4e7" }}>
                    {t.duoP2Title} · {z2Name}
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
                  <span
                    className="text-2xl font-black tabular-nums leading-none"
                    style={{ color: !isP1Winner ? "#4ade80" : "#f87171" }}
                  >
                    {p2Score}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: "rgba(161,161,170,0.65)" }}>
                    /100
                  </span>
                </div>
                <div
                  className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                >
                  <div
                    className={`h-full rounded-full ${isBattleLocked ? "blur-[4px]" : ""}`}
                    style={{
                      width: `${Math.max(8, Math.min(100, p2Score))}%`,
                      backgroundColor: !isP1Winner ? "#22c55e" : "#ef4444",
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto mb-5 flex items-center gap-3 rounded-full px-5 py-2.5"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <Sparkles className="h-4 w-4" style={{ color: scoreColor }} />
              <span className="text-sm font-medium" style={{ color: "#a1a1aa" }}>
                <span>{t.resultVibeScore}</span>
              </span>
              <span className="text-xl font-bold" style={{ color: scoreColor }}>
                <span>{duoResult.duoScore}</span>
                <span style={{ color: "rgba(161,161,170,0.6)", fontSize: "14px" }}>/100</span>
              </span>
            </div>
          )}

          {/* Red Flag */}
          <div className="rounded-2xl p-4 mb-4 flex items-start gap-3"
            style={
              duoRelationType === "battle"
                ? {
                    backgroundColor: "rgba(245,158,11,0.08)",
                    border: "1px solid rgba(245,158,11,0.15)",
                  }
                : {
                    backgroundColor: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.15)",
                  }
            }
          >
            {duoRelationType === "battle" ? (
              <span className="text-[20px] shrink-0 mt-0.5 leading-none">💀</span>
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "#ef4444" }} />
            )}
            <div>
              <p className="text-[12px] font-bold uppercase tracking-wider mb-1" style={{ color: duoRelationType === "battle" ? "#f59e0b" : "#ef4444" }}>
                <span translate="no">{duoRelationType === "battle" ? "👎" : "🚩"}</span> <span>{duoRelationType === "battle" ? t.resultBattleVerdict : t.resultRedFlag}</span>
              </p>
              <p className="text-[14px] leading-relaxed font-medium" style={{ color: "#ebebf5" }}>
                {renderTextWithBlurs(duoResult.redFlag)}
              </p>
            </div>
          </div>

          {/* Analysis */}
          <div className="flex-1">
            <div className="rounded-2xl p-5"
              style={{
                backgroundColor: "rgba(0,0,0,0.2)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <p className="text-[15px] leading-relaxed whitespace-pre-line font-medium"
                style={{ color: "#ebebf5" }}
              >
                {renderTextWithBlurs(duoResult.analysis_text)}
              </p>
            </div>
          </div>

          {/* Watermark — visible in share image, prominent for viral sharing */}
          <div
            className="mt-6 pt-4 flex items-center justify-center gap-2 select-none"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <WaveLogoIcon size={13} className="opacity-60" />
            <span className="text-[12px] font-bold tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.55)" }}>thevibecheckr.com</span>
          </div>
        </m.div>

        {/* Buttons */}
        <m.div variants={resultItemVariants} className="mt-5 flex flex-col gap-3">
          {duoResult.isUnlocked === false && (
            <m.button
              onClick={handleUnlockClick}
              whileTap={{ scale: 0.98 }}
              whileHover={{ y: -2 }}
              className="group relative w-full flex items-center justify-center gap-2.5 rounded-2xl px-8 py-[18px] cursor-pointer transition-all duration-500 active:scale-95 overflow-hidden"
              style={{
                backgroundColor: "rgba(5, 5, 10, 0.4)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 255, 255, 0.06)",
                boxShadow: "0 10px 30px -10px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.05)"
              }}
            >
              {/* Subtle hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 bg-gradient-to-r from-purple-500/10 via-transparent to-pink-500/10 pointer-events-none" />
              {/* Light sweep */}
              <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-1000 ease-in-out pointer-events-none" />
              
              <Lock className="relative h-[15px] w-[15px] text-white/40 group-hover:text-purple-300 transition-colors duration-500" strokeWidth={2} />
              <span className="relative text-[13px] font-semibold tracking-[0.15em] text-white/60 group-hover:text-white/90 transition-colors duration-500 uppercase">
                {t.resultUnlock} <span className="ml-1 text-[14px]">🔒</span>
              </span>
            </m.button>
          )}

          {duoResult.isUnlocked !== false && (
            <m.button
              onClick={handleShare}
              disabled={isExporting}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl px-8 py-4 text-[15px] font-bold tracking-wide text-white shadow-[0_10px_30px_rgba(0,0,0,0.3)] cursor-pointer transition-transform duration-300 active:scale-95 border border-white/20 hover:shadow-[0_15px_40px_rgba(0,0,0,0.4)] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(135deg, ${themeColor}, ${z2.gradient[0]})`,
                boxShadow: `0 0 35px ${themeColor}40`,
              }}
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{t.resultPreparing}</span> <span translate="no">✨</span>
                </>
              ) : isDownloading ? (
                <>
                  <Download className="h-5 w-5 animate-bounce" />
                  <span>{t.resultDownloading}</span> <span translate="no">📥</span>
                </>
              ) : (
                <>
                  <Share2 className="h-5 w-5" />
                  <span>{t.resultShare}</span>
                </>
              )}
            </m.button>
          )}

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

          {/* Try Another Combo Button */}
          {duoResult.isUnlocked !== false && (
            <m.button
              onClick={() => {
                hapticLight();
                newAnalysis();
              }}
              whileTap={{ scale: 0.97 }}
              whileHover={{ y: -1 }}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl px-8 py-[15px] text-[14px] font-semibold tracking-wide cursor-pointer transition-all duration-300 active:scale-95"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.75)",
              }}
            >
              <Trophy className="h-4 w-4" />
              <span>{t.resultChallengeDuoBtn}</span>
            </m.button>
          )}

          <GlassButton
            variant="ghost"
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl transition-all duration-300 hover:bg-white/10 active:scale-95 font-medium"
          >
            <RotateCcw className="h-5 w-5" />
            <span>{t.resultTryAgain}</span>
          </GlassButton>
        </m.div>
      </div>
    </m.div>
  );
}
