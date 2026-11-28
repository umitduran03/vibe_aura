import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles, ShieldCheck, BookOpen, Cpu, Mail } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import { SUPPORTED_LOCALES } from "@/lib/dictionaries";

export async function generateStaticParams() {
  return SUPPORTED_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const isTr = lang === "tr";
  const baseUrl = "https://thevibecheckr.com";
  const pageUrl = `${baseUrl}/${isTr ? "tr" : "en"}/about`;

  return {
    title: isTr
      ? "Hakkımızda — VibeCheckr Hikayesi, Teknoloji & Gizlilik Yaklaşımı"
      : "About VibeCheckr — Our Mission, Technology & Privacy-First Approach",
    description: isTr
      ? "VibeCheckr nedir, nasıl çalışır? 13 yapay zeka vibe ve ilişki aracı, 30+ editoryal rehber, Gen-Z Vibe Sözlüğü ve fotoğrafları saklamayan gizlilik odaklı mimarimiz hakkında bilgi edinin."
      : "Learn about VibeCheckr — an independent AI entertainment and modern relationship literacy studio offering 13 interactive tools, 30+ original guides, and zero-storage image privacy.",
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `${baseUrl}/en/about`,
        tr: `${baseUrl}/tr/about`,
        "x-default": `${baseUrl}/en/about`,
      },
    },
    openGraph: {
      title: isTr ? "Hakkımızda | VibeCheckr" : "About VibeCheckr | VibeCheckr",
      description: isTr
        ? "Yapay zeka vibe analizi, ilişki rehberleri ve gizlilik odaklı tasarım anlayışımız."
        : "Our mission, AI entertainment technology, editorial guides, and privacy-first standards.",
      url: pageUrl,
      siteName: "VibeCheckr",
      type: "website",
      locale: isTr ? "tr_TR" : "en_US",
      alternateLocale: isTr ? ["en_US"] : ["tr_TR"],
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    },
  };
}

const aboutContent = {
  en: {
    back: "Back to App",
    badge: "About VibeCheckr",
    title: "Where AI Entertainment Meets Modern Relationship Clarity",
    subtitle: "Built for internet culture, self-reflection, and honest laughs—with strict zero-storage photo privacy at its core.",
    s1Title: "1. What Is VibeCheckr?",
    s1Icon: "sparkles",
    s1P1: "VibeCheckr is a bilingual (English & Turkish) AI entertainment web application and editorial publication dedicated to modern dating culture, visual vibe analysis, and Gen-Z communication literacy. Launched as an independent digital studio project, our platform brings together 13 interactive AI tools—from 0–100 Selfie Aura Scoring and 1v1 Aura Battles to Chat Screenshot Red Flag Scanners and Reply Guru—alongside over 30 in-depth editorial guides and a 300+ term Vibe Dictionary.",
    s1P2: "Whether someone is decoding mixed signals in a late-night text thread, playfully roasting a friend's mirror selfie, or looking up what terms like limerence, orbiting, or hyper-independence actually mean in psychology and dating, VibeCheckr aims to turn overthinking into clarity and humor.",
    s2Title: "2. How Our AI & Editorial Content Work",
    s2Icon: "cpu",
    s2P1: "Our interactive tools pair multimodal vision-language models with structured zodiac and communication prompts to evaluate framing, facial micro-expressions, color atmosphere, and conversational patterns in seconds. Every score, roast, and compatibility breakdown is designed purely as creative novelty entertainment—never as clinical, medical, psychological, or legal diagnosis.",
    s2P2: "Alongside the interactive app, our editorial hub (/trends and /vibe-dictionary) publishes original, well-researched guides written in plain language across both English and Turkish. We continuously expand and update these resources to unpack viral relationship dynamics, healthy communication boundaries, attachment patterns, and digital dating etiquette.",
    s3Title: "3. Privacy-First Architecture & Guest Access",
    s3Icon: "shield",
    s3P1: "Most photo-based entertainment apps force visitors to create an account before seeing anything and quietly store uploaded images on cloud buckets. VibeCheckr was architected differently:",
    s3Bullets: [
      "Zero Permanent Image Storage: Selfies and chat screenshots uploaded for analysis are processed strictly in transient server memory and discarded immediately once your result is returned.",
      "Never Used for AI Training: User uploads are never sold to data brokers or fed back into model training datasets.",
      "Instant 1-Click Guest Mode: Visitors can explore tools immediately using temporary anonymous sessions without handing over an email address, or optionally sign in with Google/Apple to sync progress across devices.",
      "48-Hour Auto-Expiring History: Even saved text summaries automatically purge after 48 hours, and users can permanently delete their accounts at any time from Settings.",
    ],
    s4Title: "4. Editorial Standards, Monetization & Transparency",
    s4Icon: "book",
    s4P1: "VibeCheckr operates as a free-to-start platform sustained through optional digital token packs/VIP passes (processed securely via Polar on the web and Apple App Store / Google Play on mobile) and contextual advertising on editorial content pages.",
    s4P2: "We strictly separate advertising from authentication, payment confirmation, and utility screens so visitors enjoy clean, fast-loading pages (consistently optimized for Core Web Vitals) without intrusive interference.",
    s5Title: "5. Connect With Us",
    s5Desc: "Have feedback on an article, a feature idea, a press inquiry, or a support question? Reach our team anytime via email or visit our Contact page.",
    contactBtn: "Go to Contact Page",
    trendsBtn: "Browse 30+ Guides",
    privacyLink: "Privacy Policy",
    termsLink: "Terms of Service",
  },
  tr: {
    back: "Uygulamaya Dön",
    badge: "VibeCheckr Hakkında",
    title: "Yapay Zeka Eğlencesi ve Modern İlişki Okuryazarlığının Buluşma Noktası",
    subtitle: "İnternet kültürü, samimi farkındalık ve eğlence için geliştirildi; temelinde fotoğrafları asla saklamayan sıkı bir gizlilik mimarisi yer alır.",
    s1Title: "1. VibeCheckr Nedir?",
    s1Icon: "sparkles",
    s1P1: "VibeCheckr; modern flört kültürü, görsel enerji (vibe) analizi ve Gen-Z iletişim dinamiklerine odaklanan iki dilli (Türkçe ve İngilizce) bir yapay zeka eğlence platformu ve içerik yayınıdır. Bağımsız bir dijital ürün stüdyosu tarafından geliştirilen platform; 0–100 Aura Skoru ve 1v1 Aura Savaşı'ndan Sohbet Ekran Görüntüsü Red Flag Tarayıcılarına kadar 13 interaktif yapay zeka aracını, 30'dan fazla kapsamlı editoryal rehberi ve 300+ terimli Vibe Sözlüğü'nü tek çatı altında sunar.",
    s1P2: "Kullanıcılar ister gece gelen belirsiz bir mesajdaki karışık sinyalleri yorumlamak, ister bir arkadaşının fotoğrafını eğlencesine analiz etmek, ister limerence, orbiting veya dry texting gibi güncel ilişki kavramlarının gerçek anlamlarını öğrenmek istesin; VibeCheckr kafa karışıklığını netliğe ve mizaha dönüştürmeyi hedefler.",
    s2Title: "2. Yapay Zeka ve Editoryal İçeriklerimiz Nasıl Çalışır?",
    s2Icon: "cpu",
    s2P1: "İnteraktif araçlarımız; fotoğraf kompozisyonu, yüz mikro ifadeleri, ışık atmosferi ve sohbet kalıplarını saniyeler içinde değerlendirmek için çok modlu görsel-dil modellerini burç ve ilişki bağlamıyla birleştirir. Üretilen her skor, yorum ve uyum değerlendirmesi tamamen yaratıcı eğlence amaçlıdır; hiçbir zaman tıbbi, klinik, psikolojik veya hukuki tanı niteliği taşımaz.",
    s2P2: "Uygulamanın yanında yer alan editoryal yayın bölümümüz (/trends ve /vibe-dictionary), güncel ilişki psikolojisini, bağlanma stillerini, sağlıklı iletişim sınırlarını ve dijital flört kültürünü anlaşılır bir dille inceleyen özgün rehberler yayımlar ve sürekli günceller.",
    s3Title: "3. Gizlilik Odaklı Mimari ve Hesapsız Deneyim",
    s3Icon: "shield",
    s3P1: "Pek çok fotoğraf analiz uygulaması kullanıcıyı daha ilk saniyede kayıt olmaya zorlar ve yüklenen görselleri bulut depolamada tutar. VibeCheckr bunun tam tersi bir prensiple tasarlandı:",
    s3Bullets: [
      "Sıfır Kalıcı Görsel Depolama: Analiz için yüklenen selfie'ler ve sohbet ekran görüntüleri yalnızca anlık sunucu belleğinde işlenir ve sonuç üretildiği anda kalıcı olarak silinir.",
      "YZ Eğitiminde Asla Kullanılmaz: Kullanıcı görselleri hiçbir üçüncü tarafa satılmaz veya yapay zeka modellerini eğitmek için kullanılmaz.",
      "Tek Tıkla Misafir Modu: Ziyaretçiler e-posta adresi vermeden anonim misafir oturumuyla araçları hemen deneyebilir; dilerse Google veya Apple hesabıyla cihazlar arası senkronizasyon açabilir.",
      "48 Saatte Otomatik Silinen Geçmiş: Kaydedilen metin özetleri dahi 48 saat içinde otomatik olarak temizlenir ve kullanıcılar diledikleri an Ayarlar'dan hesaplarını tamamen silebilir.",
    ],
    s4Title: "4. Yayın İlkeleri, Gelir Modeli ve Şeffaflık",
    s4Icon: "book",
    s4P1: "VibeCheckr; isteğe bağlı jeton paketleri ve VIP Pass seçenekleri (web'de Polar, mobilde Apple App Store / Google Play güvencesiyle) ile editoryal içerik sayfalarındaki bağlamsal reklamlar sayesinde ücretsiz başlanabilen yapısını sürdürür.",
    s4P2: "Giriş/kayıt, yükleme, ödeme onay ve hesap geçmişi gibi işlevsel ekranları reklamlardan kesin biçimde ayrı tutar; ziyaretçilere yüksek hızlı (Core Web Vitals standartlarında) ve temiz bir okuma/kullanım deneyimi sunarız.",
    s5Title: "5. Bizimle İletişime Geçin",
    s5Desc: "Bir makale hakkında geri bildiriminiz, yeni özellik öneriniz, basın talebiniz veya destek sorunuz mu var? Ekibimize doğrudan e-posta ile ya da İletişim sayfamızdan ulaşabilirsiniz.",
    contactBtn: "İletişim Sayfasına Git",
    trendsBtn: "30+ Rehberi İncele",
    privacyLink: "Gizlilik Politikası",
    termsLink: "Kullanım Koşulları",
  },
};

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const isTr = lang === "tr";
  const locale = isTr ? "tr" : "en";
  const c = aboutContent[locale];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: c.title,
      description: c.subtitle,
      url: `https://thevibecheckr.com/${locale}/about`,
      inLanguage: isTr ? "tr-TR" : "en-US",
      mainEntity: {
        "@type": "Organization",
        name: "VibeCheckr",
        url: "https://thevibecheckr.com",
        logo: "https://thevibecheckr.com/vibecheckr-markalogo.png",
        email: "vibecheckr.app@gmail.com",
        sameAs: [
          "https://www.producthunt.com/products/vibecheckr",
          "https://www.tiktok.com/@thevibecheckr",
        ],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: isTr ? "Ana Sayfa" : "Home", item: `https://thevibecheckr.com/${locale}` },
        { "@type": "ListItem", position: 2, name: c.badge, item: `https://thevibecheckr.com/${locale}/about` },
      ],
    },
  ];

  return (
    <div className="min-h-dvh bg-[#050510] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-80 h-80 rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-pink-600/8 blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors mb-8 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {c.back}
        </Link>

        <div className="mb-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/15 border border-purple-500/30 rounded-full px-3 py-1 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            {c.badge}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug mb-3">
            {c.title}
          </h1>
          <p className="text-sm sm:text-base text-white/60 leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        <div className="space-y-8 text-sm text-white/75 leading-relaxed">
          <section className="rounded-2xl bg-white/[0.025] border border-white/10 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
              {c.s1Title}
            </h2>
            <p>{c.s1P1}</p>
            <p>{c.s1P2}</p>
          </section>

          <section className="rounded-2xl bg-white/[0.025] border border-white/10 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-pink-400 shrink-0" />
              {c.s2Title}
            </h2>
            <p>{c.s2P1}</p>
            <p>{c.s2P2}</p>
          </section>

          <section className="rounded-2xl bg-emerald-500/[0.04] border border-emerald-500/20 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              {c.s3Title}
            </h2>
            <p>{c.s3P1}</p>
            <ul className="space-y-2.5 pt-1">
              {c.s3Bullets.map((item) => (
                <li key={item} className="flex gap-2.5 text-white/80">
                  <span className="text-emerald-400 font-bold shrink-0">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-white/[0.025] border border-white/10 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
              {c.s4Title}
            </h2>
            <p>{c.s4P1}</p>
            <p>{c.s4P2}</p>
          </section>

          <section className="rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/25 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-purple-300 shrink-0" />
              {c.s5Title}
            </h2>
            <p>{c.s5Desc}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors"
              >
                {c.contactBtn}
              </Link>
              <Link
                href={`/${locale}/trends`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors"
              >
                {c.trendsBtn}
              </Link>
              <Link
                href={`/${locale}/privacy`}
                className="inline-flex items-center px-3 py-2.5 text-xs text-white/60 hover:text-white underline underline-offset-2"
              >
                {c.privacyLink}
              </Link>
              <Link
                href={`/${locale}/terms`}
                className="inline-flex items-center px-3 py-2.5 text-xs text-white/60 hover:text-white underline underline-offset-2"
              >
                {c.termsLink}
              </Link>
            </div>
          </section>
        </div>
      </div>

      <SeoFooter />
    </div>
  );
}
