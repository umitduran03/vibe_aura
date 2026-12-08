import Link from "next/link";
import { ArrowLeft, Sparkles, MessageSquareQuote, Zap } from "lucide-react";
import SeoFooter from "@/components/SeoFooter";
import FeatureSeoContent from "@/components/FeatureSeoContent";
import InArticleAd from "@/components/InArticleAd";

const stats = [
  {
    value: "10M+",
    descEn: "replies generated",
    descTr: "cevap üretildi",
  },
  {
    value: "97%",
    descEn: "said it actually worked",
    descTr: "işe yaradığını söyledi",
  },
  {
    value: "< 5s",
    descEn: "average reply time",
    descTr: "ortalama cevap süresi",
  },
  {
    value: "100%",
    descEn: "free — no sign-up",
    descTr: "ücretsiz — kayıt yok",
  },
];

const scenarios = [
  {
    emoji: "💀",
    situation: { en: "They texted 'k.'", tr: "'Tmm.' yazdılar" },
    aiReply: {
      en: '"Interesting." (Leave them spiraling. No punctuation, no context — pure power.)',
      tr: '"İlginç." (Onları çıldırsın. Noktalama yok, bağlam yok — saf güç.)',
    },
    tag: { en: "Mysterious", tr: "Gizemli" },
    tagColor: "violet",
  },
  {
    emoji: "👻",
    situation: {
      en: "Left on read for 2 days",
      tr: "2 gün önce görüldü bıraktılar",
    },
    aiReply: {
      en: '"Oh hey, didn\'t see this. Busy week." (Power move. You\'re unbothered. You won.)',
      tr: '"Ah, görememişim. Yoğun bir haftaydı." (Güç hamlesi. Hiç umursamıyorsun. Kazandın.)',
    },
    tag: { en: "Power Move", tr: "Güç Hamlesi" },
    tagColor: "indigo",
  },
  {
    emoji: "🌀",
    situation: {
      en: "They're giving mixed signals",
      tr: "Karma sinyaller veriyorlar",
    },
    aiReply: {
      en: '"Hey, what are we actually doing? Just want clarity." (Brave, direct, and low-key irresistible.)',
      tr: '"Biz aslında ne yapıyoruz? Sadece netlik istiyorum." (Cesur, direkt ve kaçınılmaz derecede çekici.)',
    },
    tag: { en: "Clarity Text", tr: "Netlik Mesajı" },
    tagColor: "purple",
  },
  {
    emoji: "🔥",
    situation: {
      en: "They're suddenly cold after being hot",
      tr: "Sıcakken aniden soğudular",
    },
    aiReply: {
      en: '"No worries, I\'ve been pretty busy too." (Mirror their energy. Watch them panic.)',
      tr: '"Sorun değil, ben de oldukça meşguldüm." (Enerjilerini yansıt. Paniği izle.)',
    },
    tag: { en: "Mirror Energy", tr: "Enerji Yansıt" },
    tagColor: "fuchsia",
  },
];

const relatedTools = [
  {
    href: "situationship-clarifier",
    emoji: "🌫️",
    titleEn: "Situationship Clarifier",
    titleTr: "Situationship Çözücü",
    descEn: "Find out if you're in a real relationship or just a placeholder",
    descTr: "Gerçek ilişkide misin yoksa yedek misin öğren",
  },
  {
    href: "delulu-check",
    emoji: "🧠",
    titleEn: "Delulu Check",
    titleTr: "Delulu Check",
    descEn: "Get a brutal AI reality check on your situation",
    descTr: "Durumuna dair acımasız bir AI gerçeklik tokadı ye",
  },
  {
    href: "toxic-ex-scanner",
    emoji: "☢️",
    titleEn: "Toxic Ex Scanner",
    titleTr: "Toksik Eski Tarayıcı",
    descEn: "Scan for narcissistic and manipulative patterns",
    descTr: "Narsistik ve manipülatif kalıpları tara",
  },
];

const tagColorMap: Record<string, string> = {
  violet: "bg-violet-500/20 text-violet-400 border-violet-500/30",
  indigo: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  purple: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  fuchsia: "bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/30",
};

export default async function ReplyGuruLanding({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const isTr = lang === "tr";

  return (
    <div className="min-h-dvh bg-background text-white selection:bg-violet-500/30 overflow-x-hidden">

      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-slate-800/20 blur-[150px]" />
        <div className="absolute top-[45%] left-[20%] w-[35%] h-[35%] rounded-full bg-indigo-900/15 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto px-6 py-12 md:py-20">

        {/* Navigation */}
        <div className="flex items-center gap-4 mb-16">
          <Link
            href={`/${lang}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-violet-500/30 transition-all cursor-pointer"
            aria-label={isTr ? "Ana sayfaya dön" : "Go back home"}
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </Link>
          <span className="text-sm font-medium tracking-widest text-violet-400 uppercase drop-shadow-[0_0_5px_rgba(139,92,246,0.5)]">
            {isTr ? "YZ İFŞA RADARI" : "AI Feature Spotlight"}
          </span>
        </div>

        {/* ── HERO ── */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-24">
          <div className="flex-1 space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-400 text-xs font-bold uppercase tracking-widest shadow-[0_0_15px_rgba(139,92,246,0.2)]">
              <span className="text-base leading-none">💬</span>
              <span>{isTr ? "Akıl Oyunlarını Kazan" : "Win The Mind Games"}</span>
            </div>
            <h1 className="tracking-tight">
              <span className="block text-2xl sm:text-3xl md:text-4xl font-black leading-[1.15] bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-purple-500 to-indigo-400">
                {isTr ? "Mesaja Ne Cevap Yazılır?" : "AI Response to Text & Rizz Reply Generator"}
              </span>{" "}
              <span className="block mt-2 text-base sm:text-lg md:text-xl font-semibold text-white/85 leading-snug">
                {isTr ? "YZ Rizz Cevap Üretici (Reply Guru)" : "Reply Guru — What to Text Back"}
              </span>
            </h1>
            <p className="text-sm sm:text-base md:text-[17px] text-white/70 leading-relaxed max-w-xl">
              {isTr
                ? "20 dakikadır klavyeye mi bakıyorsun? Mesajın ekran görüntüsünü sal ve yapay zekanın tam o mükemmel toksik, cool veya garantici cevabı yapıştırmasına izin ver."
                : "Not sure how to respond to this message? Drop a screenshot or paste their text into our free AI text response generator & flirty texting and reply generator for instant W rizz comebacks."}
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link
                href={`/${lang}?feature=reply-guru`}
                id="reply-guru-cta-hero"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold tracking-wide hover:shadow-[0_0_30px_rgba(109,40,217,0.6)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <MessageSquareQuote className="w-5 h-5 animate-pulse" />
                {isTr ? "Cevap Üret" : "Generate Reply"}
              </Link>
            </div>
          </div>

          <div className="flex-1 w-full max-w-sm relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/30 to-indigo-500/30 blur-3xl rounded-full" />
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden border border-violet-500/20 shadow-[0_0_40px_rgba(139,92,246,0.2)] glass-strong flex items-center justify-center bg-black/40">
              <div className="text-center p-6 space-y-4">
                <div className="w-20 h-20 rounded-2xl mx-auto bg-violet-500/15 border border-violet-500/30 flex items-center justify-center shadow-[0_0_32px_rgba(139,92,246,0.3)]">
                  <MessageSquareQuote className="w-10 h-10 text-violet-300" />
                </div>
                <h3 className="text-xl font-black text-violet-400">{isTr ? "YZ Tavsiyesi" : "AI Suggestion"}</h3>
                <p className="text-sm text-white/60 font-medium leading-relaxed">
                  {isTr
                    ? `"Sen kimdin ya?" (Onu anında bir panik krizine sokar)`
                    : `"Who's this?" (Sends them into an immediate panic spiral)`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── STATS ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/30 transition-all text-center group"
            >
              <div className="text-2xl font-black text-violet-400 group-hover:scale-110 transition-transform">
                {stat.value}
              </div>
              <div className="text-xs text-white/50 mt-1 leading-snug">
                {isTr ? stat.descTr : stat.descEn}
              </div>
            </div>
          ))}
        </div>

        {/* ── HOW IT WORKS (3-card grid) ── */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              {isTr
                ? "Yapay Zeka ile Mesaja Hazır Cevap ve Rizz Nasıl Üretilir?"
                : "How the AI Text Response Generator & Rizz Reply Generator Works"}
            </h2>
            <p className="text-white/50 max-w-lg mx-auto">
              {isTr ? "3 adımda mükemmel cevabı al" : "3 steps to the perfect reply"}
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: "🎭",
                titleEn: "Multiple Tones",
                titleTr: "Farklı Vibe'lar",
                descEn:
                  "Choose between 'Toxic', 'Cool & Unbothered', or 'Playful' depending on your end goal.",
                descTr:
                  "Nihai hedefine göre 'Toksik', 'Umursamaz' veya 'Flörtöz' arasında seçim yap.",
              },
              {
                icon: "🧠",
                titleEn: "Context Aware",
                titleTr: "Bağlamı Anlar",
                descEn: "The AI reads the previous messages to match the energy perfectly.",
                descTr:
                  "Yapay zeka enerjiyi mükemmel eşleştirmek için önceki mesajları da okur.",
              },
              {
                icon: "🧘‍♀️",
                titleEn: "No More Panic",
                titleTr: "Panik Yok",
                descEn: "Stop crowd-sourcing your replies from the group chat. Get instant results.",
                descTr:
                  "Kız grubundan / kankalarından taktik dilenmeyi bırak. Anında sonuç al.",
              },
            ].map((feat, i) => (
              <div
                key={i}
                className="relative p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/40 hover:bg-white/[0.08] transition-all duration-300 group"
              >
                <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform">
                  {i + 1}
                </div>
                <div className="text-3xl mb-4 mt-2 group-hover:scale-110 transition-transform">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-300 transition-colors">
                  {isTr ? feat.titleTr : feat.titleEn}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">
                  {isTr ? feat.descTr : feat.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── SCENARIO EXAMPLES ── */}
        <div className="mb-24">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">
              {isTr
                ? "Kuru Mesajlara, Görüldüye ve Karışık Sinyallere Ne Cevap Yazılır?"
                : "What to Text Back: Dry Text, Ghosting & Mixed Signal Examples"}
            </h2>
            <p className="text-white/50">
              {isTr
                ? "Yapay zeka tam da bu durumlarda ne yazacağını bilir"
                : "The AI knows exactly what to say in these situations"}
            </p>
          </div>
          <div className="space-y-4">
            {scenarios.map((s, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/30 hover:bg-white/[0.07] transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{s.emoji}</span>
                    <p className="text-sm font-semibold text-white/80">
                      {isTr ? s.situation.tr : s.situation.en}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-black tracking-wide border ${tagColorMap[s.tagColor]}`}
                  >
                    {isTr ? s.tag.tr : s.tag.en}
                  </span>
                </div>
                <div className="ml-9 pl-1 border-l-2 border-violet-500/30">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Zap className="w-3 h-3 text-violet-400" />
                    <span className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">
                      {isTr ? "AI Önerisi" : "AI Reply"}
                    </span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed italic">
                    {isTr ? s.aiReply.tr : s.aiReply.en}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link
              href={`/${lang}?feature=reply-guru`}
              id="reply-guru-cta-scenarios"
              className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 text-sm font-semibold transition-colors"
            >
              <MessageSquareQuote className="w-4 h-4" />
              {isTr ? "Benim cevabımı üret →" : "Generate my reply →"}
            </Link>
          </div>
        </div>

        <InArticleAd />

        {/* ── FEATURE SEO CONTENT ── */}
        <FeatureSeoContent featureId="reply-guru" isTr={isTr} />

        {/* ── RELATED TOOLS ── */}
        <div className="mb-24 mt-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-white mb-2">
              {isTr
                ? "Diğer Ücretsiz Yapay Zeka İlişki ve Mesaj Analiz Araçları"
                : "More Free AI Texting & Relationship Analysis Tools"}
            </h2>
            <p className="text-white/40 text-sm">
              {isTr
                ? "Reply Guru'dan sonra bunlara da bak"
                : "Also check these after crafting your reply"}
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {relatedTools.map((tool, i) => (
              <div key={i}>
                <Link
                  href={`/${lang}/${tool.href}`}
                  className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/30 hover:bg-white/[0.07] transition-all duration-300 group h-full"
                >
                  <div className="text-2xl mb-3 group-hover:scale-110 transition-transform">
                    {tool.emoji}
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1 group-hover:text-violet-300 transition-colors">
                    {isTr ? tool.titleTr : tool.titleEn}
                  </h3>
                  <p className="text-xs text-white/50">
                    {isTr ? tool.descTr : tool.descEn}
                  </p>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* ── BOTTOM CTA ── */}
        <div className="text-center p-10 rounded-3xl bg-gradient-to-br from-violet-950/60 to-black border border-violet-900/50 shadow-[0_0_50px_rgba(109,40,217,0.15)]">
          <Sparkles className="w-10 h-10 text-purple-400 mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
            {isTr ? "Artık onları görüldüde bırakmaya son." : "Leave them on read no more."}
          </h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto text-lg">
            {isTr
              ? "Ağır işi Guru'ya bırak. Tartışmayı kazan, date'i garantile veya sadece kaos yarat."
              : "Let the Guru handle the heavy lifting. Win the argument, secure the date, or just cause chaos."}
          </p>
          <Link
            href={`/${lang}?feature=reply-guru`}
            id="reply-guru-cta-bottom"
            className="inline-block px-10 py-4 rounded-full bg-white text-black font-bold tracking-wide hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
          >
            {isTr ? "VibeCheckr'ı Başlat" : "Launch VibeCheckr"}
          </Link>
          <p className="text-white/30 text-xs mt-4">
            {isTr
              ? "Kayıt gerektirmez · 100% ücretsiz · Anında sonuç"
              : "No sign-up required · 100% free · Instant results"}
          </p>
        </div>

      </div>
      <SeoFooter />
    </div>
  );
}
