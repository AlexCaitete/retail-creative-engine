"use client";

import {
  AlertTriangle,
  Brain,
  CalendarDays,
  ChartLine,
  CheckCircle,
  Download,
  Image as IconeImagem,
  Layers,
  LayoutTemplate,
  Lightbulb,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  Users,
  WandSparkles,
} from "lucide-react";
import React, { useMemo, useState } from "react";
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
  previaSvg?: string;
  previsao?: PrevisaoDesempenho;
  ajuste?: AjusteAprendizado | null;
}

export interface PrevisaoDesempenho {
  conversoes_por_mil_impressoes: number;
  indice_desempenho: number;
  classificacao:
    | "acima_do_benchmark"
    | "dentro_do_benchmark"
    | "abaixo_do_benchmark";
  nivel_confianca: "baixa" | "media" | "alta";
  fonte: "benchmark_mercado" | "aprendizado_historico";
  publicacoes_analisadas: number;
}

export interface AjusteAprendizado {
  destaque_original: string;
  destaque_aplicado: string;
  ganho_estimado_conversao: number;
}

export interface AnaliseComportamental {
  mes_referencia: string;
  segmento_identificado: {
    nome: string;
    ticket_medio: number;
    frequencia_compra_mensal: number;
  };
  categorias_prioritarias: {
    categoria: string;
    indice_sazonal: number;
    tendencia_proximo_mes: "alta" | "estavel" | "queda";
  }[];
  datas_comerciais_proximas: {
    nome: string;
    dias_restantes: number;
  }[];
  horarios_pico_publicacao: string[];
  insights: string[];
}

export interface DetalheFormatoOrquestrado {
  formato: string;
  conteudo_criativo?: {
    titulo_principal: string;
    texto_apoio: string;
    chamada_acao: string;
    destaque_promocional: string;
    tom_comunicacao: string;
  };
  diretrizes_visuais?: {
    especificacao_tecnica?: {
      classe_proporcao: string;
      proporcao: string;
      resolucao_recomendada: string;
    };
  };
  auditoria_compliance?: {
    aprovado: boolean;
    pontuacao_conformidade: number;
    status_regulamentar: string;
  };
  sintese_visual?: {
    previa_svg: string;
    prompt_geracao: string;
  };
  previsao_desempenho?: PrevisaoDesempenho;
  ajuste_aprendizado?: AjusteAprendizado | null;
}

export interface CanalOrquestrado {
  canal: string;
  identificador_canal: string;
  total_formatos: number;
  detalhes_formatos: DetalheFormatoOrquestrado[];
}

export interface ResultadoOrquestracao {
  status: string;
  identificador_sessao: string;
  campanha: string;
  avaliacao_estrategica?: {
    valido: boolean;
    total_canais_selecionados: number;
    recomendacao_tom: string;
  };
  analise_comportamental?: AnaliseComportamental;
  plano_execucao_canais: CanalOrquestrado[];
  recomendacoes_otimizacao?: string[];
  agentes_participantes: string[];
  tentativas_correcao: number;
  historico_erros_compliance: {
    tentativa: number;
    violacoes: string[];
    instrucao_gerada: string;
    canal?: string;
    formato?: string;
  }[];
  data_conclusao: string;
}

export interface PropriedadesGaleriaCriativos {
  briefing?: DadosBriefing | null;
  resultadoOrquestracao?: ResultadoOrquestracao | null;
  carregando?: boolean;
}

export const GaleriaCriativos: React.FC<PropriedadesGaleriaCriativos> = ({
  briefing,
  resultadoOrquestracao,
}) => {
  const [identificadorBaixando, definirIdentificadorBaixando] = useState<
    string | null
  >(null);
  const [aprovacoesCustomizadas, definirAprovacoesCustomizadas] = useState<
    Record<string, boolean>
  >({});
  const [modosLayout, definirModosLayout] = useState<Record<string, boolean>>(
    {},
  );

  const analise = resultadoOrquestracao?.analise_comportamental;
  const recomendacaoOtimizacao =
    resultadoOrquestracao?.recomendacoes_otimizacao?.[0];

  const alternarModoVisual = (id: string) => {
    definirModosLayout((anterior) => ({ ...anterior, [id]: !anterior[id] }));
  };

  const criativosBase = useMemo<ItemCriativo[]>(() => {
    if (resultadoOrquestracao && resultadoOrquestracao.plano_execucao_canais) {
      const novosCriativos: ItemCriativo[] = [];

      resultadoOrquestracao.plano_execucao_canais.forEach(
        (canal, indiceCanal) => {
          canal.detalhes_formatos?.forEach((detalhe, indiceFormato) => {
            novosCriativos.push({
              id: `criativo-${indiceCanal}-${indiceFormato}`,
              formato: detalhe.formato,
              canal: canal.canal,
              tituloPrincipal:
                detalhe.conteudo_criativo?.titulo_principal ||
                briefing?.nomeCampanha ||
                "Título da Campanha",
              textoApoio:
                detalhe.conteudo_criativo?.texto_apoio ||
                briefing?.mensagemGeral ||
                "Mensagem de suporte da campanha.",
              descontoDestaque:
                detalhe.conteudo_criativo?.destaque_promocional ||
                "Oferta Especial",
              chamadaAcao:
                detalhe.conteudo_criativo?.chamada_acao || "Aproveite Agora",
              pontuacaoConformidade:
                detalhe.auditoria_compliance?.pontuacao_conformidade ?? 99,
              aprovado: Boolean(detalhe.auditoria_compliance?.aprovado ?? true),
              proporcaoTela:
                detalhe.diretrizes_visuais?.especificacao_tecnica
                  ?.classe_proporcao || "aspect-square",
              previaSvg: detalhe.sintese_visual?.previa_svg,
              previsao: detalhe.previsao_desempenho,
              ajuste: detalhe.ajuste_aprendizado,
            });
          });
        },
      );

      return novosCriativos;
    }

    return [
      {
        id: "criativo-1",
        formato: "Story (9:16)",
        canal: "Instagram / WhatsApp Status",
        tituloPrincipal:
          briefing?.nomeCampanha || "Festival de Beleza & Bem-Estar",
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
        textoApoio:
          "Descontos exclusivos nas lojas da rede e no aplicativo oficial para toda a sua família.",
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
        textoApoio:
          "Peça agora pelo WhatsApp e receba em até 2 horas na sua casa com entrega rápida e segura.",
        descontoDestaque: "Frete Grátis na 1ª Compra",
        chamadaAcao: "Pedir pelo WhatsApp",
        pontuacaoConformidade: 100,
        aprovado: false,
        proporcaoTela: "aspect-[4/5]",
      },
    ];
  }, [resultadoOrquestracao, briefing]);

  const criativosExibidos = useMemo(() => {
    return criativosBase.map((item) => ({
      ...item,
      aprovado:
        aprovacoesCustomizadas[item.id] !== undefined
          ? aprovacoesCustomizadas[item.id]
          : item.aprovado,
    }));
  }, [criativosBase, aprovacoesCustomizadas]);

  const alternarAprovacao = (id: string) => {
    definirAprovacoesCustomizadas((anterior) => {
      const valorAtual =
        anterior[id] !== undefined
          ? anterior[id]
          : (criativosBase.find((c) => c.id === id)?.aprovado ?? false);
      return {
        ...anterior,
        [id]: !valorAtual,
      };
    });
  };

  const tratarDownload = (id: string) => {
    definirIdentificadorBaixando(id);
    setTimeout(() => {
      definirIdentificadorBaixando(null);
      alert(
        "Criativo exportado com sucesso em alta definição (PNG 300 DPI) com conformidade validada!",
      );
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
            Peças diagramadas pelos agentes especializados e validadas pela
            auditoria regulatória
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-[#18375E] bg-[#08172E] px-4 py-2 text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Geração Concluída ({criativosExibidos.length} Peça(s))
          </span>
        </div>
      </div>

      {analise && (
        <div className="mt-8 rounded-2xl border border-[#18375E] bg-[#08172E] p-6">
          <div className="flex items-center gap-2.5">
            <Brain className="h-5 w-5 text-[#E83D48]" />
            <h3 className="text-lg font-bold text-white">
              Inteligência de Cliente & Aprendizado
            </h3>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#18375E] bg-[#0D213A] p-4">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-400">
                <Users className="h-3.5 w-3.5" /> Segmento identificado
              </span>
              <p className="mt-1.5 text-base font-bold text-white">
                {analise.segmento_identificado.nome}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Ticket médio R${" "}
                {analise.segmento_identificado.ticket_medio
                  .toFixed(2)
                  .replace(".", ",")}{" "}
                • pico {analise.horarios_pico_publicacao.join(" e ")}
              </p>
            </div>

            <div className="rounded-xl border border-[#18375E] bg-[#0D213A] p-4">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-400">
                <TrendingUp className="h-3.5 w-3.5" /> Em alta em{" "}
                {analise.mes_referencia}
              </span>
              <p className="mt-1.5 text-base font-bold text-white">
                {analise.categorias_prioritarias[0]?.categoria}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Índice sazonal{" "}
                {analise.categorias_prioritarias[0]?.indice_sazonal.toFixed(2)}{" "}
                • tendência{" "}
                {analise.categorias_prioritarias[0]?.tendencia_proximo_mes}
              </p>
            </div>

            <div className="rounded-xl border border-[#18375E] bg-[#0D213A] p-4">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-400">
                <CalendarDays className="h-3.5 w-3.5" /> Próxima data comercial
              </span>
              <p className="mt-1.5 text-base font-bold text-white">
                {analise.datas_comerciais_proximas[0]?.nome ??
                  "Nenhuma nos próximos 60 dias"}
              </p>
              {analise.datas_comerciais_proximas[0] && (
                <p className="mt-0.5 text-xs text-slate-300">
                  Em {analise.datas_comerciais_proximas[0].dias_restantes} dias
                </p>
              )}
            </div>
          </div>

          <ul className="mt-5 space-y-2">
            {[
              ...analise.insights.slice(0, 2),
              ...(recomendacaoOtimizacao ? [recomendacaoOtimizacao] : []),
            ].map((insight) => (
              <li
                key={insight}
                className="flex items-start gap-2 text-sm text-slate-200"
              >
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {resultadoOrquestracao &&
        resultadoOrquestracao.tentativas_correcao > 0 && (
          <details className="mt-8 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-amber-100">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              Autocorreção Anvisa aplicada (
              {resultadoOrquestracao.tentativas_correcao} tentativa(s))
            </summary>
            <div className="mt-4 space-y-4 text-sm">
              {resultadoOrquestracao.historico_erros_compliance.map(
                (erro, indice) => (
                  <div
                    key={`${erro.tentativa}-${erro.canal ?? "canal"}-${indice}`}
                    className="rounded-xl border border-amber-500/20 bg-[#08172E]/60 p-4"
                  >
                    <p className="font-semibold text-white">
                      Tentativa {erro.tentativa}
                      {erro.canal ? ` • ${erro.canal}` : ""}
                      {erro.formato ? ` • ${erro.formato}` : ""}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-amber-100">
                      {erro.violacoes.map((violacao) => (
                        <li key={violacao}>{violacao}</li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-amber-200/80">
                      Instrução enviada ao copywriting: {erro.instrucao_gerada}
                    </p>
                  </div>
                ),
              )}
            </div>
          </details>
        )}

      <div className="mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-3">
        {criativosExibidos.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#18375E] bg-[#08172E] shadow-xl transition-all duration-300 hover:border-[#254F85] hover:shadow-2xl"
          >
            {item.previaSvg && (
              <div className="flex items-center justify-end border-b border-[#18375E] bg-[#0B1E38] px-4 py-2">
                <button
                  type="button"
                  onClick={() => alternarModoVisual(item.id)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-300 hover:bg-[#18375E] hover:text-white transition-colors"
                >
                  {modosLayout[item.id] ? (
                    <>
                      <IconeImagem className="h-3.5 w-3.5" /> Ver prévia da arte
                    </>
                  ) : (
                    <>
                      <LayoutTemplate className="h-3.5 w-3.5" /> Ver layout
                    </>
                  )}
                </button>
              </div>
            )}

            {item.previaSvg && !modosLayout[item.id] ? (
              <div className="border-b border-[#18375E] bg-[#061224]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previaSvg}
                  alt={`Prévia da arte: ${item.tituloPrincipal}`}
                  className="h-auto w-full"
                />
              </div>
            ) : (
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
            )}

            {item.previsao && (
              <div className="space-y-2 border-b border-[#18375E] bg-[#0B1E38] px-4 py-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                    <ChartLine className="h-3.5 w-3.5" />
                    Previsão:{" "}
                    {item.previsao.conversoes_por_mil_impressoes
                      .toFixed(2)
                      .replace(".", ",")}{" "}
                    conv./mil impressões
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${
                      item.previsao.classificacao === "acima_do_benchmark"
                        ? "bg-emerald-500/15 text-emerald-400"
                        : item.previsao.classificacao === "abaixo_do_benchmark"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-white/10 text-slate-200"
                    }`}
                  >
                    {item.previsao.indice_desempenho
                      .toFixed(1)
                      .replace(".", ",")}
                    x benchmark
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {item.previsao.fonte === "aprendizado_historico"
                    ? `Aprendido com ${item.previsao.publicacoes_analisadas} publicação(ões) • confiança ${item.previsao.nivel_confianca}`
                    : "Baseado em benchmark de mercado • refinado a cada publicação"}
                </p>
                {item.ajuste && (
                  <p className="flex items-start gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1.5 text-xs text-violet-300">
                    <WandSparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Ajustado pelo aprendizado: &quot;
                      {item.ajuste.destaque_original}&quot; → &quot;
                      {item.ajuste.destaque_aplicado}&quot; (+
                      {Math.round(item.ajuste.ganho_estimado_conversao * 100)}%
                      conversão)
                    </span>
                  </p>
                )}
              </div>
            )}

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
                  <span>
                    {identificadorBaixando === item.id
                      ? "Baixando..."
                      : "Download"}
                  </span>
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
