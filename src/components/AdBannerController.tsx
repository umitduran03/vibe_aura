"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import dynamic from "next/dynamic";

const StickyAdBanner = dynamic(() => import("@/components/StickyAdBanner"), { ssr: false });

const ADS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ADS === "true";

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
  if (!ADS_ENABLED) return;
  if (typeof document === "undefined" || typeof window === "undefined") return;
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
 * AdBannerController — Reklamlar devre dışıyken (varsayılan) hiçbir script veya banner enjekte etmez.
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
    if (!ADS_ENABLED) return;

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

  if (!ADS_ENABLED || !isAppHome || !isActiveAppScreen) {
    return null;
  }

  return <StickyAdBanner />;
}
