"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import {
  Activity,
  Bot,
  ClipboardCheck,
  Palette,
  ShieldCheck,
} from "lucide-react";

export interface PropriedadesCabecalho {
  conectado?: boolean;
}

export const Cabecalho: React.FC<PropriedadesCabecalho> = ({
  conectado = true,
}) => {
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
    <header className="sticky top-0 z-50 w-full border-b border-white/60 bg-white/75 backdrop-blur-xl shadow-sm transition-all">
      <div className="mx-auto flex h-20 sm:h-24 max-w-7xl items-center justify-between px-4 sm:px-8 gap-3">
        <Link
          href="/"
          aria-label="Ir para a página inicial do Retail Engine Creative"
          className="flex items-center gap-3 rounded-xl transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-hidden"
        >
          <div className="flex items-center">
            <Image
              src="/logo-rec.png"
              alt="Logo Retail Engine Creative"
              width={320}
              height={120}
              priority
              className="h-12 sm:h-16 w-auto object-contain drop-shadow-xs"
            />
          </div>
        </Link>

        <nav
          aria-label="Navegação Principal"
          className="hidden md:flex items-center gap-2 rounded-2xl border border-white/70 bg-white/70 backdrop-blur-md p-1.5 shadow-xs"
        >
          {rotasNavegacao.map((item) => {
            const Icone = item.icone;
            return (
              <Link
                key={item.nome}
                href={item.caminho}
                aria-current={item.ativo ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-base font-bold transition-all duration-150 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-hidden ${
                  item.ativo
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                <Icone className="h-4 w-4 shrink-0" />
                <span>{item.nome}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 sm:gap-3 rounded-2xl border border-white/70 bg-white/80 backdrop-blur-md px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-xs"
          >
            <div className="relative flex h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0">
              {conectado && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full ${
                  conectado ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                {conectado ? "Motor Conectado" : "Modo Local"}
              </span>
              <span
                className={`text-[11px] sm:text-xs font-bold flex items-center gap-1 ${
                  conectado ? "text-emerald-600" : "text-amber-600"
                }`}
              >
                <Activity className="h-3 w-3 shrink-0" />
                {conectado ? "Serviços Ativos" : "Simulação Ativa"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Navegação Mobile / Tablet (Ergonomia em Telas Menores) */}
      <nav
        aria-label="Navegação Mobile"
        className="flex md:hidden items-center justify-around border-t border-slate-200/60 bg-white/80 backdrop-blur-md px-2 py-2 gap-1"
      >
        {rotasNavegacao.map((item) => {
          const Icone = item.icone;
          return (
            <Link
              key={item.nome}
              href={item.caminho}
              aria-current={item.ativo ? "page" : undefined}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                item.ativo
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icone className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{item.nome}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
};

export const Header = Cabecalho;
