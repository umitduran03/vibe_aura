import Link from "next/link";
import { ArrowLeft, Sparkles, Users, PartyPopper } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import FeatureSeoContent from "@/components/FeatureSeoContent";
import InArticleAd from "@/components/InArticleAd";

export default async function BffVibeCheckLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
    const isTr = lang === "tr";

  const stats = [
    { value: "6M+", label: isTr ? "analiz edilen arkadaşlık" : "friendships analyzed" },
    { value: "71%", label: isTr ? "kaotik ikili" : "are chaotic besties" },
    { value: isTr ? "< 10 sn" : "< 10 sec", label: isTr ? "analiz süresi" : "analysis time" },
    { value: "100%", label: isTr ? "ücretsiz" : "free" },
  ];

  const scenarios = [
    {
      input: isTr ? "Sen ve en yakın arkadaşın" : "You and your bestie",
      output: isTr ? "YZ: %94 kaotik ikili, %6 sorumlu yetişkin" : "AI: 94% chaotic duo, 6% responsible adult",
    },
    {
      input: isTr ? "Sen ve iş arkadaşın" : "You and your coworker",
      output: isTr ? "Aslında çok iyi arkadaşsınız, YZ gizli dostluğu fark etti" : "Actually besties, AI detected secret friendship",
    },
    {
      input: isTr ? "Sen ve kardeşin" : "You and your sibling",
      output: isTr ? "YZ annenin her konuda haklı olduğunu doğruladı" : "AI confirmed your mom is right about everything",
    },
    {
      input: isTr ? "Sen ve eski arkadaşın" : "You and your ex-bestie",
      output: isTr ? "YZ her şeyin bozulduğu anı tespit etti" : "AI detected the moment it all went wrong",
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
      href: `/${isTr ? "tr" : "en"}/aura-battle`,
      emoji: "⚔️",
      title: isTr ? "Aura Savaşı" : "Aura Battle",
      desc: isTr ? "Kimin aurası daha güçlü?" : "Whose aura wins the battle?",
    },
    {
      href: `/${isTr ? "tr" : "en"}/ai-roast-me`,
      emoji: "🔥",
      title: isTr ? "Beni Yerden Ye" : "AI Roast Me",
      desc: isTr ? "YZ seni acımasızca eleştirsin" : "Let AI brutally roast you",
    },
  ];

  return (
    <div className="min-h-dvh bg-background text-white selection:bg-cyan-500/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-900/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Navigation */}
        <div
          className="flex items-center gap-4 mb-16"
        >
          <Link
            href={`/${lang}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyan-500/30 transition-all cursor-pointer"
            aria-label={isTr ? "Ana sayfaya dön" : "Go back home"}
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </Link>
          <span className="text-sm font-medium tracking-widest text-cyan-400 uppercase drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">
            {isTr ? "YZ KANKA TESTİ" : "AI BFF TEST"}
          </span>
        </div>

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-16">
          <div
            className="flex-1 space-y-4 sm:space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <PartyPopper className="w-4 h-4" />
              <span>{isTr ? "Kaos İkilisi" : "Chaotic Duo"}</span>
            </div>
            <h1 className="tracking-tight">
              <span className="block text-2xl sm:text-3xl md:text-4xl font-black leading-[1.15] bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
                {isTr ? "Arkadaşlık Testi & BFF Kanka Uyumu" : "BFF Vibe Check"}
              </span>{" "}
              <span className="block mt-2 text-base sm:text-lg md:text-xl font-semibold text-white/85 leading-snug">
                {isTr
                  ? "En İyi Arkadaş Testi (2 Fotoğraflı)"
                  : "Free AI Best Friend Quiz & Friendship Compatibility Test"}
              </span>
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-white/70 leading-relaxed max-w-xl">
              {isTr
                ? "İkinizin bir fotoğrafını yükle ve yapay zeka bu arkadaşlığın ne kadar derin, toksik veya eğlenceli bir kaos olduğunu saniyeler içinde analiz etsin."
                : "Upload a pic of you two and let the AI analyze exactly how deep, toxic, or hilariously chaotic your friendship really is."}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${isTr ? "tr" : "en"}?feature=bff-vibe-check`}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold tracking-wide hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <Users className="w-5 h-5 animate-pulse" />
                {isTr ? "BFF Uyumu Test Et" : "Test BFF Vibe"}
              </Link>
            </div>
          </div>

          <div
            className="flex-1 w-full max-w-sm relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/30 to-indigo-500/30 blur-3xl rounded-full" />
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-cyan-500/20 shadow-[0_0_40px_rgba(34,211,238,0.2)] glass-strong flex items-center justify-center bg-black/40">
              <div className="text-center p-6 space-y-4">
                <div
                >
                  <Users className="w-16 h-16 text-cyan-500 mx-auto drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" />
                </div>
                <h3 className="text-xl font-black text-cyan-400">{isTr ? "İkili Dinamik" : "Duo Dynamic"}</h3>
                <p className="text-sm text-white/60 font-medium leading-relaxed">
                  {isTr
                    ? `"Biri mantıklı diğeri yürüyen felaket. Ortamlarda birbirinizi gazlamaktan başka bir işe yaramıyorsunuz."`
                    : `"One is the mom friend, the other is a walking disaster. You literally just enable each other's bad choices."`}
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
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/30 transition-all text-center group"
            >
              <div className="text-2xl font-black text-cyan-400 group-hover:scale-110 transition-transform">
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
              title: isTr ? "Kaos Seviyesi" : "Chaos Level",
              desc: isTr
                ? "Beraberken dışarıya yaydığınız o yıkıcı enerjinin yüzdesini ölçer."
                : "Measures the exact percentage of destructive energy you emit when together.",
              icon: "🌪️",
            },
            {
              title: isTr ? "Gizli Roller" : "Secret Roles",
              desc: isTr
                ? "Grupta kimin akıl hocası kimin sorunlu çocuk olduğunu acımasızca yüzünüze vurur."
                : "Brutally assigns who is the mastermind and who is the problematic child.",
              icon: "🎭",
            },
            {
              title: isTr ? "Dedikodu Uyumu" : "Gossip Sync",
              desc: isTr
                ? "Sadece bakışarak anlaştığınız o dedikodu telepatisinin ne kadar güçlü olduğunu anlar."
                : "Understands how strong your eye-contact gossip telepathy really is.",
              icon: "👀",
            },
          ].map((feat, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/40 hover:bg-white/[0.08] transition-all duration-300 group"
            >
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{feat.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">{feat.title}</h3>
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
              ? "Gerçek Arkadaşlık ve BFF Uyum Testi Sonuç Örnekleri"
              : "Real BFF Friendship Compatibility & Chaos Score Examples"}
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
                <span className="text-white/70 text-sm font-medium">📸 {s.input}</span>
                <span className="text-cyan-400 text-sm font-bold sm:text-right">→ {s.output}</span>
              </div>
            ))}
          </div>
        </div>

        <FeatureSeoContent featureId="bff-vibe-check" isTr={isTr} />

        {/* Related Tools Section */}
        <div
          className="mb-16"
        >
          <h2 className="text-2xl font-black text-white mb-2">
            {isTr
              ? "Diğer İkili Uyum ve Aura Karşılaştırma Testleri"
              : "More Free Two-Photo Compatibility & Aura Battle Tools"}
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
                  className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/30 hover:bg-white/[0.07] transition-all duration-300 group flex flex-col gap-2 h-full"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform inline-block">{tool.emoji}</span>
                  <span className="font-bold text-white group-hover:text-cyan-300 transition-colors">{tool.title}</span>
                  <span className="text-white/50 text-sm leading-relaxed">{tool.desc}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          className="text-center p-10 rounded-3xl bg-gradient-to-br from-cyan-950/60 to-black border border-cyan-900/50 shadow-[0_0_50px_rgba(34,211,238,0.15)]"
        >
          <Sparkles className="w-10 h-10 text-cyan-400 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {isTr ? "Kankanı Test Etmeye Hazır mısın?" : "Ready to test your bestie?"}
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto text-lg">
            {isTr
              ? "Ücretsiz. Anında sonuç. Sonucu hikayeye atıp onu etiketleme garantili."
              : "Free. Instant. Guaranteed to make you tag them on your story immediately."}
          </p>
          <Link
            href={`/${isTr ? "tr" : "en"}?feature=bff-vibe-check`}
            className="inline-block px-10 py-4 rounded-full bg-white text-black font-bold tracking-wide hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
          >
            {isTr ? "VibeCheckr'ı Başlat" : "Launch VibeCheckr"}
          </Link>
        </div>
      </div>
      <SeoFooter />
    </div>
  );
}
