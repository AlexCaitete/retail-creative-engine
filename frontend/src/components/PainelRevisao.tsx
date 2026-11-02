"use client";

import {
  AlertTriangle,
  Ban,
  CheckCircle,
  Download,
  History,
  RotateCcw,
  Send,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";
import React, { useState } from "react";

const enderecoApi = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type EstadoPeca =
  | "rascunho"
  | "em_revisao"
  | "aprovado"
  | "reprovado"
  | "liberado";

type AcaoPeca = "enviar" | "aprovar" | "reprovar" | "liberar";

export interface EventoPeca {
  acao: string;
  estado_anterior: EstadoPeca | null;
  estado_novo: EstadoPeca;
  responsavel: string;
  motivo: string | null;
  criado_em: string;
}

export interface PecaGovernanca {
  peca_id: string;
  campanha_id: string;
  campanha: string;
  canal: string;
  formato: string;
  estado: EstadoPeca;
  auditoria: {
    sem_bloqueios: boolean;
    pontuacao_conformidade: number;
    violacoes: string[];
    alertas: string[];
    status_regulamentar: string;
  };
  imagem_url: string | null;
  imagem_revisada: boolean;
  atualizado_em: string;
  eventos: EventoPeca[];
  previa_svg?: string;
}

export const ROTULOS_ESTADO: Record<EstadoPeca, { rotulo: string; classes: string }> = {
  rascunho: {
    rotulo: "Rascunho",
    classes: "bg-white/10 text-slate-200 border-white/20",
  },
  em_revisao: {
    rotulo: "Em revisão",
    classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  aprovado: {
    rotulo: "Aprovado",
    classes: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  },
  reprovado: {
    rotulo: "Reprovado",
    classes: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  liberado: {
    rotulo: "Liberado",
    classes: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
};

const ROTULOS_ACAO: Record<string, string> = {
  criada: "Peça criada",
  reprovacao_automatica: "Bloqueada automaticamente",
  enviar: "Enviada para revisão",
  aprovar: "Aprovada",
  reprovar: "Reprovada",
  liberar: "Liberada para publicação",
  imagem_gerada: "Imagem gerada por IA",
  exportar: "Exportada",
};

const CLASSE_BOTAO =
  "flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50";

async function lerMensagemErro(resposta: Response): Promise<string> {
  try {
    const corpo = (await resposta.json()) as { detail?: unknown };
    if (typeof corpo.detail === "string") {
      return corpo.detail;
    }
  } catch {
    return "O servidor retornou uma resposta inválida. Tente novamente.";
  }
  return "Não foi possível concluir a ação. Revise os dados e tente novamente.";
}

export interface PropriedadesCampoResponsavel {
  valor: string;
  aoAlterar: (valor: string) => void;
}

export const CampoResponsavel: React.FC<PropriedadesCampoResponsavel> = ({
  valor,
  aoAlterar,
}) => (
  <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
    <span className="flex items-center gap-1.5">
      <UserRound className="h-3.5 w-3.5 text-[#E83D48]" />
      Responsável pela revisão
    </span>
    <input
      type="text"
      value={valor}
      onChange={(e) => aoAlterar(e.target.value)}
      placeholder="Seu nome completo"
      className="w-full rounded-xl border border-[#18375E] bg-[#08172E] px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-white placeholder:text-slate-400 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40 sm:w-72"
    />
  </label>
);

export interface PropriedadesPainelRevisao {
  peca: PecaGovernanca;
  responsavel: string;
  aoAtualizar: (peca: PecaGovernanca) => void;
}

export const PainelRevisao: React.FC<PropriedadesPainelRevisao> = ({
  peca,
  responsavel,
  aoAtualizar,
}) => {
  const [motivo, definirMotivo] = useState<string>("");
  const [imagemConferida, definirImagemConferida] = useState<boolean>(false);
  const [processando, definirProcessando] = useState<boolean>(false);
  const [erro, definirErro] = useState<string | null>(null);

  const nomeResponsavel = responsavel.trim();
  const estado = ROTULOS_ESTADO[peca.estado];
  const { auditoria } = peca;
  const urlImagem = peca.imagem_url?.startsWith("/")
    ? `${enderecoApi}${peca.imagem_url}`
    : peca.imagem_url;

  const validarResponsavel = (): boolean => {
    if (nomeResponsavel.length < 3) {
      definirErro("Informe seu nome no campo Responsável pela revisão.");
      return false;
    }
    return true;
  };

  const executarAcao = async (acao: AcaoPeca) => {
    if (!validarResponsavel()) {
      return;
    }
    const motivoInformado = motivo.trim();
    if ((acao === "aprovar" || acao === "reprovar") && motivoInformado.length < 5) {
      definirErro("Informe o motivo da decisão com pelo menos 5 caracteres.");
      return;
    }

    definirProcessando(true);
    definirErro(null);
    try {
      const resposta = await fetch(
        `${enderecoApi}/api/v1/governanca/pecas/${peca.peca_id}/acoes`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            acao,
            responsavel: nomeResponsavel,
            motivo: motivoInformado || null,
            imagem_revisada: imagemConferida,
          }),
        },
      );
      if (!resposta.ok) {
        definirErro(await lerMensagemErro(resposta));
        return;
      }
      aoAtualizar((await resposta.json()) as PecaGovernanca);
      definirMotivo("");
    } catch {
      definirErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      definirProcessando(false);
    }
  };

  const baixarPeca = async () => {
    if (!validarResponsavel()) {
      return;
    }

    definirProcessando(true);
    definirErro(null);
    try {
      const rotaPeca = `${enderecoApi}/api/v1/governanca/pecas/${peca.peca_id}`;
      const resposta = await fetch(
        `${rotaPeca}/exportar?responsavel=${encodeURIComponent(nomeResponsavel)}`,
      );
      if (!resposta.ok) {
        definirErro(await lerMensagemErro(resposta));
        return;
      }

      const urlArquivo = URL.createObjectURL(await resposta.blob());
      const link = document.createElement("a");
      link.href = urlArquivo;
      link.download = `peca_${peca.peca_id.slice(0, 8)}.svg`;
      link.click();
      URL.revokeObjectURL(urlArquivo);

      const pecaAtualizada = await fetch(rotaPeca);
      if (pecaAtualizada.ok) {
        aoAtualizar((await pecaAtualizada.json()) as PecaGovernanca);
      }
    } catch {
      definirErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      definirProcessando(false);
    }
  };

  const aceitaMotivo = ["em_revisao", "aprovado", "liberado"].includes(peca.estado);
  const imagemPendente =
    peca.estado === "em_revisao" && Boolean(peca.imagem_url) && !imagemConferida;

  return (
    <div className="space-y-3 bg-[#0B1E38] p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded-full border px-3 py-1 text-xs font-bold ${estado.classes}`}
        >
          {estado.rotulo}
        </span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          {auditoria.pontuacao_conformidade}/100 •{" "}
          {auditoria.status_regulamentar}
        </span>
      </div>

      {auditoria.violacoes.length > 0 && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          <p className="flex items-center gap-1.5 font-bold text-rose-300">
            <Ban className="h-3.5 w-3.5" /> Bloqueios do Compliance
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            {auditoria.violacoes.map((violacao) => (
              <li key={violacao}>{violacao}</li>
            ))}
          </ul>
        </div>
      )}

      {auditoria.alertas.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-100">
          <p className="flex items-center gap-1.5 font-bold text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" /> Pontos de atenção
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            {auditoria.alertas.map((alerta) => (
              <li key={alerta}>{alerta}</li>
            ))}
          </ul>
        </div>
      )}

      {urlImagem && (
        <div className="space-y-2 rounded-xl border border-[#18375E] bg-[#08172E] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={urlImagem}
            alt="Imagem gerada por IA para esta peça"
            className="h-auto w-full rounded-lg"
          />
          {peca.estado === "em_revisao" ? (
            <label className="flex items-start gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={imagemConferida}
                onChange={(e) => definirImagemConferida(e.target.checked)}
                className="mt-0.5"
              />
              Conferi a imagem gerada por IA: ela não traz texto, promessa de
              saúde ou elemento proibido.
            </label>
          ) : (
            <p className="text-xs text-slate-400">
              {peca.imagem_revisada
                ? "Imagem conferida na aprovação."
                : "Imagem ainda não conferida."}
            </p>
          )}
        </div>
      )}

      {peca.estado === "reprovado" && (
        <p className="rounded-xl border border-[#18375E] bg-[#08172E] p-3 text-xs text-slate-300">
          Esta peça não pode ser publicada nem reaproveitada. Ajuste o briefing
          e gere a campanha novamente.
        </p>
      )}

      {aceitaMotivo && (
        <textarea
          rows={2}
          value={motivo}
          onChange={(e) => definirMotivo(e.target.value)}
          placeholder={
            peca.estado === "em_revisao"
              ? "Motivo da decisão (obrigatório)"
              : "Motivo (obrigatório para reprovar)"
          }
          className="w-full rounded-xl border border-[#18375E] bg-[#08172E] px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#C5111E] focus:outline-hidden focus:ring-2 focus:ring-[#C5111E]/40"
        />
      )}

      <div className="flex flex-wrap gap-2">
        {peca.estado === "rascunho" && (
          <button
            type="button"
            onClick={() => executarAcao("enviar")}
            disabled={processando}
            className={`${CLASSE_BOTAO} flex-1 bg-[#18375E] text-slate-100 hover:bg-[#204573]`}
          >
            <Send className="h-4 w-4" /> Enviar para revisão
          </button>
        )}

        {peca.estado === "em_revisao" && (
          <button
            type="button"
            onClick={() => executarAcao("aprovar")}
            disabled={processando || imagemPendente}
            className={`${CLASSE_BOTAO} flex-1 bg-emerald-600 text-white hover:bg-emerald-500`}
          >
            <ThumbsUp className="h-4 w-4" /> Aprovar
          </button>
        )}

        {peca.estado === "aprovado" && (
          <button
            type="button"
            onClick={() => executarAcao("liberar")}
            disabled={processando}
            className={`${CLASSE_BOTAO} flex-1 bg-emerald-600 text-white hover:bg-emerald-500`}
          >
            <CheckCircle className="h-4 w-4" /> Liberar para publicação
          </button>
        )}

        {peca.estado === "liberado" && (
          <button
            type="button"
            onClick={baixarPeca}
            disabled={processando}
            className={`${CLASSE_BOTAO} flex-1 bg-[#C5111E] text-white hover:bg-[#D90429]`}
          >
            <Download className="h-4 w-4" /> Baixar arte (SVG)
          </button>
        )}

        {aceitaMotivo && (
          <button
            type="button"
            onClick={() => executarAcao("reprovar")}
            disabled={processando}
            className={`${CLASSE_BOTAO} border border-rose-500/40 text-rose-300 hover:bg-rose-500/10`}
          >
            {peca.estado === "liberado" ? (
              <>
                <RotateCcw className="h-4 w-4" /> Recolher
              </>
            ) : (
              <>
                <ThumbsDown className="h-4 w-4" /> Reprovar
              </>
            )}
          </button>
        )}
      </div>

      {erro && <p className="text-xs font-semibold text-rose-300">{erro}</p>}

      <details className="text-xs text-slate-300">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 font-semibold">
          <History className="h-3.5 w-3.5" /> Trilha de auditoria (
          {peca.eventos.length})
        </summary>
        <ol className="mt-2 space-y-2 border-l border-[#18375E] pl-3">
          {peca.eventos.map((evento, indice) => (
            <li key={`${evento.acao}-${indice}`}>
              <p className="font-semibold text-slate-100">
                {ROTULOS_ACAO[evento.acao] ?? evento.acao}
              </p>
              <p className="text-slate-400">
                {evento.responsavel} •{" "}
                {new Date(evento.criado_em).toLocaleString("pt-BR")}
              </p>
              {evento.motivo && <p className="mt-0.5">{evento.motivo}</p>}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
};
