"use client";

import { useEffect, useRef, useState } from "react";

/**
 * InArticleAd — SEO sayfaları için yazı içi reklam bileşeni.
 *
 * Google AdSense "Yazı içi" (in-article / fluid) formatı.
 * İçerik paragrafları arasına yerleştirilir.
 * Reklam yoksa (unfilled) kendi kendine çöker, boş alan kalmaz.
 */
export default function InArticleAd() {
  const insRef = useRef<HTMLModElement>(null);
  const [isFilled, setIsFilled] = useState(false);

  useEffect(() => {
    try {
      // Zaten başlatılmışsa tekrar push etme (Strict Mode / hot-reload koruması)
      if (!insRef.current?.getAttribute("data-adsbygoogle-status")) {
        // @ts-ignore
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (e) {
      console.error("InArticleAd AdSense error", e);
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
    return () => observer.disconnect();
  }, []);

  return (
    <div className={isFilled ? "my-8 w-full text-center flex items-center justify-center" : "w-full text-center overflow-hidden"}>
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
