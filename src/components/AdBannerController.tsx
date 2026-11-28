"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import dynamic from "next/dynamic";

const DesktopAdBanner = dynamic(() => import("@/components/DesktopAdBanner"), { ssr: false });
const StickyAdBanner = dynamic(() => import("@/components/StickyAdBanner"), { ssr: false });

const ADSENSE_SCRIPT_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4394628220494584";

const NON_AD_ROUTES = [
  "/privacy",
  "/terms",
  "/about",
  "/contact",
  "/payment-success",
  "/history",
];

function ensureAdSenseScript() {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  // Native Capacitor webview'de AdSense scripti yükleme
  const win = window as Window & { Capacitor?: { isNativePlatform?: () => boolean } };
  if (win.Capacitor?.isNativePlatform?.()) return;
  if (document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
    return;
  }
  const script = document.createElement("script");
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = ADSENSE_SCRIPT_SRC;
  document.head.appendChild(script);
}

/**
 * AdBannerController — Reklam scriptini ve bannerları yalnızca gerçek içerik / aktif uygulama ekranlarında yükler.
 *
 * Google AdSense politikası gereği splash, giriş/kayıt (onboarding), analiz yükleme,
 * ödeme başarı, geçmiş ve yasal/iletişim sayfalarında reklam çalıştırılmaz.
 */
export default function AdBannerController() {
  const screen = useAppStore((s) => s.currentScreen);
  const pathname = usePathname();

  const cleanPath = (pathname ?? "").replace(/\/+$/, "");
  const isAppHome = cleanPath === "/en" || cleanPath === "/tr";
  const isNoAdRoute = NON_AD_ROUTES.some(
    (route) =>
      cleanPath === `/en${route}` ||
      cleanPath === `/tr${route}` ||
      cleanPath.startsWith(`/en${route}/`) ||
      cleanPath.startsWith(`/tr${route}/`)
  );
  const isContentSeoRoute = Boolean(cleanPath) && !isAppHome && !isNoAdRoute;
  const isActiveAppScreen =
    screen === "wizard" || screen === "result" || screen === "extras-result";

  useEffect(() => {
    if (isAppHome && isActiveAppScreen) {
      ensureAdSenseScript();
      return;
    }

    if (isContentSeoRoute) {
      const timer = setTimeout(() => {
        ensureAdSenseScript();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isAppHome, isContentSeoRoute, isActiveAppScreen]);

  if (!isAppHome || !isActiveAppScreen) {
    return null;
  }

  return (
    <>
      <DesktopAdBanner />
      <StickyAdBanner />
    </>
  );
}
