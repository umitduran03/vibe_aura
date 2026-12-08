"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HeartCrack,
  Sparkles,
  Zap,
  X,
  Smartphone,
  MessageSquareQuote,
  BatteryCharging,
  ScanSearch,
  Loader2,
} from "lucide-react";
import { useAppStore, type ExtrasType } from "@/store/useAppStore";
import { hapticMedium, hapticLight } from "@/lib/haptics";

import { useT } from "@/hooks/useT";
import { EXTRAS_TOKEN_COSTS } from "@/lib/economy";

export default function ExtrasShowcaseModal() {
  const t = useT();
  const isOpen = useAppStore((s) => s.isExtrasShowcaseOpen);
  const setExtrasShowcaseOpen = useAppStore((s) => s.setExtrasShowcaseOpen);
  const setExtrasType = useAppStore((s) => s.setExtrasType);
  const setExtrasModalOpen = useAppStore((s) => s.setExtrasModalOpen);
  const [selectingId, setSelectingId] = useState<ExtrasType | null>(null);
  const selectingRef = useRef(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpen) {
      selectingRef.current = false;
      setSelectingId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  const EXTRAS_CARDS: {
    id: ExtrasType;
    title: string;
    description: string;
    cost: number;
    gradient: string;
    borderColor: string;
    glowColor: string;
    iconColor: string;
    iconBg: string;
    Icon: typeof Zap;
  }[] = [
    {
      id: "delulu-check",
      title: t.extrasDeluluTitle,
      description: t.extrasDeluluDesc,
      cost: EXTRAS_TOKEN_COSTS["delulu-check"],
      gradient: "from-amber-500/20 via-yellow-500/10 to-transparent",
      borderColor: "border-amber-500/30",
      glowColor: "rgba(245, 158, 11, 0.14)",
      iconColor: "text-amber-300",
      iconBg: "bg-amber-500/15 border-amber-500/25",
      Icon: Smartphone,
    },
    {
      id: "rizz-architect",
      title: t.extrasRizzTitle,
      description: t.extrasRizzDesc,
      cost: EXTRAS_TOKEN_COSTS["rizz-architect"],
      gradient: "from-violet-500/20 via-purple-500/10 to-transparent",
      borderColor: "border-violet-500/30",
      glowColor: "rgba(139, 92, 246, 0.14)",
      iconColor: "text-violet-300",
      iconBg: "bg-violet-500/15 border-violet-500/25",
      Icon: MessageSquareQuote,
    },
    {
      id: "situationship",
      title: t.extrasSitTitle,
      description: t.extrasSitDesc,
      cost: EXTRAS_TOKEN_COSTS.situationship,
      gradient: "from-fuchsia-500/20 via-purple-500/10 to-transparent",
      borderColor: "border-fuchsia-500/30",
      glowColor: "rgba(217, 70, 239, 0.14)",
      iconColor: "text-fuchsia-300",
      iconBg: "bg-fuchsia-500/15 border-fuchsia-500/25",
      Icon: Zap,
    },
    {
      id: "toxic-ex",
      title: t.extrasToxicTitle,
      description: t.extrasToxicDesc,
      cost: EXTRAS_TOKEN_COSTS["toxic-ex"],
      gradient: "from-red-500/20 via-orange-500/10 to-transparent",
      borderColor: "border-red-500/30",
      glowColor: "rgba(239, 68, 68, 0.14)",
      iconColor: "text-red-300",
      iconBg: "bg-red-500/15 border-red-500/25",
      Icon: HeartCrack,
    },
    {
      id: "profile-autopsy",
      title: t.profileAutopsyTitle,
      description: t.profileAutopsyDesc,
      cost: EXTRAS_TOKEN_COSTS["profile-autopsy"],
      gradient: "from-indigo-500/20 via-violet-500/10 to-transparent",
      borderColor: "border-indigo-500/30",
      glowColor: "rgba(124, 58, 237, 0.14)",
      iconColor: "text-indigo-300",
      iconBg: "bg-indigo-500/15 border-indigo-500/25",
      Icon: ScanSearch,
    },
    {
      id: "mood-reset",
      title: t.extrasMoodTitle,
      description: t.extrasMoodDesc,
      cost: EXTRAS_TOKEN_COSTS["mood-reset"],
      gradient: "from-cyan-500/20 via-teal-500/10 to-transparent",
      borderColor: "border-cyan-500/30",
      glowColor: "rgba(6, 182, 212, 0.14)",
      iconColor: "text-cyan-300",
      iconBg: "bg-cyan-500/15 border-cyan-500/25",
      Icon: BatteryCharging,
    },
  ];

  const handleSelect = (type: ExtrasType) => {
    if (selectingRef.current) return;
    selectingRef.current = true;
    setSelectingId(type);
    hapticMedium();
    void import("@/components/ExtrasModal");
    setExtrasShowcaseOpen(false);
    setExtrasType(type);
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setExtrasModalOpen(true);
      selectingRef.current = false;
      setSelectingId(null);
    }, 180);
  };

  const closeModal = () => {
    if (selectingRef.current) return;
    hapticLight();
    setExtrasShowcaseOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 220 }}
            onPointerEnter={() => { void import("@/components/ExtrasModal"); }}
            className="relative w-full max-w-[440px] sm:max-w-xl md:max-w-2xl max-h-[92dvh] overflow-y-auto surface-modal rounded-t-3xl sm:rounded-3xl pb-6"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-5 bg-[#121022]/90 backdrop-blur-xl border-b border-white/[0.08]">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-fuchsia-400" />
                <span>{t.extrasShowcaseTitle}</span>
              </h2>
              <button
                onClick={closeModal}
                aria-label="Close"
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 text-white/60 hover:text-white" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5">
              <p className="text-sm text-white/65 mb-4 leading-relaxed">
                {t.extrasShowcaseDesc}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {EXTRAS_CARDS.map((card, i) => {
                  const CardIcon = card.Icon;
                  return (
                    <motion.button
                      key={card.id}
                      onClick={() => handleSelect(card.id)}
                      onPointerEnter={() => { void import("@/components/ExtrasModal"); }}
                      disabled={selectingId !== null}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + i * 0.05 }}
                      whileTap={{ scale: 0.97 }}
                      whileHover={{ scale: 1.015 }}
                      className={`relative w-full flex items-center p-4 rounded-2xl border ${card.borderColor} bg-white/[0.03] cursor-pointer transition-all duration-300 hover:bg-white/[0.07] overflow-hidden text-left group h-full disabled:opacity-65 disabled:cursor-not-allowed`}
                      style={{
                        boxShadow: `0 8px 28px ${card.glowColor}`,
                      }}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-45 transition-opacity duration-300 pointer-events-none`} />

                      <div className={`relative flex shrink-0 items-center justify-center w-11 h-11 rounded-xl border mr-3.5 ${card.iconBg}`}>
                        <CardIcon className={`w-5 h-5 ${card.iconColor}`} />
                      </div>

                      <div className="relative flex-1 min-w-0 pr-3">
                        <h3 className="text-[14px] font-bold text-white/95 mb-0.5 leading-snug">
                          {card.title}
                        </h3>
                        <p className="text-xs text-white/60 leading-snug line-clamp-2">
                          {card.description}
                        </p>
                      </div>

                      <div className="relative flex shrink-0 items-center justify-center px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-bold text-white/95 border border-white/10 min-w-[44px]">
                        {selectingId === card.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-300" />
                        ) : (
                          <>✦ {card.cost}</>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
