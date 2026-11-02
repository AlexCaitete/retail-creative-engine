"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Palette, ShieldCheck, Activity, Layers, Bot, ClipboardCheck } from "lucide-react";

export interface PropriedadesCabecalho {
  conectado?: boolean;
}

export const Cabecalho: React.FC<PropriedadesCabecalho> = ({ conectado = true }) => {
  const caminhoAtual = usePathname();

  const rotasNavegacao = [
    {
      nome: "Estúdio de Criação",
      caminho: "/",
      icone: Palette,
      ativo: caminhoAtual === "/" || caminhoAtual === "/studio",
    },
    {
      nome: "Aprovações",
      caminho: "/aprovacoes",
      icone: ClipboardCheck,
      ativo: caminhoAtual === "/aprovacoes",
    },
    {
      nome: "Governança & Agentes",
      caminho: "/agents",
      icone: ShieldCheck,
      ativo: caminhoAtual === "/agents",
    },
    {
      nome: "Assistente Executiva",
      caminho: "/assistente",
      icone: Bot,
      ativo: caminhoAtual === "/assistente",
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#18375E] bg-[#061226]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 sm:px-8">
        <Link href="/" className="flex items-center gap-4 transition-opacity hover:opacity-90">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C5111E] to-[#A30C17] shadow-lg shadow-[#C5111E]/25 ring-1 ring-white/20">
            <Layers className="h-6 w-6 text-white" />
            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#08172E] ring-1 ring-[#18375E]">
              <Sparkles className="h-3 w-3 text-[#E83D48]" />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold tracking-tight text-white">
                Retail
              </span>
              <span className="rounded-md bg-[#C5111E]/15 px-2.5 py-0.5 text-xs font-bold tracking-wider text-[#E83D48] ring-1 ring-[#C5111E]/30 uppercase">
                Creative Engine
              </span>
            </div>
            <p className="text-sm font-medium text-slate-300">
              Ecossistema Inteligente de Criação & Governança
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-2 rounded-2xl border border-[#18375E] bg-[#0A1B33]/90 p-1.5 shadow-inner">
          {rotasNavegacao.map((item) => {
            const Icone = item.icone;
            return (
              <Link
                key={item.nome}
                href={item.caminho}
                className={`flex items-center gap-2.5 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  item.ativo
                    ? "bg-[#C5111E] text-white shadow-md shadow-[#C5111E]/30"
                    : "text-slate-300 hover:bg-[#102747] hover:text-white"
                }`}
              >
                <Icone className="h-4 w-4" />
                <span>{item.nome}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#18375E] bg-[#0C203B] px-4 py-2.5 shadow-xs">
            <div className="relative flex h-3 w-3">
              {conectado && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-3 w-3 rounded-full ${
                  conectado ? "bg-emerald-500" : "bg-red-500"
                }`}
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-bold text-slate-100">
                {conectado ? "Motor Conectado" : "Desconectado"}
              </span>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <Activity className="h-3 w-3" />
                {conectado ? "Serviços Operacionais" : "Falha na Conexão"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export const Header = Cabecalho;
