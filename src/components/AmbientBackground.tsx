"use client";

import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

const EXTRAS_PALETTES = {
  "toxic-ex": { primary: "#ef4444", secondary: "#f97316" },
  situationship: { primary: "#d946ef", secondary: "#8b5cf6" },
  "mood-reset": { primary: "#14b8a6", secondary: "#06b6d4" },
  "delulu-check": { primary: "#f59e0b", secondary: "#ea580c" },
  "rizz-architect": { primary: "#8b5cf6", secondary: "#6366f1" },
  "profile-autopsy": { primary: "#7c3aed", secondary: "#3b82f6" },
} as const;

const DUO_PALETTES = {
  battle: { primary: "#f59e0b", secondary: "#ef4444" },
  ex: { primary: "#ef4444", secondary: "#ec4899" },
  platonic: { primary: "#3b82f6", secondary: "#ec4899" },
  bff: { primary: "#06b6d4", secondary: "#8b5cf6" },
  flirt: { primary: "#ec4899", secondary: "#8b5cf6" },
} as const;

const SOLO_PALETTES = {
  roast: { primary: "#f97316", secondary: "#ef4444" },
  soulmate: { primary: "#ec4899", secondary: "#f43f5e" },
  general: { primary: "#8b5cf6", secondary: "#6366f1" },
} as const;

/**
 * AmbientBackground — Dynamically shifts `--mood-primary` and `--mood-secondary`
 * based on active screen, mode, scenario, or result aura color.
 */
export default function AmbientBackground() {
  const currentScreen = useAppStore((s) => s.currentScreen);
  const analysisMode = useAppStore((s) => s.analysisMode);
  const soloScenario = useAppStore((s) => s.soloScenario);
  const duoRelationType = useAppStore((s) => s.duoRelationType);
  const extrasType = useAppStore((s) => s.extrasType);
  const isExtrasModalOpen = useAppStore((s) => s.isExtrasModalOpen);
  const auraColor = useAppStore((s) => s.auraResult?.theme_color_hex);
  const duoColor = useAppStore((s) => s.duoResult?.theme_color_hex);
  const extrasColor = useAppStore((s) => s.extrasResult?.theme_color_hex);

  let palette: { primary: string; secondary: string } =
    SOLO_PALETTES[soloScenario] || SOLO_PALETTES.general;

  if (currentScreen === "result") {
    if (analysisMode === "duo" && duoColor) {
      palette = { primary: duoColor, secondary: "#ec4899" };
    } else if (auraColor) {
      palette = { primary: auraColor, secondary: "#6366f1" };
    }
  } else if (currentScreen === "extras-result" || (isExtrasModalOpen && extrasType)) {
    if (currentScreen === "extras-result" && extrasColor) {
      const base = extrasType ? EXTRAS_PALETTES[extrasType] : { secondary: "#8b5cf6" };
      palette = { primary: extrasColor, secondary: base.secondary };
    } else if (extrasType && EXTRAS_PALETTES[extrasType]) {
      palette = EXTRAS_PALETTES[extrasType];
    }
  } else if (analysisMode === "duo") {
    palette = DUO_PALETTES[duoRelationType] || DUO_PALETTES.flirt;
  }

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--mood-primary", palette.primary);
    root.style.setProperty("--mood-secondary", palette.secondary);
    root.style.setProperty("--mood-glow", `${palette.primary}47`);
  }, [palette.primary, palette.secondary]);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      <div
        className="absolute -top-52 left-[14%] w-[42rem] h-[42rem] md:w-[58rem] md:h-[58rem] rounded-full opacity-[0.14] transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle, ${palette.primary} 0%, transparent 68%)`,
        }}
      />
      <div
        className="absolute top-[10%] -right-28 w-[40rem] h-[40rem] md:w-[54rem] md:h-[54rem] rounded-full opacity-[0.13] transition-opacity duration-700"
        style={{
          background: `radial-gradient(circle, ${palette.secondary} 0%, transparent 68%)`,
        }}
      />
    </div>
  );
}
