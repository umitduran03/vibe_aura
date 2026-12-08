"use client";

import { useCallback, useEffect, useRef, useTransition } from "react";
import { m, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Sparkles, Clock, Heart, Loader2 } from "lucide-react";

import ProgressDots from "@/components/ProgressDots";
import ModeSelector from "@/components/ModeSelector";
import DailyVibeBanner from "@/components/DailyVibeBanner";
import SoloScenarioSelector from "@/components/SoloScenarioSelector";
import AgeZodiacStep from "@/components/steps/AgeZodiacStep";
import RelationshipStep from "@/components/steps/RelationshipStep";
import MagicQuestionStep from "@/components/steps/MagicQuestionStep";
import DuoStep from "@/components/steps/DuoStep";
import TokenBadge from "@/components/TokenBadge";
import SettingsDrawer from "@/components/SettingsDrawer";
import GlassButton from "@/components/ui/GlassButton";
import { WaveLogoIcon } from "@/components/ui/WaveLogoIcon";
import { slideVariants } from "@/lib/animations";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import { TOTAL_STEPS } from "@/lib/constants";
import { useAppStore } from "@/store/useAppStore";

const WIZARD_STRINGS = {
  en: { continue: "Continue", back: "Back", loading: "Loading...", analyzeSolo: "Analyze My Vibe", analyzeDuo: "Analyze Duo Vibe", skip: "Skip, show me the results" },
  tr: { continue: "Devam Et", back: "Geri", loading: "Yükleniyor...", analyzeSolo: "Vibe'ımı Analiz Et", analyzeDuo: "İkili Vibe'ı Analiz Et", skip: "Geç, sonuçları göster" },
} as const;

interface WizardFlowProps {
  onComplete: () => void;
}

const DUO_TOTAL_STEPS = 1;

export default function WizardFlow({ onComplete }: WizardFlowProps) {
  const step = useAppStore((s) => s.wizardStep);
  const direction = useAppStore((s) => s.wizardDirection);
  const userData = useAppStore((s) => s.userData);
  const analysisMode = useAppStore((s) => s.analysisMode);
  const duoPerson1 = useAppStore((s) => s.duoPerson1);
  const duoPerson2 = useAppStore((s) => s.duoPerson2);
  const photoUrl = useAppStore((s) => s.photoUrl);
  const setWizardStep = useAppStore((s) => s.setWizardStep);
  const updateUserData = useAppStore((s) => s.updateUserData);
  const locale = useAppStore((s) => s.locale);
  const isAnalyzing = useAppStore((s) => s.isAnalyzing);
  const wt = WIZARD_STRINGS[locale];
  const stepContentRef = useRef<HTMLDivElement>(null);
  const actionLockRef = useRef(false);
  const stepLockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyLockRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    stepContentRef.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
    actionLockRef.current = false;
  }, [step, analysisMode]);

  useEffect(() => {
    if (!isAnalyzing) {
      actionLockRef.current = false;
    }
  }, [isAnalyzing]);

  useEffect(() => {
    return () => {
      if (stepLockTimerRef.current) clearTimeout(stepLockTimerRef.current);
    };
  }, []);

  const isDuo = analysisMode === "duo";
  const totalSteps = isDuo ? DUO_TOTAL_STEPS : TOTAL_STEPS;

  const canProceed = useCallback(() => {
    if (isDuo) {
      switch (step) {
        case 0:
          return (
            duoPerson1.zodiac !== null &&
            duoPerson2.zodiac !== null &&
            duoPerson1.photoBase64 !== null &&
            duoPerson2.photoBase64 !== null
          );
        default:
          return false;
      }
    }
    switch (step) {
      case 0:
        return userData.zodiac !== null;
      case 1:
        return userData.relationship !== null;
      case 2:
        return photoUrl !== null;
      default:
        return false;
    }
  }, [
    step,
    isDuo,
    userData.zodiac,
    userData.relationship,
    duoPerson1.zodiac,
    duoPerson2.zodiac,
    duoPerson1.photoBase64,
    duoPerson2.photoBase64,
    photoUrl,
  ]);

  const [isPending, startTransition] = useTransition();

  const lockStepBriefly = () => {
    actionLockRef.current = true;
    if (stepLockTimerRef.current) clearTimeout(stepLockTimerRef.current);
    stepLockTimerRef.current = setTimeout(() => {
      actionLockRef.current = false;
    }, 350);
  };

  const goNext = () => {
    if (actionLockRef.current || isPending || isAnalyzing) return;
    hapticLight();
    if (step < totalSteps - 1) {
      lockStepBriefly();
      startTransition(() => {
        setWizardStep(step + 1, 1);
      });
    } else {
      actionLockRef.current = true;
      hapticMedium();
      onComplete();
    }
  };

  const goBack = () => {
    if (actionLockRef.current || isPending || isAnalyzing) return;
    hapticLight();
    if (step > 0) {
      lockStepBriefly();
      startTransition(() => {
        setWizardStep(step - 1, -1);
      });
    }
  };

  const handleSkip = () => {
    if (actionLockRef.current || isPending || isAnalyzing) return;
    actionLockRef.current = true;
    hapticLight();
    onComplete();
  };

  const isLastStep = step === totalSteps - 1;
  const isBusy = isPending || isAnalyzing;
  const showSkipBtn =
    (!isDuo && step === 2) ||
    (isDuo &&
      step === 0 &&
      duoPerson1.zodiac !== null &&
      duoPerson2.zodiac !== null);

  const renderPrimaryCta = () => (
    <GlassButton
      onClick={goNext}
      disabled={isBusy || !canProceed()}
      variant="primary"
      className="w-full flex items-center justify-center gap-2"
    >
      {isAnalyzing || (isPending && !isLastStep) ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {wt.loading}
        </>
      ) : isLastStep ? (
        isDuo ? (
          <>
            <Heart className="h-4 w-4" />
            {wt.analyzeDuo}
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            {wt.analyzeSolo}
          </>
        )
      ) : (
        <>
          {wt.continue}
          <ChevronRight className="h-4 w-4" />
        </>
      )}
    </GlassButton>
  );

  const renderSkipButton = () =>
    showSkipBtn ? (
      <m.button
        type="button"
        onClick={handleSkip}
        disabled={isBusy}
        className="mt-2 w-full text-center text-sm text-white/55 hover:text-white/85 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {wt.skip}
      </m.button>
    ) : null;

  const renderStep = () => {
    if (analysisMode === "duo") {
      switch (step) {
        case 0:
          return (
            <div className="w-full max-w-[560px] md:max-w-[680px] lg:max-w-none mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start py-1 lg:py-4">
              <div className="lg:col-span-4 flex flex-col">
                <DailyVibeBanner />
                <ModeSelector />
              </div>
              <div className="lg:col-span-8 lg:glass-panel lg:p-7 xl:p-8 flex flex-col gap-6">
                <DuoStep />
                <div className="hidden lg:block pt-2">
                  {renderPrimaryCta()}
                  {renderSkipButton()}
                </div>
              </div>
            </div>
          );
        default:
          return null;
      }
    }
    switch (step) {
      case 0:
        return (
          <div className="w-full max-w-[560px] lg:max-w-none mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start py-1 lg:py-4">
            <div className="lg:col-span-5 flex flex-col">
              <DailyVibeBanner />
              <ModeSelector />
            </div>
            <div className="lg:col-span-7 lg:glass-panel lg:p-7 xl:p-8 flex flex-col gap-6">
              <SoloScenarioSelector />
              <AgeZodiacStep
                selectedAge={userData.age}
                selectedZodiac={userData.zodiac}
                onAgeChange={(age) => updateUserData({ age })}
                onZodiacChange={(zodiac) => updateUserData({ zodiac })}
              />
              <div className="hidden lg:block pt-2">
                {renderPrimaryCta()}
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="max-w-[460px] md:max-w-2xl lg:max-w-3xl mx-auto w-full md:glass-panel md:p-8 md:my-4">
            <RelationshipStep
              selected={userData.relationship}
              onSelect={(relationship) => updateUserData({ relationship })}
            />
            <div className="hidden md:block pt-5 mt-6 border-t border-white/[0.07]">
              {renderPrimaryCta()}
              <button
                type="button"
                onClick={goBack}
                disabled={isBusy}
                className="mt-3 w-full text-center text-sm text-white/60 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                {wt.back}
              </button>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="max-w-[460px] md:max-w-2xl lg:max-w-3xl mx-auto w-full md:glass-panel md:p-8 md:my-4">
            <MagicQuestionStep
              value={userData.magicText}
              onChange={(magicText) => updateUserData({ magicText })}
            />
            <div className="hidden md:block pt-5 mt-6 border-t border-white/[0.07]">
              {renderPrimaryCta()}
              <button
                type="button"
                onClick={goBack}
                disabled={isBusy}
                className="mt-3 w-full text-center text-sm text-white/60 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                {wt.back}
              </button>
              {renderSkipButton()}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <m.div
      className="flex flex-col min-h-dvh"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      {/* Header */}
      <div className="flex-shrink-0 px-4 md:px-6 pt-4 pb-2">
        <div className="flex items-center justify-between gap-2 md:px-5 md:py-3 md:rounded-2xl md:bg-white/[0.03] md:border md:border-white/[0.08]">
          {/* Left: Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <WaveLogoIcon size={18} className="shrink-0" />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white/95 truncate">
              VibeCheckr<span className="text-accent">.</span>
            </span>
          </div>

          {/* Center: Tablet & Desktop Progress */}
          <div className="hidden md:block">
            <ProgressDots currentStep={step} totalOverride={totalSteps} compact />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <TokenBadge />
            <Link
              href={`/${locale}/history`}
              prefetch={false}
              onClick={(e) => {
                if (historyLockRef.current) {
                  e.preventDefault();
                  return;
                }
                historyLockRef.current = true;
                hapticLight();
              }}
            >
              <m.div
                className="flex items-center justify-center p-1.5 sm:p-2 rounded-full bg-white/5 border border-white/10 text-white/65 hover:text-foreground hover:bg-white/10 transition-colors"
                whileTap={{ scale: 0.9 }}
                aria-label="History"
              >
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </m.div>
            </Link>
            <SettingsDrawer />
          </div>
        </div>

        {/* Mobile Progress */}
        <div className="md:hidden mt-1">
          <ProgressDots currentStep={step} totalOverride={totalSteps} />
        </div>
      </div>

      {/* Step Content */}
      <div
        ref={stepContentRef}
        className={`flex-1 px-4 sm:px-6 overflow-y-auto overflow-x-hidden relative ${
          isAnalyzing ? "pointer-events-none select-none" : ""
        }`}
      >
        <AnimatePresence
          mode="wait"
          custom={direction}
          onExitComplete={() => {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
            stepContentRef.current?.scrollTo({ top: 0, left: 0, behavior: "instant" });
          }}
        >
          <m.div
            key={`${analysisMode}-${step}`}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full"
          >
            {renderStep()}
          </m.div>
        </AnimatePresence>
      </div>

      {/* Footer Navigation (always shown on <lg for step 0, and on <md for steps 1 and 2) */}
      <div
        className={`flex-shrink-0 px-4 sm:px-6 pb-8 pt-4 w-full mx-auto ${
          step === 0 ? "lg:hidden max-w-[560px] md:max-w-[680px]" : "md:hidden max-w-[460px]"
        }`}
      >
        {renderPrimaryCta()}

        <AnimatePresence>
          {step > 0 && (
            <m.button
              type="button"
              onClick={goBack}
              disabled={isBusy}
              className="mt-3 w-full text-center text-sm text-white/60 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              whileTap={{ scale: 0.97 }}
            >
              <ChevronLeft className="h-4 w-4" />
              {wt.back}
            </m.button>
          )}
        </AnimatePresence>

        {renderSkipButton()}
      </div>
    </m.div>
  );
}
