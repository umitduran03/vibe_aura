"use client";

import { useEffect, useRef, useState } from "react";

/**
 * InArticleAd — SEO sayfaları için yazı içi reklam bileşeni.
 *
 * Google AdSense "Yazı içi" (in-article / fluid) formatı.
 * İçerik paragrafları arasına yerleştirilir.
 * Reklam yoksa (unfilled) kendi kendine çöker, boş alan kalmaz.
 */
const ADS_ENABLED = process.env.NEXT_PUBLIC_ENABLE_ADS === "true";

export default function InArticleAd() {
  const containerRef = useRef<HTMLDivElement>(null);
  const insRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isFilled, setIsFilled] = useState(false);

  useEffect(() => {
    if (!ADS_ENABLED) return;
    const pushAd = () => {
      if (pushedRef.current) return;
      pushedRef.current = true;
      try {
        // Zaten başlatılmışsa tekrar push etme (Strict Mode / hot-reload koruması)
        if (!insRef.current?.getAttribute("data-adsbygoogle-status")) {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        }
      } catch (e) {
        console.error("InArticleAd AdSense error", e);
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && containerRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            pushAd();
            io?.disconnect();
          }
        },
        { rootMargin: "350px 0px" }
      );
      io.observe(containerRef.current);
    } else {
      pushAd();
    }

    // Unfilled durumunda reklam etiketini gizle (dış kapsayıcı zaten marjsız olduğu için CLS oluşmaz)
    const observer = new MutationObserver(() => {
      const status = insRef.current?.getAttribute("data-ad-status");
      if (status === "unfilled") {
        if (insRef.current) {
          insRef.current.style.display = "none";
        }
      } else if (status === "filled") {
        setIsFilled(true);
      }
    });

    if (insRef.current) {
      observer.observe(insRef.current, { attributes: true });
    }
    return () => {
      io?.disconnect();
      observer.disconnect();
    };
  }, []);

  if (!ADS_ENABLED) return null;

  return (
    <div ref={containerRef} className={isFilled ? "my-8 w-full text-center flex items-center justify-center" : "w-full text-center overflow-hidden"}>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block", textAlign: "center", width: "100%" }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client="ca-pub-4394628220494584"
        data-ad-slot="5066981650"
      />
    </div>
  );
}
