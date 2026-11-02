"use client";

import { DadosBriefing, FormularioBriefing } from "@/components/BriefingForm";
import {
  GaleriaCriativos,
  ResultadoOrquestracao,
} from "@/components/CreativeGallery";
import { StatusMotor } from "@/components/EngineStatus";
import { Cabecalho } from "@/components/Header";
import { AlertTriangle, ArrowDown, CheckCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const enderecoApi = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function PaginaEstudio() {
  const [conectado, definirConectado] = useState<boolean>(true);
  const [emExecucao, definirEmExecucao] = useState<boolean>(false);
  const [etapaAtual, definirEtapaAtual] = useState<number>(0);
  const [geracaoConcluida, definirGeracaoConcluida] = useState<boolean>(false);
  const [ultimoBriefing, definirUltimoBriefing] =
    useState<DadosBriefing | null>(null);
  const [resultadoOrquestracao, definirResultadoOrquestracao] =
    useState<ResultadoOrquestracao | null>(null);
  const [erroRequisicao, definirErroRequisicao] = useState<string | null>(null);

  const secaoStatusRef = useRef<HTMLDivElement | null>(null);
  const secaoGaleriaRef = useRef<HTMLDivElement | null>(null);
  const temporizadoresRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const verificarServidor = async () => {
      try {
        const resposta = await fetch(`${enderecoApi}/health`, {
          cache: "no-store",
        });
        definirConectado(resposta.ok);
      } catch {
        definirConectado(false);
      }
    };
    verificarServidor();

    return () => {
      temporizadoresRef.current.forEach(clearTimeout);
    };
  }, []);

  const tratarEnvioBriefing = async (dados: DadosBriefing) => {
    temporizadoresRef.current.forEach(clearTimeout);
    temporizadoresRef.current = [];

    definirErroRequisicao(null);
    definirUltimoBriefing(dados);
    definirResultadoOrquestracao(null);
    definirEmExecucao(true);
    definirGeracaoConcluida(false);
    definirEtapaAtual(1);

    const scrollStatus = setTimeout(() => {
      secaoStatusRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
    temporizadoresRef.current.push(scrollStatus);

    const temporizador1 = setTimeout(() => definirEtapaAtual(2), 600);
    const temporizador2 = setTimeout(() => definirEtapaAtual(3), 1200);
    const temporizador3 = setTimeout(() => definirEtapaAtual(4), 1800);
    temporizadoresRef.current.push(temporizador1, temporizador2, temporizador3);

    try {
      const resposta = await fetch(`${enderecoApi}/api/v1/campanhas/gerar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
      });

      if (!resposta.ok) {
        let mensagemErro =
          "Não foi possível processar a campanha neste momento.";
        let corpoErro: { detail?: unknown } | null = null;
        try {
          corpoErro = (await resposta.json()) as { detail?: unknown };
          if (
            typeof corpoErro?.detail === "string" &&
            corpoErro.detail.trim()
          ) {
            mensagemErro = corpoErro.detail;
          }
        } catch {
          mensagemErro =
            "O servidor retornou uma resposta inválida. Tente novamente.";
        }
        throw new Error(mensagemErro);
      }

      const dadosOrquestrados: ResultadoOrquestracao = await resposta.json();
      definirResultadoOrquestracao(dadosOrquestrados);
      definirConectado(true);

      definirEtapaAtual(5);
      definirEmExecucao(false);
      definirGeracaoConcluida(true);

      const scrollGaleria = setTimeout(() => {
        secaoGaleriaRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 200);
      temporizadoresRef.current.push(scrollGaleria);
    } catch (erroCapturado: unknown) {
      temporizadoresRef.current.forEach(clearTimeout);
      temporizadoresRef.current = [];

      definirEmExecucao(false);
      definirEtapaAtual(0);
      definirGeracaoConcluida(false);

      const mensagemErro =
        erroCapturado instanceof Error
          ? erroCapturado.message
          : String(erroCapturado);

      const falhaDeRede =
        erroCapturado instanceof TypeError ||
        /failed to fetch|networkerror|load failed|network request failed/i.test(
          mensagemErro,
        );
      const mensagemFinal = falhaDeRede
        ? `Não foi possível conectar ao servidor de campanhas (${enderecoApi}). Verifique sua conexão e tente novamente.`
        : mensagemErro || "Ocorreu uma falha inesperada. Tente novamente.";

      definirConectado(false);
      definirErroRequisicao(mensagemFinal);
    }
  };

  return (
    <div className="min-h-screen bg-[#08172E] text-[#F1F5F9]">
      <Cabecalho conectado={conectado} />

      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 space-y-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#18375E] bg-gradient-to-r from-[#0D213A] via-[#091D33] to-[#0D213A] p-8 shadow-2xl">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#C5111E]/10 blur-3xl" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-2.5 w-2.5 rounded-full bg-[#C5111E]" />
                <span className="text-sm font-bold uppercase tracking-wider text-[#E83D48]">
                  Estúdio de Criação de Campanhas • Ecossistema Multicanal
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Crie e Adapte Criativos Multicanal de Varejo
              </h1>
              <p className="mt-2 text-base text-slate-300 max-w-3xl leading-relaxed">
                Preencha o briefing da campanha, selecione os canais desejados e
                acompanhe a geração assistida por agentes especializados em
                tempo real integrada à API FastAPI.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] px-5 py-3 text-right shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-400">
                  Ambiente
                </span>
                <p className="text-base font-bold text-white mt-0.5">
                  {conectado ? "API Conectada" : "Servidor Local"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {erroRequisicao && (
          <div className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-5 text-rose-200 shadow-xl flex items-start gap-3.5 animate-fadeIn">
            <AlertTriangle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-white">
                Falha na Orquestração da Campanha
              </h4>
              <p className="text-sm text-rose-200 leading-relaxed">
                {erroRequisicao}
              </p>
            </div>
          </div>
        )}

        <section className="relative z-10">
          <FormularioBriefing
            aoEnviar={tratarEnvioBriefing}
            carregando={emExecucao}
          />
        </section>

        {(emExecucao || etapaAtual > 0) && (
          <div ref={secaoStatusRef} className="scroll-mt-24">
            <section className="space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2.5 px-2">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Status da Execução dos Agentes em Tempo Real
                </span>
                <ArrowDown className="h-4 w-4 text-[#C5111E]" />
              </div>

              <StatusMotor etapaAtual={etapaAtual} emExecucao={emExecucao} />
            </section>
          </div>
        )}

        {(geracaoConcluida || emExecucao) && (
          <div ref={secaoGaleriaRef} className="scroll-mt-24">
            <section className="space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2.5 px-2">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  {emExecucao
                    ? "Orquestração e Renderização Visual em Andamento..."
                    : "Resultados Finais Gerados pelos Agentes Especializados"}
                </span>
                {emExecucao ? (
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                  </span>
                ) : (
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                )}
              </div>

              <GaleriaCriativos
                briefing={ultimoBriefing}
                resultadoOrquestracao={resultadoOrquestracao}
                carregando={emExecucao}
              />
            </section>
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-[#18375E] bg-[#061226] py-8 text-center text-sm text-slate-400">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>
            © 2026 <strong>Retail Creative Engine</strong>. Todos os direitos
            reservados.
          </span>
          <span className="text-sm text-slate-300 font-medium">
            Estúdio Criativo Integrado • Orquestração com FastAPI e
            Multi-Agentes
          </span>
        </div>
      </footer>
    </div>
  );
}
