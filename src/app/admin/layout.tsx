import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "../globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VibeCheckr Admin",
  description: "VibeCheckr Yönetim ve Analitik Paneli",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050510",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} min-h-full`}>
      <body
        className="min-h-dvh bg-[#050510] text-zinc-100 antialiased"
        style={{ backgroundColor: "#050510" }}
      >
        {children}
      </body>
    </html>
  );
}
