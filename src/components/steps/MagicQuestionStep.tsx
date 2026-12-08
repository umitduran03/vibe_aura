"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Camera, MessageSquarePlus } from "lucide-react";
import { WORD_LIMIT } from "@/lib/constants";
import PhotoUpload from "@/components/PhotoUpload";
import { useT } from "@/hooks/useT";
import { useAppStore } from "@/store/useAppStore";
import { hapticLight } from "@/lib/haptics";

interface MagicQuestionStepProps {
  value: string;
  onChange: (text: string) => void;
}

const PROMPT_CHIPS = {
  tr: [
    "Her şeyi fazla düşünürüm",
    "Dışarıdan soğuk dururum",
    "Flörtte çabuk soğurum",
  ],
  en: [
    "I overthink everything",
    "I seem cold at first",
    "I catch feelings way too fast",
  ],
} as const;

export default function MagicQuestionStep({
  value,
  onChange,
}: MagicQuestionStepProps) {
  const [isFocused, setIsFocused] = useState(false);
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const chips = PROMPT_CHIPS[locale];

  const wordCount = value.trim() === "" ? 0 : value.trim().split(/\s+/).length;
  const isOverLimit = wordCount > WORD_LIMIT;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const text = e.target.value;
      const words = text.trim() === "" ? [] : text.trim().split(/\s+/);
      if (words.length <= WORD_LIMIT + 5) {
        onChange(text);
      }
    },
    [onChange]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <motion.h2
          className="font-display text-xl sm:text-2xl font-bold text-foreground mb-1.5"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {t.magicTitle}
        </motion.h2>
        <motion.p
          className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {t.magicHint}
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Left Sub-Card: Photo Upload */}
        <motion.div
          className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4 sm:p-5 flex flex-col h-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-purple-300 shrink-0" />
              <span className="text-sm font-semibold text-white">
                {locale === "tr" ? "Fotoğraf Yükle" : "Upload Photo"}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 border border-purple-500/30 text-purple-200">
              {locale === "tr" ? "Önerilen" : "Recommended"}
            </span>
          </div>

          <div className="flex-1 flex flex-col">
            <PhotoUpload fillHeight />
          </div>
        </motion.div>

        {/* Right Sub-Card: Extra Context */}
        <motion.div
          className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-4 sm:p-5 flex flex-col h-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-pink-300 shrink-0" />
              <span className="text-sm font-semibold text-white">
                {locale === "tr" ? "Ekstra İpucu" : "Extra Context"}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] border border-white/10 text-white/60">
              {locale === "tr" ? "Opsiyonel" : "Optional"}
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-3">
            <div
              className={`flex-1 flex flex-col rounded-xl bg-black/20 border transition-all duration-200 ${
                isFocused
                  ? "border-accent/50 shadow-[0_0_24px_rgba(192,132,252,0.12)]"
                  : "border-white/10"
              }`}
            >
              <textarea
                value={value}
                onChange={handleChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={t.magicPlaceholder}
                rows={4}
                className="w-full flex-1 bg-transparent p-3.5 text-foreground placeholder:text-white/40 text-base sm:text-sm leading-relaxed resize-none focus:outline-none"
              />
              <div className="flex items-center justify-between px-3.5 pb-2.5">
                <span className="text-[11px] text-white/45">{t.magicWordCount}</span>
                <motion.span
                  className={`text-[11px] font-semibold tabular-nums ${
                    isOverLimit
                      ? "text-red-400"
                      : wordCount > WORD_LIMIT * 0.8
                      ? "text-yellow-400"
                      : "text-white/50"
                  }`}
                  animate={isOverLimit ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {wordCount}/{WORD_LIMIT}
                </motion.span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {chips.map((chip) => {
                const isActive = value.trim() === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      hapticLight();
                      onChange(chip);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-purple-500/20 border-purple-400/45 text-purple-100"
                        : "bg-white/[0.04] border-white/10 text-white/65 hover:text-white hover:bg-white/[0.08]"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
