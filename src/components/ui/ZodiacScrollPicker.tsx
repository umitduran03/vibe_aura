"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ZODIAC_SIGNS } from "@/lib/constants";
import type { ZodiacSign } from "@/lib/constants";
import { hapticLight } from "@/lib/haptics";
import { useAppStore } from "@/store/useAppStore";
import { ZodiacIcon } from "@/components/ZodiacIcon";

interface ZodiacScrollPickerProps {
  selectedZodiac: string | null;
  onZodiacChange: (zodiac: string) => void;
  allowDesktopGrid?: boolean;
}

const ITEM_WIDTH = 72;
const ITEM_GAP = 8;
const ITEM_TOTAL = ITEM_WIDTH + ITEM_GAP;

export default function ZodiacScrollPicker({
  selectedZodiac,
  onZodiacChange,
  allowDesktopGrid = false,
}: ZodiacScrollPickerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastSelectedRef = useRef<string | null>(selectedZodiac);
  const currentIndexRef = useRef(0);
  const hasMountedRef = useRef(false);
  const [padding, setPadding] = useState(120);
  const locale = useAppStore((s) => s.locale);

  const getDisplayName = (sign: ZodiacSign) =>
    locale === "tr" ? (sign.nameTr || sign.name) : sign.name;

  const onZodiacChangeRef = useRef(onZodiacChange);
  useEffect(() => {
    onZodiacChangeRef.current = onZodiacChange;
  }, [onZodiacChange]);

  const updatePadding = useCallback(() => {
    if (!scrollRef.current || scrollRef.current.clientWidth === 0) return;
    setPadding(scrollRef.current.clientWidth / 2 - ITEM_WIDTH / 2);
  }, []);

  const scrollToIndex = useCallback((index: number, smooth = true) => {
    if (!scrollRef.current) return;
    currentIndexRef.current = index;
    scrollRef.current.scrollTo({
      left: index * ITEM_TOTAL,
      behavior: smooth ? "smooth" : "instant",
    });
  }, []);

  const selectAtIndex = useCallback((idx: number) => {
    const sign = ZODIAC_SIGNS[idx];
    if (sign && sign.id !== lastSelectedRef.current) {
      hapticLight();
      lastSelectedRef.current = sign.id;
      onZodiacChangeRef.current(sign.id);
    }
  }, []);

  useEffect(() => {
    hasMountedRef.current = true;
    const rafId = requestAnimationFrame(() => {
      updatePadding();
      if (selectedZodiac && scrollRef.current) {
        const idx = ZODIAC_SIGNS.findIndex((z) => z.id === selectedZodiac);
        if (idx >= 0) {
          currentIndexRef.current = idx;
          scrollToIndex(idx, false);
        }
      }
    });
    window.addEventListener("resize", updatePadding);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updatePadding);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!hasMountedRef.current) return;
    if (selectedZodiac && selectedZodiac !== lastSelectedRef.current) {
      const idx = ZODIAC_SIGNS.findIndex((z) => z.id === selectedZodiac);
      if (idx >= 0) scrollToIndex(idx);
      lastSelectedRef.current = selectedZodiac;
    }
  }, [selectedZodiac, scrollToIndex]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let startX = 0;

    const onTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
    };

    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      const delta = startX - e.changedTouches[0].clientX;
      const THRESHOLD = 15;
      let targetIdx = currentIndexRef.current;

      if (Math.abs(delta) > THRESHOLD) {
        if (delta > 0) {
          targetIdx = Math.min(currentIndexRef.current + 1, ZODIAC_SIGNS.length - 1);
        } else {
          targetIdx = Math.max(currentIndexRef.current - 1, 0);
        }
      }

      scrollToIndex(targetIdx);
      selectAtIndex(targetIdx);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchend", onTouchEnd, { passive: false });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [scrollToIndex, selectAtIndex]);

  const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleScroll = useCallback(() => {
    if (scrollTimer.current) clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      if (!scrollRef.current) return;
      const centerIdx = Math.max(
        0,
        Math.min(
          Math.round(scrollRef.current.scrollLeft / ITEM_TOTAL),
          ZODIAC_SIGNS.length - 1
        )
      );
      scrollToIndex(centerIdx);
      selectAtIndex(centerIdx);
    }, 100);
  }, [scrollToIndex, selectAtIndex]);

  useEffect(() => {
    return () => {
      if (scrollTimer.current) clearTimeout(scrollTimer.current);
    };
  }, []);

  const handleTap = useCallback(
    (signId: string, index: number) => {
      hapticLight();
      onZodiacChangeRef.current(signId);
      lastSelectedRef.current = signId;
      scrollToIndex(index);
    },
    [scrollToIndex]
  );

  const handleStep = (delta: -1 | 1) => {
    const activeIdx = selectedZodiac
      ? Math.max(0, ZODIAC_SIGNS.findIndex((z) => z.id === selectedZodiac))
      : currentIndexRef.current;
    const nextIdx = Math.max(0, Math.min(ZODIAC_SIGNS.length - 1, activeIdx + delta));
    const sign = ZODIAC_SIGNS[nextIdx];
    if (sign) {
      handleTap(sign.id, nextIdx);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Carousel (shown on all sizes unless allowDesktopGrid hides it on lg+) */}
      <motion.div
        className={`relative w-full max-w-[340px] sm:max-w-[380px] rounded-[2rem] p-2 ${
          allowDesktopGrid ? "lg:hidden" : ""
        }`}
        style={{
          background: "rgba(255, 255, 255, 0.025)",
          border: "1px solid rgba(255, 255, 255, 0.07)",
          boxShadow: "inset 0 0 20px rgba(255, 255, 255, 0.01)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        {/* Left/Right stepper buttons for mouse users */}
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous Zodiac"
          className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full items-center justify-center bg-black/50 border border-white/15 text-white/70 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next Zodiac"
          className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full items-center justify-center bg-black/50 border border-white/15 text-white/70 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Center indicator */}
        <div
          className="absolute left-1/2 top-2 bottom-2 -translate-x-1/2 w-[72px] rounded-2xl pointer-events-none z-[1]"
          style={{
            border: "1.5px solid rgba(255, 255, 255, 0.1)",
            background:
              "linear-gradient(180deg, rgba(139,92,246,0.06) 0%, rgba(236,72,153,0.06) 100%)",
          }}
        />

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-2 py-4 snap-x snap-mandatory scrollbar-hide items-center h-[120px]"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            paddingLeft: `${padding}px`,
            paddingRight: `${padding}px`,
            WebkitOverflowScrolling: "auto",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
          }}
        >
          {ZODIAC_SIGNS.map((sign: ZodiacSign, index: number) => {
            const isSelected = selectedZodiac === sign.id;

            return (
              <button
                key={sign.id}
                type="button"
                onClick={() => handleTap(sign.id, index)}
                className={`snap-center shrink-0 flex flex-col items-center justify-center w-[72px] h-20 relative cursor-pointer outline-none ${
                  isSelected
                    ? "scale-110 opacity-100"
                    : "scale-80 opacity-45 hover:opacity-80"
                }`}
                style={{
                  transition:
                    "transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.35s ease",
                }}
              >
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="absolute inset-0 rounded-full blur-xl z-0"
                      style={{
                        background: `radial-gradient(circle, ${sign.gradient[0]}60 0%, transparent 70%)`,
                      }}
                    />
                  )}
                </AnimatePresence>

                <div
                  className="relative z-10 mb-3 flex items-center justify-center"
                  style={{
                    color: isSelected ? "white" : "rgba(255,255,255,0.7)",
                    filter: isSelected ? `drop-shadow(0 0 10px ${sign.gradient[0]})` : "none",
                    transition: "color 0.3s, filter 0.3s",
                  }}
                >
                  <ZodiacIcon id={sign.id} className="w-10 h-10" />
                </div>

                <span
                  className="absolute bottom-2 z-10 text-[10px] font-semibold tracking-[0.12em] uppercase"
                  style={{
                    color: isSelected ? "white" : "rgba(255, 255, 255, 0.5)",
                    textShadow: isSelected
                      ? `0 0 10px ${sign.gradient[1]}`
                      : "none",
                    transition: "color 0.3s, text-shadow 0.3s",
                  }}
                >
                  {getDisplayName(sign)}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Desktop Constellation Grid (lg+ when allowDesktopGrid is true) */}
      {allowDesktopGrid && (
        <div className="hidden lg:grid lg:grid-cols-6 gap-2.5 w-full">
          {ZODIAC_SIGNS.map((sign: ZodiacSign, index: number) => {
            const isSelected = selectedZodiac === sign.id;
            return (
              <motion.button
                key={sign.id}
                type="button"
                onClick={() => handleTap(sign.id, index)}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                className={`relative flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border transition-all duration-250 cursor-pointer overflow-hidden ${
                  isSelected
                    ? "bg-white/[0.09] border-white/30"
                    : "bg-white/[0.03] border-white/[0.07] hover:bg-white/[0.06] hover:border-white/20"
                }`}
                style={
                  isSelected
                    ? {
                        borderColor: `${sign.gradient[0]}80`,
                        boxShadow: `0 0 24px ${sign.gradient[0]}30, inset 0 0 18px ${sign.gradient[0]}18`,
                      }
                    : undefined
                }
              >
                <div
                  className="relative z-10 flex items-center justify-center"
                  style={{
                    color: isSelected ? "white" : "rgba(255,255,255,0.68)",
                    filter: isSelected ? `drop-shadow(0 0 10px ${sign.gradient[0]})` : "none",
                  }}
                >
                  <ZodiacIcon id={sign.id} className="w-8 h-8" />
                </div>
                <span
                  className={`text-[11px] font-semibold tracking-wider uppercase ${
                    isSelected ? "text-white" : "text-white/60"
                  }`}
                >
                  {getDisplayName(sign)}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
