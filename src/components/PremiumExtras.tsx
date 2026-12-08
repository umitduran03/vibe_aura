"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Radar } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { hapticLight } from "@/lib/haptics";
import { useT } from "@/hooks/useT";

export default function PremiumExtras() {
  const setExtrasShowcaseOpen = useAppStore((s) => s.setExtrasShowcaseOpen);
  const t = useT();

  const handleClick = () => {
    if (useAppStore.getState().isExtrasShowcaseOpen) return;
    hapticLight();
    void import("@/components/ExtrasShowcaseModal");
    setExtrasShowcaseOpen(true);
  };

  const prewarmShowcase = () => {
    void import("@/components/ExtrasShowcaseModal");
  };

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.45 }}
    >
      <motion.button
        onClick={handleClick}
        onPointerEnter={prewarmShowcase}
        onTouchStart={prewarmShowcase}
        whileTap={{ scale: 0.98 }}
        whileHover={{ scale: 1.01 }}
        className="relative w-full flex items-center justify-between p-4 rounded-2xl border border-white/10 hover:border-fuchsia-500/35 bg-white/[0.03] cursor-pointer transition-all duration-300 hover:bg-white/[0.06] overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-500/10 via-purple-500/5 to-transparent opacity-30 pointer-events-none group-hover:opacity-80 transition-opacity" />

        <div className="relative flex items-center gap-3.5 flex-1 pr-3">
          <div className="flex shrink-0 items-center justify-center w-11 h-11 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/25">
            <Radar className="w-5 h-5 text-fuchsia-300" />
          </div>
          <div className="text-left flex-1 min-w-0">
            <h3 className="text-[14px] font-bold text-white/95 truncate">{t.crisisCenter}</h3>
            <p className="text-xs text-white/65 mt-0.5 font-medium leading-snug">{t.crisisSub}</p>
          </div>
        </div>

        <div className="relative flex shrink-0 items-center gap-2 text-fuchsia-300">
          <Sparkles className="w-4 h-4 opacity-75 shrink-0" />
          <ArrowRight className="w-4 h-4 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0" />
        </div>
      </motion.button>
    </motion.div>
  );
}
