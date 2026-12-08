"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, Loader2, HeartOff, Flame, Eye, Users, Zap, Image as ImageIcon, Sparkles } from "lucide-react";
import { compressAndEncodeImage } from "@/lib/services";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import { useAppStore, type DuoRelationType } from "@/store/useAppStore";
import ZodiacScrollPicker from "@/components/ui/ZodiacScrollPicker";
import AgeSelector from "@/components/ui/AgeSelector";
import { useT } from "@/hooks/useT";

const DUO_RELATION_OPTIONS: { id: DuoRelationType; icon: React.ReactNode; color: string }[] = [
  { id: "flirt", icon: <Flame className="w-4 h-4" />, color: "#ec4899" },
  { id: "ex", icon: <HeartOff className="w-4 h-4" />, color: "#ef4444" },
  { id: "platonic", icon: <Eye className="w-4 h-4" />, color: "#3b82f6" },
  { id: "bff", icon: <Users className="w-4 h-4" />, color: "#8b5cf6" },
  { id: "battle", icon: <Zap className="w-4 h-4" />, color: "#f59e0b" },
];

function DuoPhotoUploader({
  photoBase64,
  onUpload,
  onRemove,
  label,
}: {
  photoBase64: string | null;
  onUpload: (b64: string) => void;
  onRemove: () => void;
  label: string;
}) {
  const t = useT();
  const [isUploading, setIsUploading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    hapticLight();
    setIsUploading(true);
    try {
      const base64 = await compressAndEncodeImage(file);
      onUpload(base64);
      hapticMedium();
    } catch (err) {
      console.error("Error uploading photo:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const triggerWebFallback = (sourceType: "camera" | "gallery") => {
    if (fileInputRef.current) {
      if (sourceType === "camera") {
        fileInputRef.current.setAttribute("capture", "environment");
      } else {
        fileInputRef.current.removeAttribute("capture");
      }
      fileInputRef.current.click();
    }
  };

  const handleTriggerUpload = (e: React.MouseEvent) => {
    e.preventDefault();
    hapticLight();
    const cap =
      typeof window !== "undefined"
        ? (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        : undefined;
    const isNative = Boolean(cap?.isNativePlatform?.());
    const isTouchDevice =
      typeof window !== "undefined" &&
      (window.innerWidth < 768 || "ontouchstart" in window || navigator.maxTouchPoints > 0);
    if (!isNative && !isTouchDevice) {
      triggerWebFallback("gallery");
      return;
    }
    setIsModalOpen(true);
  };

  const handleCameraOption = async (sourceType: "camera" | "gallery") => {
    setIsModalOpen(false);
    hapticLight();

    try {
      const { Capacitor } = await import("@capacitor/core");
      const platform = Capacitor.getPlatform();

      if (platform === "web") {
        triggerWebFallback(sourceType);
        return;
      }

      const { Camera, CameraResultType, CameraSource } = await import("@capacitor/camera");
      const image = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: sourceType === "camera" ? CameraSource.Camera : CameraSource.Photos,
      });

      if (image.base64String) {
        setIsUploading(true);
        const mimeType = image.format === "png" ? "image/png" : "image/jpeg";
        const base64Url = `data:${mimeType};base64,${image.base64String}`;

        const res = await fetch(base64Url);
        const blob = await res.blob();
        const file = new File([blob], `photo.${image.format}`, { type: mimeType });

        const base64 = await compressAndEncodeImage(file);
        onUpload(base64);
        hapticMedium();
      }
    } catch (e: unknown) {
      console.warn("Capacitor Camera unavailable, falling back to file input.", e);
      triggerWebFallback(sourceType);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {photoBase64 ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden glass-panel"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoBase64} alt={label} className="w-full h-full object-cover" />
            <motion.button
              onClick={(e) => { e.stopPropagation(); onRemove(); }}
              whileHover={{ scale: 1.1, boxShadow: "0 0 12px rgba(236, 72, 153, 0.6)", borderColor: "rgba(236, 72, 153, 0.6)" }}
              whileTap={{ scale: 0.9 }}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full cursor-pointer z-10 transition-all duration-300 group"
              style={{
                background: "rgba(10, 10, 15, 0.65)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                boxShadow: "0 0 6px rgba(236, 72, 153, 0.3)",
              }}
            >
              <X className="h-3 w-3 text-white relative z-20 transition-transform group-hover:rotate-90 duration-300" strokeWidth={2.5} />
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleTriggerUpload}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors ${
              dragOver
                ? "glass-strong border-accent/60"
                : "glass border-white/20 hover:border-accent/45"
            }`}
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 text-accent animate-spin" />
            ) : (
              <>
                <Camera className="h-5 w-5 text-white/65 mb-1" />
                <span className="text-[11px] text-white/65 font-medium px-2 text-center leading-tight">
                  {t.photoLabel}
                </span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <span className="text-xs font-semibold text-white/75 uppercase tracking-wider">{label}</span>

      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsModalOpen(false); hapticLight(); }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[99]"
            />
            <div className="fixed inset-0 flex items-center justify-center z-[100] pointer-events-none p-5">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-[340px] surface-modal rounded-3xl p-6 pointer-events-auto"
              >
                <button
                  onClick={() => { setIsModalOpen(false); hapticLight(); }}
                  className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>

                <h3 className="text-xl font-bold text-white mb-6 pr-8">{t.photoChoose}</h3>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => handleCameraOption("camera")}
                    className="w-full py-4 px-5 rounded-2xl flex items-center gap-3 transition-transform active:scale-95 cursor-pointer"
                    style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.16) 0%, rgba(236,72,153,0.16) 100%)", border: "1px solid rgba(192,132,252,0.32)" }}
                  >
                    <Camera className="w-5 h-5 text-purple-300 shrink-0" />
                    <span className="text-[15px] font-bold text-white">{t.photoCamera}</span>
                  </button>

                  <button
                    onClick={() => handleCameraOption("gallery")}
                    className="w-full py-4 px-5 rounded-2xl flex items-center gap-3 transition-transform active:scale-95 cursor-pointer"
                    style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.16) 0%, rgba(236,72,153,0.16) 100%)", border: "1px solid rgba(192,132,252,0.32)" }}
                  >
                    <ImageIcon className="w-5 h-5 text-pink-300 shrink-0" />
                    <span className="text-[15px] font-bold text-white">{t.photoGallery}</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DuoStep() {
  const duoPerson1 = useAppStore((s) => s.duoPerson1);
  const duoPerson2 = useAppStore((s) => s.duoPerson2);
  const duoRelationType = useAppStore((s) => s.duoRelationType);
  const duoMagicText = useAppStore((s) => s.duoMagicText);
  const updateDuoPerson1 = useAppStore((s) => s.updateDuoPerson1);
  const updateDuoPerson2 = useAppStore((s) => s.updateDuoPerson2);
  const setDuoRelationType = useAppStore((s) => s.setDuoRelationType);
  const setDuoMagicText = useAppStore((s) => s.setDuoMagicText);
  const t = useT();

  const getDuoRelationLabel = (id: DuoRelationType) => {
    switch (id) {
      case "flirt": return t.duoFlirt;
      case "ex": return t.duoEx;
      case "platonic": return t.duoPlatonic;
      case "bff": return t.duoBff;
      case "battle": return t.duoBattle;
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-2">
      <h2 className="text-center text-xs font-semibold text-white/75 tracking-widest uppercase flex items-center justify-center gap-2">
        <Camera className="w-3.5 h-3.5 text-accent" />
        <span>{t.photoTitle}</span>
      </h2>

      {/* Side-by-side Person Cards on Tablet & Desktop; stacked cleanly on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Person 1 Card */}
        <motion.div
          className="p-4 sm:p-5 rounded-3xl bg-white/[0.025] border border-white/[0.08] flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <DuoPhotoUploader
            photoBase64={duoPerson1.photoBase64}
            onUpload={(b64) => updateDuoPerson1({ photoBase64: b64 })}
            onRemove={() => updateDuoPerson1({ photoBase64: null })}
            label={t.duoP1Title}
          />
          <AgeSelector
            selectedAge={duoPerson1.age}
            onAgeChange={(age) => updateDuoPerson1({ age })}
            label={t.duoP1AgeTitle}
            delay={0.15}
          />
          <div className="w-full flex flex-col items-center">
            <h3 className="text-center text-xs font-semibold text-white/75 tracking-wider uppercase mb-2">
              {t.duoP1ZodiacTitle}
            </h3>
            <ZodiacScrollPicker
              selectedZodiac={duoPerson1.zodiac}
              onZodiacChange={(zodiac) => updateDuoPerson1({ zodiac })}
            />
          </div>
        </motion.div>

        {/* Person 2 Card */}
        <motion.div
          className="p-4 sm:p-5 rounded-3xl bg-white/[0.025] border border-white/[0.08] flex flex-col items-center gap-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DuoPhotoUploader
            photoBase64={duoPerson2.photoBase64}
            onUpload={(b64) => updateDuoPerson2({ photoBase64: b64 })}
            onRemove={() => updateDuoPerson2({ photoBase64: null })}
            label={t.duoP2Title}
          />
          <AgeSelector
            selectedAge={duoPerson2.age}
            onAgeChange={(age) => updateDuoPerson2({ age })}
            label={t.duoP2AgeTitle}
            delay={0.25}
          />
          <div className="w-full flex flex-col items-center">
            <h3 className="text-center text-xs font-semibold text-white/75 tracking-wider uppercase mb-2">
              {t.duoP2ZodiacTitle}
            </h3>
            <ZodiacScrollPicker
              selectedZodiac={duoPerson2.zodiac}
              onZodiacChange={(zodiac) => updateDuoPerson2({ zodiac })}
            />
          </div>
        </motion.div>
      </div>

      {/* Relation type selector */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-center text-sm font-semibold text-foreground mb-3 flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span>{t.duoRelation}</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {DUO_RELATION_OPTIONS.map((opt, idx) => (
            <motion.button
              key={opt.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => { hapticLight(); setDuoRelationType(opt.id); }}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl transition-all duration-200 cursor-pointer border ${
                idx === DUO_RELATION_OPTIONS.length - 1 ? "col-span-2 sm:col-span-1" : ""
              } ${
                duoRelationType === opt.id
                  ? "bg-white/10 border-white/25 shadow-lg"
                  : opt.id === "battle"
                  ? "bg-amber-500/[0.06] border-amber-500/25 hover:bg-amber-500/10"
                  : "bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.07]"
              }`}
              style={duoRelationType === opt.id ? { boxShadow: `0 0 20px ${opt.color}25`, borderColor: `${opt.color}60` } : {}}
            >
              <span style={{ color: duoRelationType === opt.id ? opt.color : "rgba(255,255,255,0.65)" }}>
                {opt.icon}
              </span>
              <span className={`text-xs font-semibold text-center leading-tight ${duoRelationType === opt.id ? "text-white" : "text-white/65"}`}>
                {getDuoRelationLabel(opt.id)}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Duo Magic Text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="w-full"
      >
        <h3 className="text-center text-sm font-semibold text-foreground mb-2">
          {t.duoMagicTitle}
        </h3>
        <textarea
          value={duoMagicText}
          onChange={(e) => setDuoMagicText(e.target.value)}
          placeholder={t.duoMagicPlaceholder}
          rows={2}
          maxLength={100}
          className="w-full bg-white/[0.04] border border-white/10 rounded-xl p-3.5 text-base sm:text-sm text-foreground placeholder:text-white/40 resize-none focus:outline-none focus:border-accent/45 transition-colors"
        />
      </motion.div>
    </div>
  );
}
