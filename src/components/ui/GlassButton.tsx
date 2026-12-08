"use client";

import { motion } from "framer-motion";
import { tapScale } from "@/lib/animations";
import { hapticLight } from "@/lib/haptics";
import type { ReactNode } from "react";

interface GlassButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
}

export default function GlassButton({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  className = "",
  type = "button",
}: GlassButtonProps) {
  const variants: Record<"primary" | "secondary" | "ghost", string> = {
    primary: "text-white font-bold border border-white/20",
    secondary:
      "bg-white/[0.05] hover:bg-white/[0.09] border border-white/12 text-foreground font-semibold",
    ghost:
      "bg-transparent hover:bg-white/[0.06] text-white/70 hover:text-white font-medium",
  };

  const primaryStyle =
    variant === "primary"
      ? {
          background:
            "linear-gradient(135deg, var(--mood-primary, #8b5cf6) 0%, var(--mood-secondary, #ec4899) 100%)",
          boxShadow:
            "0 10px 30px -6px color-mix(in srgb, var(--mood-primary, #8b5cf6) 45%, transparent)",
        }
      : undefined;

  const handleClick = () => {
    if (!disabled) hapticLight();
    onClick?.();
  };

  return (
    <motion.button
      type={type}
      onClick={handleClick}
      disabled={disabled}
      whileTap={disabled ? {} : tapScale}
      whileHover={disabled ? {} : { scale: 1.015 }}
      style={primaryStyle}
      className={`
        rounded-2xl px-7 py-3.5 text-sm tracking-wide
        transition-all duration-300 cursor-pointer
        disabled:opacity-40 disabled:cursor-not-allowed
        ${variants[variant]}
        ${className}
      `}
    >
      {children}
    </motion.button>
  );
}
