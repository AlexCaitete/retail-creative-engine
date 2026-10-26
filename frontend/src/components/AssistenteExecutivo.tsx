"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  ChevronDown,
  Send,
  Minimize2,
} from "lucide-react";

export type EstadoAssistente =
  | "conectando"
  | "disponivel"
  | "ouvindo"
  | "processando"
  | "falando"
  | "desconectado";

interface MensagemInterativa {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  timestamp: string;
}

export const AssistenteExecutivo: React.FC = () => {
  const [expandido, definirExpandido] = useState<boolean>(false);
  const [estado, definirEstado] = useState<EstadoAssistente>("ouvindo");
  const [microfoneAtivo, definirMicrofoneAtivo] = useState<boolean>(true);
  const [audioAtivo, definirAudioAtivo] = useState<boolean>(true);
  const [entradaTexto, definirEntradaTexto] = useState<string>("");
  const [mensagens, definirMensagens] = useState<MensagemInterativa[]>([
    {
      id: "1",
      autor: "ia",
      texto:
        "Olá, executivo! Sou seu Assistente de Criação com IA. O Guardião de Compliance sanitário está ativo para sua campanha.",
      timestamp: "Agora",
    },
  ]);

  const elementoVideoRef = useRef<HTMLVideoElement | null>(null);
  const elementoAudioRef = useRef<HTMLAudioElement | null>(null);
  const webSocketRef = useRef<WebSocket | null>(null);
  const fimDasMensagensRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (expandido) {
      fimDasMensagensRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensagens, expandido]);

  useEffect(() => {
    const urlWebSocket =
      process.env.NEXT_PUBLIC_WS_ASSISTENTE_URL ||
      "ws://localhost:8000/api/v1/stream/assistente-executivo";

    console.log(
      `[AssistenteExecutivo] Inicializando infraestrutura de comunicação em tempo real... Destino: ${urlWebSocket}`
    );

    const socketAtual = webSocketRef.current;
    return () => {
      if (socketAtual && socketAtual.readyState === WebSocket.OPEN) {
        socketAtual.close();
      }
    };
  }, []);

  const simularCicloIa = (novoEstado: EstadoAssistente) => {
    definirEstado(novoEstado);
  };

  const enviarMensagemTexto = (evento: React.FormEvent) => {
    evento.preventDefault();
    if (!entradaTexto.trim()) return;

    const texto = entradaTexto.trim();
    definirEntradaTexto("");

    definirMensagens((anterior) => [
      ...anterior,
      {
        id: Date.now().toString(),
        autor: "usuario",
        texto,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    definirEstado("processando");

    setTimeout(() => {
      definirEstado("falando");
      definirMensagens((anterior) => [
        ...anterior,
        {
          id: (Date.now() + 1).toString(),
          autor: "ia",
          texto:
            "Com base nas diretrizes sanitárias da Anvisa e nos dados de compras, validei que sua headline não contém promessas proibidas de cura. Recomendo foco em alívio imediato e promoção de autocuidado.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);

      setTimeout(() => {
        definirEstado("ouvindo");
      }, 3500);
    }, 1200);
  };

  const configStatus: Record<
    EstadoAssistente,
    { rotulo: string; corLed: string; corBorda: string; corPulsar: string }
  > = {
    conectando: {
      rotulo: "Conectando...",
      corLed: "bg-amber-400",
      corBorda: "border-amber-500/50",
      corPulsar: "bg-amber-400/40",
    },
    disponivel: {
      rotulo: "Pronto",
      corLed: "bg-emerald-400",
      corBorda: "border-emerald-500/50",
      corPulsar: "bg-emerald-400/40",
    },
    ouvindo: {
      rotulo: "Ouvindo...",
      corLed: "bg-[#E83D48]",
      corBorda: "border-[#C5111E]/70",
      corPulsar: "bg-[#C5111E]/50",
    },
    processando: {
      rotulo: "Processando...",
      corLed: "bg-amber-400",
      corBorda: "border-amber-500/70",
      corPulsar: "bg-amber-400/50",
    },
    falando: {
      rotulo: "Respondendo...",
      corLed: "bg-cyan-400",
      corBorda: "border-cyan-500/70",
      corPulsar: "bg-cyan-400/50",
    },
    desconectado: {
      rotulo: "Desconectado",
      corLed: "bg-slate-500",
      corBorda: "border-slate-600/50",
      corPulsar: "bg-slate-500/20",
    },
  };

  const statusAtual = configStatus[estado];

  return (
    <aside
      aria-label="Assistente Executivo Virtual"
      className="fixed bottom-4 right-4 z-50 pointer-events-none font-sans"
    >
      {expandido && (
        <div className="pointer-events-auto mb-4 flex h-[580px] w-96 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#18375E] bg-[#061226]/98 shadow-2xl shadow-[#C5111E]/15 backdrop-blur-xl ring-1 ring-white/10 transition-all duration-300 animate-in fade-in slide-in-from-bottom-6">
          <div className="flex items-center justify-between border-b border-[#18375E] bg-[#0A1B33]/90 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C5111E] to-[#8A0A13] p-0.5 shadow-md shadow-[#C5111E]/30 ring-1 ring-white/20">
                <Bot className="h-5 w-5 text-white" />
                <span
                  className={`absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full ${statusAtual.corLed} ring-2 ring-[#08172E]`}
                >
                  <span
                    className={`absolute inset-0 h-full w-full animate-ping rounded-full ${statusAtual.corPulsar}`}
                  />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    Assistente Executivo
                  </h3>
                  <span className="rounded bg-[#C5111E]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E83D48] ring-1 ring-[#C5111E]/40">
                    IA
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <span
                    className={`h-2 w-2 rounded-full ${statusAtual.corLed} animate-pulse`}
                  />
                  <span className="font-medium text-slate-200">
                    {statusAtual.rotulo}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => definirAudioAtivo(!audioAtivo)}
                title={audioAtivo ? "Silenciar áudio" : "Ativar áudio"}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#18375E]/60 hover:text-white"
              >
                {audioAtivo ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4 text-rose-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() => definirExpandido(false)}
                title="Minimizar Assistente"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#18375E]/60 hover:text-white"
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative border-b border-[#18375E] bg-gradient-to-b from-[#08172E] to-[#040D1A] p-4 text-center">
            <video
              ref={elementoVideoRef}
              className="hidden w-full h-full object-cover"
              autoPlay
              playsInline
              muted={!audioAtivo}
            />
            <audio ref={elementoAudioRef} className="hidden" autoPlay />

            <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full ${statusAtual.corPulsar} blur-xl animate-pulse transition-all duration-700`}
              />
              <div className="absolute inset-1 rounded-full border border-[#C5111E]/40 animate-[spin_10s_linear_infinite]" />
              <div className="absolute inset-3 rounded-full border border-dashed border-[#18375E] animate-[spin_18s_linear_infinite_reverse]" />

              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#0F274B] via-[#0A1B33] to-[#061226] shadow-xl ring-2 ring-[#C5111E]/60">
                <div className="relative flex flex-col items-center">
                  <div className="relative">
                    <Bot className="h-10 w-10 text-[#F1F5F9] drop-shadow-[0_0_8px_rgba(232,61,72,0.6)]" />
                    <Sparkles className="absolute -top-1 -right-2 h-4 w-4 text-[#E83D48] animate-bounce" />
                  </div>

                  <div className="mt-1 flex items-end justify-center gap-0.5 h-3">
                    <span
                      className={`w-0.5 rounded-full bg-[#E83D48] transition-all duration-200 ${
                        estado === "falando" || estado === "ouvindo"
                          ? "h-3 animate-pulse"
                          : "h-1"
                      }`}
                    />
                    <span
                      className={`w-0.5 rounded-full bg-white transition-all duration-200 ${
                        estado === "falando" || estado === "ouvindo"
                          ? "h-4 animate-bounce"
                          : "h-1.5"
                      }`}
                    />
                    <span
                      className={`w-0.5 rounded-full bg-[#E83D48] transition-all duration-200 ${
                        estado === "falando" || estado === "ouvindo"
                          ? "h-2.5 animate-pulse"
                          : "h-1"
                      }`}
                    />
                    <span
                      className={`w-0.5 rounded-full bg-white transition-all duration-200 ${
                        estado === "falando" || estado === "ouvindo"
                          ? "h-3.5 animate-bounce"
                          : "h-1.5"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border ${statusAtual.corBorda} bg-[#061226] px-3 py-1 text-xs font-semibold text-slate-200 shadow-inner`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${statusAtual.corLed} animate-ping`}
                />
                {statusAtual.rotulo}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Latência: &lt;45ms
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {mensagens.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.autor === "usuario" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-md ${
                    msg.autor === "usuario"
                      ? "rounded-tr-none bg-[#C5111E] text-white"
                      : "rounded-tl-none border border-[#18375E] bg-[#0A1B33] text-slate-200"
                  }`}
                >
                  <p>{msg.texto}</p>
                </div>
                <span className="mt-1 px-1 text-[10px] text-slate-500">
                  {msg.timestamp}
                </span>
              </div>
            ))}
            <div ref={fimDasMensagensRef} />
          </div>

          <div className="border-t border-[#18375E]/80 bg-[#08172E]/90 px-3 py-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  simularCicloIa(
                    estado === "ouvindo" ? "processando" : "ouvindo"
                  )
                }
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                🎯 Auditar Campanha
              </button>
              <button
                type="button"
                onClick={() =>
                  simularCicloIa(
                    estado === "processando" ? "falando" : "processando"
                  )
                }
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                ⚖️ Normas Anvisa
              </button>
              <button
                type="button"
                onClick={() => definirEstado("ouvindo")}
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                💡 Novas Headlines
              </button>
            </div>
          </div>

          <form
            onSubmit={enviarMensagemTexto}
            className="flex items-center gap-2 border-t border-[#18375E] bg-[#061226] p-3"
          >
            <button
              type="button"
              onClick={() => {
                const novoEstadoMic = !microfoneAtivo;
                definirMicrofoneAtivo(novoEstadoMic);
                definirEstado(novoEstadoMic ? "ouvindo" : "disponivel");
              }}
              title={
                microfoneAtivo ? "Desativar microfone" : "Ativar microfone"
              }
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all shadow-md ${
                microfoneAtivo
                  ? "bg-[#C5111E] text-white ring-2 ring-[#E83D48]/50 animate-pulse"
                  : "border border-[#18375E] bg-[#0A1B33] text-slate-400 hover:text-white"
              }`}
            >
              {microfoneAtivo ? (
                <Mic className="h-4 w-4" />
              ) : (
                <MicOff className="h-4 w-4" />
              )}
            </button>

            <input
              type="text"
              value={entradaTexto}
              onChange={(e) => definirEntradaTexto(e.target.value)}
              placeholder={
                microfoneAtivo
                  ? "Fale ou digite para o assistente..."
                  : "Digite sua instrução criativa..."
              }
              className="flex-1 rounded-xl border border-[#18375E] bg-[#0A1B33] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-[#C5111E] focus:outline-none focus:ring-1 focus:ring-[#C5111E]"
            />

            <button
              type="submit"
              disabled={!entradaTexto.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C5111E] to-[#A30C17] text-white shadow-md shadow-[#C5111E]/30 transition hover:opacity-95 disabled:opacity-40 disabled:hover:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <div className="pointer-events-auto flex items-center justify-end gap-3">
        {!expandido && (
          <div
            role="button"
            tabIndex={0}
            onClick={() => definirExpandido(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                definirExpandido(true);
              }
            }}
            className="hidden sm:flex cursor-pointer items-center gap-2 rounded-full border border-[#18375E] bg-[#061226]/95 px-3.5 py-1.5 shadow-xl shadow-black/40 backdrop-blur-md transition hover:border-[#C5111E]/60 hover:bg-[#0A1B33]"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full ${statusAtual.corPulsar} opacity-75`}
              />
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${statusAtual.corLed}`}
              />
            </span>
            <span className="text-xs font-semibold tracking-wide text-slate-200">
              {statusAtual.rotulo}
            </span>
            <span className="h-3 w-px bg-[#18375E]" />
            <span className="text-[11px] font-medium text-[#E83D48]">
              Assistente IA
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => definirExpandido(!expandido)}
          aria-label="Abrir Assistente Executivo IA"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#18375E] bg-gradient-to-br from-[#0A1B33] via-[#08172E] to-[#040D1A] shadow-2xl shadow-[#C5111E]/30 transition-all duration-300 hover:scale-105 hover:border-[#C5111E] focus:outline-hidden"
        >
          <div
            className={`absolute -inset-1 rounded-full ${statusAtual.corPulsar} blur-sm opacity-60 group-hover:opacity-100 transition duration-500`}
          />
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#C5111E]/30 to-transparent p-0.5" />

          <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#102A52] to-[#061226] text-white shadow-inner">
            {expandido ? (
              <ChevronDown className="h-6 w-6 text-[#E83D48] transition-transform duration-300" />
            ) : (
              <Bot className="h-6 w-6 text-white drop-shadow-[0_0_6px_rgba(232,61,72,0.8)] transition-transform duration-300 group-hover:scale-110" />
            )}
          </div>

          <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center">
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full ${statusAtual.corPulsar}`}
            />
            <span
              className={`relative inline-flex h-3 w-3 rounded-full ${statusAtual.corLed} ring-2 ring-[#08172E]`}
            />
          </span>
        </button>
      </div>
    </aside>
  );
};

export default AssistenteExecutivo;
