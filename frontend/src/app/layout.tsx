import type { Metadata } from "next";
import "./globals.css";
import { AssistenteExecutivo } from "@/components/AssistenteExecutivo";

export const metadata: Metadata = {
  title: "Retail Engine Creative | Ecossistema Inteligente",
  description: "Plataforma Inteligente de Geração e Governança de Campanhas Criativas para o Varejo",
  icons: {
    icon: "/logo-rec.png",
    shortcut: "/logo-rec.png",
    apple: "/logo-rec.png",
  },
};

interface PropriedadesRaiz {
  children: React.ReactNode;
}

export default function LayoutRaiz({ children }: PropriedadesRaiz) {
  return (
    <html lang="pt-BR" className="h-full scroll-smooth">
      <body className="relative min-h-screen bg-[#f8fafc] text-slate-900 text-base antialiased selection:bg-blue-600 selection:text-white">
        {/* Link de salto rápido para Acessibilidade por Teclado (AX / Ergonomia) */}
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-xl focus:bg-blue-600 focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-xl"
        >
          Pular para o conteúdo principal
        </a>

        {/* 🔹 Plano de Fundo Global (Mesh Gradient Tecnológico) — Estendido a todas as páginas */}
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none select-none overflow-hidden -z-10 bg-slate-50/90"
        >
          <div className="absolute top-[-10%] left-[-5%] w-[520px] h-[520px] bg-blue-500/20 rounded-full blur-[120px]" />
          <div className="absolute top-[20%] right-[-10%] w-[620px] h-[620px] bg-emerald-500/15 rounded-full blur-[140px]" />
          <div className="absolute bottom-[-15%] left-[28%] w-[700px] h-[700px] bg-rose-500/15 rounded-full blur-[130px]" />
          <div className="absolute top-[45%] left-[12%] w-[450px] h-[450px] bg-amber-400/10 rounded-full blur-[130px]" />
        </div>

        {/* Conteúdo das Páginas */}
        <div className="relative z-10 min-h-screen flex flex-col">
          {children}
        </div>

        <AssistenteExecutivo />
      </body>
    </html>
  );
}
