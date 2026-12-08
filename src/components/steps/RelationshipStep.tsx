"use client";

import { motion } from "framer-motion";
import { Crown, Flame, MessageCircle, Lock, Ban, HeartHandshake } from "lucide-react";
import { RELATIONSHIP_OPTIONS } from "@/lib/constants";
import { cardGridVariants, cardItemVariants } from "@/lib/animations";
import GlassCard from "@/components/ui/GlassCard";
import { useT } from "@/hooks/useT";

interface RelationshipStepProps {
  selected: string | null;
  onSelect: (id: string) => void;
}

const REL_ICONS: Record<string, typeof Crown> = {
  single: Crown,
  toxic: Flame,
  talking: MessageCircle,
  taken: Lock,
  done: Ban,
};

export default function RelationshipStep({
  selected,
  onSelect,
}: RelationshipStepProps) {
  const t = useT();

  const getRelationshipLabel = (id: string) => {
    switch (id) {
      case "single": return t.relSingleThriving;
      case "toxic": return t.relToxicLoop;
      case "talking": return t.relTalkingStage;
      case "taken": return t.relTaken;
      case "done": return t.relDone;
      default: return "";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <motion.h2
          className="font-display text-center text-xl sm:text-2xl font-bold text-foreground mb-1.5 flex items-center justify-center gap-2"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <span>{t.relationshipTitle}</span>
          <HeartHandshake className="w-5 h-5 text-accent" />
        </motion.h2>
        <motion.p
          className="text-center text-sm text-text-secondary mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {t.relationshipSubtitle}
        </motion.p>
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
        variants={cardGridVariants}
        initial="hidden"
        animate="visible"
      >
        {RELATIONSHIP_OPTIONS.map((option, idx) => {
          const RelIcon = REL_ICONS[option.id] || Crown;
          const isSelected = selected === option.id;
          return (
            <motion.div
              key={option.id}
              variants={cardItemVariants}
              className={idx === RELATIONSHIP_OPTIONS.length - 1 ? "sm:col-span-2" : ""}
            >
              <GlassCard
                selected={isSelected}
                onClick={() => onSelect(option.id)}
                glowColor={
                  isSelected
                    ? "rgba(192, 132, 252, 0.16)"
                    : undefined
                }
                className="!p-4 flex flex-row items-center gap-4 h-full"
              >
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-accent/20 border-accent/40 text-accent"
                      : "bg-white/[0.05] border-white/10 text-white/70"
                  }`}
                >
                  <RelIcon className="w-5 h-5" />
                </div>
                <span className="text-[15px] font-medium text-foreground">
                  {getRelationshipLabel(option.id)}
                </span>
                {isSelected && (
                  <motion.div
                    className="ml-auto flex-shrink-0 h-5 w-5 rounded-full bg-accent flex items-center justify-center"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <svg
                      className="h-3 w-3 text-background"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </motion.div>
                )}
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
