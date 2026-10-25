"use client";

import React from "react";
import {
  Search,
  HeartHandshake,
  Lightbulb,
  Palette,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Loader2,
  Activity,
} from "lucide-react";

export type EstadoEtapa = "concluido" | "em_progresso" | "pendente";

export interface EtapaMotor {
  id: number;
  nome: string;
  descricaoFuncao: string;
  icone: React.ReactNode;
  estado: EstadoEtapa;
  duracao?: string;
}

export interface PropriedadesStatusMotor {
  etapaAtual?: number;
  emExecucao?: boolean;
}

export const StatusMotor: React.FC<PropriedadesStatusMotor> = ({
  etapaAtual = 0,
  emExecucao = false,
}) => {
  const etapas: EtapaMotor[] = [
    {
      id: 1,
      nome: "Análise de Dados de Clientes",
      descricaoFuncao: "Mapeamento de preferências, histórico de compras do programa de benefícios e tendências do varejo.",
      icone: <Search className="h-5 w-5" />,
      estado:
        etapaAtual > 1
          ? "concluido"
          : etapaAtual === 1 && emExecucao
          ? "em_progresso"
          : etapaAtual >= 1
          ? "concluido"
          : "pendente",
      duracao: "0.8s",
    },
    {
      id: 2,
      nome: "Auditoria de Conteúdo & Sentimento",
      descricaoFuncao: "Avaliação do tom de comunicação, empatia e clareza da mensagem ao consumidor.",
      icone: <HeartHandshake className="h-5 w-5" />,
      estado:
        etapaAtual > 2
          ? "concluido"
          : etapaAtual === 2 && emExecucao
          ? "em_progresso"
          : etapaAtual >= 2
          ? "concluido"
          : "pendente",
      duracao: "1.1s",
    },
    {
      id: 3,
      nome: "Planejador de Campanhas",
      descricaoFuncao: "Estruturação de títulos de alto impacto, chamadas de ação e mensagens de valor.",
      icone: <Lightbulb className="h-5 w-5" />,
      estado:
        etapaAtual > 3
          ? "concluido"
          : etapaAtual === 3 && emExecucao
          ? "em_progresso"
          : etapaAtual >= 3
          ? "concluido"
          : "pendente",
      duracao: "1.4s",
    },
    {
      id: 4,
      nome: "Sintetizador Visual",
      descricaoFuncao: "Composição gráfica e renderização dos criativos nos formatos solicitados.",
      icone: <Palette className="h-5 w-5" />,
      estado:
        etapaAtual > 4
          ? "concluido"
          : etapaAtual === 4 && emExecucao
          ? "em_progresso"
          : etapaAtual >= 4
          ? "concluido"
          : "pendente",
      duracao: "2.1s",
    },
    {
      id: 5,
      nome: "Guardião de Marca",
      descricaoFuncao: "Verificação rigorosa de normas regulatórias do setor e integridade da identidade visual.",
      icone: <ShieldCheck className="h-5 w-5" />,
      estado:
        etapaAtual >= 5 && !emExecucao
          ? "concluido"
          : etapaAtual === 5 && emExecucao
          ? "em_progresso"
          : "pendente",
      duracao: "0.7s",
    },
  ];

  const porcentagemProgresso =
    etapaAtual === 0
      ? 0
      : etapaAtual === 5 && !emExecucao
      ? 100
      : Math.min(Math.round(((etapaAtual - 1 + (emExecucao ? 0.5 : 1)) / 5) * 100), 95);

  return (
    <div className="rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#18375E] pb-5">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all duration-300 ${
              emExecucao
                ? "bg-[#C5111E] shadow-lg shadow-[#C5111E]/30"
                : "bg-[#18375E]"
            }`}
          >
            {emExecucao ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Activity className="h-6 w-6 text-slate-200" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2.5">
              Progresso do Motor de Criação
              {emExecucao && (
                <span className="inline-flex items-center rounded-full bg-[#C5111E]/20 px-3 py-1 text-xs font-bold text-[#E83D48]">
                  Em Execução
                </span>
              )}
              {etapaAtual >= 5 && !emExecucao && (
                <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400">
                  Concluído
                </span>
              )}
            </h3>
            <p className="text-sm text-slate-300">
              Acompanhamento em tempo real da orquestração dos módulos criativos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-300">Status Geral:</span>
          <span className="rounded-xl border border-[#18375E] bg-[#08172E] px-4 py-1.5 font-mono text-sm font-bold text-emerald-400">
            {porcentagemProgresso}%
          </span>
        </div>
      </div>

      <div className="mt-6">
        <div className="h-3 w-full overflow-hidden rounded-full bg-[#08172E]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C5111E] to-[#E83D48] transition-all duration-500"
            style={{ width: `${porcentagemProgresso}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-5">
        {etapas.map((etapa) => {
          const estaConcluido = etapa.estado === "concluido";
          const estaAtivo = etapa.estado === "em_progresso";

          return (
            <div
              key={etapa.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 ${
                estaAtivo
                  ? "border-[#C5111E] bg-[#C5111E]/15 shadow-md shadow-[#C5111E]/20"
                  : estaConcluido
                  ? "border-[#18375E] bg-[#0A1B33]/90"
                  : "border-[#122744] bg-[#08172E]/60 opacity-65"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold ${
                      estaAtivo
                        ? "bg-[#C5111E] text-white animate-pulse"
                        : estaConcluido
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-[#18375E] text-slate-300"
                    }`}
                  >
                    {etapa.icone}
                  </div>

                  <span className="text-xs font-mono font-semibold">
                    {estaConcluido ? (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {etapa.duracao}
                      </span>
                    ) : estaAtivo ? (
                      <span className="flex items-center gap-1 text-[#E83D48]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Ativo
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        Fila
                      </span>
                    )}
                  </span>
                </div>

                <div className="mt-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Módulo 0{etapa.id}
                  </span>
                  <h4 className="text-sm font-bold text-white line-clamp-1 mt-0.5">
                    {etapa.nome}
                  </h4>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-2">
                    {etapa.descricaoFuncao}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const EngineStatus = StatusMotor;
