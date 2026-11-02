"use client";

import { Cabecalho } from "@/components/Header";
import {
  CampoResponsavel,
  EstadoPeca,
  PainelRevisao,
  PecaGovernanca,
  ROTULOS_ESTADO,
} from "@/components/PainelRevisao";
import { ClipboardCheck } from "lucide-react";
import { useEffect, useState } from "react";

const enderecoApi = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const RESUMO_ESTADOS: { estado: EstadoPeca; rotulo: string }[] = [
  { estado: "rascunho", rotulo: "em rascunho" },
  { estado: "em_revisao", rotulo: "em revisão" },
  { estado: "aprovado", rotulo: "aprovada(s)" },
  { estado: "liberado", rotulo: "liberada(s)" },
  { estado: "reprovado", rotulo: "reprovada(s)" },
];

export default function PaginaAprovacoes() {
  const [pecas, definirPecas] = useState<PecaGovernanca[]>([]);
  const [responsavel, definirResponsavel] = useState<string>("");
  const [carregando, definirCarregando] = useState<boolean>(true);
  const [erro, definirErro] = useState<string | null>(null);

  useEffect(() => {
    const carregarPecas = async () => {
      try {
        const resposta = await fetch(`${enderecoApi}/api/v1/governanca/pecas`, {
          cache: "no-store",
        });
        if (!resposta.ok) {
          throw new Error();
        }
        definirPecas((await resposta.json()) as PecaGovernanca[]);
      } catch {
        definirErro(
          `Não foi possível carregar as peças do servidor (${enderecoApi}).`,
        );
      } finally {
        definirCarregando(false);
      }
    };
    carregarPecas();
  }, []);

  const atualizarPeca = (pecaAtualizada: PecaGovernanca) => {
    definirPecas((anteriores) =>
      anteriores.map((peca) =>
        peca.peca_id === pecaAtualizada.peca_id ? pecaAtualizada : peca,
      ),
    );
  };

  return (
    <div className="min-h-screen bg-[#08172E] text-[#F1F5F9]">
      <Cabecalho conectado={!erro} />

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-10 sm:px-8">
        <section className="flex flex-col gap-6 rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-8 shadow-2xl md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5111E]/15 text-[#E83D48]">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Central de Aprovação
              </h1>
            </div>
            <p className="mt-1.5 max-w-2xl text-base text-slate-300">
              Nenhuma peça é publicada sem decisão humana registrada. Peças
              bloqueadas pelo Compliance não podem ser aprovadas.
            </p>
          </div>

          <CampoResponsavel
            valor={responsavel}
            aoAlterar={definirResponsavel}
          />
        </section>

        <div className="sticky top-20 z-40 flex flex-wrap gap-2 rounded-2xl border border-[#18375E] bg-[#0D213A] p-3 shadow-xl">
          {RESUMO_ESTADOS.map(({ estado, rotulo }) => (
            <span
              key={estado}
              data-estado={estado}
              className={`rounded-full border px-3 py-1 text-sm font-bold ${ROTULOS_ESTADO[estado].classes}`}
            >
              {pecas.filter((peca) => peca.estado === estado).length} {rotulo}
            </span>
          ))}
        </div>

        {erro && (
          <p className="rounded-2xl border border-rose-500/50 bg-rose-500/10 p-5 text-sm text-rose-200">
            {erro}
          </p>
        )}

        {!carregando && !erro && pecas.length === 0 && (
          <p className="rounded-2xl border border-[#18375E] bg-[#0D213A]/95 p-5 text-sm text-slate-300">
            Nenhuma peça foi gerada ainda. Envie um briefing no Estúdio de
            Criação.
          </p>
        )}

        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-3">
          {pecas.map((peca) => (
            <article
              key={peca.peca_id}
              className="overflow-hidden rounded-3xl border border-[#18375E] bg-[#08172E] shadow-xl"
            >
              <div className="border-b border-[#18375E] px-4 py-3">
                <p className="truncate text-sm font-bold text-white">
                  {peca.campanha}
                </p>
                <p className="text-xs text-slate-400">
                  {peca.canal} • {peca.formato}
                </p>
              </div>
              {peca.previa_svg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={peca.previa_svg}
                  alt={`Prévia da peça de ${peca.campanha}`}
                  className="h-auto w-full border-b border-[#18375E] bg-[#061224]"
                />
              )}
              <PainelRevisao
                peca={peca}
                responsavel={responsavel}
                aoAtualizar={atualizarPeca}
              />
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
