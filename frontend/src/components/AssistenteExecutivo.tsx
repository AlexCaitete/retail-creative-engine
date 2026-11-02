"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  X,
  Maximize2,
} from "lucide-react";

export type EstadoAssistente =
  | "conectando"
  | "disponivel"
  | "ouvindo"
  | "processando"
  | "falando";

interface MensagemInterativa {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  timestamp: string;
}

export const AssistenteExecutivo: React.FC = () => {
  const [expandido, definirExpandido] = useState<boolean>(false);
  const [estado, definirEstado] = useState<EstadoAssistente>("disponivel");
  const [microfoneAtivo, definirMicrofoneAtivo] = useState<boolean>(false);
  const [audioAtivo, definirAudioAtivo] = useState<boolean>(true);
  const [entradaTexto, definirEntradaTexto] = useState<string>("");
  const [mensagens, definirMensagens] = useState<MensagemInterativa[]>([
    {
      id: "1",
      autor: "ia",
      texto:
        "Olá, executivo! Sou Sofia Mendes, sua Assistente de IA. Em que posso ajudar na estratégia ou compliance da sua campanha?",
      timestamp: "Agora",
    },
  ]);

  const fimDasMensagensRef = useRef<HTMLDivElement | null>(null);
  const webSocketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (expandido) {
      fimDasMensagensRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensagens, expandido]);

  useEffect(() => {
    const urlWebSocket =
      process.env.NEXT_PUBLIC_WS_ASSISTENTE_URL ||
      "ws://localhost:8000/api/v1/stream/assistente-executivo";

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(urlWebSocket);
      webSocketRef.current = socket;

      socket.onopen = () => {
        definirEstado("disponivel");
      };

      socket.onmessage = (evento) => {
        try {
          const dados = JSON.parse(evento.data);
          if (dados && dados.texto) {
            definirMensagens((ant) => [
              ...ant,
              {
                id: dados.id || String(Date.now()),
                autor: "ia",
                texto: dados.texto,
                timestamp: dados.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ]);
            definirEstado("ouvindo");
          }
        } catch {
          definirEstado("disponivel");
        }
      };

      socket.onerror = () => {
        definirEstado("disponivel");
      };
    } catch {
      setTimeout(() => {
        definirEstado("disponivel");
      }, 0);
    }

    return () => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, []);

  const responderLocal = (pergunta: string) => {
    definirEstado("processando");
    const t = pergunta.toLowerCase();

    setTimeout(() => {
      let resposta = "";
      if (t.includes("anvisa") || t.includes("norma") || t.includes("regra")) {
        resposta =
          "Auditoria Anvisa: É vedado prometer cura definitiva ou alívio infalível. Os preços promocionais devem ser transparentes em relação ao Clube de Fidelidade.";
      } else if (t.includes("headline") || t.includes("título")) {
        resposta =
          "Sugestão de Headline: 'Cuidar de você é o nosso compromisso: descontos imperdíveis no Clube de Benefícios'. Totalmente em conformidade com as regras sanitárias.";
      } else if (t.includes("auditar") || t.includes("campanha")) {
        resposta =
          "Estou sem conexão com o servidor e não consigo consultar a auditoria agora. Verifique as peças na Central de Aprovação.";
      } else {
        resposta =
          `Entendido! Registrei sua instrução sobre "${pergunta}". O ecossistema está operando para garantir o melhor ROI e governança.`;
      }

      definirMensagens((ant) => [
        ...ant,
        {
          id: String(Date.now()),
          autor: "ia",
          texto: resposta,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      definirEstado("disponivel");
    }, 800);
  };

  const enviarMensagemTexto = (textoEspecifico?: string) => {
    const texto = (textoEspecifico || entradaTexto).trim();
    if (!texto) return;

    definirEntradaTexto("");
    definirMensagens((anterior) => [
      ...anterior,
      {
        id: String(Date.now()),
        autor: "usuario",
        texto,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    definirEstado("processando");

    if (webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN) {
      try {
        webSocketRef.current.send(JSON.stringify({ texto }));
      } catch {
        responderLocal(texto);
      }
    } else {
      responderLocal(texto);
    }
  };

  return (
    <aside
      aria-label="Assistente Executiva Virtual"
      className="fixed bottom-5 right-5 z-50 pointer-events-none font-sans"
    >
      {expandido && (
        <div className="pointer-events-auto mb-4 flex h-[580px] w-96 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#18375E] bg-[#061226]/98 shadow-2xl shadow-[#C5111E]/20 backdrop-blur-xl ring-1 ring-white/10 transition-all duration-300 animate-in fade-in slide-in-from-bottom-6">
          <div className="flex items-center justify-between border-b border-[#18375E] bg-[#0A1B33]/90 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-2xl border-2 border-[#C5111E] shadow-md shadow-[#C5111E]/30">
                <Image
                  src="/avatar_assistente.jpg"
                  alt="Avatar da Assistente"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
                <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#08172E]">
                  <span className="absolute inset-0 h-full w-full animate-ping rounded-full bg-emerald-400/50" />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white tracking-wide">
                    Sofia Mendes
                  </h3>
                  <span className="rounded bg-[#C5111E]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E83D48] ring-1 ring-[#C5111E]/40">
                    IA
                  </span>
                </div>
                <span className="text-xs text-emerald-400 font-medium">
                  {estado === "processando" ? "Pensando..." : "Online • Sala Executiva"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Link
                href="/assistente"
                title="Abrir página completa"
                className="flex items-center gap-1 rounded-lg border border-[#18375E] bg-[#08172E] px-2.5 py-1 text-xs font-bold text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                <span>Expandir</span>
                <Maximize2 className="h-3 w-3 text-[#E83D48]" />
              </Link>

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
                title="Fechar widget"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#18375E]/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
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
            {estado === "processando" && (
              <div className="flex items-center gap-2 text-[11px] text-slate-400 italic">
                <span className="h-2 w-2 rounded-full bg-[#E83D48] animate-ping" />
                <span>Consultando inteligência de varejo...</span>
              </div>
            )}
            <div ref={fimDasMensagensRef} />
          </div>

          <div className="border-t border-[#18375E]/80 bg-[#08172E]/90 px-3 py-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Auditar a campanha e validar conformidade")}
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                🎯 Auditar Campanha
              </button>
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Quais são as principais normas da Anvisa?")}
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                ⚖️ Normas Anvisa
              </button>
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Sugira headlines de alto impacto")}
                className="whitespace-nowrap rounded-lg border border-[#18375E] bg-[#0A1B33] px-2 py-1 text-slate-300 transition hover:border-[#C5111E] hover:text-white"
              >
                💡 Headlines
              </button>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarMensagemTexto();
            }}
            className="flex items-center gap-2 border-t border-[#18375E] bg-[#061226] p-3"
          >
            <button
              type="button"
              onClick={() => {
                const novoEstadoMic = !microfoneAtivo;
                definirMicrofoneAtivo(novoEstadoMic);
                if (novoEstadoMic) {
                  enviarMensagemTexto("Comando de voz ativado: solicito resumo de conformidade da campanha.");
                }
              }}
              title={microfoneAtivo ? "Desativar microfone" : "Ativar microfone"}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all shadow-md ${
                microfoneAtivo
                  ? "bg-[#C5111E] text-white ring-2 ring-[#E83D48]/50 animate-pulse"
                  : "border border-[#18375E] bg-[#0A1B33] text-slate-400 hover:text-white"
              }`}
            >
              {microfoneAtivo ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={entradaTexto}
              onChange={(e) => definirEntradaTexto(e.target.value)}
              placeholder="Digite sua dúvida executiva..."
              className="flex-1 rounded-xl border border-[#18375E] bg-[#0A1B33] px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-[#C5111E] focus:outline-hidden focus:ring-1 focus:ring-[#C5111E]"
            />

            <button
              type="submit"
              disabled={!entradaTexto.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#C5111E] to-[#A30C17] text-white shadow-md shadow-[#C5111E]/30 transition hover:opacity-95 disabled:opacity-40"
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
            className="group hidden sm:flex cursor-pointer items-center gap-2.5 rounded-full border border-[#18375E] bg-[#061226]/95 px-4 py-2 shadow-2xl shadow-black/60 backdrop-blur-md transition-all duration-300 hover:border-[#C5111E] hover:bg-[#0A1B33]"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-xs font-bold tracking-wide text-white group-hover:text-slate-100">
              Falar com a Assistente de IA
            </span>
            <span className="h-3 w-px bg-[#18375E]" />
            <span className="text-[11px] font-bold text-[#E83D48]">
              Online
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => definirExpandido(!expandido)}
          aria-label="Abrir Assistente Executiva de IA"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#18375E] bg-[#08172E] shadow-2xl shadow-[#C5111E]/30 transition-all duration-300 hover:scale-105 hover:border-[#C5111E] focus:outline-hidden"
        >
          <div className="absolute -inset-1 rounded-full bg-[#C5111E]/30 blur-sm opacity-60 group-hover:opacity-100 transition duration-500 animate-pulse" />

          <div className="relative h-13 w-13 overflow-hidden rounded-full border-2 border-white/20 shadow-inner">
            <Image
              src="/avatar_assistente.jpg"
              alt="Avatar da Assistente Executiva"
              fill
              sizes="52px"
              className="object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/80" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#08172E]" />
          </span>
        </button>
      </div>
    </aside>
  );
};

export default AssistenteExecutivo;
