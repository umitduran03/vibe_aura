"use client";

import { motion } from "framer-motion";
import { User, Users } from "lucide-react";
import { useAppStore, type AnalysisMode } from "@/store/useAppStore";
import { hapticLight } from "@/lib/haptics";
import PremiumExtras from "@/components/PremiumExtras";
import { useT } from "@/hooks/useT";
import { SOLO_TOKEN_COST, DUO_TOKEN_COST } from "@/lib/economy";

export default function ModeSelector() {
  const mode = useAppStore((s) => s.analysisMode);
  const setMode = useAppStore((s) => s.setAnalysisMode);
  const t = useT();

  const handleSelect = (m: AnalysisMode) => {
    hapticLight();
    setMode(m);
  };

  return (
    <div className="flex flex-col gap-3 w-full mb-5 mt-1">
      <motion.h2
        className="text-center lg:text-left text-base sm:text-lg font-bold text-foreground"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {t.modeTitle}
      </motion.h2>

      <motion.div
        className="flex flex-row gap-3 w-full"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        {/* Solo Card */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.015 }}
          onClick={() => handleSelect("solo")}
          className={`relative flex-1 flex flex-col p-4 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden group text-left ${
            mode === "solo"
              ? "bg-accent/15 border-accent/45 shadow-[0_0_22px_rgba(192,132,252,0.16)]"
              : "bg-white/[0.03] border-white/[0.08] shadow-none hover:bg-white/[0.06] hover:border-white/15"
          }`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br from-accent/10 via-purple-500/5 to-transparent pointer-events-none transition-opacity duration-300 ${
            mode === "solo" ? "opacity-60 group-hover:opacity-100" : "opacity-0 group-hover:opacity-35"
          }`} />

          <div className="relative flex justify-between items-start w-full mb-3">
            <div className={`flex shrink-0 items-center justify-center w-10 h-10 rounded-xl border transition-colors ${mode === "solo" ? "bg-accent/20 border-accent/35 shadow-[0_0_15px_rgba(192,132,252,0.3)]" : "bg-white/[0.05] border-white/10"}`}>
              <User className={`w-5 h-5 transition-colors ${mode === "solo" ? "text-accent" : "text-white/65"}`} />
            </div>

            <div className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-white/90 border border-white/10 backdrop-blur-md">
              ✦ {SOLO_TOKEN_COST}
            </div>
          </div>

          <div className="relative flex justify-between items-end w-full">
            <div className="pr-2">
              <h3 className="text-[14px] font-bold text-white">
                {t.modeSolo}
              </h3>
              <p className="text-xs text-white/65 mt-0.5 font-medium leading-tight">{t.modeSoloSub}</p>
            </div>

            <div className={`w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors mb-0.5 ${mode === "solo" ? "border-accent bg-accent/20" : "border-white/25 bg-white/5"}`}>
              {mode === "solo" && <div className="w-2 h-2 rounded-full bg-accent" />}
            </div>
          </div>
        </motion.button>

        {/* Duo Card */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          whileHover={{ scale: 1.015 }}
          onClick={() => handleSelect("duo")}
          className={`relative flex-1 flex flex-col p-4 rounded-2xl border transition-all duration-300 cursor-pointer overflow-hidden group text-left ${
            mode === "duo"
              ? "bg-pink-500/15 border-pink-500/45 shadow-[0_0_22px_rgba(236,72,153,0.16)]"
              : "bg-white/[0.03] border-white/[0.08] shadow-none hover:bg-white/[0.06] hover:border-white/15"
          }`}
        >
          <div className={`absolute inset-0 bg-gradient-to-br from-pink-500/10 via-rose-500/5 to-transparent pointer-events-none transition-opacity duration-300 ${
            mode === "duo" ? "opacity-60 group-hover:opacity-100" : "opacity-0 group-hover:opacity-35"
          }`} />

          <div className="relative flex justify-between items-start w-full mb-3">
            <div className={`flex shrink-0 items-center justify-center w-10 h-10 rounded-xl border transition-colors ${mode === "duo" ? "bg-pink-500/20 border-pink-500/35 shadow-[0_0_15px_rgba(236,72,153,0.3)]" : "bg-white/[0.05] border-white/10"}`}>
              <Users className={`w-5 h-5 transition-colors ${mode === "duo" ? "text-pink-400" : "text-white/65"}`} />
            </div>

            <div className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-white/90 border border-white/10 backdrop-blur-md">
              ✦ {DUO_TOKEN_COST}
            </div>
          </div>

          <div className="relative flex justify-between items-end w-full">
            <div className="pr-2">
              <h3 className="text-[14px] font-bold text-white">
                {t.modeDuo}
              </h3>
              <p className="text-xs text-white/65 mt-0.5 font-medium leading-tight">{t.modeDuoSub}</p>
            </div>

            <div className={`w-4 h-4 shrink-0 rounded-full border flex items-center justify-center transition-colors mb-0.5 ${mode === "duo" ? "border-pink-500 bg-pink-500/20" : "border-white/25 bg-white/5"}`}>
              {mode === "duo" && <div className="w-2 h-2 rounded-full bg-pink-500" />}
            </div>
          </div>
        </motion.button>
      </motion.div>

      <div className="w-full pt-0.5">
        <PremiumExtras />
      </div>

      {/* Subtle Separator (mobile & tablet) */}
      <motion.div
        className="w-full flex lg:hidden items-center justify-center mt-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent rounded-full" />
      </motion.div>
    </div>
  );
}
