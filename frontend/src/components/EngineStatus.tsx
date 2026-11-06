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
      nome: "Dados de Clientes",
      descricaoFuncao: "Preferências e histórico de consumo do programa de fidelidade.",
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
      nome: "Auditoria & Sentimento",
      descricaoFuncao: "Avaliação do tom de comunicação, empatia e clareza.",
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
      nome: "Planejador de Copy",
      descricaoFuncao: "Formulação de títulos de impacto e chamadas para ação.",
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
      descricaoFuncao: "Composição gráfica e renderização nos formatos escolhidos.",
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
      descricaoFuncao: "Validação estrita de conformidade sanitária e regras de marca.",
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
    <div className="rounded-[2rem] border border-white/60 bg-white/70 backdrop-blur-xl p-8 sm:p-12 shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl text-white transition-all duration-300 ${
              emExecucao
                ? "bg-blue-600 shadow-sm shadow-blue-500/30"
                : "bg-slate-800"
            }`}
          >
            {emExecucao ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Activity className="h-6 w-6 text-white" />
            )}
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2.5">
              Progresso da Orquestração
              {emExecucao && (
                <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-700">
                  Processando
                </span>
              )}
              {etapaAtual >= 5 && !emExecucao && (
                <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-700">
                  Concluído
                </span>
              )}
            </h3>
            <p className="text-sm text-slate-500">
              Pipeline de agentes executando em paralelo com verificação regulatória contínua.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-600">Conclusão:</span>
          <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-1.5 font-mono text-base font-bold text-emerald-700">
            {porcentagemProgresso}%
          </span>
        </div>
      </div>

      <div className="mt-6">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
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
                  ? "border-blue-600 bg-blue-50/60 shadow-sm"
                  : estaConcluido
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/60 opacity-70"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold ${
                      estaAtivo
                        ? "bg-blue-600 text-white"
                        : estaConcluido
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {etapa.icone}
                  </div>

                  <span className="text-xs font-mono font-semibold">
                    {estaConcluido ? (
                      <span className="flex items-center gap-1 text-emerald-700 font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {etapa.duracao}
                      </span>
                    ) : estaAtivo ? (
                      <span className="flex items-center gap-1 text-blue-700 font-bold">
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
                    Etapa 0{etapa.id}
                  </span>
                  <h4 className="text-base font-bold text-slate-900 line-clamp-1 mt-0.5">
                    {etapa.nome}
                  </h4>
                  <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2">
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
