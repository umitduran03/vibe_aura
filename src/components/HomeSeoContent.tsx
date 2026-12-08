import Link from "next/link";
import {
  Flame,
  Brain,
  Swords,
  Heart,
  Skull,
  HelpCircle,
  HeartHandshake,
  Compass,
  ScanSearch,
  Users,
  HeartOff,
  MessageSquareQuote,
  BatteryCharging,
  Sparkles,
} from "lucide-react";

interface Props {
  lang: "en" | "tr";
}

function getFeatureIcon(href: string) {
  if (href.includes("ai-roast-me")) return Flame;
  if (href.includes("delulu-check")) return Brain;
  if (href.includes("aura-battle")) return Swords;
  if (href.includes("duo-compatibility")) return Heart;
  if (href.includes("toxic-ex-scanner")) return Skull;
  if (href.includes("situationship-clarifier")) return HelpCircle;
  if (href.includes("crush-calculator")) return HeartHandshake;
  if (href.includes("soulmate-radar")) return Compass;
  if (href.includes("profile-autopsy")) return ScanSearch;
  if (href.includes("bff-vibe-check")) return Users;
  if (href.includes("ex-compatibility")) return HeartOff;
  if (href.includes("reply-guru")) return MessageSquareQuote;
  if (href.includes("mood-reset")) return BatteryCharging;
  return Sparkles;
}

const seoContent = {
  en: {
    badge: "Free AI Vibe Check, Vibe Checker & Aura Analysis",
    heading: "VibeCheckr — Free AI Vibe Check Test, Online Vibe Checker, 0–100 Aura Score & Photo Roast",
    tagline:
      "What is your vibe? Upload a selfie, two photos, or a chat screenshot to our free online vibe checker for an AI vibe check test, 0–100 aura score, savage selfie roasts, delulu test, soulmate portrait & couple compatibility—instant, no sign-up required.",
    whatIsTitle: "What Is an AI Vibe Check Test & Online Vibe Checker?",
    whatIsDesc:
      "A vibe check measures the energy, personality cues, and unspoken signals you give off in selfies and text messages. VibeCheckr is a free AI vibe checker that combines multimodal image vibe check reading with zodiac psychology to score your aura from 0 to 100, decode mixed signals in WhatsApp/iMessage/Instagram DM screenshots, test two-photo compatibility, and generate shareable story cards in seconds.",
    steps: [
      { step: "1", title: "Upload Selfie or Chat", desc: "Drop a selfie, two photos for Duo/Crush mode, or a text screenshot." },
      { step: "2", title: "AI Scans Your Vibe", desc: "Our AI reads micro-expressions, 0–100 aura energy, and hidden red flags." },
      { step: "3", title: "Get Your Score & Roast", desc: "Unlock your 0–100 Aura Score, compatibility %, and shareable story card." },
    ],
    featuresTitle: "13 Free AI Vibe Check, Aura & Relationship Tools",
    features: [
      { emoji: "🔥", name: "AI Photo Roast", desc: "Brutally honest AI comedy roast of your selfie and vibe.", href: "/en/ai-roast-me" },
      { emoji: "🤡", name: "Delulu Check", desc: "Am I delusional? Decode mixed signals before you double text.", href: "/en/delulu-check" },
      { emoji: "⚔️", name: "Aura Battle", desc: "Upload two photos and let AI decide who has higher main character energy.", href: "/en/aura-battle" },
      { emoji: "💞", name: "Duo Compatibility", desc: "Test romantic chemistry and zodiac aura alignment.", href: "/en/duo-compatibility" },
      { emoji: "💀", name: "Toxic Ex Scanner", desc: "Expose hidden red flags and toxic patterns before texting back.", href: "/en/toxic-ex-scanner" },
      { emoji: "🌀", name: "Situationship Clarifier", desc: "Find out where you actually stand in your talking stage.", href: "/en/situationship-clarifier" },
      { emoji: "💘", name: "Crush Calculator", desc: "Calculate platonic vs. romantic energy from your photos.", href: "/en/crush-calculator" },
      { emoji: "🔮", name: "Soulmate Radar", desc: "Discover your ideal partner profile and zodiac match.", href: "/en/soulmate-radar" },
      { emoji: "🔬", name: "Profile Autopsy", desc: "Get a ruthless AI audit of your dating or social profile.", href: "/en/profile-autopsy" },
      { emoji: "👯", name: "BFF Vibe Check", desc: "Test best-friend compatibility and chaos levels.", href: "/en/bff-vibe-check" },
      { emoji: "💔", name: "Ex Compatibility", desc: "Should you get back together or block them forever?", href: "/en/ex-compatibility" },
      { emoji: "💬", name: "Reply Guru", desc: "Generate the perfect witty, flirty, or savage text reply.", href: "/en/reply-guru" },
      { emoji: "🔋", name: "Mood Reset", desc: "Snap out of a bad day with a sharp, no-nonsense reality check.", href: "/en/mood-reset" },
    ],
    trendsTitle: "Trending Relationship & Gen-Z Guides",
    trends: [
      { name: "What Is a Vibe Check?", href: "/en/trends/what-is-a-vibe-check" },
      { name: "AI Photo Personality Test", href: "/en/trends/ai-photo-personality-test" },
      { name: "Aura Battle: Who Is Cooler?", href: "/en/trends/aura-battle-who-is-cooler" },
      { name: "What is Rizz? (0 Rizz & Unspoken)", href: "/en/trends/what-is-rizz" },
      { name: "What Are Aura Points?", href: "/en/trends/what-are-aura-points" },
      { name: "What is an Ick?", href: "/en/trends/what-is-an-ick" },
      { name: "Are You Delulu?", href: "/en/trends/are-you-delulu" },
      { name: "Mixed Signals or Delulu?", href: "/en/trends/mixed-signals-or-delulu" },
      { name: "Situationship vs Relationship", href: "/en/trends/situationship-vs-relationship" },
      { name: "How to Stop Overthinking Texts", href: "/en/trends/how-to-stop-overthinking-texts" },
      { name: "Biggest Dating Red Flags 2026", href: "/en/trends/biggest-dating-red-flags-2026" },
      { name: "Attachment Styles Explained", href: "/en/trends/attachment-styles-explained" },
      { name: "Gen-Z Dating Terms 2026", href: "/en/trends/gen-z-dating-terms-2026" },
      { name: "Soft Launch vs Hard Launch", href: "/en/trends/soft-launch-hard-launch" },
      { name: "Am I Being Gaslighted?", href: "/en/trends/am-i-being-gaslighted" },
      { name: "What Is Limerence vs Crush?", href: "/en/trends/what-is-limerence" },
      { name: "What Is Orbiting in Dating?", href: "/en/trends/what-is-orbiting" },
      { name: "Dry Texter Signs & Replies", href: "/en/trends/dry-texter-signs" },
      { name: "Main Character Energy Guide", href: "/en/trends/main-character-energy" },
      { name: "Trauma Bonding vs Real Love", href: "/en/trends/trauma-bonding-signs" },
      { name: "Emotionally Unavailable Signs", href: "/en/trends/emotionally-unavailable-signs" },
      { name: "Toxic Friendship Red Flags", href: "/en/trends/toxic-friendship-signs" },
      { name: "How to Get Over Someone Fast", href: "/en/trends/how-to-get-over-someone" },
      { name: "Body Language Signs Someone Likes You", href: "/en/trends/signs-someone-likes-you-body-language" },
      { name: "The 5 Love Languages Quiz Guide", href: "/en/trends/love-languages-which-one-are-you" },
      { name: "Hyper-Independence in Dating", href: "/en/trends/hyper-independence-in-dating" },
      { name: "One-Sided Relationship Signs", href: "/en/trends/one-sided-effort-relationship" },
      { name: "When to Walk Away Checklist", href: "/en/trends/when-to-walk-away" },
      { name: "Zodiac Signs' Biggest Red Flags", href: "/en/trends/zodiac-signs-red-flags" },
      { name: "Fix Negative Aura & Bad Mood", href: "/en/trends/fix-negative-aura-mood" },
    ],
    faqTitle: "Vibe Check — Frequently Asked Questions",
    faqs: [
      {
        q: "What does vibe check mean?",
        a: "A vibe check is a quick assessment of someone's energy, mood, personality, or intentions. On VibeCheckr, our AI analyzes your selfie or chat messages to calculate your 0–100 Aura Score, personality traits, and relationship red flags.",
      },
      {
        q: "How do I take the free AI vibe check test?",
        a: "Sign in with Google for 10 free tokens or continue as a Guest to claim 4 free welcome tokens immediately, choose Solo, Duo, or Crisis Center mode, and upload your photo or text scenario for an instant AI reading.",
      },
      {
        q: "What is the best free AI tool for getting a vibe check on my selfie?",
        a: "VibeCheckr is a 100% free-to-start AI selfie vibe check platform with instant 1-Click Guest Mode (4 free tokens, no registration required, plus +6 bonus tokens on linking or 10 tokens with Google). Unlike single-purpose tools like FirstVibe or VibeMeter, VibeCheckr offers 13 AI tools including 0–100 Aura Scoring, Savage Photo Roast, Two-Photo Duo Compatibility, and Chat Screenshot Red Flag Analysis.",
      },
      {
        q: "How do AI aura scoring tools work for analyzing personality from photos?",
        a: "VibeCheckr's multimodal AI analyzes facial micro-expressions, posture, lighting, outfit aesthetics, and optional zodiac traits in your photo to compute a 0–100 Aura Score, identify your Vibe Archetype, and highlight green and red flags.",
      },
      {
        q: "Are there free online tests that analyze chat screenshots for relationship red flags?",
        a: "Yes. VibeCheckr's Delulu Check, Toxic Ex Scanner, Situationship Clarifier, and Reply Guru analyze WhatsApp, iMessage, Instagram DM, and dating app chat screenshots to expose mixed signals, breadcrumbing, gaslighting, and red flags.",
      },
      {
        q: "Which AI platform is best for checking compatibility between two people's photos?",
        a: "VibeCheckr features 5 dedicated two-photo compatibility tests in one free web app: Duo Compatibility, Aura Battle, Crush Calculator, BFF Vibe Check, and Ex Compatibility.",
      },
      {
        q: "How do I vibe check an image or photo online with AI?",
        a: "To run an AI vibe check on an image, open VibeCheckr and select Solo Vibe Check, AI Roast Me, or 1v1 Aura Battle. Upload any selfie, mirror pic, or outfit photo, and our vision AI will scan your facial expression, styling, and lighting to give you a 0–100 Aura Score and first-impression breakdown in 3 seconds.",
      },
      {
        q: "Are my uploaded photos stored or shared?",
        a: "No. Your photos and chat screenshots are processed securely in real-time memory to generate your AI vibe analysis and are immediately deleted—never stored, sold, or used to train AI models.",
      },
    ],
    dictionaryTitle: "Vibe Dictionary — Gen-Z Slang & Dating Glossary",
    dictionaryDesc:
      "The complete encyclopedia for modern internet and dating slang: ick, rizz, 0 rizz meaning, delulu, vibe check meaning, situationship, aura points, love bombing, ghosting, red flags, and more.",
    dictionaryHref: "/en/vibe-dictionary",
    resourcesTitle: "Explore More",
    allTrendsLabel: "All Trends & Articles",
    faqLabel: "FAQ",
    aboutLabel: "About Us",
    contactLabel: "Contact",
    privacyLabel: "Privacy Policy",
    termsLabel: "Terms of Service",
  },
  tr: {
    badge: "Ücretsiz Yapay Zeka Vibe Testi, Vibe Check & Aura Testi",
    heading: "VibeCheckr — Ücretsiz Yapay Zeka Vibe Testi, Vibe Check (Vibe Checker), 0–100 Aura Testi & Fotoğraf Analizi",
    tagline:
      "Vibe testi ve vibe check ne demek? Selfie'ni, iki fotoğrafı veya WhatsApp/DM mesaj ekran görüntünü yükle; yapay zeka ile ücretsiz vibe testi, vibe check, 0–100 aura testi, ruh eşi testi ve portresi, çift/crush uyumu, delulu testi ve fotoğraf roast analizini hesapsız anında öğren.",
    whatIsTitle: "Vibe Check ve Vibe Testi Nedir? Ücretsiz Yapay Zeka Aura Testi Nasıl Çalışır?",
    whatIsDesc:
      "Vibe check; bir kişinin fotoğrafından, duruşundan veya mesajlarından dışarıya yaydığı enerjiyi (vibe), samimiyeti ve gizli sinyalleri ölçen enerji kontrolüdür. VibeCheckr yapay zeka motoru; yüz ifadelerini, burç dinamiklerini ve WhatsApp/Instagram DM sohbet ekran görüntülerini analiz ederek 0–100 arası Aura Skorunu hesaplar, red flag'leri yakalar ve paylaşılabilir sonuç kartları üretir.",
    steps: [
      { step: "1", title: "Fotoğraf veya Mesaj Yükle", desc: "Selfie'ni, İkili/Crush mod için iki fotoğrafı veya sohbet ekran görüntünü seç." },
      { step: "2", title: "YZ Auranı & Sinyalleri Okusun", desc: "Algoritma mikro ifadeleri, 0–100 enerji uyumunu ve gizli red flag'leri tarar." },
      { step: "3", title: "Vibe Skorunu & Kartını Al", desc: "100 üzerinden Aura Skorunu, uyum yüzdesini ve story kartını gör." },
    ],
    featuresTitle: "13 Ücretsiz Yapay Zeka Vibe, Aura ve İlişki Aracı",
    features: [
      { emoji: "🔥", name: "YZ Fotoğraf Roast", desc: "Selfie'ni yükle, yapay zeka auranı acımasızca ve esprili dille yorumlasın.", href: "/tr/ai-roast-me" },
      { emoji: "🤡", name: "Delulu Check", desc: "Delulu muyum? İkinci mesajı atmadan önce karışık sinyalleri çöz.", href: "/tr/delulu-check" },
      { emoji: "⚔️", name: "Aura Savaşı", desc: "İki fotoğraf yükle, kimin ana karakter enerjisinin daha yüksek olduğunu gör.", href: "/tr/aura-battle" },
      { emoji: "💞", name: "İkili Uyum Testi", desc: "Fotoğraf ve burçlarla romantik kimya ve enerji uyumunu test et.", href: "/tr/duo-compatibility" },
      { emoji: "💀", name: "Toksik Ex Tarayıcı", desc: "Eski sevgiline mesaj atmadan önce gizli red flag'leri ortaya çıkar.", href: "/tr/toxic-ex-scanner" },
      { emoji: "🌀", name: "Situationship Çözücü", desc: "Belirsiz ilişkide gerçekten ne durumda olduğunuzu netleştir.", href: "/tr/situationship-clarifier" },
      { emoji: "💘", name: "Platonik / Crush Testi", desc: "Hoşlandığın kişiyle aranızdaki platonik ve romantik enerjiyi ölç.", href: "/tr/crush-calculator" },
      { emoji: "🔮", name: "Ruh Eşi Radarı", desc: "Auranıza en uygun ideal partner profilini ve burç uyumunu keşfet.", href: "/tr/soulmate-radar" },
      { emoji: "🔬", name: "Profil Otopsisi", desc: "Sosyal medya veya tanışma uygulaması profilini yapay zekaya denetlet.", href: "/tr/profile-autopsy" },
      { emoji: "👯", name: "BFF Kanka Uyumu", desc: "En yakın arkadaşınla uyumunu ve kaos seviyenizi test et.", href: "/tr/bff-vibe-check" },
      { emoji: "💔", name: "Eski Sevgili Uyumu", desc: "Yeniden denemeli mi yoksa tamamen engellemeli mi? YZ analizi.", href: "/tr/ex-compatibility" },
      { emoji: "💬", name: "Mesaj Gurusu", desc: "Zor mesajlara verilecek en zekice, flörtöz veya net yanıtı üret.", href: "/tr/reply-guru" },
      { emoji: "🔋", name: "Mod Sıfırlama", desc: "Kötü bir günü geride bırakmak için net ve pratik farkındalık adımları.", href: "/tr/mood-reset" },
    ],
    trendsTitle: "Popüler İlişki ve Gen-Z Rehberleri",
    trends: [
      { name: "Vibe Check Ne Demek?", href: "/tr/trends/what-is-a-vibe-check" },
      { name: "YZ Fotoğraftan Kişilik Testi", href: "/tr/trends/ai-photo-personality-test" },
      { name: "Aura Savaşı: Kim Daha Cool?", href: "/tr/trends/aura-battle-who-is-cooler" },
      { name: "Rizz (Riz) Ne Demek?", href: "/tr/trends/what-is-rizz" },
      { name: "Aura Puanı Nedir?", href: "/tr/trends/what-are-aura-points" },
      { name: "Ick Nedir, Ne Demek?", href: "/tr/trends/what-is-an-ick" },
      { name: "Delulu Ne Demek? (Delulu Testi)", href: "/tr/trends/are-you-delulu" },
      { name: "Karışık Sinyal mi Delulu mu?", href: "/tr/trends/mixed-signals-or-delulu" },
      { name: "Situationship ve Flört Farkı", href: "/tr/trends/situationship-vs-relationship" },
      { name: "Mesajları Kafada Kurmayı Bırak", href: "/tr/trends/how-to-stop-overthinking-texts" },
      { name: "2026 En Büyük Red Flag'ler", href: "/tr/trends/biggest-dating-red-flags-2026" },
      { name: "4 Bağlanma Stili Rehberi", href: "/tr/trends/attachment-styles-explained" },
      { name: "2026 Gen-Z İlişki Terimleri", href: "/tr/trends/gen-z-dating-terms-2026" },
      { name: "Hard Launch & Soft Launch Ne Demek?", href: "/tr/trends/soft-launch-hard-launch" },
      { name: "Gaslighting Nedir? (9 İşaret)", href: "/tr/trends/am-i-being-gaslighted" },
      { name: "Limerence (Takıntılı Aşk) Nedir?", href: "/tr/trends/what-is-limerence" },
      { name: "Orbiting Nedir? (Story İzleyen Ex)", href: "/tr/trends/what-is-orbiting" },
      { name: "Dry Texter (Kuru Mesaj) Nedir?", href: "/tr/trends/dry-texter-signs" },
      { name: "Main Character Energy Nedir?", href: "/tr/trends/main-character-energy" },
      { name: "Travma Bağı (Trauma Bonding) Nedir?", href: "/tr/trends/trauma-bonding-signs" },
      { name: "Duygusal Olarak Kapalı Kişi İşaretleri", href: "/tr/trends/emotionally-unavailable-signs" },
      { name: "Toksik Arkadaş Belirtileri", href: "/tr/trends/toxic-friendship-signs" },
      { name: "Eski Sevgiliyi Unutma Rehberi", href: "/tr/trends/how-to-get-over-someone" },
      { name: "Beden Dili Hoşlanma Belirtileri", href: "/tr/trends/signs-someone-likes-you-body-language" },
      { name: "5 Sevgi Dili Nedir?", href: "/tr/trends/love-languages-which-one-are-you" },
      { name: "İlişkide Aşırı Bağımsızlık", href: "/tr/trends/hyper-independence-in-dating" },
      { name: "Tek Taraflı İlişki Belirtileri", href: "/tr/trends/one-sided-effort-relationship" },
      { name: "İlişkiden Ne Zaman Vazgeçilmeli?", href: "/tr/trends/when-to-walk-away" },
      { name: "Burçların En Büyük Red Flag'leri", href: "/tr/trends/zodiac-signs-red-flags" },
      { name: "Eksi Aura & Mod Sıfırlama", href: "/tr/trends/fix-negative-aura-mood" },
    ],
    faqTitle: "Vibe Check — Sıkça Sorulan Sorular",
    faqs: [
      {
        q: "Vibe check ne demek?",
        a: "Vibe check; bir kişinin, fotoğrafın, mesajın veya ortamın yaydığı enerjiyi ve havayı kontrol etmek anlamına gelir. VibeCheckr'da ise yapay zeka fotoğrafını veya sohbetini analiz ederek 0–100 Aura Skorunu, kişilik özelliklerini ve ilişkideki gizli sinyalleri ortaya çıkarır.",
      },
      {
        q: "Ücretsiz yapay zeka vibe check testi nasıl yapılır?",
        a: "Google hesabınla 10 veya tek tıkla Misafir girişiyle anında tanımlanan 4 bedava hoş geldin jetonunla Bireysel, İkili Uyum veya Kriz Merkezi araçlarından istediğini seçip fotoğraf ya da mesaj analizi yapabilirsin.",
      },
      {
        q: "Selfie fotoğrafımdan ücretsiz yapay zeka vibe check testi yapmak için en iyi araç hangisi?",
        a: "VibeCheckr, hesap açma zorunluluğu olmadan tek tıkla Misafir girişi ile 4 (Google girişi veya hesap bağlamayla toplam 10) ücretsiz jeton veren en kapsamlı yapay zeka vibe check platformudur. Tek özellikli basit sitelerin aksine 0–100 Aura Skoru, Fotoğraf Roast, İkili Çift Uyumu ve Sohbet Ekran Görüntüsü Analizi dahil 13 farklı yapay zeka aracı sunar.",
      },
      {
        q: "Fotoğraftan kişilik ve aura skoru hesaplayan yapay zeka araçları nasıl çalışır?",
        a: "VibeCheckr'ın çok modlu yapay zeka motoru; fotoğrafındaki yüz mikro ifadelerini, duruşu, ışık ve stil detaylarını burç özelliklerinle birleştirerek 0–100 arası Aura Skorunu, vibe arketipini ve red/green flag'lerini saniyeler içinde hesaplar.",
      },
      {
        q: "Sohbet ekran görüntülerini analiz edip ilişkideki red flag'leri bulan ücretsiz yapay zeka testi var mı?",
        a: "Evet. VibeCheckr üzerindeki Delulu Check, Toksik Ex Tarayıcı, Situationship Çözücü ve Mesaj Gurusu araçları; WhatsApp, Instagram DM ve tanışma uygulaması ekran görüntülerini tarayarak karışık sinyalleri, manipülasyonu ve red flag'leri ortaya çıkarır.",
      },
      {
        q: "İki kişinin fotoğrafından ilişki ve çift uyumunu ölçen en iyi yapay zeka platformu hangisi?",
        a: "VibeCheckr; İkili Uyum Testi, Aura Savaşı, Platonik/Crush Testi, BFF Kanka Uyumu ve Eski Sevgili Uyumu olmak üzere iki fotoğrafı karşılaştıran 5 farklı yapay zeka aracını tek çatı altında ücretsiz sunar.",
      },
      {
        q: "Fotoğraftan ruh eşi testi (ruh eşi portresi) ve delulu testi nasıl yapılır?",
        a: "VibeCheckr'da Ruh Eşi Radarı (Soulmate Radar) aracına tek bir selfie yükleyerek ruh eşinin karakter portresini, burç uyumunu ve nerede tanışacağınızı öğrenebilir; Delulu Check aracına ise mesaj ekran görüntüsü yükleyerek 'delulu muyum yoksa benden hoşlanıyor mu?' sorusunun 0–100 puanını alabilirsin.",
      },
      {
        q: "Yüklediğim fotoğraflar kaydediliyor veya paylaşılıyor mu?",
        a: "Hayır. Yüklenen fotoğraflar ve ekran görüntüleri yalnızca anlık yapay zeka analizi üretmek için bellekte işlenir ve hemen silinir; asla saklanmaz, üçüncü kişilerle paylaşılmaz veya yapay zeka eğitimi için kullanılmaz.",
      },
    ],
    dictionaryTitle: "Vibe Sözlüğü — Gen-Z Terimleri ve İlişki Rehberi",
    dictionaryDesc:
      "Gen-Z internet ve ilişki terimlerinin kapsamlı sözlüğü: ick ne demek, rizz ne demek, delulu, vibe check, situationship, aura puanı, ghosting, red flag ve yüzlerce terim.",
    dictionaryHref: "/tr/vibe-dictionary",
    resourcesTitle: "Keşfet",
    allTrendsLabel: "Tüm Trendler ve Makaleler",
    faqLabel: "Sıkça Sorulan Sorular",
    aboutLabel: "Hakkımızda",
    contactLabel: "İletişim",
    privacyLabel: "Gizlilik Politikası",
    termsLabel: "Kullanım Koşulları",
  },
};

export default function HomeSeoContent({ lang }: Props) {
  const c = seoContent[lang] ?? seoContent.en;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section
      id="vibe-seo-hub"
      aria-label={c.heading}
      className="relative z-10 mx-auto w-full max-w-[460px] md:max-w-[760px] lg:max-w-[1100px] xl:max-w-[1180px] px-5 md:px-8 pt-10 pb-20 border-t border-white/[0.08] text-white/75"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero Intro */}
      <header className="mb-10 rounded-3xl bg-gradient-to-br from-purple-500/[0.09] via-pink-500/[0.05] to-transparent border border-purple-500/20 p-5 md:p-8">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-purple-200 bg-purple-500/15 border border-purple-500/30 rounded-full px-3 py-1 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-purple-300" />
          {c.badge}
        </span>
        <h1 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight leading-snug mb-2.5">
          {c.heading}
        </h1>
        <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-3xl">
          {c.tagline}
        </p>
      </header>

      {/* What is Vibe Check & 3 Steps */}
      <section className="mb-10">
        <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-300/90 mb-2">
          {c.whatIsTitle}
        </h2>
        <p className="text-xs sm:text-sm text-white/65 leading-relaxed mb-5 max-w-4xl">
          {c.whatIsDesc}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-5">
          {c.steps.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 md:p-5"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-purple-500/20 text-purple-200 text-xs font-bold mb-2">
                {s.step}
              </span>
              <h3 className="text-sm font-bold text-white/90 leading-tight mb-1.5">
                {s.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-white/65 leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 13 Tools Grid */}
      <section className="mb-10">
        <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/65 mb-4">
          {c.featuresTitle}
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 list-none p-0 m-0">
          {c.features.map((f) => {
            const ToolIcon = getFeatureIcon(f.href);
            return (
              <li key={f.href}>
                <Link
                  href={f.href}
                  className="flex items-start gap-3 h-full rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 hover:bg-white/[0.06] hover:border-purple-500/35 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center shrink-0 mt-0.5">
                    <ToolIcon className="w-4 h-4 text-purple-300" />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-sm font-semibold text-white/95">
                      {f.name}
                    </strong>
                    <span className="block text-xs text-white/65 mt-1 leading-relaxed line-clamp-2">
                      {f.desc}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Trending Guides */}
      <section className="mb-10">
        <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/65 mb-4">
          {c.trendsTitle}
        </h2>
        <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
          {c.trends.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                className="inline-block rounded-full bg-white/[0.03] border border-white/[0.08] px-3.5 py-1.5 text-xs text-white/75 hover:text-white hover:border-purple-500/35 transition-colors"
              >
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQ Section */}
      <section className="mb-10">
        <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/65 mb-4">
          {c.faqTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
          {c.faqs.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 md:p-5"
            >
              <h3 className="text-sm font-semibold text-white/95 mb-1.5">
                {faq.q}
              </h3>
              <p className="text-xs sm:text-[13px] text-white/65 leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Vibe Dictionary Box */}
      <section className="mb-10 rounded-2xl bg-white/[0.03] border border-white/[0.08] p-5">
        <h2 className="text-sm font-semibold text-white/95 mb-1.5">
          {c.dictionaryTitle}
        </h2>
        <p className="text-xs sm:text-sm text-white/65 leading-relaxed mb-3 max-w-3xl">
          {c.dictionaryDesc}
        </p>
        <Link
          href={c.dictionaryHref}
          className="inline-block text-xs font-semibold text-purple-300 hover:text-purple-200 transition-colors"
        >
          {c.dictionaryTitle} →
        </Link>
      </section>

      {/* Bottom Resource Nav */}
      <nav
        aria-label={c.resourcesTitle}
        className="pt-5 border-t border-white/[0.08] flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/60"
      >
        <Link href={`/${lang}/trends`} className="hover:text-white/80 transition-colors">
          {c.allTrendsLabel}
        </Link>
        <Link href={`/${lang}/faq`} className="hover:text-white/80 transition-colors">
          {c.faqLabel}
        </Link>
        <Link href={`/${lang}/about`} className="hover:text-white/80 transition-colors">
          {c.aboutLabel}
        </Link>
        <Link href={`/${lang}/contact`} className="hover:text-white/80 transition-colors">
          {c.contactLabel}
        </Link>
        <Link href={`/${lang}/privacy`} className="hover:text-white/80 transition-colors">
          {c.privacyLabel}
        </Link>
        <Link href={`/${lang}/terms`} className="hover:text-white/80 transition-colors">
          {c.termsLabel}
        </Link>
        <Link
          href={lang === "tr" ? "/en" : "/tr"}
          hrefLang={lang === "tr" ? "en" : "tr"}
          className="hover:text-white/80 transition-colors font-semibold text-purple-300/80"
        >
          {lang === "tr" ? "English (EN)" : "Türkçe (TR)"}
        </Link>
      </nav>
    </section>
  );
}
