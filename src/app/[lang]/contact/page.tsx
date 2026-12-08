import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageSquare, ShieldAlert, CreditCard, Clock } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import { SUPPORTED_LOCALES } from "@/lib/dictionaries";

export async function generateStaticParams() {
  return SUPPORTED_LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const isTr = lang === "tr";
  const baseUrl = "https://thevibecheckr.com";
  const pageUrl = `${baseUrl}/${isTr ? "tr" : "en"}/contact`;

  return {
    title: {
      absolute: isTr
        ? "İletişim & Destek — VibeCheckr Ekibine Ulaşın"
        : "Contact Us & Support — Reach the VibeCheckr Team",
    },
    description: isTr
      ? "VibeCheckr destek, gizlilik/veri silme talepleri, ödeme & jeton sorunları, editoryal geri bildirim veya iş birlikleri için iletişim kanallarımız."
      : "Contact VibeCheckr support for billing and token inquiries, privacy or GDPR/CCPA data requests, bug reports, editorial feedback, and partnerships.",
    alternates: {
      canonical: pageUrl,
      languages: {
        en: `${baseUrl}/en/contact`,
        tr: `${baseUrl}/tr/contact`,
        "x-default": `${baseUrl}/en/contact`,
      },
    },
    openGraph: {
      title: isTr ? "İletişim | VibeCheckr" : "Contact Us | VibeCheckr",
      description: isTr
        ? "VibeCheckr destek ve resmi iletişim kanalları."
        : "Official support, privacy inquiries, and feedback channels for VibeCheckr.",
      url: pageUrl,
      siteName: "VibeCheckr",
      type: "website",
      locale: isTr ? "tr_TR" : "en_US",
      alternateLocale: isTr ? ["en_US"] : ["tr_TR"],
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    },
  };
}

const contactContent = {
  en: {
    back: "Back to App",
    badge: "Contact & Support",
    title: "Get in Touch With the VibeCheckr Team",
    subtitle: "Whether you have a question about your account, a suggestion for a new guide, or a privacy request, we read every message.",
    directTitle: "Official Support & Editorial Email",
    directEmail: "vibecheckr.app@gmail.com",
    directNote: "Typical response time: within 24–48 business hours.",
    cards: [
      {
        icon: "billing",
        title: "Tokens, Purchases & Billing",
        desc: "Questions about Polar web checkouts, the 24h VIP Pass, Token Packs, or App Store / Google Play purchases? Please include your sign-in email address and order reference ID so we can resolve it quickly.",
      },
      {
        icon: "privacy",
        title: "Privacy, GDPR / CCPA & Account Deletion",
        desc: "You can permanently delete your account directly inside Settings → Delete Account at any time. For formal data access, export, or manual erasure requests, email us from your registered address.",
      },
      {
        icon: "feedback",
        title: "Editorial Feedback, Bug Reports & Partnerships",
        desc: "Spotted a technical glitch, have an idea for a new Vibe Dictionary entry or dating psychology guide, or want to discuss press and collaborations? Drop us a note anytime.",
      },
    ],
    quickTitle: "Helpful Resources Before Reaching Out",
    links: [
      { label: "Frequently Asked Questions", href: "/en/faq" },
      { label: "About VibeCheckr", href: "/en/about" },
      { label: "Privacy Policy", href: "/en/privacy" },
      { label: "Terms of Service", href: "/en/terms" },
    ],
  },
  tr: {
    back: "Uygulamaya Dön",
    badge: "İletişim & Destek",
    title: "VibeCheckr Ekibine Ulaşın",
    subtitle: "Hesabınızla ilgili bir sorunuz, yeni rehber öneriniz veya gizlilik talebiniz mi var? Gelen tüm mesajları bizzat okuyor ve yanıtlıyoruz.",
    directTitle: "Resmi Destek ve Yayın E-Postası",
    directEmail: "vibecheckr.app@gmail.com",
    directNote: "Ortalama yanıt süresi: 24–48 iş saati içinde.",
    cards: [
      {
        icon: "billing",
        title: "Jetonlar, Satın Alımlar ve Faturalandırma",
        desc: "Web (Polar) ödemeleri, 24 Saatlik VIP Pass, Jeton Paketleri veya App Store / Google Play satın alımlarıyla ilgili destek için lütfen giriş yaptığınız e-posta adresini ve sipariş numaranızı ekleyin.",
      },
      {
        icon: "privacy",
        title: "Gizlilik, KVKK / GDPR ve Hesap Silme Talepleri",
        desc: "Hesabınızı dilediğiniz zaman uygulama içindeki Ayarlar → Hesabı Sil adımından anında kalıcı olarak silebilirsiniz. Resmi veri erişimi veya manuel silme talepleri için kayıtlı e-posta adresinizden bize yazabilirsiniz.",
      },
      {
        icon: "feedback",
        title: "Editoryal Geri Bildirim, Hata Bildirimi & İş Birlikleri",
        desc: "Teknik bir hata fark ettiyseniz, Vibe Sözlüğü veya rehberlerimiz için konu öneriniz varsa ya da basın / iş birliği görüşmesi yapmak istiyorsanız bize her zaman yazabilirsiniz.",
      },
    ],
    quickTitle: "Yazmadan Önce Hızlı Kaynaklar",
    links: [
      { label: "Sıkça Sorulan Sorular", href: "/tr/faq" },
      { label: "VibeCheckr Hakkında", href: "/tr/about" },
      { label: "Gizlilik Politikası", href: "/tr/privacy" },
      { label: "Kullanım Koşulları", href: "/tr/terms" },
    ],
  },
};

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const isTr = lang === "tr";
  const locale = isTr ? "tr" : "en";
  const c = contactContent[locale];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: c.title,
      description: c.subtitle,
      url: `https://thevibecheckr.com/${locale}/contact`,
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
        { "@type": "ListItem", position: 2, name: c.badge, item: `https://thevibecheckr.com/${locale}/contact` },
      ],
    },
  ];

  const renderIcon = (kind: string) => {
    if (kind === "billing") return <CreditCard className="w-4 h-4 text-purple-400 shrink-0" />;
    if (kind === "privacy") return <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0" />;
    return <MessageSquare className="w-4 h-4 text-pink-400 shrink-0" />;
  };

  return (
    <div className="min-h-dvh bg-background text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-80 h-80 rounded-full bg-purple-600/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-pink-600/8 blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl lg:max-w-3xl px-6 py-12">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors mb-8 group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {c.back}
        </Link>

        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-purple-300 bg-purple-500/15 border border-purple-500/30 rounded-full px-3 py-1 mb-4">
            <Mail className="w-3.5 h-3.5" />
            {c.badge}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug mb-3">
            {c.title}
          </h1>
          <p className="text-sm sm:text-base text-white/60 leading-relaxed">
            {c.subtitle}
          </p>
        </div>

        {/* Direct Email Card */}
        <div className="rounded-2xl bg-gradient-to-br from-purple-500/15 via-pink-500/10 to-transparent border border-purple-500/30 p-6 mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-2">
            {c.directTitle}
          </p>
          <a
            href={`mailto:${c.directEmail}`}
            className="inline-flex items-center gap-2.5 text-lg sm:text-xl font-bold text-white hover:text-purple-300 transition-colors break-all"
          >
            <Mail className="w-5 h-5 text-purple-400 shrink-0" />
            {c.directEmail}
          </a>
          <p className="mt-3 text-xs text-white/60 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-white/45 shrink-0" />
            {c.directNote}
          </p>
        </div>

        {/* Topic Cards */}
        <div className="space-y-4 mb-10">
          {c.cards.map((card) => (
            <section key={card.title} className="rounded-2xl bg-white/[0.025] border border-white/10 p-5 space-y-2">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                {renderIcon(card.icon)}
                {card.title}
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">{card.desc}</p>
            </section>
          ))}
        </div>

        {/* Quick Links */}
        <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white/50 mb-3">
            {c.quickTitle}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {c.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white/80 hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <SeoFooter />
    </div>
  );
}
