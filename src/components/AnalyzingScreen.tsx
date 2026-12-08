"use client";

import { m } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/hooks/useT";

export default function AnalyzingScreen() {
  const analysisMode = useAppStore((s) => s.analysisMode);
  const soloScenario = useAppStore((s) => s.soloScenario);
  const duoRelationType = useAppStore((s) => s.duoRelationType);
  const extrasType = useAppStore((s) => s.extrasType);

  const t = useT();
  const locale = useAppStore((s) => s.locale);

  // Lock the phrases on mount so they don't jump if state resets during unmount
  const [loadingPhrases] = useState(() => {
    if (extrasType) {
      switch (extrasType) {
        case "toxic-ex": return t.analyzingToxicEx;
        case "situationship": return t.analyzingSituationship;
        case "mood-reset": return t.analyzingMoodReset;
        case "delulu-check": return t.analyzingDeluluCheck;
        case "rizz-architect": return t.analyzingRizzArchitect;
        case "profile-autopsy": return t.analyzingProfileAutopsy;
      }
    }

    if (analysisMode === "duo") {
      switch (duoRelationType) {
        case "flirt": return t.analyzingDuoFlirt;
        case "ex": return t.analyzingDuoEx;
        case "platonic": return t.analyzingDuoPlatonic;
        case "bff": return t.analyzingDuoBff;
        case "battle": return t.analyzingDuoBattle;
      }
    }

    switch (soloScenario) {
      case "roast": return t.analyzingSoloRoast;
      case "soulmate": return t.analyzingSoloSoulmate;
      case "general":
      default:
        return t.analyzingGeneral;
    }
  });

  return (
    <m.div
      className="fixed inset-0 z-50 flex flex-col justify-between items-center overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--mood-primary, #8b5cf6) 22%, #06060e) 0%, #06060e 72%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >

      {/* Safely Centered Animation Area */}
      <div className="flex-grow flex flex-col items-center justify-center gap-8 w-full pointer-events-none px-4">
        {/* Pulsing rings */}
        <div className="relative flex items-center justify-center sm:scale-110">
          {[1, 2, 3].map((ring) => (
            <m.div
              key={ring}
              className="absolute rounded-full border"
              style={{
                width: `${ring * 80}px`,
                height: `${ring * 80}px`,
                borderColor: "color-mix(in srgb, var(--mood-primary, #c084fc) 35%, transparent)",
              }}
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.25, 0.55, 0.25],
              }}
              transition={{
                duration: 2 + ring * 0.3,
                repeat: Infinity,
                ease: "easeInOut",
                delay: ring * 0.2,
              }}
            />
          ))}

          {/* Center icon */}
          <m.div
            animate={{
              scale: [1, 1.15, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 4, repeat: Infinity, ease: "linear" },
            }}
          >
            <Sparkles className="h-8 w-8" style={{ color: "var(--mood-primary, #c084fc)" }} />
          </m.div>
        </div>

        {/* Cycling text */}
        <div className="h-12 overflow-hidden w-full max-w-[360px]">
          <m.div
            animate={{ y: [0, -48, -96, -144, -192] }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
              times: [0, 0.25, 0.5, 0.75, 1],
            }}
          >
            {loadingPhrases.map((phrase, i) => (
              <div key={i} className="h-12 flex items-center justify-center px-4">
                <p className="font-display text-sm font-semibold text-white/75 tracking-widest uppercase text-center leading-relaxed">
                  {phrase}
                </p>
              </div>
            ))}
          </m.div>
        </div>
      </div>


      {/* Bottom glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full opacity-20 blur-[80px] pointer-events-none"
        style={{ backgroundColor: "var(--mood-secondary, #ec4899)" }}
      />
    </m.div>
  );
}
