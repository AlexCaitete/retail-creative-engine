import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AssistenteExecutivo } from "@/components/AssistenteExecutivo";

const fonteGeistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const fonteGeistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Retail Creative Engine | Ecossistema Inteligente",
  description: "Plataforma Inteligente de Geração e Governança de Campanhas Criativas para o Varejo",
  icons: {
    icon: "/favicon.ico",
  },
};

interface PropriedadesRaiz {
  children: React.ReactNode;
}

export default function LayoutRaiz({ children }: PropriedadesRaiz) {
  return (
    <html lang="pt-BR" className="dark h-full">
      <body
        className={`${fonteGeistSans.variable} ${fonteGeistMono.variable} min-h-screen bg-[#08172E] text-[#F1F5F9] text-base antialiased selection:bg-[#C5111E] selection:text-white`}
      >
        {children}
        <AssistenteExecutivo />
      </body>
    </html>
  );
}
