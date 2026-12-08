"use client";

import { motion } from "framer-motion";
import { tapScale, hoverScale } from "@/lib/animations";
import { hapticLight } from "@/lib/haptics";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
  glowColor?: string;
}

export default function GlassCard({
  children,
  selected = false,
  onClick,
  className = "",
  glowColor,
}: GlassCardProps) {
  const glowStyle = selected && glowColor
    ? { boxShadow: `0 0 24px ${glowColor}, inset 0 0 24px ${glowColor}` }
    : {};

  const handleClick = () => {
    hapticLight();
    onClick?.();
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileTap={tapScale}
      whileHover={hoverScale}
      className={`
        rounded-2xl p-4 text-left transition-all duration-300 cursor-pointer w-full border
        ${selected
          ? "border-accent/45 bg-accent/15 shadow-[0_0_24px_rgba(192,132,252,0.16)]"
          : "bg-white/[0.03] border-white/[0.08] shadow-none hover:bg-white/[0.06] hover:border-white/15"
        }
        ${className}
      `}
      style={glowStyle}
      layout
    >
      {children}
    </motion.button>
  );
}
