"use client";

import React, { useState } from "react";
import {
  Rocket,
  Target,
  Users,
  MessageSquare,
  Sparkles,
  Sliders,
  Check,
} from "lucide-react";

export interface FormatoCanal {
  id: string;
  rotulo: string;
  selecionado: boolean;
}

export interface ConfiguracaoCanal {
  id: string;
  nome: string;
  selecionado: boolean;
  formatos: FormatoCanal[];
}

export interface DadosBriefing {
  nomeCampanha: string;
  objetivo: string;
  publicoAlvo: string;
  mensagemGeral: string;
  canais: { idCanal: string; nomeCanal: string; formatosSelecionados: string[] }[];
  modoOperacao: string;
}

export interface PropriedadesFormularioBriefing {
  aoEnviar: (dados: DadosBriefing) => void;
  carregando?: boolean;
}

const IconeInstagram = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const IconeWhatsApp = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

const IconeFacebook = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.6 5H18V0h-3.808C10.595 0 9 1.583 9 4.615V8z" />
  </svg>
);

const IconeTikTok = () => (
  <svg className="h-6 w-6 fill-current" viewBox="0 0 24 24">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.97v7.54c0 1.94-.58 3.86-1.72 5.38-1.24 1.67-3.13 2.75-5.21 2.97-1.78.19-3.6-.2-5.11-1.14-1.54-.95-2.67-2.45-3.16-4.2-.56-2.01-.22-4.22.92-5.96 1.17-1.78 3.1-2.97 5.25-3.21.46-.05.93-.05 1.39 0v4.07c-.55-.07-1.12.01-1.62.25-.66.31-1.19.86-1.47 1.53-.33.79-.26 1.71.19 2.44.44.73 1.22 1.21 2.07 1.28.98.08 1.97-.33 2.56-1.12.39-.53.59-1.19.59-1.85V.02z" />
  </svg>
);

const CANAIS_INICIAIS: ConfiguracaoCanal[] = [
  {
    id: "instagram",
    nome: "Instagram",
    selecionado: true,
    formatos: [
      { id: "feed", rotulo: "Feed (1:1)", selecionado: true },
      { id: "story", rotulo: "Story (9:16)", selecionado: true },
      { id: "reels", rotulo: "Reels / Vídeo Curto", selecionado: false },
    ],
  },
  {
    id: "whatsapp",
    nome: "WhatsApp",
    selecionado: true,
    formatos: [
      { id: "status", rotulo: "Status (9:16)", selecionado: true },
      { id: "direto", rotulo: "Card Mensagem Direta", selecionado: true },
      { id: "catalogo", rotulo: "Oferta de Catálogo", selecionado: false },
    ],
  },
  {
    id: "facebook",
    nome: "Facebook",
    selecionado: false,
    formatos: [
      { id: "feed", rotulo: "Feed de Notícias", selecionado: true },
      { id: "carrossel", rotulo: "Carrossel de Produtos", selecionado: false },
    ],
  },
  {
    id: "tiktok",
    nome: "TikTok",
    selecionado: false,
    formatos: [
      { id: "vertical", rotulo: "Vídeo Vertical (9:16)", selecionado: true },
      { id: "story", rotulo: "TikTok Story", selecionado: false },
    ],
  },
];

const OBJETIVOS_DISPONIVEIS = [
  "Conversão & Vendas de Ofertas",
  "Engajamento no Programa de Benefícios",
  "Lançamento Linha Dermocosméticos",
  "Campanha Institucional & Prevenção em Saúde",
  "Flash Sale / Campanha Promocional de Varejo",
];

export const FormularioBriefing: React.FC<PropriedadesFormularioBriefing> = ({
  aoEnviar,
  carregando = false,
}) => {
  const [nomeCampanha, definirNomeCampanha] = useState("Festival de Beleza & Bem-Estar");
  const [objetivo, definirObjetivo] = useState(OBJETIVOS_DISPONIVEIS[0]);
  const [publicoAlvo, definirPublicoAlvo] = useState(
    "Clientes de 25 a 50 anos interessados em cuidados com a pele, bem-estar familiar e economia através do Programa de Fidelidade."
  );
  const [mensagemGeral, definirMensagemGeral] = useState(
    "Cuidar de você é o nosso compromisso. Aproveite descontos especiais em produtos selecionados nas lojas físicas e no aplicativo."
  );
  const [canais, definirCanais] = useState<ConfiguracaoCanal[]>(CANAIS_INICIAIS);
  const [modoOperacao, definirModoOperacao] = useState<string>("Padrao");

  const alternarCanal = (idCanal: string) => {
    definirCanais((anterior) =>
      anterior.map((c) =>
        c.id === idCanal ? { ...c, selecionado: !c.selecionado } : c
      )
    );
  };

  const alternarFormato = (idCanal: string, idFormato: string) => {
    definirCanais((anterior) =>
      anterior.map((c) => {
        if (c.id === idCanal) {
          const formatosAtualizados = c.formatos.map((f) =>
            f.id === idFormato ? { ...f, selecionado: !f.selecionado } : f
          );
          return { ...c, formatos: formatosAtualizados };
        }
        return c;
      })
    );
  };

  const tratarEnvio = (evento: React.FormEvent) => {
    evento.preventDefault();
    const canaisAtivos = canais
      .filter((c) => c.selecionado)
      .map((c) => ({
        idCanal: c.id,
        nomeCanal: c.nome,
        formatosSelecionados: c.formatos.filter((f) => f.selecionado).map((f) => f.rotulo),
      }));

    aoEnviar({
      nomeCampanha,
      objetivo,
      publicoAlvo,
      mensagemGeral,
      canais: canaisAtivos,
      modoOperacao,
    });
  };

  const obterIconeCanal = (id: string) => {
    switch (id) {
      case "instagram":
        return <IconeInstagram />;
      case "whatsapp":
        return <IconeWhatsApp />;
      case "facebook":
        return <IconeFacebook />;
      case "tiktok":
        return <IconeTikTok />;
      default:
        return <MessageSquare className="h-6 w-6" />;
    }
  };

  const totalCanaisSelecionados = canais.filter((c) => c.selecionado).length;

  return (
    <div className="rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl backdrop-blur-md">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#18375E] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5111E]/15 text-[#E83D48]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Novo Briefing de Campanha
            </h2>
          </div>
          <p className="mt-1.5 text-base text-slate-300">
            Configure os parâmetros estratégicos para orquestração automática dos criativos
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#18375E] bg-[#08172E] px-4 py-2 text-sm font-semibold text-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>{totalCanaisSelecionados} canal(is) configurado(s)</span>
        </div>
      </div>

      <form onSubmit={tratarEnvio} className="space-y-7">
        <div>
          <label className="mb-2.5 block text-sm font-bold uppercase tracking-wider text-slate-200">
            Nome da Campanha
          </label>
          <input
            type="text"
            value={nomeCampanha}
            onChange={(e) => definirNomeCampanha(e.target.value)}
            required
            placeholder="Ex: Semana Especial da Mulher"
            className="w-full rounded-2xl border border-[#18375E] bg-[#08172E] px-5 py-3.5 text-base text-white placeholder:text-slate-400 transition-all duration-200 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-200">
              <Target className="h-4 w-4 text-[#C5111E]" />
              Objetivo Estratégico
            </label>
            <select
              value={objetivo}
              onChange={(e) => definirObjetivo(e.target.value)}
              className="w-full rounded-2xl border border-[#18375E] bg-[#08172E] px-5 py-3.5 text-base text-white transition-all duration-200 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40"
            >
              {OBJETIVOS_DISPONIVEIS.map((item) => (
                <option key={item} value={item} className="bg-[#08172E] text-white py-2">
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-200">
              <Users className="h-4 w-4 text-[#C5111E]" />
              Público-Alvo
            </label>
            <input
              type="text"
              value={publicoAlvo}
              onChange={(e) => definirPublicoAlvo(e.target.value)}
              required
              placeholder="Ex: Homens e mulheres de 25 a 55 anos..."
              className="w-full rounded-2xl border border-[#18375E] bg-[#08172E] px-5 py-3.5 text-base text-white placeholder:text-slate-400 transition-all duration-200 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40"
            />
          </div>
        </div>

        <div>
          <label className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-200">
            <MessageSquare className="h-4 w-4 text-[#C5111E]" />
            Mensagem Geral / Tom Central
          </label>
          <textarea
            rows={4}
            value={mensagemGeral}
            onChange={(e) => definirMensagemGeral(e.target.value)}
            required
            placeholder="Descreva a mensagem central, tom acolhedor e ofertas em foco..."
            className="w-full rounded-2xl border border-[#18375E] bg-[#08172E] p-4 text-base text-white placeholder:text-slate-400 transition-all duration-200 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40 leading-relaxed"
          />
        </div>

        <div>
          <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <label className="block text-sm font-bold uppercase tracking-wider text-slate-200">
              Canais de Distribuição & Formatos Específicos
            </label>
            <span className="text-sm text-slate-400">
              Clique no canal para ativar e personalizar seus formatos
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {canais.map((c) => (
              <div
                key={c.id}
                className={`rounded-2xl border transition-all duration-200 ${
                  c.selecionado
                    ? "border-[#C5111E] bg-[#0A1D36] shadow-lg shadow-[#C5111E]/15"
                    : "border-[#18375E] bg-[#08172E]/90 opacity-75 hover:opacity-100 hover:border-slate-500"
                }`}
              >
                <button
                  type="button"
                  onClick={() => alternarCanal(c.id)}
                  className="flex w-full items-center justify-between p-4 text-left transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`${
                        c.selecionado ? "text-[#E83D48]" : "text-slate-400"
                      }`}
                    >
                      {obterIconeCanal(c.id)}
                    </span>
                    <span className="text-base font-bold text-white">
                      {c.nome}
                    </span>
                  </div>
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-lg border transition-all ${
                      c.selecionado
                        ? "border-[#C5111E] bg-[#C5111E] text-white shadow-xs"
                        : "border-[#18375E] bg-[#08172E]"
                    }`}
                  >
                    {c.selecionado && <Check className="h-4 w-4 stroke-[3]" />}
                  </div>
                </button>

                {c.selecionado && (
                  <div className="border-t border-[#18375E] bg-[#061426]/90 p-4 space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                      Formatos Disponíveis:
                    </span>
                    {c.formatos.map((fmt) => (
                      <label
                        key={fmt.id}
                        className="flex items-center gap-3 cursor-pointer py-1 text-sm font-medium text-slate-200 hover:text-white transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={fmt.selecionado}
                          onChange={() => alternarFormato(c.id, fmt.id)}
                          className="h-4 w-4 rounded border-[#18375E] bg-[#08172E] accent-[#C5111E] cursor-pointer"
                        />
                        <span className="select-none">{fmt.rotulo}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#18375E] bg-[#08172E]/90 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C5111E]/15 text-[#E83D48]">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold text-white block">
                Modo de Operação do Motor
              </span>
              <span className="text-sm text-slate-300">
                Determina o nível de profundidade e validação dos módulos
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: "Flash", rotulo: "Geração Flash" },
              { id: "Padrao", rotulo: "Padrão Recomendado" },
              { id: "Profundo", rotulo: "Multi-Agente" },
            ].map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => definirModoOperacao(m.id)}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                  modoOperacao === m.id
                    ? "border border-[#C5111E] bg-[#C5111E] text-white shadow-md shadow-[#C5111E]/25"
                    : "border border-[#18375E] bg-[#0D213A] text-slate-300 hover:bg-[#15345b] hover:text-white"
                }`}
              >
                {m.rotulo}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={carregando || totalCanaisSelecionados === 0}
          className="group relative flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#C5111E] to-[#A30C17] py-4 text-base font-bold text-white shadow-lg shadow-[#C5111E]/25 transition-all duration-200 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {carregando ? (
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Orquestrando Agentes de Criação...</span>
            </div>
          ) : (
            <>
              <Rocket className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span>Iniciar Geração Criativa</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export const BriefingForm = FormularioBriefing;
export type BriefingData = DadosBriefing;
