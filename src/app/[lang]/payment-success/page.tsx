"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useT } from "@/hooks/useT";
import { useAppStore } from "@/store/useAppStore";

/**
 * PaymentSuccessPage — Premium Static Success Screen
 * 
 * Pure confirmation page after successful checkout.
 * No dynamic data fetching — instant render, zero loading states.
 */
export default function PaymentSuccessPage() {
  const t = useT();
  const params = useParams();
  const storeLocale = useAppStore((s) => s.locale);
  const locale = params?.lang === "tr" ? "tr" : storeLocale === "tr" ? "tr" : "en";
  const [particles, setParticles] = useState<Array<{
    top: string;
    left: string;
    xOffset: number;
    duration: number;
    delay: number;
  }>>([]);

  // Generate particles on client side only (Hydration safe)
  useEffect(() => {
    // ─── REMOVE GLOBAL LOADER IF REDIRECTED HERE DIRECTLY ───
    const loader = document.getElementById("global-loader");
    if (loader) {
      loader.style.opacity = "0";
      setTimeout(() => loader.remove(), 600);
    }

    setParticles([...Array(20)].map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      xOffset: (Math.random() - 0.5) * 100,
      duration: 4 + Math.random() * 4,
      delay: Math.random() * 3,
    })));
  }, []);

  return (
    <main className="relative mx-auto w-full max-w-md md:max-w-lg min-h-dvh overflow-hidden flex flex-col items-center justify-center p-6 text-center select-none">
      
      {/* ─── Premium Background Effects ─── */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-purple-600/15 blur-[120px] rounded-full -z-10 animate-aura-pulse" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-blue-600/10 blur-[100px] rounded-full -z-10 animate-aura-pulse" style={{ animationDelay: "1s" }} />
      
      {/* ─── Success Card ─── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
        className="glass-panel p-8 w-full flex flex-col items-center gap-8 relative z-10"
      >
        {/* Animated Checkmark Badge */}
        <motion.div
          initial={{ rotate: -15, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 20 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-green-500/20 blur-2xl rounded-full animate-pulse" />
          <div className="w-24 h-24 bg-green-500/15 rounded-full flex items-center justify-center border border-green-500/30 relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4ade80"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </motion.div>

        {/* Text Content */}
        <div className="space-y-3">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-3xl font-extrabold tracking-tight text-white"
          >
            {t.paymentSuccessTitle}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-zinc-400 text-sm leading-relaxed px-2"
          >
            {t.paymentSuccessDesc}
          </motion.p>
        </div>

        {/* Static Confirmation Box */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="w-full"
        >
          <div className="bg-white/5 rounded-3xl p-5 border border-white/10 backdrop-blur-sm">
            <p className="text-[12px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-2">{t.paymentSuccessStatusTitle}</p>
            <div className="flex items-center justify-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]" />
              <span className="text-[15px] font-semibold text-zinc-200">
                {t.paymentSuccessStatusDesc}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="w-full space-y-5"
        >
          <Link
            href={`/${locale}`}
            className="group w-full bg-white text-black font-bold py-5 rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.2)] active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {t.paymentSuccessButton}
            <svg 
              className="group-hover:translate-x-1 transition-transform" 
              xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
            </svg>
          </Link>
        </motion.div>
      </motion.div>

      {/* Entertainment Badge */}
      <div className="absolute bottom-6 left-0 w-full flex items-center justify-center gap-1.5 text-white/45 z-10 pointer-events-none">
        <Sparkles className="w-3.5 h-3.5 text-purple-300" />
        <span className="text-xs tracking-wider">
          For Entertainment Purposes Only
        </span>
      </div>

      {/* ─── Floating Particle System (Premium FX) ─── */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            initial={{ 
              top: p.top, 
              left: p.left,
              opacity: 0,
              scale: 0 
            }}
            animate={{ 
              y: [0, -100, -200],
              x: [0, p.xOffset],
              opacity: [0, 0.4, 0],
              scale: [0, 1, 0.5]
            }}
            transition={{ 
              duration: p.duration, 
              repeat: Infinity,
              delay: p.delay,
              ease: "linear"
            }}
            className="absolute w-1 h-1 rounded-full bg-purple-400"
          />
        ))}
        {/* Glowing Orbs */}
        <motion.div 
          animate={{ x: [0, 30, 0], y: [0, 50, 0] }}
          transition={{ duration: 10, repeat: Infinity }}
          className="absolute top-[10%] right-[10%] w-32 h-32 bg-purple-500/10 blur-[60px] rounded-full"
        />
        <motion.div 
          animate={{ x: [0, -40, 0], y: [0, -60, 0] }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-[20%] left-[5%] w-40 h-40 bg-blue-500/10 blur-[70px] rounded-full"
        />
      </div>
    </main>
  );
}
