"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { m, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Sparkles,
  Share2,
  Download,
  Loader2,
  HeartCrack,
  Zap,
  BatteryCharging,
  Smartphone,
  MessageSquareQuote,
  ScanSearch,
  CheckCircle2,
  Flag,
  Crosshair,
  Wrench,
  Users,
  Radar,
  ChevronRight,
} from "lucide-react";
import { resultCardVariants, resultItemVariants } from "@/lib/animations";
import GlassButton from "@/components/ui/GlassButton";
import { useAppStore, type ExtrasType } from "@/store/useAppStore";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import SettingsDrawer from "@/components/SettingsDrawer";
import { useT } from "@/hooks/useT";
import { WaveLogoIcon } from "@/components/ui/WaveLogoIcon";
import { auth } from "@/lib/firebase";
import { getApiUrl } from "@/lib/api";
import { buildShareUrl } from "@/lib/economy";
import { ensureReadableAccent, ensureButtonGradientColor } from "@/lib/color-contrast";

const getThemeLabel = (type: ExtrasType, t: ReturnType<typeof useT>) => {
  switch (type) {
    case "toxic-ex": return t.extrasToxicTitle;
    case "situationship": return t.extrasSitTitle;
    case "mood-reset": return t.extrasMoodTitle;
    case "delulu-check": return t.extrasDeluluTitle;
    case "rizz-architect": return t.extrasRizzTitle;
    case "profile-autopsy": return t.profileAutopsyTitle;
  }
};

const THEME: Record<ExtrasType, { Icon: typeof HeartCrack; grad1: string; grad2: string }> = {
  "toxic-ex": { Icon: HeartCrack, grad1: "#ef4444", grad2: "#f97316" },
  situationship: { Icon: Zap, grad1: "#d946ef", grad2: "#a855f7" },
  "mood-reset": { Icon: BatteryCharging, grad1: "#06b6d4", grad2: "#14b8a6" },
  "delulu-check": { Icon: Smartphone, grad1: "#f59e0b", grad2: "#eab308" },
  "rizz-architect": { Icon: MessageSquareQuote, grad1: "#8b5cf6", grad2: "#a855f7" },
  "profile-autopsy": { Icon: ScanSearch, grad1: "#7c3aed", grad2: "#4f46e5" },
};

export default function ExtrasResultCard() {
  const resetWizard = useAppStore((s) => s.resetWizard);
  const setAnalysisMode = useAppStore((s) => s.setAnalysisMode);
  const setExtrasShowcaseOpen = useAppStore((s) => s.setExtrasShowcaseOpen);
  const extrasResult = useAppStore((s) => s.extrasResult);
  const extrasType = useAppStore((s) => s.extrasType);
  const userId = useAppStore((s) => s.userId);

  const [isExporting, setIsExporting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const actionLockRef = useRef(false);
  const locale = useAppStore((s) => s.locale);
  const t = useT();
  const cardRef = useRef<HTMLDivElement>(null);

  // Anti-cheat chronometer state
  const [shareToast, setShareToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const shareStartTimeRef = useRef<number | null>(null);
  const hasRewardedRef = useRef(false);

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

  /* =============================================
     SHARE / DOWNLOAD ENGINE
     ============================================= */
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
    if (!cardRef.current || isExporting || !extrasResult || !extrasType) return;

    setIsExporting(true);
    hapticMedium();

    try {
      const filter = (node: HTMLElement) => {
        const exclusionClasses = ['google-translate', 'skiptranslate'];
        if (exclusionClasses.some(cls => node.classList?.contains?.(cls))) return false;
        // Hide interactive copy buttons from the shared image
        if (node.getAttribute?.('data-exclude-share') === 'true') return false;
        return true;
      };

      const htmlToImage = await import("html-to-image");
      const blob = await htmlToImage.toBlob(cardRef.current, {
        backgroundColor: "#06060e",
        pixelRatio: 3,
        filter,
      });

      if (!blob) throw new Error("Canvas blob failed");

      const file = new File([blob], "vibecheckr-extras-result.png", { type: "image/png" });
      const filename = `vibecheckr-${extrasType}.png`;

      // Reset reward flag for new share attempt
      hasRewardedRef.current = false;

      // Try Web Share API first (works on mobile, enables direct IG share)
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          shareStartTimeRef.current = Date.now();
          let shareTitle = "";
          let shareText = "";

          const score = typeof profile_overall_score === "number" ? profile_overall_score : delulu_score;
          const hasScore = typeof score === "number";
          const isOther = extrasType === "profile-autopsy" && profile_mode === "other";

          if (isOther) {
            shareTitle = t.resultShareTitleOther.replace("{name}", extrasResult.title);
            if (hasScore) {
              shareText = `${extrasResult.title}\n${t.resultShareTextOther.replace("{score}", score.toString()).replace("{name}", extrasResult.title)}`;
            } else {
              shareText = `${extrasResult.title}\n${t.resultShareTextOtherNoScore.replace("{name}", extrasResult.title)}`;
            }
          } else {
            shareTitle = t.resultShareTitle.replace("{name}", extrasResult.title);
            if (hasScore) {
              shareText = `${extrasResult.title}\n${t.resultShareText.replace("{score}", score.toString()).replace("{name}", extrasResult.title)}`;
            } else {
              shareText = `${extrasResult.title}\n${t.resultShareTextNoScore.replace("{name}", extrasResult.title)}`;
            }
          }

          await navigator.share({
            title: shareTitle,
            text: shareText.replace(/thevibecheckr\.com/g, buildShareUrl(userId)),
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
  }, [extrasResult, extrasType, isExporting, downloadBlob, userId]);

  if (!extrasResult || !extrasType) return null;

  const theme = THEME[extrasType];
  const ThemeIcon = theme.Icon;
  const { title, analysis_text, verdict, theme_color_hex, delulu_score, vibe_check, roast, rizz_options,
    profile_overall_score, profile_green_flags, profile_red_flags, profile_top_fixes, profile_platform, profile_mode
  } = extrasResult;
  const color = ensureReadableAccent(theme_color_hex || theme.grad1, theme.grad1);
  const shareGrad1 = ensureButtonGradientColor(theme_color_hex || theme.grad1, theme.grad1);
  const shareGrad2 = ensureButtonGradientColor(theme.grad2, "#8b5cf6");

  const getScoreColor = (score: number) => {
    if (score >= 70) return "#22c55e";
    if (score >= 45) return "#f59e0b";
    return "#ef4444";
  };

  const handleReset = () => {
    if (actionLockRef.current || isNavigating) return;
    actionLockRef.current = true;
    setIsNavigating(true);
    hapticLight();
    resetWizard();
  };

  // Delulu score label
  const getDeluluLabel = (score: number) => {
    if (score <= 20) return t.deluluGrounded;
    if (score <= 40) return t.deluluSlight;
    if (score <= 60) return t.deluluCopium;
    if (score <= 80) return t.deluluFull;
    return t.deluluClinical;
  };

  // Delulu score color
  const getDeluluColor = (score: number) => {
    if (score <= 20) return "#22c55e";
    if (score <= 40) return "#84cc16";
    if (score <= 60) return "#eab308";
    if (score <= 80) return "#f97316";
    return "#ef4444";
  };

  const stripEmoji = (text: string) =>
    text
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
      .replace(/\(\s+/g, "(")
      .replace(/\s+\)/g, ")")
      .replace(/\s{2,}/g, " ")
      .trim();

  const renderActionStudio = () => (
    <div className="glass-panel p-5 flex flex-col gap-2.5">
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

  return (
    <m.div className="flex flex-col min-h-dvh" variants={resultCardVariants} initial="hidden" animate="visible">
      <div className="fixed inset-0 -z-10" style={{
        background: `radial-gradient(ellipse at 50% 20%, ${color}1f 0%, transparent 60%),
          radial-gradient(ellipse at 80% 80%, ${theme.grad2}16 0%, transparent 50%),
          linear-gradient(180deg, #06060e 0%, #0d0b1a 100%)`
      }} />

      <m.div variants={resultItemVariants} className="pt-6 md:pt-8 px-4 sm:px-6 pb-3 flex items-center justify-between max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <WaveLogoIcon size={18} />
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white/95">
            VibeCheckr<span className="text-accent">.</span>
          </span>
        </div>
        <p className="hidden sm:block text-center text-xs font-semibold text-white/55 uppercase tracking-widest">
          {getThemeLabel(extrasType, t)}
        </p>
        <div><SettingsDrawer /></div>
      </m.div>

      {/* Off-screen Vertical Story Card for PNG Share/Download */}
      <div className="fixed top-0 left-[-9999px] z-[-1] pointer-events-none" aria-hidden="true">
        <div
          ref={cardRef}
          className="glass-panel p-6 w-[420px] flex flex-col relative overflow-hidden"
          style={{ background: "linear-gradient(170deg, rgba(24,20,40,0.96) 0%, rgba(8,8,16,0.99) 100%)" }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-28 rounded-full"
            style={{ background: `linear-gradient(90deg, transparent, ${theme.grad1}, ${theme.grad2}, transparent)` }} />
          <div className="text-center mt-4 mb-5">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center border"
              style={{ backgroundColor: `${color}18`, borderColor: `${color}38` }}>
              <ThemeIcon className="w-7 h-7" style={{ color }} />
            </div>
            <p className="text-xs uppercase tracking-[0.18em] font-semibold text-white/60 mb-1">{getThemeLabel(extrasType, t)}</p>
            <p className="font-display text-2xl font-bold leading-snug" style={{ color }}>{title}</p>
          </div>
          {extrasType === "delulu-check" && typeof delulu_score === "number" && (
            <div className="mx-auto mb-4 text-center">
              <span className="font-display text-4xl font-black" style={{ color: getDeluluColor(delulu_score) }}>{delulu_score}/100</span>
              <p className="text-xs font-bold mt-1" style={{ color: getDeluluColor(delulu_score) }}>{getDeluluLabel(delulu_score)}</p>
            </div>
          )}
          {extrasType === "profile-autopsy" && typeof profile_overall_score === "number" && (
            <div className="mx-auto mb-4 text-center">
              <span className="font-display text-4xl font-black" style={{ color: getScoreColor(profile_overall_score) }}>{profile_overall_score}/100</span>
            </div>
          )}
          {verdict && (
            <div className="mx-auto mb-4 rounded-full px-4 py-2 bg-white/[0.06] border border-white/10 text-center">
              <span className="text-xs font-semibold text-white/90">{verdict}</span>
            </div>
          )}
          {analysis_text && (
            <div className="rounded-2xl p-5 bg-black/25 border border-white/10">
              <p className="text-[14px] leading-relaxed whitespace-pre-line font-medium text-[#ebebf5]">
                {analysis_text}
              </p>
            </div>
          )}
          {vibe_check && (
            <div className="rounded-2xl p-4 mt-3 bg-violet-500/10 border border-violet-500/20">
              <p className="text-[13px] text-white/90">{vibe_check}</p>
            </div>
          )}
          <div className="mt-5 pt-4 flex items-center justify-center gap-2 select-none border-t border-white/10">
            <WaveLogoIcon size={13} className="opacity-65" />
            <span className="text-[12px] font-bold tracking-widest uppercase text-white/60">thevibecheckr.com</span>
          </div>
        </div>
      </div>

      {/* Main Responsive Bento Result Studio */}
      <div className="flex-1 px-4 sm:px-6 pb-10 pt-2 w-full max-w-[460px] md:max-w-3xl lg:max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Tool Identity, Score & Actions */}
        <m.div variants={resultItemVariants} className="lg:col-span-5 flex flex-col gap-4 w-full">
          <div className="glass-panel p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-28 rounded-full"
              style={{ background: `linear-gradient(90deg, transparent, ${theme.grad1}, ${theme.grad2}, transparent)` }}
            />

            <div
              className="w-16 h-16 rounded-2xl mt-2 mb-4 flex items-center justify-center border"
              style={{
                backgroundColor: `${color}18`,
                borderColor: `${color}38`,
                boxShadow: `0 0 28px ${color}24`,
              }}
            >
              <ThemeIcon className="w-8 h-8" style={{ color }} />
            </div>

            {extrasType === "delulu-check" && typeof delulu_score === "number" && (
              <div className="mb-4 flex flex-col items-center gap-2">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                    <m.circle
                      cx="50" cy="50" r="42"
                      fill="none"
                      stroke={getDeluluColor(delulu_score)}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - delulu_score / 100) }}
                      transition={{ delay: 0.4, duration: 1.1, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="font-display text-3xl font-black" style={{ color: getDeluluColor(delulu_score) }}>
                      {delulu_score}
                    </span>
                    <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider">{t.deluluLabel}</span>
                  </div>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide border"
                  style={{
                    backgroundColor: `${getDeluluColor(delulu_score)}18`,
                    color: getDeluluColor(delulu_score),
                    borderColor: `${getDeluluColor(delulu_score)}35`,
                  }}
                >
                  {getDeluluLabel(delulu_score)}
                </span>
              </div>
            )}

            {extrasType === "profile-autopsy" && typeof profile_overall_score === "number" && (
              <div className="mb-4 flex flex-col items-center gap-2">
                {profile_platform && (
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide bg-violet-500/15 text-violet-300 border border-violet-500/30">
                      {profile_platform}
                    </span>
                    {profile_mode && (
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide bg-white/5 text-white/65 border border-white/10">
                        {profile_mode === "self" ? (locale === "tr" ? "Kendi Profilim" : "Self Audit") : (locale === "tr" ? "Dedektif Modu" : "Detective Mode")}
                      </span>
                    )}
                  </div>
                )}
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                    <m.circle
                      cx="50" cy="50" r="42"
                      fill="none"
                      stroke={getScoreColor(profile_overall_score)}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - profile_overall_score / 100) }}
                      transition={{ delay: 0.4, duration: 1.1, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="font-display text-3xl font-black" style={{ color: getScoreColor(profile_overall_score) }}>
                      {profile_overall_score}
                    </span>
                    <span className="text-[9px] font-bold text-white/50 uppercase tracking-wider mt-0.5">
                      {profile_mode === "other" ? (locale === "tr" ? "Vibe Skoru" : "Vibe Score") : (locale === "tr" ? "Profil Skoru" : "Profile Score")}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-white/55 mb-1">
              {getThemeLabel(extrasType, t)}
            </span>
            <h1 className="font-display text-2xl sm:text-[26px] font-bold leading-snug" style={{ color }}>
              {title}
            </h1>
          </div>

          {/* Action Studio Panel (Desktop Left Column) */}
          <div className="hidden lg:block">{renderActionStudio()}</div>
        </m.div>

        {/* Right Column: Verdict, Detailed Analysis, Rizz/Profile Breakdown & Next Steps */}
        <m.div variants={resultItemVariants} className="lg:col-span-7 flex flex-col gap-4 w-full">
          {verdict && (
            <div className="glass-panel p-5 border-l-4 flex items-start gap-3" style={{ borderLeftColor: color }}>
              <Sparkles className="h-4 w-4 shrink-0 mt-1" style={{ color }} />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color }}>
                  {locale === "tr" ? "Net Karar" : "Verdict"}
                </p>
                <p className="text-sm sm:text-[15px] font-semibold text-white/95 leading-relaxed">{verdict}</p>
              </div>
            </div>
          )}

          {analysis_text && (
            <div className="glass-panel p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <ThemeIcon className="w-4 h-4" style={{ color }} />
                  <h2 className="font-display text-base font-bold text-white">
                    {locale === "tr" ? "Detaylı Analiz" : "Detailed Breakdown"}
                  </h2>
                </div>
                <span className="text-[11px] font-medium text-white/45 uppercase tracking-wider">
                  {getThemeLabel(extrasType, t)}
                </span>
              </div>
              <p className="text-[15px] leading-[1.78] whitespace-pre-line font-normal text-white/90">
                {analysis_text}
              </p>
            </div>
          )}

          {/* Profile Autopsy Breakdown */}
          {extrasType === "profile-autopsy" && (
            <div className="flex flex-col gap-4">
              {profile_green_flags && profile_green_flags.length > 0 && (
                <div className="glass-panel p-5 border-l-4 border-l-emerald-400">
                  <h3 className="text-[11px] font-bold text-emerald-400 mb-2.5 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {locale === "tr" ? "Green Flag'ler" : "Green Flags"}
                  </h3>
                  <ul className="space-y-2">
                    {profile_green_flags.map((flag, i) => (
                      <li key={i} className="text-sm text-white/85 flex items-start gap-2">
                        <span className="text-emerald-400 mt-0.5 shrink-0">•</span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {profile_red_flags && profile_red_flags.length > 0 && (
                <div className="glass-panel p-5 border-l-4 border-l-red-400">
                  <h3 className="text-[11px] font-bold text-red-400 mb-2.5 uppercase tracking-wider flex items-center gap-1.5">
                    <Flag className="w-3.5 h-3.5" />
                    {locale === "tr" ? "Red Flag'ler" : "Red Flags"}
                  </h3>
                  <ul className="space-y-2">
                    {profile_red_flags.map((flag, i) => (
                      <li key={i} className="text-sm text-white/85 flex items-start gap-2">
                        <span className="text-red-400 mt-0.5 shrink-0">•</span>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {profile_top_fixes && profile_top_fixes.length > 0 && (
                <div className="glass-panel p-5 border-l-4 border-l-violet-400">
                  <h3 className="text-[11px] font-bold text-violet-400 mb-2.5 uppercase tracking-wider flex items-center gap-1.5">
                    {profile_mode === "other" ? (
                      <>
                        <Crosshair className="w-3.5 h-3.5" />
                        <span>{locale === "tr" ? "Taktikler & Uyarılar" : "Approaching Tips"}</span>
                      </>
                    ) : (
                      <>
                        <Wrench className="w-3.5 h-3.5" />
                        <span>{locale === "tr" ? "Acil Fix'ler" : "Top Fixes"}</span>
                      </>
                    )}
                  </h3>
                  <ol className="space-y-2">
                    {profile_top_fixes.map((fix, i) => (
                      <li key={i} className="text-sm text-white/85 flex items-start gap-3">
                        <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black mt-0.5 bg-violet-500/25 text-violet-300">
                          {i + 1}
                        </span>
                        {fix}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* Rizz Architect Breakdown */}
          {extrasType === "rizz-architect" && (
            <div className="flex flex-col gap-4">
              {vibe_check && (
                <div className="glass-panel p-5 border-l-4 border-l-violet-400">
                  <h3 className="text-[11px] font-bold text-violet-400 mb-1.5 uppercase tracking-wider">{t.vibeCheckLabel}</h3>
                  <p className="text-[15px] leading-relaxed font-medium text-white/90">{vibe_check}</p>
                </div>
              )}

              {roast && (
                <div className="glass-panel p-5 border-l-4 border-l-red-400">
                  <h3 className="text-[11px] font-bold text-red-400 mb-1.5 uppercase tracking-wider">{t.roastLabel}</h3>
                  <p className="text-[15px] leading-relaxed font-medium text-white/90">{roast}</p>
                </div>
              )}

              {rizz_options && rizz_options.length > 0 && (
                <div className="glass-panel p-5 flex flex-col gap-3">
                  <h3 className="text-[11px] font-bold text-white/60 uppercase tracking-wider">{t.guruRepliesLabel}</h3>
                  {rizz_options.map((option, i) => (
                    <div key={i} className="rounded-xl p-4 bg-black/25 border border-white/10">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider bg-violet-500/20 text-violet-200">
                          {option.type}
                        </span>
                        <button
                          data-exclude-share="true"
                          onClick={() => {
                            navigator.clipboard.writeText(option.text);
                            hapticLight();
                            setCopiedIndex(i);
                            setTimeout(() => setCopiedIndex(null), 2000);
                          }}
                          className="text-white/50 hover:text-white transition-colors p-1 flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedIndex === i ? (
                            <>
                              <span className="text-[10px] text-green-400 font-bold uppercase">{t.copied}</span>
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                          )}
                        </button>
                      </div>
                      <p className="text-[15px] leading-relaxed font-medium text-white">{option.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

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
                    {locale === "tr" ? "Selfie ile aura puanı al" : "Score your vibe with a selfie"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors shrink-0" />
            </button>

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
                    {locale === "tr" ? "2 fotoğrafla kimyanızı çöz" : "Test chemistry with 2 photos"}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/40 group-hover:text-white transition-colors shrink-0" />
            </button>
          </div>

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
            className="glass-panel px-4 py-3 text-xs font-semibold text-white/65 hover:text-white flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            <Radar className="w-3.5 h-3.5 text-amber-300" />
            <span>{locale === "tr" ? "Kriz Merkezindeki Diğer Araçlara Dön" : "Explore More Tools in Crisis Center"}</span>
          </button>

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
