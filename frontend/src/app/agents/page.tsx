"use client";

import React, { useState } from "react";
import { Cabecalho } from "@/components/Header";
import {
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Volume2,
  Award,
  Layers,
  Sparkles,
} from "lucide-react";

interface ModulodeAgente {
  id: number;
  nome: string;
  categoria: string;
  descricao: string;
  statusOperacional: string;
  rotuloMetrica: string;
  valorMetrica: string;
  responsabilidades: string[];
}

export default function PaginaGovernancaEAgentes() {
  const [testandoConexao, definirTestandoConexao] = useState<boolean>(false);
  const [mensagemConexao, definirMensagemConexao] = useState<string | null>(null);

  const modulosAgentes: ModulodeAgente[] = [
    {
      id: 1,
      nome: "Análise de Dados de Clientes",
      categoria: "Inteligência de Mercado & Hábitos (Sintético)",
      descricao:
        "Mapeamento de preferências e hábitos de consumo a partir de dados sintéticos e simulados para validação conceitual no varejo farmacêutico.",
      statusOperacional: "Operacional (Simulado)",
      rotuloMetrica: "Acurácia do Modelo Sintético",
      valorMetrica: "99.2%",
      responsabilidades: [
        "Extração de tendências a partir de bases sintéticas de consumo",
        "Cruzamento com padrões simulados de programas de fidelidade",
        "Privacidade de dados e conformidade estrita com a LGPD",
      ],
    },
    {
      id: 2,
      nome: "Auditoria de Conteúdo & Sentimento",
      categoria: "Percepção & Humanização",
      descricao:
        "Avaliação do tom de comunicação para garantir empatia, respeito e conexão emocional genuína com o cotidiano do consumidor.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Aderência ao Tom de Voz",
      valorMetrica: "98.5%",
      responsabilidades: [
        "Verificação de empatia e clareza da mensagem",
        "Ajuste da linguagem para cada canal (Redes vs. WhatsApp)",
        "Prevenção de ambiguidades ou termos alarmistas",
      ],
    },
    {
      id: 3,
      nome: "Planejador de Campanhas",
      categoria: "Estratégia & Criação de Copy",
      descricao:
        "Formulação de títulos de alto impacto, chamadas para ação eficientes e roteirização da mensagem comercial do varejo farmacêutico.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Taxa de Engajamento Simulada",
      valorMetrica: "4.1x",
      responsabilidades: [
        "Desenvolvimento de chamadas e propostas de valor",
        "Adaptação de mensagens para formatos Stories, Feed e WhatsApp",
        "Harmonização entre ofertas de desconto e saúde preventiva",
      ],
    },
    {
      id: 4,
      nome: "Sintetizador Visual",
      categoria: "Design Gráfico & Direção de Arte",
      descricao:
        "Geração e diagramação automática das peças gráficas mantendo a hierarquia visual, contraste ergonômico e padrões cromáticos institucionais.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Resolução e Enquadramento",
      valorMetrica: "100% Nativo",
      responsabilidades: [
        "Enquadramento automático para formatos 9:16, 1:1 e 4:5",
        "Aplicação das cores institucionais com alto contraste",
        "Inclusão de selos de oferta e badges promocionais",
      ],
    },
    {
      id: 5,
      nome: "Guardião de Marca & Compliance",
      categoria: "Auditoria Regulatória & Identidade",
      descricao:
        "Barreira final de governança que valida a conformidade estrita com normas e regulamentações do setor e diretrizes de boas práticas.",
      statusOperacional: "Ativo & Vigilante",
      rotuloMetrica: "Índice de Conformidade Regulatória",
      valorMetrica: "99.8%",
      responsabilidades: [
        "Inspeção de conformidade sanitária e impedimento de promessas curativas",
        "Posicionamento obrigatório de assinaturas visuais institucionais",
        "Garantia de menção e termos de clubes de benefícios",
      ],
    },
  ];

  const tratarTesteConexao = () => {
    definirTestandoConexao(true);
    definirMensagemConexao(null);
    setTimeout(() => {
      definirTestandoConexao(false);
      definirMensagemConexao("Conexão com os módulos e barramento restabelecida com latência de 18ms.");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#08172E] text-[#F1F5F9]">
      <Cabecalho conectado={true} />

      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 space-y-10">
        <div className="relative overflow-hidden rounded-3xl border border-[#18375E] bg-gradient-to-r from-[#0D213A] via-[#0A1E35] to-[#0D213A] p-8 shadow-2xl">
          <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#18375E]/30 blur-3xl" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                  Painel de Governança & Arquitetura de Agentes (Ambiente de Prototipagem)
                </span>
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Supervisão de Inteligência & Salvaguardas do Setor
              </h1>
              <p className="mt-2 text-base text-slate-300 max-w-3xl leading-relaxed">
                Supervisão dos módulos automatizados de criação e governança para o varejo farmacêutico.
                Demonstração baseada em modelos analíticos e dados sintéticos para fins de prototipagem.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-4 text-left shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm font-bold text-white">Barramento de Agentes</span>
                </div>
                <span className="text-xs text-slate-300 block mt-1">
                  5 Módulos Operacionais • Dados Sintéticos
                </span>
              </div>

              <button
                type="button"
                onClick={tratarTesteConexao}
                disabled={testandoConexao}
                className="flex items-center justify-center gap-2.5 rounded-2xl bg-[#C5111E] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C5111E]/25 hover:bg-[#D90429] transition-all duration-200 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${testandoConexao ? "animate-spin" : ""}`}
                />
                <span>
                  {testandoConexao ? "Testando Barramento..." : "Verificar Conexão"}
                </span>
              </button>
            </div>
          </div>

          {mensagemConexao && (
            <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-300 flex items-center gap-3 animate-fadeIn">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{mensagemConexao}</span>
            </div>
          )}
        </div>

        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#18375E] pb-4">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <Layers className="h-6 w-6 text-[#C5111E]" />
                Pipeline dos Agentes Criativos
              </h2>
              <p className="mt-1 text-base text-slate-300">
                Módulos colaborativos que processam o briefing desde a mineração simulada até a entrega final
              </p>
            </div>
            <span className="rounded-xl border border-[#18375E] bg-[#0D213A] px-4 py-2 text-sm font-semibold text-slate-200">
              5 Etapas Integradas
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modulosAgentes.map((agente) => (
              <div
                key={agente.id}
                className="flex flex-col justify-between rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-6 shadow-xl transition-all duration-300 hover:border-[#254F85] hover:shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#E83D48]">
                      Etapa 0{agente.id} • {agente.categoria}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {agente.statusOperacional}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-white">
                    {agente.nome}
                  </h3>

                  <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                    {agente.descricao}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-[#18375E] pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-2">
                      Responsabilidades Atribuídas:
                    </span>
                    {agente.responsabilidades.map((resp, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-[#C5111E] shrink-0" />
                        <span>{resp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#18375E] bg-[#08172E] p-3.5 shadow-xs">
                  <span className="text-xs font-semibold text-slate-300">{agente.rotuloMetrica}</span>
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    {agente.valorMetrica}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl backdrop-blur-md space-y-6">
            <div className="flex items-center justify-between border-b border-[#18375E] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Normas e Regulamentações do Setor Farmacêutico
                  </h3>
                  <p className="text-sm text-slate-300">
                    Diretrizes de compliance, boas práticas regulatórias e integridade de marca
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                99.8% Aderência
              </span>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                  <BookOpen className="h-5 w-5 text-[#C5111E]" />
                  <span>Diretrizes de Compliance e Varejo Farmacêutico</span>
                </div>
                <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                  Utilização de paleta cromática equilibrada, enquadramento de assinaturas visuais,
                  clareza de ofertas do programa de benefícios e legibilidade tipográfica para ampla acessibilidade.
                </p>
              </div>

              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                  <AlertTriangle className="h-5 w-5 text-amber-400" />
                  <span>Normas Regulatórias Sanitárias do Setor (Boas Práticas)</span>
                </div>
                <ul className="mt-2.5 space-y-2 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>Proibição estrita de mensagens que induzam automedicação ou garantia infundada de cura.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>Destaque transparente e verídico de preços com e sem desconto do programa de fidelidade.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>Inclusão padronizada de avisos legais e orientações de saúde preventiva.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                  <Volume2 className="h-5 w-5 text-blue-400" />
                  <span>Tom de Voz Homologado</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {["Acolhedor", "Informativo", "Confiável", "Foco no Bem-Estar", "Acessível"].map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-xl border border-[#18375E] bg-[#0D213A] px-3.5 py-1.5 text-sm font-semibold text-slate-200"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl backdrop-blur-md space-y-6">
            <div className="flex items-center justify-between border-b border-[#18375E] pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Estimativa de ROI & Performance
                  </h3>
                  <p className="text-sm text-slate-300">
                    Projeção simulada baseada em dados sintéticos para prototipagem
                  </p>
                </div>
              </div>

              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-mono text-emerald-400 font-bold">
                Dados Sintéticos
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-4 text-left shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-300">
                  ROI Médio Simulado
                </span>
                <p className="mt-1.5 text-3xl font-black text-emerald-400 font-mono">
                  4.8x
                </p>
                <span className="text-xs text-emerald-500 font-semibold">+35% vs. processos manuais</span>
              </div>

              <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-4 text-left shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-300">
                  CTR Médio Estimado
                </span>
                <p className="mt-1.5 text-3xl font-black text-white font-mono">
                  3.92%
                </p>
                <span className="text-xs text-slate-400 font-medium">Benchmark simulado</span>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-200 font-medium">Aderência ao Público-Alvo (Simulado)</span>
                  <span className="font-mono font-bold text-white">94%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#08172E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C5111E] to-[#E83D48]"
                    style={{ width: "94%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-200 font-medium">Tempo de Criação Reduzido</span>
                  <span className="font-mono font-bold text-white">92%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#08172E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                    style={{ width: "92%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-200 font-medium">Consistência Visual da Marca</span>
                  <span className="font-mono font-bold text-white">99%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#08172E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                    style={{ width: "99%" }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-4 text-center shadow-xs space-y-1">
              <span className="text-sm text-slate-200 block font-medium">
                <Award className="inline h-4 w-4 mr-1.5 text-[#E83D48]" />
                Classificação do Ecossistema: <strong>Governança Nível 1</strong>
              </span>
              <span className="text-xs text-slate-400 block">
                Demonstração de métricas baseada em modelos sintéticos para validação de conceito
              </span>
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-20 border-t border-[#18375E] bg-[#061226] py-8 text-center text-sm text-slate-400">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>
            © 2026 <strong>Retail Creative Engine</strong>. Módulo de Governança & Compliance.
          </span>
          <span className="text-sm text-slate-300 font-medium">
            Ambiente de Prototipagem • Dados e Métricas Simuladas para Demonstração
          </span>
        </div>
      </footer>
    </div>
  );
}
