"use client";

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, Loader2, Image as ImageIcon } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { compressAndEncodeImage } from "@/lib/services";
import { hapticLight, hapticMedium } from "@/lib/haptics";
import { useT } from "@/hooks/useT";

export default function PhotoUpload({ fillHeight = false }: { fillHeight?: boolean }) {
  const photoUrl = useAppStore((s) => s.photoUrl);
  const isUploading = useAppStore((s) => s.isUploadingPhoto);
  const setPhotoUrl = useAppStore((s) => s.setPhotoUrl);
  const setIsUploading = useAppStore((s) => s.setIsUploadingPhoto);
  const locale = useAppStore((s) => s.locale);
  const t = useT();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    
    hapticLight();
    setIsUploading(true);

    try {
      const url = await compressAndEncodeImage(file);
      setPhotoUrl(url);
      hapticMedium();
    } catch (err) {
      console.error("Error uploading photo:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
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

  const handleCameraOption = async (sourceType: "camera" | "gallery") => {
    setIsModalOpen(false);
    hapticLight();

    try {
      // Check if we're running on a native platform
      const { Capacitor } = await import("@capacitor/core");
      const platform = Capacitor.getPlatform();

      if (platform === "web") {
        // On web, skip Capacitor Camera entirely and use file input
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

        const url = await compressAndEncodeImage(file);
        setPhotoUrl(url);
        hapticMedium();
      }
    } catch (e: unknown) {
      console.warn("Capacitor Camera unavailable, falling back to file input.", e);
      triggerWebFallback(sourceType);
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = () => {
    hapticLight();
    if (photoUrl && photoUrl.startsWith("blob:")) {
      URL.revokeObjectURL(photoUrl);
    }
    setPhotoUrl(null);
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

  return (
    <div className={`w-full ${fillHeight ? "h-full flex flex-col" : ""}`}>
      {/* Hidden file input — web fallback */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {photoUrl ? (
          /* — Yüklenmiş fotoğraf önizleme — */
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={
              fillHeight
                ? "relative w-full flex-1 min-h-[196px] max-h-[240px] rounded-xl overflow-hidden border border-white/15 bg-black/40"
                : "relative mx-auto h-32 w-32 md:h-48 md:w-48 rounded-2xl overflow-hidden glass"
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoUrl}
              alt={locale === "tr" ? "Yüklenen fotoğraf" : "Uploaded photo"}
              className="h-full w-full object-cover"
            />
            <motion.button
              onClick={(e) => { e.stopPropagation(); removePhoto(); }}
              whileHover={{ scale: 1.1, boxShadow: "0 0 20px rgba(236, 72, 153, 0.8)", borderColor: "rgba(236, 72, 153, 0.6)" }}
              whileTap={{ scale: 0.9 }}
              className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer z-10 transition-all duration-300 group"
              aria-label={locale === "tr" ? "Fotoğrafı Kaldır" : "Remove Photo"}
              style={{
                background: "rgba(10, 10, 15, 0.6)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                boxShadow: "0 0 8px rgba(236, 72, 153, 0.4)", // Default soft neon glow
              }}
            >
              {/* İç Hover Glow */}
              <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" 
                   style={{ background: "radial-gradient(circle, rgba(236,72,153,0.5) 0%, transparent 70%)" }} />
              <X className="h-4 w-4 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] relative z-20 transition-transform group-hover:rotate-90 duration-300" strokeWidth={2.5} />
            </motion.button>
          </motion.div>
        ) : (
          /* — Upload butonu — */
          <motion.label
            key="upload"
            htmlFor="photo-upload"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTriggerUpload}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={
              fillHeight
                ? `w-full flex-1 min-h-[196px] cursor-pointer flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 transition-all duration-200 ${
                    dragOver
                      ? "bg-white/[0.06] border-accent/60"
                      : "bg-black/20 border-white/15 hover:bg-white/[0.04] hover:border-accent/50"
                  } ${isUploading ? "pointer-events-none" : ""}`
                : `mx-auto flex h-32 w-32 md:h-48 md:w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 hover:border-accent/50 transition-all duration-300 ${
                    dragOver ? "glass-strong border-accent/60" : "glass"
                  } ${isUploading ? "pointer-events-none" : ""}`
            }
          >
            {isUploading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="h-6 w-6 text-accent" />
              </motion.div>
            ) : fillHeight ? (
              <>
                <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center text-purple-300 mb-1">
                  <Camera className="h-5 w-5" />
                </div>
                <span className="text-sm text-white/85 font-semibold px-2 text-center">
                  {locale === "tr" ? "Fotoğraf seç veya sürükle" : "Select or drop a photo"}
                </span>
                <span className="text-[11px] text-white/45 text-center px-2">
                  {locale === "tr"
                    ? "Anlık analiz edilir · Asla kaydedilmez"
                    : "Analyzed instantly · Never stored"}
                </span>
              </>
            ) : (
              <>
                <Camera className="h-7 w-7 text-white/65 mb-2" />
                <span className="text-xs text-white/65 font-medium px-3 text-center">
                  {t.photoLabel}
                </span>
              </>
            )}
            {isUploading && (
              <span className="mt-1 text-[10px] text-accent font-medium">
                {t.photoAnalyzing}
              </span>
            )}
          </motion.label>
        )}
      </AnimatePresence>

      {/* Centered Modal */}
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
                  aria-label={useAppStore.getState().locale === "tr" ? "Fotoğraf Seçeneklerini Kapat" : "Close Photo Options"}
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
