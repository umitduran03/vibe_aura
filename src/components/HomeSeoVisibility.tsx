"use client";

import { ReactNode } from "react";
import { useAppStore } from "@/store/useAppStore";

/**
 * HomeSeoVisibility — Ana sayfadaki SEO içerik bloğunu yalnızca giriş öncesi
 * (splash + onboarding) ekranlarda gösterir. Googlebot ve AdSense botu giriş
 * yapmadığı için içeriği her zaman görür; giriş yapan kullanıcı ise temiz
 * uygulama ekranıyla karşılaşır.
 */
export default function HomeSeoVisibility({ children }: { children: ReactNode }) {
  const screen = useAppStore((s) => s.currentScreen);
  const isExtrasModalOpen = useAppStore((s) => s.isExtrasModalOpen);
  const isExtrasShowcaseOpen = useAppStore((s) => s.isExtrasShowcaseOpen);
  const isTokenModalOpen = useAppStore((s) => s.isTokenModalOpen);
  const isSettingsOpen = useAppStore((s) => s.isSettingsOpen);

  const isVisible =
    (screen === "splash" || screen === "onboarding") &&
    !isExtrasModalOpen &&
    !isExtrasShowcaseOpen &&
    !isTokenModalOpen &&
    !isSettingsOpen;

  if (!isVisible) return null;

  return <>{children}</>;
}
