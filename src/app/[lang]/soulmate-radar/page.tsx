import Link from "next/link";
import { ArrowLeft, Heart, Sparkles, HeartHandshake } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import FeatureSeoContent from "@/components/FeatureSeoContent";
import InArticleAd from "@/components/InArticleAd";

export default async function SoulmateRadarLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
    const isTr = lang === "tr";

  const stats = [
    { value: "1M+", label: isTr ? "bulunan ruh eşi" : "soulmates found" },
    { value: "89%", label: isTr ? "ideal tipiyle eşleşti" : "matched their ideal type" },
    { value: isTr ? "< 10 sn" : "< 10 sec", label: isTr ? "analiz süresi" : "analysis time" },
    { value: "100%", label: isTr ? "ücretsiz" : "free" },
  ];

  const scenarios = [
    {
      input: isTr ? "Senin özelliklerin: kaotik, aşırı düşünen, sadık" : "Your stats: chaotic, overthinking, loyal",
      output: isTr ? "YZ eşleşti: sakin ama maceracı" : "AI matched: calm but adventurous",
    },
    {
      input: isTr ? "Viben: gece 2 enerjisi, niş müzik" : "Your vibe: 2am energy, niche music",
      output: isTr ? "YZ: ruh eşin muhtemelen bir kitapçıda" : "AI: your soulmate is probably at a bookstore",
    },
    {
      input: isTr ? "Kırmızı bayraklardan: bağlılık sorunları" : "Red flags you have: commitment issues",
      output: isTr ? "YZ: ruh eşin daha da beter, birbirinizi dengeleyeceksiniz" : "AI: your soulmate is even worse, you'll cancel each other out",
    },
    {
      input: isTr ? "Az ilgi isteyen biri istiyorsun" : "You want someone low-maintenance",
      output: isTr ? "YZ: var ama hep yanlış olanları seçiyorsun" : "AI: they're out there but you keep choosing the wrong ones",
    },
  ];

  const relatedTools = [
    {
      href: `/${isTr ? "tr" : "en"}/duo-compatibility`,
      emoji: "💞",
      title: isTr ? "İkili Uyum" : "Duo Compatibility",
      desc: isTr ? "İki kişinin enerjisini kıyasla" : "Compare two people's energy",
    },
    {
      href: `/${isTr ? "tr" : "en"}/crush-calculator`,
      emoji: "💘",
      title: isTr ? "Crush Hesaplayıcı" : "Crush Calculator",
      desc: isTr ? "Crush'ınla şansın var mı?" : "Do you have a shot?",
    },
    {
      href: `/${isTr ? "tr" : "en"}/ex-compatibility`,
      emoji: "💔",
      title: isTr ? "Eski Uyumu" : "Ex Compatibility",
      desc: isTr ? "Eski sevgilini gerçekten unuttun mu?" : "Did you ever really move on?",
    },
  ];

  return (
    <div className="min-h-dvh bg-background text-white selection:bg-pink-500/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-pink-900/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-rose-900/10 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Navigation */}
        <div
          className="flex items-center gap-4 mb-16"
        >
          <Link
            href={`/${lang}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-pink-500/30 transition-all cursor-pointer"
            aria-label={isTr ? "Ana sayfaya dön" : "Go back home"}
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </Link>
          <span className="text-sm font-medium tracking-widest text-pink-400 uppercase drop-shadow-[0_0_5px_rgba(244,114,182,0.5)]">
            {isTr ? "YZ AŞK FALCISI" : "AI LOVE PREDICTOR"}
          </span>
        </div>

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-16">
          <div
            className="flex-1 space-y-4 sm:space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(244,114,182,0.2)]">
              <HeartHandshake className="w-4 h-4" />
              <span>{isTr ? "Ruh Eşin Seni Bekliyor" : "Your Soulmate is Waiting"}</span>
            </div>
            <h1 className="tracking-tight">
              <span className="block text-2xl sm:text-3xl md:text-4xl font-black leading-[1.15] bg-clip-text text-transparent bg-gradient-to-r from-pink-400 via-rose-500 to-purple-500">
                {isTr ? "Ruh Eşim Kim? Ücretsiz Ruh Eşi Testi" : "Who Is My Soulmate?"}
              </span>{" "}
              <span className="block mt-2 text-base sm:text-lg md:text-xl font-semibold text-white/85 leading-snug">
                {isTr
                  ? "Ruh Eşi Portresi & Ruh İkizini Bulma Testi (Soulmate Radar)"
                  : "Free AI Soulmate Radar, Soulmate Test & Portrait Reading"}
              </span>
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-white/70 leading-relaxed max-w-xl">
              {isTr
                ? "Ruh eşim kim ve nasıl biri? Yanlış insanlarla vakit kaybetmeyi bırak. Selfie yükle; yapay zeka auranı tarasın, ruh eşi portreni (ideal karakter ve görünüm arketipini), burç uyumunu ve ruh ikizinle nerede tanışacağınızı anında açıklasın."
                : "Stop wasting time on the wrong people. Upload a selfie to the free AI Soulmate Radar test to get your written soulmate portrait, twin flame aura match, ideal zodiac sign, and where you'll meet."}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${isTr ? "tr" : "en"}?feature=soulmate-radar`}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-white font-bold tracking-wide hover:shadow-[0_0_30px_rgba(225,29,72,0.6)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <Heart className="w-5 h-5 animate-pulse" />
                {isTr ? "Ruh Eşimi Bul" : "Find My Soulmate"}
              </Link>
            </div>
          </div>

          <div
            className="flex-1 w-full max-w-sm relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/30 to-purple-500/30 blur-3xl rounded-full" />
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-pink-500/20 shadow-[0_0_40px_rgba(244,114,182,0.2)] glass-strong flex items-center justify-center bg-black/40">
              <div className="text-center p-6 space-y-4">
                <div
                >
                  <HeartHandshake className="w-16 h-16 text-pink-500 mx-auto drop-shadow-[0_0_15px_rgba(244,114,182,0.8)]" />
                </div>
                <h3 className="text-xl font-black text-pink-400">{isTr ? "Eşleşme Bulundu" : "Match Found"}</h3>
                <p className="text-sm text-white/60 font-medium leading-relaxed">
                  {isTr
                    ? `"Kitapçıda seninle aynı indie gruba tapan ve iced americano içen o golden retriever enerjili kişi."`
                    : `"A golden retriever energy who loves the exact same indie bands as you and drinks iced matcha."`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
        >
          {stats.map((stat, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/30 transition-all text-center group"
            >
              <div className="text-2xl font-black text-pink-400 group-hover:scale-110 transition-transform">
                {stat.value}
              </div>
              <div className="text-xs text-white/50 mt-1 leading-tight">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features / How it works */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            {
              title: isTr ? "Aura Uyum Analizi" : "Aura Compatibility",
              desc: isTr
                ? "Senin titreşimine tam olarak karşılık verecek o eksik parçayı enerjetik olarak hesaplar."
                : "Calculates the exact energetic match that will complement your specific vibe perfectly.",
              icon: "🌌",
            },
            {
              title: isTr ? "Karakter Profili" : "Trait Blueprint",
              desc: isTr
                ? "Ruh eşinin burcundan tut, en belirgin toksik olmayan özelliklerine kadar her detayı ifşalar."
                : "Reveals every detail from their likely zodiac sign to their completely non-toxic green flags.",
              icon: "📝",
            },
            {
              title: isTr ? "Karşılaşma İhtimali" : "Meeting Prediction",
              desc: isTr
                ? "Gelecekteki o film sahnelerindeki gibi tanışma anınızı nokta atışı tahmin eder."
                : "Predicts exactly the rom-com meet-cute scenario where you two will accidentally bump into each other.",
              icon: "✨",
            },
          ].map((feat, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/40 hover:bg-white/[0.08] transition-all duration-300 group"
            >
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{feat.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-pink-300 transition-colors">{feat.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>

        <InArticleAd />

        {/* Scenario Examples Section */}
        <div
          className="mb-16"
        >
          <h2 className="text-2xl font-black text-white mb-2">
            {isTr
              ? "Gerçek Ruh Eşi ve Burç Eşleşmesi Analiz Örnekleri"
              : "Real AI Soulmate Match & Zodiac Prediction Examples"}
          </h2>
          <p className="text-white/50 text-sm mb-6">
            {isTr ? "Kullanıcıların aldığı gerçek sonuçlardan örnekler" : "Examples from real user results"}
          </p>
          <div className="space-y-3">
            {scenarios.map((s, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-5 rounded-2xl bg-white/5 border border-white/10"
              >
                <span className="text-white/70 text-sm font-medium">✨ {s.input}</span>
                <span className="text-pink-400 text-sm font-bold sm:text-right">→ {s.output}</span>
              </div>
            ))}
          </div>
        </div>

        <FeatureSeoContent featureId="soulmate-radar" isTr={isTr} />

        {/* Related Tools Section */}
        <div
          className="mb-16"
        >
          <h2 className="text-2xl font-black text-white mb-2">
            {isTr
              ? "Diğer Ücretsiz Aşk Uyumu ve İlişki Testleri"
              : "More Free AI Love Compatibility & Crush Tests"}
          </h2>
          <p className="text-white/50 text-sm mb-6">
            {isTr ? "Bunları da beğenebilirsin" : "You might also like these"}
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {relatedTools.map((tool, i) => (
              <div
                key={i}
              >
                <Link
                  href={tool.href}
                  className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/30 hover:bg-white/[0.07] transition-all duration-300 group flex flex-col gap-2 h-full"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform inline-block">{tool.emoji}</span>
                  <span className="font-bold text-white group-hover:text-pink-300 transition-colors">{tool.title}</span>
                  <span className="text-white/50 text-sm leading-relaxed">{tool.desc}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          className="text-center p-10 rounded-3xl bg-gradient-to-br from-pink-950/60 to-black border border-pink-900/50 shadow-[0_0_50px_rgba(244,114,182,0.15)]"
        >
          <Sparkles className="w-10 h-10 text-pink-400 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {isTr
              ? "Ruh Eşinin Kim Olduğunu ve Nerede Tanışacağınızı Öğren"
              : "Find Out Who Your Soulmate Is & Where You Will Meet"}
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto text-lg">
            {isTr
              ? "Ücretsiz ve anında analiz. Gerçek aşkının kim olduğunu öğren."
              : "100% Free and instant analysis. Discover who your true love really is."}
          </p>
          <Link
            href={`/${isTr ? "tr" : "en"}?feature=soulmate-radar`}
            className="inline-block px-10 py-4 rounded-full bg-white text-black font-bold tracking-wide hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
          >
            {isTr ? "Radarı Başlat" : "Launch Soulmate Radar"}
          </Link>
        </div>
      </div>
      <SeoFooter />
    </div>
  );
}
