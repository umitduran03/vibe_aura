"use client";

import { motion } from "framer-motion";
import { Sparkles, Flame, Heart } from "lucide-react";
import { useAppStore, type SoloScenario } from "@/store/useAppStore";
import { hapticLight } from "@/lib/haptics";
import { useT } from "@/hooks/useT";

export default function SoloScenarioSelector() {
  const scenario = useAppStore((s) => s.soloScenario);
  const setScenario = useAppStore((s) => s.setSoloScenario);
  const t = useT();

  const SCENARIOS: {
    id: SoloScenario;
    Icon: typeof Sparkles;
    label: string;
    activeClass: string;
    iconClass: string;
  }[] = [
    {
      id: "general",
      Icon: Sparkles,
      label: t.scenarioGeneral,
      activeClass: "bg-violet-500/15 border-violet-400/45 text-white shadow-[0_0_16px_rgba(139,92,246,0.18)]",
      iconClass: "text-violet-300",
    },
    {
      id: "roast",
      Icon: Flame,
      label: t.scenarioRoast,
      activeClass: "bg-orange-500/15 border-orange-400/45 text-white shadow-[0_0_16px_rgba(249,115,22,0.18)]",
      iconClass: "text-orange-400",
    },
    {
      id: "soulmate",
      Icon: Heart,
      label: t.scenarioSoulmate,
      activeClass: "bg-pink-500/15 border-pink-400/45 text-white shadow-[0_0_16px_rgba(236,72,153,0.18)]",
      iconClass: "text-pink-400",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="mb-2"
    >
      <h2 className="text-center text-xs font-semibold text-white/75 tracking-widest uppercase mb-3">
        {t.analysisType}
      </h2>
      <div className="flex gap-2.5">
        {SCENARIOS.map((s) => {
          const isSelected = scenario === s.id;
          const ScenarioIcon = s.Icon;
          return (
            <motion.button
              key={s.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => { hapticLight(); setScenario(s.id); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl text-xs font-semibold transition-all duration-300 cursor-pointer border ${
                isSelected
                  ? s.activeClass
                  : "bg-white/[0.04] border-white/[0.08] text-white/70 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <ScenarioIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? s.iconClass : "text-white/55"}`} />
              <span className="truncate">{s.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
