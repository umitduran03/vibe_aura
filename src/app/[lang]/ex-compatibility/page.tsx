import Link from "next/link";
import { ArrowLeft, Sparkles, HeartCrack, AlertOctagon } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import FeatureSeoContent from "@/components/FeatureSeoContent";
import InArticleAd from "@/components/InArticleAd";

const stats = [
  { value: "4M+", descEn: "exes analyzed", descTr: "eski sevgili analiz edildi" },
  { value: "82%", descEn: "should NOT get back", descTr: "geri dönmemeli" },
  { value: "< 10 sec", descEn: "to get your verdict", descTr: "karar süresi" },
  { value: "100%", descEn: "free forever", descTr: "ücretsiz, her zaman" },
];

const scenarios = [
  {
    emoji: "🤝",
    labelEn: '"We had so much in common" → AI: 87% incompatibility',
    labelTr: '"Çok ortak noktamız vardı" → YZ: %87 uyumsuzluk',
  },
  {
    emoji: "💔",
    labelEn: "6 months, 14 arguments → AI: leave them in 2024",
    labelTr: "6 ay, 14 kavga → YZ: onu 2024'te bırak",
  },
  {
    emoji: "✈️",
    labelEn: "Long distance ex → AI: distance was not the problem",
    labelTr: "Uzak mesafe eski → YZ: mesafe sorun değildi",
  },
  {
    emoji: "👥",
    labelEn: '"We\'re still friends" → AI detected 3 unresolved feelings',
    labelTr: '"Hâlâ arkadaşız" → YZ 3 çözümsüz duygu tespit etti',
  },
];

const relatedTools = [
  {
    slug: "toxic-ex-scanner",
    emoji: "☢️",
    titleEn: "Toxic Ex Scanner",
    titleTr: "Toksik Eski Tarayıcı",
    descEn: "Scan for narcissistic and manipulative patterns",
    descTr: "Narsistik ve manipülatif kalıpları tara",
  },
  {
    slug: "situationship-clarifier",
    emoji: "🌫️",
    titleEn: "Situationship Clarifier",
    titleTr: "Situationship Çözücü",
    descEn: "Find out if you're in a real relationship or just a placeholder",
    descTr: "Gerçek ilişkide misin yoksa yedek misin öğren",
  },
  {
    slug: "delulu-check",
    emoji: "🧠",
    titleEn: "Delulu Check",
    titleTr: "Delulu Check",
    descEn: "Find out if you're being delusional about getting back together",
    descTr: "Geri dönme konusunda delulu olup olmadığını öğren",
  },
];

export default async function ExCompatibilityLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
      const isTr = lang === "tr";

  return (
    <div className="min-h-dvh bg-background text-white selection:bg-slate-500/30 overflow-x-hidden">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-slate-900/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Navigation */}
        <div
          className="flex items-center gap-4 mb-16"
        >
          <Link
            href={`/${lang}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-slate-500/30 transition-all cursor-pointer"
            aria-label={isTr ? "Ana sayfaya dön" : "Go back home"}
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </Link>
          <span className="text-sm font-medium tracking-widest text-slate-400 uppercase drop-shadow-[0_0_5px_rgba(148,163,184,0.5)]">
            {isTr ? "YZ ESKİ SEVGİLİ ANALİZİ" : "AI EX ANALYSIS"}
          </span>
        </div>

        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-24">
          <div
            className="flex-1 space-y-4 sm:space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-500/10 border border-slate-500/30 text-slate-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(148,163,184,0.2)]">
              <AlertOctagon className="w-4 h-4" />
              <span>{isTr ? "Kapatılan Defterleri Açıyoruz" : "Opening Closed Chapters"}</span>
            </div>
            <h1 className="tracking-tight">
              <span className="block text-2xl sm:text-3xl md:text-4xl font-black leading-[1.15] bg-clip-text text-transparent bg-gradient-to-r from-slate-400 via-gray-500 to-indigo-500">
                {isTr ? "Eski Sevgiliye Mesaj Atmalı Mıyım?" : "Ex Compatibility Test AI"}
              </span>{" "}
              <span className="block mt-2 text-base sm:text-lg md:text-xl font-semibold text-white/85 leading-snug">
                {isTr ? "Ex Uyum & Barışma Testi" : "Should I Text My Ex or Move On?"}
              </span>
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-white/70 leading-relaxed max-w-xl">
              {isTr 
                ? "Gecenin bir yarısı 'acaba yanlış mı yaptık' diye düşünmeyi bırak. İkinizin fotoğraflarını yükle ve yapay zekanın auralarınızı çarpıştırarak aslında ne kadar toksik bir ikili olduğunuzu sana kanıtlamasına izin ver."
                : "Stop wondering 'what if' at 2 AM. Upload both photos and let the AI clash your auras to prove exactly how toxic you two really were together."}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${lang}?feature=ex-compatibility`}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-slate-600 to-indigo-600 text-white font-bold tracking-wide hover:shadow-[0_0_30px_rgba(79,70,229,0.6)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <HeartCrack className="w-5 h-5 animate-pulse" />
                {isTr ? "Eski Sevgili Uyumu Test Et" : "Test Ex Compatibility"}
              </Link>
            </div>
          </div>
          
          <div
            className="flex-1 w-full max-w-sm relative"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-500/30 to-indigo-500/30 blur-3xl rounded-full" />
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-slate-500/20 shadow-[0_0_40px_rgba(148,163,184,0.2)] glass-strong flex items-center justify-center bg-black/40">
              <div className="text-center p-6 space-y-4">
                <div
                >
                  <HeartCrack className="w-16 h-16 text-slate-500 mx-auto drop-shadow-[0_0_15px_rgba(148,163,184,0.8)]" />
                </div>
                <h3 className="text-xl font-black text-slate-400">{isTr ? "Acı Gerçekler" : "Brutal Truth"}</h3>
                <p className="text-sm text-white/60 font-medium leading-relaxed">
                  {isTr ? `"Ayrılmanız dünya barışı için verilmiş en iyi karardı. Asla geri dönme."` : `"Your breakup was the best thing to happen for world peace. Do NOT text them."`}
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
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-slate-500/30 transition-all text-center group"
            >
              <div className="text-2xl font-black text-slate-400 group-hover:scale-110 transition-transform">{stat.value}</div>
              <div className="text-xs text-white/50 mt-1 leading-snug">{isTr ? stat.descTr : stat.descEn}</div>
            </div>
          ))}
        </div>

        {/* Features/How it works */}
        <div className="grid md:grid-cols-3 gap-6 mb-24">
          {[
            {
              title: isTr ? "Ayrılık Sebebi Taraması" : "Breakup Autopsy",
              desc: isTr ? "Auralarınızdaki uyuşmazlığı tespit edip ilişkinin neden patladığını bilimsel(!) bir yolla ifşalar." : "Detects the exact mismatch in your auras and exposes scientifically(!) why it exploded.",
              icon: "🔍"
            },
            {
              title: isTr ? "Pişmanlık Sensörü" : "Regret Sensor",
              desc: isTr ? "Sen mi onu kaybettin, o mu seni kaybetti? Yapay zeka ego savaşını kimin kazandığını söyler." : "Who actually lost who? The AI determines who won the ultimate ego battle.",
              icon: "⚖️"
            },
            {
              title: isTr ? "Geri Dönüş Riski" : "Relapse Risk",
              desc: isTr ? "Onun mesaj atma ihtimalini ve senin o tuzağa düşme zayıflığını acımasızca hesaplar." : "Calculates the likelihood of them texting back and your pathetic weakness to reply.",
              icon: "⚠️"
            }
          ].map((feat, i) => (
            <div
              key={i} 
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-slate-500/40 hover:bg-white/[0.08] transition-all duration-300 group"
            >
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform">{feat.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-slate-300 transition-colors">{feat.title}</h3>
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
              {isTr ? "Gerçek Eski Sevgili Analiz Örnekleri" : "Real Ex Analysis Examples"}
            </h2>
            <p className="text-white/50">
              {isTr ? "Bunlar tanıdık geldi mi? Yapay zeka gerçeği söyler." : "Sound familiar? The AI will tell you the truth."}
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
                <div className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-black tracking-wide bg-slate-500/20 text-slate-400 border border-slate-500/30">
                  ⚖️ {isTr ? 'KARAR' : 'VERDICT'}
                </div>
              </div>
            ))}
          </div>
          <div
            className="text-center mt-6"
          >
            <Link
              href={`/${lang}?feature=ex-compatibility`}
              className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-300 text-sm font-semibold transition-colors"
            >
              <HeartCrack className="w-4 h-4" />
              {isTr ? "Eskimi analiz et →" : "Analyze my ex →"}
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
                ? "Diğer Eski Sevgili, Red Flag ve Situationship Testleri"
                : "More Free Ex Red Flag, Delulu & Situationship Tools"}
            </h2>
            <p className="text-white/40 text-sm">
              {isTr ? "Ex Compatibility'den sonra bunlara da bak" : "Also check these after your ex analysis"}
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {relatedTools.map((tool, i) => (
              <div
                key={i}
              >
                <Link
                  href={`/${lang}/${tool.slug}`}
                  className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-slate-500/30 hover:bg-white/[0.07] transition-all duration-300 group h-full"
                >
                  <div className="text-2xl mb-3 group-hover:scale-110 transition-transform">{tool.emoji}</div>
                  <h3 className="text-sm font-bold text-white mb-1 group-hover:text-slate-300 transition-colors">
                    {isTr ? tool.titleTr : tool.titleEn}
                  </h3>
                  <p className="text-xs text-white/50">{isTr ? tool.descTr : tool.descEn}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <FeatureSeoContent featureId="ex-compatibility" isTr={isTr} />

        {/* Bottom CTA */}
        <div
          className="text-center p-10 rounded-3xl bg-gradient-to-br from-slate-950/60 to-black border border-slate-900/50 shadow-[0_0_50px_rgba(148,163,184,0.15)]"
        >
          <Sparkles className="w-10 h-10 text-slate-400 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {isTr ? "Geçmişle Yüzleşmeye Hazır mısın?" : "Ready to face the past?"}
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto text-lg">
            {isTr 
              ? "Ücretsiz. Tamamen gizli. Eski sevgiline asla bildirim gitmez."
              : "Free. Completely private. Your ex will never know you checked."}
          </p>
          <Link
            href={`/${lang}?feature=ex-compatibility`}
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
