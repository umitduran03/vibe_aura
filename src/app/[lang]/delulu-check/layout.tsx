import type { Metadata } from "next";
import { buildToolJsonLd } from "@/lib/seo-schema";

type Props = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

const baseUrl = "https://thevibecheckr.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const isTr = lang === "tr";

  if (isTr) {
    return {
      title: { absolute: "Delulu Check & Delulu Testi — Delulu Muyum? (Ücretsiz YZ Test)" },
      description:
        "Delulu muyum yoksa benden hoşlanıyor mu? Ücretsiz Delulu Check ve delulu testi! WhatsApp/DM mesajını yapıştır; yapay zeka karışık sinyalleri 0-100 puanlasın.",
      keywords: [
        "delulu check",
        "delulu testi",
        "delulu muyum",
        "kafamda mı kuruyorum testi",
        "karışık sinyaller testi",
        "whatsapp konuşma analizi yapay zeka",
        "mesajdan hoşlanma belirtileri testi",
        "delulu check nedir",
        "am i delulu",
        "double text yapmalı mıyım",
        "delulu ne demek",
      ],
      alternates: {
        canonical: `${baseUrl}/tr/delulu-check`,
        languages: {
          en: `${baseUrl}/en/delulu-check`,
          tr: `${baseUrl}/tr/delulu-check`,
          "x-default": `${baseUrl}/en/delulu-check`,
        },
      },
      openGraph: {
        title: "Delulu Check Testi — Delulu Muyum? (Ücretsiz YZ) | VibeCheckr",
        description:
          "İkinci mesajı atmadan önce dur! Mesajları yapay zekaya okut, 0–100 Delulu Skorunu hesapsız & ücretsiz anında öğren.",
        url: `${baseUrl}/tr/delulu-check`,
        siteName: "VibeCheckr",
        type: "website",
        locale: "tr_TR",
        alternateLocale: ["en_US"],
        images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
      },
    };
  }

  return {
    title: { absolute: "Delulu Check & Delulu Test — Am I Delulu? Free AI Signal Check" },
    description:
      "Am I delulu or do they like me? Take the free AI Delulu Check & delulu test! Paste any text or DM to decode mixed signals and get your 0-100 delusion score.",
    keywords: [
      "delulu check",
      "delulu test",
      "am i delulu",
      "delulu check app",
      "am i delusional",
      "delulu check ai",
      "am i being delusional",
      "am i delulu quiz",
      "mixed signals test",
      "analyze my text conversation with crush ai",
      "does he like me or am i delulu",
    ],
    alternates: {
      canonical: `${baseUrl}/en/delulu-check`,
      languages: {
        en: `${baseUrl}/en/delulu-check`,
        tr: `${baseUrl}/tr/delulu-check`,
        "x-default": `${baseUrl}/en/delulu-check`,
      },
    },
    openGraph: {
      title: "Delulu Check — Am I Delusional? Free AI Reality Check | VibeCheckr",
      description:
        "Getting mixed signals? Take the free AI Delulu Check before double texting. 0–100% reality score in 3 seconds — no sign-up needed!",
      url: `${baseUrl}/en/delulu-check`,
      siteName: "VibeCheckr",
      type: "website",
      locale: "en_US",
      alternateLocale: ["tr_TR"],
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
    },
  };
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;
  const isTr = lang === "tr";

  const extraFaqs = isTr
    ? [
        {
          q: "Delulu check nedir?",
          a: "Delulu check, aşk hayatında yaşanan belirsiz durumlara (karışık sinyaller, ghostlama, görüldü bırakma) yapay zeka aracılığıyla gerçekçi bir bakış açısı sunan bir reality check aracıdır. 'Delulu muyum yoksa haklı mıyım?' sorusuna 0–100 arası skorla yanıt verir.",
        },
        {
          q: "Delulu check nasıl yapılır?",
          a: "Durumu yaz veya sohbet ekran görüntüsünü VibeCheckr Delulu Check aracına yükle. Yapay zeka anlattıklarını gerçek davranış kalıpları ve red flag veritabanıyla kıyaslayarak sana bir gerçeklik puanı ve sıradaki hamleni verir.",
        },
        {
          q: "Delulu muyum nasıl anlarım?",
          a: "Aynı mesajları defalarca okuyorsan, planlar sürekli iptal ediliyorsa, görüldü kalıp saatlerce cevap gelmiyorsa veya davranışlara sürekli bahane buluyorsan delulu olma ihtimalin yüksektir.",
        },
        {
          q: "Delulu check ücretsiz mi? Kayıt gerekir mi?",
          a: "Evet, VibeCheckr Delulu Check tamamen ücretsiz başlar; Google girişiyle anında 10 ücretsiz hoş geldin jetonu (veya tek tıkla Misafir Girişi ile 4 jeton + hesap bağlayınca +6 bonus jeton) alarak hemen kullanabilirsin.",
        },
      ]
    : [
        {
          q: "What is a delulu check?",
          a: "A delulu check is a free AI-powered reality check that analyzes confusing romantic situations—mixed signals, dry texts, ghosting, or being left on read—and scores from 0–100% whether you are being delusional or actually valid.",
        },
        {
          q: "Am I delusional or getting mixed signals?",
          a: "If you have re-read the same conversation 10+ times, made excuses for cancelled plans, or think a one-word reply has hidden meaning, there is a high chance you are being delulu. Our AI checks your receipts objectively.",
        },
        {
          q: "How does the Delulu Check AI work?",
          a: "Paste messages, upload a chat screenshot, or describe the situation in VibeCheckr's Delulu Check tool. The AI cross-references texting effort, attachment patterns, and red flags to give you a brutal reality score and next steps.",
        },
        {
          q: "Is the Delulu Check completely free without signing up?",
          a: "Yes! VibeCheckr's Delulu Check is free to start—claim 10 instant welcome tokens with Google Sign-In (or 4 free tokens in 1-Click Guest Mode plus +6 bonus tokens on linking).",
        },
      ];

  const jsonLd = buildToolJsonLd({
    slug: "delulu-check",
    lang,
    name: isTr ? "Delulu Check YZ — Gerçeklik Testi" : "Delulu Check AI — Reality Check",
    breadcrumbName: "Delulu Check",
    description: isTr
      ? "Karışık sinyalleri ve mesaj ekran görüntülerini analiz ederek 0–100 Delulu Skoru veren ücretsiz yapay zeka gerçeklik testi."
      : "Free AI reality check tool that analyzes chat screenshots and mixed signals to deliver an unfiltered 0–100% Delulu Score.",
    featureList: isTr
      ? [
          "Yapay Zeka Gerçeklik Testi & Karışık Sinyal Çözücü",
          "Sohbet Ekran Görüntüsü & Mesaj Analizi",
          "0–100% Delulu Skoru",
          "Red Flag & Breadcrumbing (Yemleme) Tespiti",
          "Tek Tıkla Misafir Modu (Kayıt Gerektirmez)",
        ]
      : [
          "AI Reality Check & Mixed Signal Decoder",
          "Chat Screenshot & Text Receipt Analysis",
          "0–100% Delulu Score",
          "Red Flag & Breadcrumbing Detection",
          "1-Click Guest Mode (No Sign-Up Required)",
        ],
    extraFaqs,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
