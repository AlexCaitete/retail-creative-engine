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
  AlertTriangle,
  CheckSquare,
  Square,
  ShoppingCart,
  Store,
} from "lucide-react";

export interface ConfiguracaoFormato {
  id: string;
  rotulo: string;
  selecionado: boolean;
}

export interface ConfiguracaoRede {
  id: string;
  nome: string;
  selecionado: boolean;
  formatos: ConfiguracaoFormato[];
}

export interface DadosBriefing {
  nomeCampanha: string;
  objetivo: string;
  publicoAlvo: string;
  mensagemGeral: string;
  condicoesOferta: string;
  canais: { idCanal: string; nomeCanal: string; formatosSelecionados: string[] }[];
  modoOperacao: string;
}

export interface PropriedadesFormularioBriefing {
  aoEnviar: (dados: DadosBriefing) => void;
  carregando?: boolean;
}

const IconeInstagram = () => (
  <svg className="h-6 w-6 fill-current pointer-events-none" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const IconeWhatsApp = () => (
  <svg className="h-6 w-6 fill-current pointer-events-none" viewBox="0 0 24 24">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
  </svg>
);

const CANAIS_INICIAIS: ConfiguracaoRede[] = [
  {
    id: "instagram",
    nome: "Instagram",
    selecionado: true,
    formatos: [
      { id: "feed", rotulo: "Feed (1:1)", selecionado: true },
      { id: "story", rotulo: "Story (9:16)", selecionado: true },
      { id: "carrossel", rotulo: "Carrossel (1:1)", selecionado: false },
    ],
  },
  {
    id: "ecommerce",
    nome: "E-commerce",
    selecionado: true,
    formatos: [
      { id: "banner", rotulo: "Banner (4:5)", selecionado: true },
      { id: "vitrine", rotulo: "Vitrine (1:1)", selecionado: false },
    ],
  },
  {
    id: "pdv",
    nome: "PDV / Loja",
    selecionado: true,
    formatos: [
      { id: "display", rotulo: "Display (4:5)", selecionado: true },
      { id: "totem", rotulo: "Totem Digital (9:16)", selecionado: false },
    ],
  },
  {
    id: "whatsapp",
    nome: "WhatsApp",
    selecionado: false,
    formatos: [
      { id: "status", rotulo: "Status (9:16)", selecionado: true },
      { id: "direto", rotulo: "Mensagem Direta", selecionado: true },
      { id: "catalogo", rotulo: "Catálogo", selecionado: false },
    ],
  },
];

const OBJETIVOS_DISPONIVEIS = [
  "Conversão & Vendas de Ofertas",
  "Engajamento no Programa de Benefícios",
  "Lançamento Linha Dermocosméticos",
  "Campanha Institucional & Prevenção em Saúde",
  "Flash Sale / Campanha Promocional",
];

const MODELOS_RAPIDOS = [
  {
    rotulo: "✨ Festival de Beleza",
    nomeCampanha: "Festival de Beleza & Bem-Estar",
    objetivo: "Lançamento Linha Dermocosméticos",
    publicoAlvo: "Clientes de 25 a 50 anos interessados em autocuidado e vantagens de fidelidade.",
    mensagemGeral: "Cuidar de você é o nosso compromisso. Aproveite descontos especiais em produtos selecionados.",
  },
  {
    rotulo: "💳 Clube de Fidelidade",
    nomeCampanha: "Semana Exclusiva Clube de Vantagens",
    objetivo: "Engajamento no Programa de Benefícios",
    publicoAlvo: "Clientes recorrentes cadastrados no aplicativo e programa de fidelidade.",
    mensagemGeral: "Ative seus descontos personalizados no aplicativo e economize em itens essenciais para a família.",
  },
  {
    rotulo: "🛡️ Prevenção & Saúde",
    nomeCampanha: "Mês da Prevenção e Bem-Estar Familiar",
    objetivo: "Campanha Institucional & Prevenção em Saúde",
    publicoAlvo: "Famílias e público 40+ em busca de orientação preventiva e acompanhamento.",
    mensagemGeral: "A prevenção diária faz toda a diferença. Conte com nossa equipe farmacêutica para orientar sua rotina.",
  },
];

export const FormularioBriefing: React.FC<PropriedadesFormularioBriefing> = ({
  aoEnviar,
  carregando = false,
}) => {
  const [nomeCampanha, definirNomeCampanha] = useState<string>(
    "Festival de Dermocosméticos & Cuidados Especiais"
  );
  const [objetivo, definirObjetivo] = useState<string>("Conversão & Vendas de Ofertas");
  const [publicoAlvo, definirPublicoAlvo] = useState<string>(
    "Homens e mulheres de 25 a 45 anos interessados em cuidados com a pele, bem-estar e descontos exclusivos no Clube de Benefícios."
  );
  const [mensagemGeral, definirMensagemGeral] = useState<string>(
    "Garanta até 40% OFF em dermocosméticos selecionados. Fórmulas dermatologicamente testadas com preços especiais para membros do Clube. Retirada rápida em loja ou entrega expressa."
  );
  const [condicoesOferta, definirCondicoesOferta] = useState<string>(
    "Ofertas válidas enquanto durarem os estoques. Consulte as condições no app e nas lojas."
  );
  const [canais, definirCanais] = useState<ConfiguracaoRede[]>(CANAIS_INICIAIS);
  const [modoOperacao, definirModoOperacao] = useState<string>("Padrao");
  const [erroValidacao, definirErroValidacao] = useState<string | null>(null);

  const aoAlternarRede = (idRede: string) => {
    definirErroValidacao(null);
    definirCanais((canaisAnteriores) =>
      canaisAnteriores.map((rede) => {
        if (rede.id !== idRede) return rede;
        const novoSelecionado = !rede.selecionado;
        return {
          ...rede,
          selecionado: novoSelecionado,
          formatos: rede.formatos.map((f, idx) => ({
            ...f,
            selecionado: novoSelecionado ? (idx === 0 || f.id === "feed" || f.id === "story" || f.id === "banner" || f.id === "display" || f.id === "status") : false,
          })),
        };
      })
    );
  };

  const aoAlternarFormato = (idRede: string, idFormato: string) => {
    definirErroValidacao(null);
    definirCanais((canaisAnteriores) =>
      canaisAnteriores.map((rede) => {
        if (rede.id !== idRede) return rede;
        const formatosAtualizados = rede.formatos.map((f) =>
          f.id === idFormato ? { ...f, selecionado: !f.selecionado } : f
        );
        const algumFormatoAtivo = formatosAtualizados.some((f) => f.selecionado);
        return {
          ...rede,
          selecionado: algumFormatoAtivo,
          formatos: formatosAtualizados,
        };
      })
    );
  };

  const aoAlternarTodasRedes = (ativar: boolean) => {
    definirErroValidacao(null);
    definirCanais((canaisAnteriores) =>
      canaisAnteriores.map((rede) => ({
        ...rede,
        selecionado: ativar,
        formatos: rede.formatos.map((f) => ({
          ...f,
          selecionado: ativar,
        })),
      }))
    );
  };

  const dispararEnvio = () => {
    if (carregando) return;

    if (!nomeCampanha.trim()) {
      definirErroValidacao("Por favor, preencha o Nome da Campanha.");
      return;
    }

    if (!publicoAlvo.trim()) {
      definirErroValidacao("Por favor, preencha o Público-Alvo.");
      return;
    }

    if (!mensagemGeral.trim()) {
      definirErroValidacao("Por favor, preencha a Mensagem Geral / Tom Central.");
      return;
    }

    const canaisAtivos = canais
      .filter((c) => c.selecionado)
      .map((c) => {
        const formatosAtivos = c.formatos
          .filter((f) => f.selecionado)
          .map((f) => f.rotulo);
        return {
          idCanal: c.id,
          nomeCanal: c.nome,
          formatosSelecionados:
            formatosAtivos.length > 0
              ? formatosAtivos
              : [c.formatos[0]?.rotulo || "Feed (1:1)"],
        };
      });

    if (canaisAtivos.length === 0) {
      definirErroValidacao("Por favor, selecione ao menos um canal de distribuição.");
      return;
    }

    definirErroValidacao(null);
    aoEnviar({
      nomeCampanha,
      objetivo,
      publicoAlvo,
      mensagemGeral,
      condicoesOferta,
      canais: canaisAtivos,
      modoOperacao,
    });
  };

  const obterIconeCanal = (id: string) => {
    switch (id) {
      case "instagram":
        return <IconeInstagram />;
      case "ecommerce":
        return <ShoppingCart className="h-6 w-6 pointer-events-none" />;
      case "pdv":
        return <Store className="h-6 w-6 pointer-events-none" />;
      case "whatsapp":
        return <IconeWhatsApp />;
      default:
        return <MessageSquare className="h-6 w-6 pointer-events-none" />;
    }
  };

  const totalRedesSelecionadas = canais.filter((c) => c.selecionado).length;
  const contemTermoSensivel = /\b(cura|curar|milagre|milagroso|milagrosa|infalível|100%\s*garantido)\b/i.test(
    mensagemGeral
  );

  return (
    <div className="relative z-10 pointer-events-auto rounded-[2rem] border border-white/60 bg-white/80 backdrop-blur-xl p-8 sm:p-12 shadow-2xl">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Briefing da Campanha
            </h2>
          </div>
          <p className="mt-1 text-base text-slate-500">
            Defina as diretrizes ou escolha um modelo rápido abaixo para preenchimento instantâneo.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 self-start sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>{totalRedesSelecionadas} canal(is) selecionado(s)</span>
        </div>
      </div>

      {/* Barra de Modelos Rápidos */}
      <div className="mb-7 rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-2.5">
          Preenchimento Rápido (Templates Varejo):
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {MODELOS_RAPIDOS.map((modelo) => {
            const ativo = nomeCampanha === modelo.nomeCampanha;
            return (
              <button
                key={modelo.rotulo}
                type="button"
                onClick={() => {
                  definirNomeCampanha(modelo.nomeCampanha);
                  definirObjetivo(modelo.objetivo);
                  definirPublicoAlvo(modelo.publicoAlvo);
                  definirMensagemGeral(modelo.mensagemGeral);
                  definirErroValidacao(null);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  ativo
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {modelo.rotulo}
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          dispararEnvio();
        }}
        className="space-y-7"
      >
        <div>
          <label
            htmlFor="campo-nome-campanha"
            className="mb-2 block text-base font-bold text-slate-800"
          >
            Nome da Campanha
          </label>
          <input
            id="campo-nome-campanha"
            type="text"
            value={nomeCampanha}
            onChange={(e) => definirNomeCampanha(e.target.value)}
            required
            placeholder="Ex: Semana Especial da Mulher"
            className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base sm:text-lg text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="campo-objetivo"
              className="mb-2 flex items-center gap-2 text-base font-bold text-slate-800"
            >
              <Target className="h-4 w-4 text-blue-600" />
              Objetivo Estratégico
            </label>
            <select
              id="campo-objetivo"
              value={objetivo}
              onChange={(e) => definirObjetivo(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base sm:text-lg text-slate-900 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition cursor-pointer"
            >
              {OBJETIVOS_DISPONIVEIS.map((item) => (
                <option key={item} value={item} className="text-slate-900 py-2">
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="campo-publico-alvo"
              className="mb-2 flex items-center gap-2 text-base font-bold text-slate-800"
            >
              <Users className="h-4 w-4 text-blue-600" />
              Público-Alvo
            </label>
            <input
              id="campo-publico-alvo"
              type="text"
              value={publicoAlvo}
              onChange={(e) => definirPublicoAlvo(e.target.value)}
              required
              placeholder="Ex: Clientes de 25 a 50 anos..."
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base sm:text-lg text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="campo-mensagem-central"
              className="flex items-center gap-2 text-base font-bold text-slate-800"
            >
              <MessageSquare className="h-4 w-4 text-blue-600" />
              Mensagem Central
            </label>
            <span className="text-xs text-slate-400">
              {mensagemGeral.length}/1200 caracteres
            </span>
          </div>
          <textarea
            id="campo-mensagem-central"
            rows={4}
            value={mensagemGeral}
            onChange={(e) => definirMensagemGeral(e.target.value)}
            required
            placeholder="Descreva a mensagem principal e chamada da oferta..."
            className="w-full rounded-xl border border-slate-300 bg-white p-4 text-base sm:text-lg text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-100 transition leading-relaxed"
          />

          {/* Indicador Ergonômico de Conformidade em Tempo Real */}
          <div className="mt-2 flex items-center justify-between text-xs sm:text-sm">
            {contemTermoSensivel ? (
              <span className="flex items-center gap-1.5 font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                Termo sensível detectado: o Guardião de Marca fará a adequação sanitária automática (RDC 96).
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                Vocabulário alinhado às diretrizes preventivas da ANVISA.
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="mb-2.5 block text-sm font-bold uppercase tracking-wider text-slate-200">
            Condições da Oferta
          </label>
          <input
            type="text"
            value={condicoesOferta}
            onChange={(e) => definirCondicoesOferta(e.target.value)}
            maxLength={180}
            placeholder="Ex: Válido até 30/11 ou enquanto durarem os estoques."
            className="w-full rounded-2xl border border-[#18375E] bg-[#08172E] px-5 py-3.5 text-base text-white placeholder:text-slate-400 transition-all duration-200 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40"
          />
          <span className="mt-1.5 block text-sm text-slate-400">
            Aparece na arte. Sem esse texto, peças com oferta seguem para a revisão com alerta.
          </span>
        </div>

        <div>
          <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="block text-base font-bold text-slate-800">
                Canais de Distribuição
              </span>
              <span className="text-sm text-slate-500">
                Selecione os canais e formatos desejados para a campanha.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => aoAlternarTodasRedes(true)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-600 transition cursor-pointer"
              >
                Selecionar Todos
              </button>
              <button
                type="button"
                onClick={() => aoAlternarTodasRedes(false)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:border-red-400 hover:text-red-600 transition cursor-pointer"
              >
                Desmarcar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {canais.map((rede) => {
              const formatosAtivos = rede.formatos.filter((f) => f.selecionado).length;

              return (
                <div
                  key={rede.id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    rede.selecionado
                      ? "border-blue-600 bg-blue-50/40 shadow-xs ring-1 ring-blue-500/20"
                      : "border-slate-200 bg-white opacity-70 hover:opacity-100"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => aoAlternarRede(rede.id)}
                    className="flex w-full items-center justify-between p-4 text-left transition-colors cursor-pointer select-none focus:outline-hidden"
                  >
                    <div className="flex items-center gap-3 pointer-events-none">
                      <div
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
                          rede.selecionado
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {rede.selecionado && <Check className="h-4 w-4 stroke-[3]" />}
                      </div>
                      <span
                        className={`${
                          rede.selecionado ? "text-blue-600" : "text-slate-400"
                        }`}
                      >
                        {obterIconeCanal(rede.id)}
                      </span>
                      <span className="text-base font-bold text-slate-900">
                        {rede.nome}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-md pointer-events-none ${
                        rede.selecionado
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {rede.selecionado ? `${formatosAtivos} ativo(s)` : "Inativo"}
                    </span>
                  </button>

                  {rede.selecionado && (
                    <div className="border-t border-slate-100 bg-white/80 p-4 space-y-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 pointer-events-none">
                        Formatos:
                      </span>
                      {rede.formatos.map((formato) => (
                        <button
                          key={formato.id}
                          type="button"
                          onClick={() => aoAlternarFormato(rede.id, formato.id)}
                          className={`flex w-full items-center justify-between rounded-xl p-2.5 text-left text-sm font-semibold transition-all cursor-pointer ${
                            formato.selecionado
                              ? "bg-white text-blue-700 border border-blue-200 shadow-2xs"
                              : "text-slate-600 hover:bg-slate-50 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-2 pointer-events-none">
                            {formato.selecionado ? (
                              <CheckSquare className="h-4 w-4 text-blue-600 shrink-0" />
                            ) : (
                              <Square className="h-4 w-4 text-slate-400 shrink-0" />
                            )}
                            <span>{formato.rotulo}</span>
                          </div>
                          {formato.selecionado && (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 block">
                Modo de Operação
              </span>
              <span className="text-sm text-slate-500">
                Nível de profundidade da validação regulatória
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "Flash", rotulo: "Flash", sub: "~2s • Rápido" },
              { id: "Padrao", rotulo: "Padrão", sub: "Recomendado" },
              { id: "Profundo", rotulo: "Multi-Agente", sub: "Auditoria Total" },
            ].map((m) => (
              <button
                type="button"
                key={m.id}
                aria-pressed={modoOperacao === m.id}
                onClick={() => definirModoOperacao(m.id)}
                className={`flex flex-col items-center justify-center rounded-xl px-4 py-2.5 text-sm sm:text-base font-bold transition cursor-pointer ${
                  modoOperacao === m.id
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{m.rotulo}</span>
                <span
                  className={`text-[11px] font-medium ${
                    modoOperacao === m.id ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {m.sub}
                </span>
              </button>
            ))}
          </div>
        </div>

        {erroValidacao && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-base font-semibold text-red-700">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <span>{erroValidacao}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={carregando}
          className="group relative flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] py-4 text-base sm:text-lg font-bold text-white shadow-md shadow-blue-500/20 transition disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {carregando ? (
            <div className="flex items-center gap-3 pointer-events-none">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              <span>Gerando Peças Criativas...</span>
            </div>
          ) : (
            <div className="flex items-center gap-3 pointer-events-none">
              <Rocket className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span>Iniciar Geração Criativa</span>
            </div>
          )}
        </button>
      </form>
    </div>
  );
};

export const BriefingForm = FormularioBriefing;
export type BriefingData = DadosBriefing;
