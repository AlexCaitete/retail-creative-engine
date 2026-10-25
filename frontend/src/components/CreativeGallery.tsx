"use client";

import React, { useState } from "react";
import {
  Download,
  CheckCircle,
  Sparkles,
  Share2,
  ThumbsUp,
  ShieldCheck,
  Layers,
} from "lucide-react";
import { DadosBriefing } from "./BriefingForm";

export interface ItemCriativo {
  id: string;
  formato: string;
  canal: string;
  tituloPrincipal: string;
  textoApoio: string;
  descontoDestaque: string;
  chamadaAcao: string;
  pontuacaoConformidade: number;
  aprovado: boolean;
  proporcaoTela: string;
}

export interface PropriedadesGaleriaCriativos {
  briefing?: DadosBriefing | null;
}

export const GaleriaCriativos: React.FC<PropriedadesGaleriaCriativos> = ({ briefing }) => {
  const [identificadorBaixando, definirIdentificadorBaixando] = useState<string | null>(null);

  const [criativos, definirCriativos] = useState<ItemCriativo[]>([
    {
      id: "criativo-1",
      formato: "Story (9:16)",
      canal: "Instagram / WhatsApp Status",
      tituloPrincipal: briefing?.nomeCampanha || "Festival de Beleza & Bem-Estar",
      textoApoio:
        briefing?.mensagemGeral ||
        "Cuidar de você é a nossa prioridade. Renove sua rotina de cuidados com produtos selecionados.",
      descontoDestaque: "Até 40% OFF",
      chamadaAcao: "Arraste para Conferir Ofertas",
      pontuacaoConformidade: 99,
      aprovado: true,
      proporcaoTela: "aspect-[9/16]",
    },
    {
      id: "criativo-2",
      formato: "Feed (1:1)",
      canal: "Instagram / Facebook",
      tituloPrincipal: "Sua Saúde & Bem-Estar em 1º Lugar",
      textoApoio: "Descontos exclusivos nas lojas da rede e no aplicativo oficial para toda a sua família.",
      descontoDestaque: "Leve 3 Pague 2",
      chamadaAcao: "Comprar nas Lojas ou App",
      pontuacaoConformidade: 98,
      aprovado: true,
      proporcaoTela: "aspect-square",
    },
    {
      id: "criativo-3",
      formato: "Card Mensagem Direta",
      canal: "WhatsApp Empresas",
      tituloPrincipal: "Oferta Exclusiva no Clube de Benefícios",
      textoApoio: "Peça agora pelo WhatsApp e receba em até 2 horas na sua casa com entrega rápida e segura.",
      descontoDestaque: "Frete Grátis na 1ª Compra",
      chamadaAcao: "Pedir pelo WhatsApp",
      pontuacaoConformidade: 100,
      aprovado: false,
      proporcaoTela: "aspect-[4/5]",
    },
  ]);

  const alternarAprovacao = (id: string) => {
    definirCriativos((anterior) =>
      anterior.map((c) => (c.id === id ? { ...c, aprovado: !c.aprovado } : c))
    );
  };

  const tratarDownload = (id: string) => {
    definirIdentificadorBaixando(id);
    setTimeout(() => {
      definirIdentificadorBaixando(null);
      alert("Criativo exportado com sucesso em alta definição (PNG 300 DPI) com conformidade validada!");
    }, 700);
  };

  return (
    <section className="rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#18375E] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5111E]/15 text-[#E83D48]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Galeria de Criativos Gerados
            </h2>
          </div>
          <p className="mt-1.5 text-base text-slate-300">
            Peças finalizadas, diagramadas e validadas em ambiente de demonstração com dados simulados
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-[#18375E] bg-[#08172E] px-4 py-2 text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Geração Concluída (Demonstração)
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {criativos.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#18375E] bg-[#08172E] shadow-xl transition-all duration-300 hover:border-[#254F85] hover:shadow-2xl"
          >
            <div className="relative flex flex-col justify-between p-7 bg-gradient-to-b from-[#0B1E38] via-[#08172E] to-[#061224] border-b border-[#18375E] min-h-[420px]">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#1E3A60_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2.5 rounded-xl bg-[#061226]/85 px-3 py-1.5 backdrop-blur-sm border border-white/10 shadow-xs">
                  <div className="flex h-6 w-6 items-center justify-center rounded-xs bg-[#C5111E]">
                    <Layers className="h-3.5 w-3.5 text-white" />
                  </div>
                  <span className="text-sm font-bold tracking-tight text-white uppercase">
                    REDE DE VAREJO
                  </span>
                </div>

                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 shadow-xs">
                  <ShieldCheck className="h-4 w-4" />
                  {item.pontuacaoConformidade}% Compliance
                </span>
              </div>

              <div className="relative z-10 my-auto py-6 text-center">
                <div className="inline-block rounded-full bg-[#C5111E] px-4 py-1.5 text-sm font-black tracking-wide text-white shadow-md shadow-[#C5111E]/30">
                  {item.descontoDestaque}
                </div>

                <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white">
                  {item.tituloPrincipal}
                </h3>

                <p className="mt-2.5 text-sm text-slate-200 font-normal leading-relaxed max-w-xs mx-auto">
                  {item.textoApoio}
                </p>

                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D213A]/70 p-3 backdrop-blur-xs max-w-[230px] mx-auto text-center shadow-xs">
                  <span className="text-xs uppercase font-bold text-[#E83D48]">
                    Clube de Vantagens
                  </span>
                  <p className="text-sm font-bold text-white mt-0.5">
                    Preço Especial no App & Loja
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
                  {item.formato}
                </span>

                <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#C5111E] shadow-sm">
                  {item.chamadaAcao}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#0B1E38] p-4 text-sm">
              <button
                type="button"
                onClick={() => alternarAprovacao(item.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 font-bold transition-all duration-200 ${
                  item.aprovado
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-[#18375E] text-slate-200 hover:bg-[#204573] hover:text-white"
                }`}
              >
                {item.aprovado ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Aprovado</span>
                  </>
                ) : (
                  <>
                    <ThumbsUp className="h-4 w-4" />
                    <span>Aprovar</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  title="Compartilhar"
                  className="rounded-xl border border-[#18375E] p-2 text-slate-300 hover:bg-[#18375E] hover:text-white transition-colors"
                >
                  <Share2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => tratarDownload(item.id)}
                  disabled={identificadorBaixando === item.id}
                  className="flex items-center gap-2 rounded-xl bg-[#C5111E] px-4 py-2 font-bold text-white shadow-sm hover:bg-[#D90429] active:scale-95 transition-all duration-200"
                >
                  <Download className="h-4 w-4" />
                  <span>{identificadorBaixando === item.id ? "Baixando..." : "Download"}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const CreativeGallery = GaleriaCriativos;
