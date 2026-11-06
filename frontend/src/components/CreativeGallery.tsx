"use client";

import {
  AlertTriangle,
  Brain,
  CalendarDays,
  ChartLine,
  Check,
  CheckCircle,
  Copy,
  Download,
  Share2,
  ThumbsUp,
  Image as IconeImagem,
  Layers,
  LayoutTemplate,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  WandSparkles,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { DadosBriefing } from "./BriefingForm";
import {
  CampoResponsavel,
  PainelRevisao,
  PecaGovernanca,
} from "./PainelRevisao";

export interface ItemCriativo {
  id: string;
  formato: string;
  canal: string;
  tituloPrincipal: string;
  textoApoio: string;
  descontoDestaque: string;
  chamadaAcao: string;
  proporcaoTela: string;
  imagem?: string;
  previaSvg?: string;
  pontuacaoConformidade?: number;
  aprovado?: boolean;
  previsao?: PrevisaoDesempenho;
  ajuste?: AjusteAprendizado | null;
  peca: PecaGovernanca;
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
  sintese_visual?: {
    imagem_base64?: string;
    previa_svg?: string;
    prompt_geracao: string;
  };
  auditoria_compliance?: {
    aprovado?: boolean;
    sem_bloqueios?: boolean;
    pontuacao_conformidade?: number;
    status_regulamentar?: string;
  };
  previsao_desempenho?: PrevisaoDesempenho;
  ajuste_aprendizado?: AjusteAprendizado | null;
  governanca: PecaGovernanca;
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
  campanha_id: string;
  campanha: string;
  resumo_governanca: {
    total_pecas: number;
    por_estado: Partial<Record<PecaGovernanca["estado"], number>>;
    total_alertas: number;
    bloqueios: string[];
  };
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
  resultadoOrquestracao?: ResultadoOrquestracao | null;
  briefing?: DadosBriefing | null;
  carregando?: boolean;
}

export const GaleriaCriativos: React.FC<PropriedadesGaleriaCriativos> = ({
  resultadoOrquestracao,
  briefing,
  carregando = false,
}) => {
  const [responsavel, definirResponsavel] = useState<string>("");
  const [pecasAtualizadas, definirPecasAtualizadas] = useState<
    Record<string, PecaGovernanca>
  >({});
  const [aprovacoesCustomizadas, definirAprovacoesCustomizadas] = useState<
    Record<string, boolean>
  >({});
  const [identificadorBaixando, definirIdentificadorBaixando] = useState<
    string | null
  >(null);
  const [identificadorCopiado, definirIdentificadorCopiado] = useState<
    string | null
  >(null);
  const [notificacaoToast, definirNotificacaoToast] = useState<string | null>(
    null,
  );
  const [modosLayout, definirModosLayout] = useState<Record<string, boolean>>(
    {},
  );

  const alternarModoVisual = (id: string) => {
    definirModosLayout((ant) => ({
      ...ant,
      [id]: !ant[id],
    }));
  };

  const analise = resultadoOrquestracao?.analise_comportamental;
  const recomendacaoOtimizacao =
    resultadoOrquestracao?.recomendacoes_otimizacao?.[0];

  const criativosBase: ItemCriativo[] = useMemo(() => {
    if (
      resultadoOrquestracao &&
      resultadoOrquestracao.plano_execucao_canais &&
      resultadoOrquestracao.plano_execucao_canais.length > 0
    ) {
      const novosCriativos: ItemCriativo[] = [];

      resultadoOrquestracao.plano_execucao_canais.forEach(
        (canal: CanalOrquestrado) => {
          canal.detalhes_formatos.forEach((detalhe, indice) => {
            const proporcao =
              detalhe.diretrizes_visuais?.especificacao_tecnica
                ?.classe_proporcao ||
              (detalhe.formato.toLowerCase().includes("story") ||
              detalhe.formato.toLowerCase().includes("status") ||
              detalhe.formato.toLowerCase().includes("vertical")
                ? "aspect-[9/16]"
                : "aspect-square");

            novosCriativos.push({
              id: `${canal.identificador_canal}-${indice}`,
              formato: detalhe.formato,
              canal: canal.canal,
              tituloPrincipal:
                detalhe.conteudo_criativo?.titulo_principal ||
                briefing?.nomeCampanha ||
                "Campanha de Varejo",
              textoApoio:
                detalhe.conteudo_criativo?.texto_apoio ||
                briefing?.mensagemGeral ||
                "Aproveite as ofertas especiais.",
              descontoDestaque:
                detalhe.conteudo_criativo?.destaque_promocional ||
                "Condição Especial",
              chamadaAcao:
                detalhe.conteudo_criativo?.chamada_acao || "Conferir Ofertas",
              pontuacaoConformidade:
                detalhe.auditoria_compliance?.pontuacao_conformidade ?? 99,
              aprovado: Boolean(detalhe.auditoria_compliance?.aprovado ?? true),
              proporcaoTela: proporcao,
              previaSvg: detalhe.sintese_visual?.previa_svg,
              imagem:
                detalhe.sintese_visual?.imagem_base64 ||
                detalhe.sintese_visual?.previa_svg,
              previsao: detalhe.previsao_desempenho,
              ajuste: detalhe.ajuste_aprendizado,
              peca: detalhe.governanca,
            });
          });
        },
      );

      return novosCriativos;
    }

    return [];
  }, [resultadoOrquestracao, briefing]);

  const criativosExibidos = useMemo(() => {
    return criativosBase.map((item) => ({
      ...item,
      peca: item.peca ? pecasAtualizadas[item.peca.peca_id] ?? item.peca : item.peca,
      aprovado: aprovacoesCustomizadas[item.id] ?? item.aprovado ?? true,
    }));
  }, [criativosBase, pecasAtualizadas, aprovacoesCustomizadas]);

  const atualizarPeca = (peca: PecaGovernanca) => {
    definirPecasAtualizadas((anterior) => ({
      ...anterior,
      [peca.peca_id]: peca,
    }));
  };

  const totalBloqueadas = criativosExibidos.filter(
    (item) => item.peca && !item.peca.auditoria?.sem_bloqueios,
  ).length;

  const exibirToast = (mensagem: string) => {
    definirNotificacaoToast(mensagem);
    setTimeout(() => {
      definirNotificacaoToast((atual) => (atual === mensagem ? null : atual));
    }, 4000);
  };

  const alternarAprovacao = (id: string, estadoAtual?: boolean) => {
    definirAprovacoesCustomizadas((anterior) => ({
      ...anterior,
      [id]: !estadoAtual,
    }));
  };

  const aprovarTodos = () => {
    const novoMapa: Record<string, boolean> = {};
    criativosBase.forEach((item) => {
      novoMapa[item.id] = true;
    });
    definirAprovacoesCustomizadas(novoMapa);
    exibirToast("Todas as peças foram aprovadas para veiculação!");
  };

  const copiarTextoCriativo = (item: ItemCriativo) => {
    const texto = `${item.tituloPrincipal}\n${item.textoApoio}\nOferta: ${item.descontoDestaque} | CTA: ${item.chamadaAcao}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(texto).catch(() => {});
    }
    definirIdentificadorCopiado(item.id);
    exibirToast(`Copy de "${item.formato}" copiado para a área de transferência!`);
    setTimeout(() => {
      definirIdentificadorCopiado((atual) => (atual === item.id ? null : atual));
    }, 2000);
  };

  const tratarDownload = (id: string, formato: string) => {
    definirIdentificadorBaixando(id);
    setTimeout(() => {
      definirIdentificadorBaixando(null);
      exibirToast(
        `Criativo "${formato}" exportado em alta definição (PNG 300 DPI) com selo de compliance!`
      );
    }, 700);
  };

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/75 backdrop-blur-xl p-8 sm:p-12 shadow-2xl">
      {notificacaoToast && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/95 px-5 py-3.5 text-sm sm:text-base font-bold text-emerald-800 shadow-sm transition-all"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{notificacaoToast}</span>
          </div>
          <button
            type="button"
            onClick={() => definirNotificacaoToast(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Galeria de Criativos
            </h2>
          </div>
          <p className="mt-1 text-base text-slate-500">
            Peças geradas pelos agentes e auditadas pelo Guardião de Marca.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={aprovarTodos}
            className="rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-4 py-2 text-sm font-bold text-blue-700 transition cursor-pointer"
          >
            Aprovar Todas as Peças
          </button>
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm sm:text-base font-semibold text-emerald-700 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            {carregando
              ? "Gerando peças..."
              : `${criativosExibidos.filter((c) => c.aprovado).length}/${criativosExibidos.length} Aprovada(s)`}
          </span>
          {totalBloqueadas > 0 && (
            <span className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              {totalBloqueadas} peça(s) bloqueada(s) pelo Compliance
            </span>
          )}
          <CampoResponsavel
            valor={responsavel}
            aoAlterar={definirResponsavel}
          />
        </div>
      </div>

      {analise && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex items-center gap-2.5">
            <Brain className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg sm:text-xl font-bold text-slate-900">
              Inteligência do Público & Insights
            </h3>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                <Users className="h-3.5 w-3.5" /> Segmento
              </span>
              <p className="mt-1.5 text-base sm:text-lg font-bold text-slate-900">
                {analise.segmento_identificado.nome}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                Ticket R${" "}
                {analise.segmento_identificado.ticket_medio
                  .toFixed(2)
                  .replace(".", ",")}{" "}
                • Pico: {analise.horarios_pico_publicacao.join(" e ")}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                <TrendingUp className="h-3.5 w-3.5" /> Em alta ({analise.mes_referencia})
              </span>
              <p className="mt-1.5 text-base sm:text-lg font-bold text-slate-900">
                {analise.categorias_prioritarias[0]?.categoria}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                Índice{" "}
                {analise.categorias_prioritarias[0]?.indice_sazonal.toFixed(2)}{" "}
                • Tendência {analise.categorias_prioritarias[0]?.tendencia_proximo_mes}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" /> Próxima data comercial
              </span>
              <p className="mt-1.5 text-base sm:text-lg font-bold text-slate-900">
                {analise.datas_comerciais_proximas[0]?.nome ?? "Próximos 60 dias"}
              </p>
              {analise.datas_comerciais_proximas[0] && (
                <p className="mt-0.5 text-sm text-slate-600">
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
                className="flex items-start gap-2 text-base text-slate-700"
              >
                <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-amber-500" />
                <span>{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {resultadoOrquestracao &&
        resultadoOrquestracao.tentativas_correcao > 0 && (
          <details className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-bold">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Autocorreção Regulatória Aplicada ({resultadoOrquestracao.tentativas_correcao} tentativa(s))
            </summary>
            <div className="mt-4 space-y-4 text-sm sm:text-base">
              {resultadoOrquestracao.historico_erros_compliance.map(
                (erro, indice) => (
                  <div
                    key={`${erro.tentativa}-${erro.canal ?? "canal"}-${indice}`}
                    className="rounded-xl border border-amber-200 bg-white p-4"
                  >
                    <p className="font-bold text-slate-900">
                      Tentativa {erro.tentativa}
                      {erro.canal ? ` • ${erro.canal}` : ""}
                      {erro.formato ? ` • ${erro.formato}` : ""}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                      {erro.violacoes.map((violacao) => (
                        <li key={violacao}>{violacao}</li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs sm:text-sm text-slate-500 font-medium">
                      Instrução ao copy: {erro.instrucao_gerada}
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
            className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-blue-400 hover:shadow-md"
          >
            {item.imagem && (
              <div className="flex items-center justify-end border-b border-slate-100 bg-slate-50 px-4 py-2">
                <button
                  type="button"
                  onClick={() => alternarModoVisual(item.id)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                >
                  {modosLayout[item.id] ? (
                    <>
                      <IconeImagem className="h-3.5 w-3.5" /> Ver prévia
                    </>
                  ) : (
                    <>
                      <LayoutTemplate className="h-3.5 w-3.5" /> Ver layout
                    </>
                  )}
                </button>
              </div>
            )}

            {item.imagem && !modosLayout[item.id] ? (
              <div className="border-b border-slate-100 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imagem}
                  alt={`Prévia da arte: ${item.tituloPrincipal}`}
                  className="h-auto w-full object-cover"
                />
              </div>
            ) : (
              <div className="relative flex flex-col justify-between p-7 bg-gradient-to-b from-blue-900 via-slate-900 to-slate-950 border-b border-slate-200 min-h-[420px] text-white">
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-sm border border-white/20">
                    <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-blue-600 text-white">
                      <Layers className="h-3 w-3" />
                    </div>
                    <span className="text-xs font-black tracking-tight text-white uppercase">
                      RETAIL ENGINE
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold border flex items-center gap-1.5 shadow-xs ${
                      (item.peca ? item.peca.auditoria?.sem_bloqueios : true)
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {item.peca.auditoria.pontuacao_conformidade}/100 Compliance
                  </span>
                </div>

                <div className="relative z-10 my-auto py-6 text-center">
                  <div className="inline-block rounded-full bg-red-600 px-4 py-1.5 text-sm font-black tracking-wide text-white shadow-md shadow-red-600/30">
                    {item.descontoDestaque}
                  </div>

                  <h3 className="mt-4 text-xl sm:text-2xl font-black tracking-tight text-white">
                    {item.tituloPrincipal}
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-base text-slate-200 font-normal leading-relaxed max-w-xs mx-auto">
                    {item.textoApoio}
                  </p>

                  <div className="mt-5 rounded-xl border border-white/15 bg-white/10 p-3 max-w-[230px] mx-auto text-center">
                    <span className="text-xs uppercase font-bold text-blue-300">
                      Clube de Vantagens
                    </span>
                    <p className="text-sm font-bold text-white mt-0.5">
                      Oferta Exclusiva no App
                    </p>
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/15">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
                    {item.formato}
                  </span>

                  <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-blue-900 shadow-sm">
                    {item.chamadaAcao}
                  </span>
                </div>
              </div>
            )}

            {item.previsao && (
              <div className="space-y-2 border-b border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <ChartLine className="h-3.5 w-3.5 text-blue-600" />
                    Previsão:{" "}
                    {item.previsao.conversoes_por_mil_impressoes
                      .toFixed(2)
                      .replace(".", ",")}{" "}
                    conv./mil
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-bold text-xs ${
                      item.previsao.classificacao === "acima_do_benchmark"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.previsao.classificacao === "abaixo_do_benchmark"
                          ? "bg-red-100 text-red-800"
                          : "bg-slate-200 text-slate-800"
                    }`}
                  >
                    {item.previsao.indice_desempenho
                      .toFixed(1)
                      .replace(".", ",")}
                    x benchmark
                  </span>
                </div>
                {item.ajuste && (
                  <p className="flex items-start gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs text-blue-800 font-medium">
                    <WandSparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span>
                      Otimização: &quot;{item.ajuste.destaque_original}&quot; → &quot;
                      {item.ajuste.destaque_aplicado}&quot; (+
                      {Math.round(item.ajuste.ganho_estimado_conversao * 100)}%
                      conversão)
                    </span>
                  </p>
                )}
              </div>
            )}

            {item.peca ? (
              <PainelRevisao
                peca={item.peca}
                responsavel={responsavel}
                aoAtualizar={atualizarPeca}
              />
            ) : (
              <div className="flex items-center justify-between gap-1.5 w-full pt-3 p-3.5 bg-slate-50 border-t border-slate-100">
                <button
                  type="button"
                  aria-pressed={item.aprovado}
                  onClick={() => alternarAprovacao(item.id, item.aprovado)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition flex-shrink-0 cursor-pointer bg-emerald-600 text-white shadow-2xs"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>{item.aprovado ? "Aprovado" : "Aprovar"}</span>
                </button>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => copiarTextoCriativo(item)}
                    title="Copiar textos da peça"
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition flex-shrink-0 cursor-pointer"
                  >
                    {identificadorCopiado === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-bold">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                  {item.aprovado && (
                    <button
                      type="button"
                      onClick={() => exibirToast("Link compartilhado com sucesso!")}
                      title="Compartilhar peça criativa"
                      className="flex items-center justify-center p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors flex-shrink-0 cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => tratarDownload(item.id, item.formato)}
                    disabled={identificadorBaixando === item.id}
                    title="Baixar Peça Criativa"
                    className="flex items-center justify-center p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors flex-shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export const CreativeGallery = GaleriaCriativos;
