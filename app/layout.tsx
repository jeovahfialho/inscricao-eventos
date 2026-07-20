import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Bandeirinhas from "@/components/Bandeirinhas";
import "./globals.css";

export const metadata: Metadata = {
  title: "Festa Julina da Família Simões Mendes 2026",
  description:
    "Inscrição e rateio da Festa Julina da Família Simões Mendes 2026",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col">
        <Bandeirinhas />
        <header className="px-4 pt-4 pb-2 text-center">
          <Link href="/" className="inline-block">
            <span className="text-sm font-semibold text-festa-orange tracking-widest uppercase">
              Arraiá da família
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-festa-red leading-tight">
              🌽 Festa Julina Simões Mendes 2026 🔥
            </h1>
          </Link>
        </header>
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 pb-12">
          {children}
        </main>
        <footer className="text-center text-xs text-festa-brown-soft pb-4">
          Festa Julina da Família Simões Mendes · 2026 ·{" "}
          <Link href="/admin" className="underline hover:text-festa-red">
            Área do organizador
          </Link>
        </footer>
      </body>
    </html>
  );
}
