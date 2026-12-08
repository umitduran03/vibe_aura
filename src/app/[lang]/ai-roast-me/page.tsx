import Link from "next/link";
import { ArrowLeft, Flame, Sparkles, AlertTriangle } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import FeatureSeoContent from "@/components/FeatureSeoContent";
import InArticleAd from "@/components/InArticleAd";

const stats = [
  { value: "5M+", descEn: "roasts delivered", descTr: "gömleme tamamlandı" },
  { value: "99%", descEn: "brutally honest", descTr: "acımasızca dürüst" },
  { value: "< 10 sec", descEn: "to get your roast", descTr: "sonuç süresi" },
  { value: "100%", descEn: "free forever", descTr: "ücretsiz, her zaman" },
];

const scenarios = [
  {
    emoji: "📚",
    labelEn: "Library selfie → AI roasted your \"trying to look smart\" energy (score: 42/100)",
    labelTr: "Kütüphane selfiesi → YZ \"akıllı görünmeye çalışıyorum\" auranı gömdü (puan: 42/100)",
  },
  {
    emoji: "💪",
    labelEn: "Gym mirror selfie → Roasted for the photographer not the gains (score: 31/100)",
    labelTr: "Spor salonu ayna selfiesi → Kazanımlar değil, fotoğraf için gittiğin ifşalandı (puan: 31/100)",
  },
  {
    emoji: "✈️",
    labelEn: "Vacation photo → AI found 3 icks in your pose alone",
    labelTr: "Tatil fotoğrafı → YZ tek pozunda 3 ayrı ick buldu",
  },
  {
    emoji: "⏳",
    labelEn: "Old photo vs new photo → AI said you peaked in 2019",
    labelTr: "Eski fotoğraf vs yeni fotoğraf → YZ zirveni 2019'da yaşadığını söyledi",
  },
];

const relatedTools = [
  {
    slug: "profile-autopsy",
    emoji: "🔬",
    titleEn: "Profile Autopsy",
    titleTr: "Profil Otopsisi",
    descEn: "Get a full dissection of your social media presence",
    descTr: "Sosyal medya profilini baştan aşağı analiz et",
  },
  {
    slug: "aura-battle",
    emoji: "⚔️",
    titleEn: "Aura Battle",
    titleTr: "Aura Savaşı",
    descEn: "Pit your aura against someone else's and see who wins",
    descTr: "Auranı bir başkasıyla karşılaştır, kim kazanır gör",
  },
  {
    slug: "duo-compatibility",
    emoji: "👯",
    titleEn: "Duo Compatibility",
    titleTr: "İkili Uyumluluk",
    descEn: "Find out if you and your friend are a power duo or a toxic pair",
    descTr: "Arkadaşınla güçlü bir ikili mi yoksa toksik bir çift mi öğren",
  },
];

export default async function AIRoastMeLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
      const isTr = lang === "tr";

  return (
    <div className="min-h-dvh bg-background text-white selection:bg-orange-500/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-orange-900/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-red-900/10 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Navigation */}
        <div
          className="flex items-center gap-4 mb-16"
        >
          <Link
            href={`/${lang}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-orange-500/30 transition-all cursor-pointer"
            aria-label={isTr ? "Ana sayfaya dön" : "Go back home"}
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </Link>
          <span className="text-sm font-medium tracking-widest text-orange-400 uppercase drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]">
            {isTr ? "YZ İLE YÜZLEŞ" : "AI ROAST EXPERIENCE"}
          </span>
        </div>

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-24">
          <div
            className="flex-1 space-y-4 sm:space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(249,115,22,0.2)]">
              <AlertTriangle className="w-4 h-4" />
              <span>{isTr ? "Uyarı: Egonuz Zarar Görebilir" : "Warning: Ego Damage Inbound"}</span>
            </div>
            <h1 className="tracking-tight">
              <span className="block text-2xl sm:text-3xl md:text-4xl font-black leading-[1.15] bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-amber-500 to-red-500">
                {isTr ? "AI Fotoğraf Roast (Beni Göm)" : "AI Roast Me"}
              </span>{" "}
              <span className="block mt-2 text-base sm:text-lg md:text-xl font-semibold text-white/85 leading-snug">
                {isTr
                  ? "Ücretsiz Selfie Vibe Check & Fotoğraf Puanlama Testi"
                  : "Free AI Selfie Roasts, Image Vibe Check & 0–100 Aura Score"}
              </span>
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-white/70 leading-relaxed max-w-xl">
              {isTr 
                ? "Burçlardan gelen tatlı yalanlardan sıkılmadın mı? Bir selfie yükle ve yapay zekanın tüm karakter defolarını, saklamaya çalıştığın ezik yanlarını yüzüne vurmasına izin ver."
                : "Tired of sweet horoscopes? Upload a selfie and let our AI ruthlessly expose every character flaw, insecurity, and cringe trait you try so hard to hide."}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${lang}?feature=ai-roast-me`}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-bold tracking-wide hover:shadow-[0_0_30px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <Flame className="w-5 h-5 animate-pulse" />
                {isTr ? "Hemen Beni Göm" : "Roast Me Now"}
              </Link>
            </div>
          </div>
          
          <div
            className="flex-1 w-full max-w-sm relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-500/30 to-red-500/30 blur-3xl rounded-full" />
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-orange-500/20 shadow-[0_0_40px_rgba(249,115,22,0.2)] glass-strong flex items-center justify-center bg-black/40">
              <div className="text-center p-6 space-y-4">
                <div
                >
                  <Flame className="w-16 h-16 text-orange-500 mx-auto drop-shadow-[0_0_15px_rgba(249,115,22,0.8)]" />
                </div>
                <h3 className="text-xl font-black text-orange-400">{isTr ? "Vibe Analizi" : "Vibe Analysis"}</h3>
                <p className="text-sm text-white/60 font-medium leading-relaxed">
                  {isTr ? `"Günde 4 saatini TikTok'ta harcayıp 'hayatım neden düzelmiyor' diye ağlayan bir aurası var."` : `"Gives off 'complains about being tired but stays up till 4 AM scrolling TikTok' energy."`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24"
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 transition-all text-center group"
            >
              <div className="text-2xl font-black text-orange-400 group-hover:scale-110 transition-transform">{stat.value}</div>
              <div className="text-xs text-white/50 mt-1 leading-snug">{isTr ? stat.descTr : stat.descEn}</div>
            </div>
          ))}
        </div>

        {/* Features/How it works */}
        <div className="grid md:grid-cols-3 gap-6 mb-24">
          {[
            {
              title: isTr ? "Mikro İfade Analizi" : "Micro-Expression AI",
              desc: isTr ? "O sahte gülümsemenin altındaki tüm yıkıklığı saniyeler içinde tespit eder." : "Detects the crippling insecurity hiding right behind that fake smile.",
              icon: "📸"
            },
            {
              title: isTr ? "0 Tolerans" : "Zero Filters",
              desc: isTr ? "Arkadaşlarının yüzüne söyleyemediği tüm gerçekleri acımasızca suratına çarpar." : "Says all the brutal truths your friends are too nice to tell you.",
              icon: "🔥"
            },
            {
              title: isTr ? "Viral Format" : "Viral Ready",
              desc: isTr ? "Analiz sonucunu anında arkadaşlarınla paylaşıp kendini rezil edebilirsin." : "Share your brutal roast instantly and let the whole group chat laugh at you.",
              icon: "🤡"
            }
          ].map((feat, i) => (
            <div
              key={i} 
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/40 hover:bg-white/[0.08] transition-all duration-300 group"
            >
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{feat.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-orange-300 transition-colors">{feat.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>

        <InArticleAd />

        {/* Scenario Examples Section */}
        <div className="mb-24">
          <div
            className="text-center mb-10"
          >
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              {isTr
                ? "Gerçek Yapay Zeka Fotoğraf Roast & Aura Skoru Örnekleri"
                : "Real AI Selfie Roast & 0–100 Aura Score Examples"}
            </h2>
            <p className="text-white/50">
              {isTr ? "Bunlar tanıdık geldi mi? Yapay zeka gerçeği söyler." : "Sound familiar? The AI doesn't hold back."}
            </p>
          </div>
          <div className="space-y-3">
            {scenarios.map((s, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{s.emoji}</span>
                  <p className="text-sm text-white/80">{isTr ? s.labelTr : s.labelEn}</p>
                </div>
                <div className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-black tracking-wide bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  🔥 ROASTED
                </div>
              </div>
            ))}
          </div>
          <div
            className="text-center mt-6"
          >
            <Link
              href={`/${lang}?feature=ai-roast-me`}
              className="inline-flex items-center gap-2 text-orange-400 hover:text-orange-300 text-sm font-semibold transition-colors"
            >
              <Flame className="w-4 h-4" />
              {isTr ? "Beni de göm →" : "Roast me too →"}
            </Link>
          </div>
        </div>

        {/* Related Tools Section */}
        <div className="mb-24">
          <div
            className="text-center mb-8"
          >
            <h2 className="text-2xl font-black text-white mb-2">
              {isTr
                ? "Diğer Ücretsiz Fotoğraf Analizi ve Aura Savaşı Araçları"
                : "More Free AI Photo Vibe Check & Aura Battle Tools"}
            </h2>
            <p className="text-white/40 text-sm">
              {isTr ? "AI Roast'tan sonra bunlara da bak" : "Also check these after your roast"}
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {relatedTools.map((tool, i) => (
              <div
                key={i}
              >
                <Link
                  href={`/${lang}/${tool.slug}`}
                  className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-orange-500/30 hover:bg-white/[0.07] transition-all duration-300 group h-full"
                >
                  <div className="text-2xl mb-3 group-hover:scale-110 transition-transform">{tool.emoji}</div>
                  <h3 className="text-sm font-bold text-white mb-1 group-hover:text-orange-300 transition-colors">
                    {isTr ? tool.titleTr : tool.titleEn}
                  </h3>
                  <p className="text-xs text-white/50">{isTr ? tool.descTr : tool.descEn}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <FeatureSeoContent featureId="ai-roast-me" isTr={isTr} />

        {/* Bottom CTA */}
        <div
          className="text-center p-10 rounded-3xl bg-gradient-to-br from-orange-950/60 to-black border border-orange-900/50 shadow-[0_0_50px_rgba(249,115,22,0.15)]"
        >
          <Sparkles className="w-10 h-10 text-orange-400 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {isTr ? "Gerçeklerle Yüzleşmeye Hazır mısın?" : "Ready to get humbled?"}
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto text-lg">
            {isTr 
              ? "%100 Ücretsiz. Sadece biraz ağlayabilirsin. Fotoğraflarını asla kaydetmiyoruz."
              : "100% Free. You might cry a little. We never save your photos."}
          </p>
          <Link
            href={`/${lang}?feature=ai-roast-me`}
            className="inline-block px-10 py-4 rounded-full bg-white text-black font-bold tracking-wide hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
          >
            {isTr ? "Beni Göm" : "Roast Me AI"}
          </Link>
        </div>
      </div>
      <SeoFooter />
    </div>
  );
}
