"use client";

import Link from "next/link";
import { ArrowLeft, Flame, Sparkles, TrendingUp, Search } from "lucide-react";
import { useState } from "react";
import { useParams } from "next/navigation";
import { trendsDataEn, trendsDataTr } from "@/lib/trends-data";
import SeoFooter from "@/components/SeoFooter";
import InArticleAd from "@/components/InArticleAd";
import { useAppStore } from "@/store/useAppStore";

const strings = {
  en: {
    title: "Gen-Z Dating, Red Flags, Rizz & Aura Guides — Vibe Culture Hub",
    intro: "30+ Relationship Psychology, Texting Game & Aura Deep Dives",
    introPara: "From decoding mixed signals, dry texting, and situationships to calculating your 0–100 aura points, unspoken rizz, and spotting narcissist red flags—explore our complete Gen-Z dating & vibe check guides.",
    searchPlaceholder: "Search for a trend, keyword, or red flag...",
    readMore: "Read full analysis",
    ctaTitle: "Less reading, more roasting.",
    ctaPara: "Experience our viral AI engine firsthand. Let our algorithm scan your face or chat screenshots and tell you exactly what vibe you're giving off.",
    ctaBtn: "Start Vibe Check",
    ariaBack: "Go back home",
    noResults: "No trends found for",
  },
  tr: {
    title: "İlişki Rehberleri, Red Flag, Rizz & Vibe Check Trendleri — Vibe Kültür Merkezi",
    intro: "30+ Flört Psikolojisi, Mesajlaşma (Rizz) Taktikleri & Gen-Z Rehberi",
    introPara: "Situationship çıkmazından karışık sinyallere, burçların red flag'lerinden 0–100 aura puanı hesaplamaya ve mesajlaşma (rizz) taktiklerine kadar tüm güncel ilişki analizlerini keşfet.",
    searchPlaceholder: "Trend, kelime veya red flag ara...",
    readMore: "Analizin tamamını oku",
    ctaTitle: "Okumayı bırak, yüzleşmeye bak.",
    ctaPara: "İnterneti sallayan yapay zeka motorumuzu kendi üzerinde dene. Algoritma yüzünü veya mesajlarını tarasın ve dışarıya tam olarak nasıl bir vibe verdiğini yüzüne vursun.",
    ctaBtn: "Vibe Check'i Başlat",
    ariaBack: "Ana sayfaya dön",
    noResults: "Aramanızla eşleşen sonuç bulunamadı:",
  },
};

export default function TrendsHubPage() {
  const params = useParams();
  const routeLang = (params?.lang as string) ?? "en";
  const storeLocale = useAppStore((s) => s.locale);
  // Prefer route param over store to avoid flicker on first render
  const locale = (routeLang || storeLocale) as "en" | "tr";
  const isTr = locale === "tr";
  const s = strings[locale] ?? strings.en;
  
  const [searchQuery, setSearchQuery] = useState("");
  
  const allTrends = isTr ? trendsDataTr : trendsDataEn;
  const currentTrends = allTrends.filter(article => {
    const q = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(q) ||
      article.description.toLowerCase().includes(q) ||
      (article.keywords && article.keywords.some(k => k.toLowerCase().includes(q)))
    );
  });

  const baseUrl = "https://thevibecheckr.com";
  const localeKey = isTr ? "tr" : "en";
  const hubJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: s.title,
      url: `${baseUrl}/${localeKey}/trends`,
      inLanguage: isTr ? "tr-TR" : "en-US",
      description: s.introPara,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: allTrends.length,
        itemListElement: allTrends.map((article, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: article.title,
          url: `${baseUrl}/${localeKey}/trends/${article.slug}`,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: isTr
        ? [
            {
              "@type": "Question",
              name: "Vibe check, rizz, ick ve delulu ne demek?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Vibe check bir kişinin veya fotoğrafın enerjisini tartmak; rizz doğal flört ve mesajlaşma karizması (0 rizz = sıfır karizma); ick ufak bir hareketle aniden soğumak; delulu ise flörtte gerçekleri görmezden gelip kendi kuruntuna inanmak demektir.",
              },
            },
            {
              "@type": "Question",
              name: "Okuduğum ilişki rehberlerindeki yapay zeka testlerini ücretsiz çözebilir miyim?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Evet! Her rehberin içinden tek tıkla Ruh Eşi Testi, Delulu Check, Reply Guru (Rizz Cevap Üretici), Situationship Çözücü ve Selfie Vibe Check araçlarına ücretsiz ve hesapsız ulaşabilirsin.",
              },
            },
          ]
        : [
            {
              "@type": "Question",
              name: "What do vibe check, rizz (0 rizz), the ick, and delulu mean in dating?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "A vibe check is an instant read on someone's energy or photo aura; rizz is natural flirting charisma (0 rizz or no rizz means zero game); the ick is a sudden loss of attraction over a tiny habit; and delulu means being delusional about a crush's mixed signals.",
              },
            },
            {
              "@type": "Question",
              name: "Can I take the free AI vibe check and relationship tests from these guides?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes! Every guide links directly to our free AI tools—including the AI Vibe Checker, Delulu Test, Soulmate Radar, Reply Guru (Rizz Reply Generator), and Situationship Clarifier—with 1-Click Guest Mode and no sign-up required.",
              },
            },
          ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: isTr ? "Ana Sayfa" : "Home",
          item: `${baseUrl}/${localeKey}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: s.title,
          item: `${baseUrl}/${localeKey}/trends`,
        },
      ],
    },
  ];

  return (
    <div className="min-h-dvh bg-background text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/20 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 md:py-20">
        {/* Navigation */}
        <div className="flex items-center gap-4 mb-12">
          <Link
            href={`/${locale}`}
            className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            aria-label={s.ariaBack}
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold leading-snug bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
              {s.title}
            </h1>
          </div>
        </div>

        {/* Intro & Search */}
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="flex-1 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 tracking-tight leading-snug">{s.intro}</h2>
            <p className="text-white/70 text-sm sm:text-base md:text-lg leading-relaxed">
              {s.introPara}
            </p>
          </div>
          
          <div className="w-full md:w-80 relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-white/40 group-focus-within:text-indigo-400 transition-colors" />
            </div>
            <input 
              type="text"
              placeholder={s.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 hover:border-indigo-500/50 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-white/40 transition-all outline-none"
            />
          </div>
        </div>

        {/* Empty State */}
        {currentTrends.length === 0 && (
          <div className="text-center py-20 px-6 rounded-3xl bg-white/5 border border-white/10">
            <Search className="w-12 h-12 text-white/20 mx-auto mb-4" />
            <p className="text-lg text-white/60">
              {s.noResults} <span className="font-semibold text-white">"{searchQuery}"</span>
            </p>
          </div>
        )}

        {/* Article Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {currentTrends.map((article) => (
            <Link 
              key={article.slug} 
              href={`/${locale}/trends/${article.slug}`}
              className="group flex flex-col p-6 rounded-3xl bg-white/5 border border-white/10 hover:border-indigo-500/30 hover:bg-white/[0.08] transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 to-cyan-500/0 group-hover:from-indigo-500/10 group-hover:to-cyan-500/10 transition-colors duration-500" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-white/80">
                    <Flame className="w-3.5 h-3.5 text-orange-400" />
                    {article.category}
                  </span>
                  <span className="text-xs text-white/40 font-medium">{article.readTime}</span>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-indigo-300 transition-colors">
                  {article.title}
                </h3>
                <p className="text-white/60 leading-relaxed mb-6 line-clamp-3">
                  {article.description}
                </p>
                
                <div className="mt-auto pt-4 border-t border-white/10 flex justify-between items-center text-sm font-semibold text-indigo-400">
                  <span>{s.readMore}</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* In-Article Ad */}
        <div className="mt-6">
          <InArticleAd />
        </div>

        {/* CTA */}
        <div className="mt-20 p-10 rounded-3xl bg-gradient-to-br from-indigo-950/50 to-black border border-indigo-900/30 text-center">
          <Sparkles className="w-10 h-10 text-cyan-400 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white mb-4">{s.ctaTitle}</h2>
          <p className="text-white/60 mb-8 max-w-md mx-auto">
            {s.ctaPara}
          </p>
          <Link
            href={`/${locale}`}
            className="inline-block px-10 py-4 rounded-full bg-white text-black font-bold tracking-wide hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300 hover:-translate-y-1 active:scale-95"
          >
            {s.ctaBtn}
          </Link>
        </div>
      </div>
      <SeoFooter />
    </div>
  );
}
