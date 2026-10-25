"use client";

import React from "react";
import {
  ShieldCheck,
  TrendingUp,
  BookOpen,
  Volume2,
  CheckCircle,
  AlertTriangle,
  Award,
  BarChart3,
} from "lucide-react";

export const BarraLateralCriativa: React.FC = () => {
  return (
    <aside className="space-y-6">
      <div className="rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-6 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-[#18375E] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">Guardião da Marca</h3>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30">
            <CheckCircle className="h-3.5 w-3.5" />
            98% Conforme
          </span>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#C5111E]" />
              Diretrizes de Compliance do Varejo
            </span>
            <div className="mt-2.5 space-y-2 text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-[#C5111E] shrink-0" />
                <span>
                  <strong>Paleta Oficial:</strong> Vermelho Institucional (#C5111E) em destaque com alto contraste.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-[#C5111E] shrink-0" />
                <span>
                  <strong>Assinatura:</strong> Slogan e selo do programa de fidelidade posicionados no rodapé do anúncio.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-[#C5111E] shrink-0" />
                <span>
                  <strong>Tipografia:</strong> Sans-serif de alta clareza para fácil leitura de preços e dosagens.
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#18375E] pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-amber-400" />
              Tom de Voz Aprovado
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {["Acolhedor", "Especialista em Saúde", "Empático", "Acessível", "Foco no Bem-Estar"].map(
                (tom) => (
                  <span
                    key={tom}
                    className="rounded-lg border border-[#18375E] bg-[#08172E] px-3 py-1 text-xs text-slate-200 font-semibold"
                  >
                    {tom}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="border-t border-[#18375E] pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              Restrições Regulatórias
            </span>
            <ul className="mt-2.5 space-y-1.5 text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">✓</span> Conformidade Regulatória Sanitária
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">✓</span> Sem promessas curativas infundadas
              </li>
              <li className="flex items-center gap-2">
                <span className="text-emerald-400 font-bold">✓</span> Indicação clara de descontos do clube de vantagens
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-6 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-[#18375E] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Estimativa de ROI & Performance
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 rounded-md">
            Dados Sintéticos
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5">
          <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-3.5 text-left">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">
              ROI Simulado
            </span>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-emerald-400 font-mono">
                4.6x
              </span>
              <span className="text-xs text-emerald-500 font-bold">+32%</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#18375E] bg-[#08172E] p-3.5 text-left">
            <span className="text-xs uppercase font-bold text-slate-400 font-bold">
              CTR Médio
            </span>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-white font-mono">
                3.85%
              </span>
              <span className="text-xs text-slate-400 font-medium">benchmark</span>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3.5">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-300">Conversão Estimada (Simulada)</span>
              <span className="font-mono font-bold text-white">88%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#18375E] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C5111E] to-[#E83D48]"
                style={{ width: "88%" }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-300">Engajamento nas Redes</span>
              <span className="font-mono font-bold text-white">74%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#18375E] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                style={{ width: "74%" }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-300">Aderência às Diretrizes da Marca</span>
              <span className="font-mono font-bold text-white">96%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#18375E] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400"
                style={{ width: "96%" }}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[#C5111E]/20 bg-[#C5111E]/10 p-3.5 text-center space-y-1">
          <p className="text-sm text-slate-200">
            <Award className="inline h-4 w-4 mr-1.5 text-[#E83D48]" />
            Campanha pré-qualificada com pontuação <strong>Tier A+</strong>.
          </p>
          <span className="text-xs text-slate-400 block">
            Projeção baseada em dados simulados para prototipagem
          </span>
        </div>
      </div>
    </aside>
  );
};

export const CreativeSidebar = BarraLateralCriativa;
