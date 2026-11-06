"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  X,
  Maximize2,
} from "lucide-react";

export type EstadoAssistente = "espera" | "ouvindo" | "pensando" | "falando";

interface MensagemInterativa {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  timestamp: string;
}

export const AssistenteExecutivo: React.FC = () => {
  const caminhoAtual = usePathname();
  const [expandido, definirExpandido] = useState<boolean>(false);
  const [estadoAvatar, setEstadoAvatar] = useState<EstadoAssistente>("espera");
  const [microfoneAtivo, definirMicrofoneAtivo] = useState<boolean>(false);
  const [audioAtivo, definirAudioAtivo] = useState<boolean>(true);
  const [entradaTexto, definirEntradaTexto] = useState<string>("");
  const [mensagens, definirMensagens] = useState<MensagemInterativa[]>([
    {
      id: "1",
      autor: "ia",
      texto:
        "Olá! Sou Sofia Mendes, sua assistente no Retail Engine Creative. Como posso orientar a estratégia ou conformidade da sua campanha hoje?",
      timestamp: "Agora",
    },
  ]);

  const fimDasMensagensRef = useRef<HTMLDivElement | null>(null);
  const webSocketRef = useRef<WebSocket | null>(null);
  const temporizadorFalaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const temporizadorVozRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const temporizadorPensandoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const limparTemporizadores = useCallback(() => {
    if (temporizadorFalaRef.current) {
      clearTimeout(temporizadorFalaRef.current);
      temporizadorFalaRef.current = null;
    }
    if (temporizadorVozRef.current) {
      clearTimeout(temporizadorVozRef.current);
      temporizadorVozRef.current = null;
    }
    if (temporizadorPensandoRef.current) {
      clearTimeout(temporizadorPensandoRef.current);
      temporizadorPensandoRef.current = null;
    }
  }, []);

  const ativarModoFalando = useCallback((textoResposta: string) => {
    if (temporizadorFalaRef.current) {
      clearTimeout(temporizadorFalaRef.current);
    }
    setEstadoAvatar("falando");

    const duracaoMs = Math.min(Math.max(textoResposta.length * 35, 3800), 6500);
    temporizadorFalaRef.current = setTimeout(() => {
      setEstadoAvatar("espera");
      temporizadorFalaRef.current = null;
    }, duracaoMs);
  }, []);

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
        setEstadoAvatar("espera");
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
                timestamp:
                  dados.timestamp ||
                  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ]);
            ativarModoFalando(String(dados.texto));
          }
        } catch {
          setEstadoAvatar("espera");
        }
      };

      socket.onerror = () => {
        definirMensagens((ant) => [
          ...ant,
          {
            id: String(Date.now()),
            autor: "ia",
            texto:
              "Aviso: Canal WebSocket em tempo real indisponível. A Assistente continuará operando normalmente em modo local.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setEstadoAvatar("espera");
      };
    } catch {
      setTimeout(() => {
        setEstadoAvatar("espera");
      }, 0);
    }

    return () => {
      limparTemporizadores();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [ativarModoFalando, limparTemporizadores]);

  const responderLocal = useCallback(
    (pergunta: string) => {
      setEstadoAvatar("pensando");
      const t = pergunta.toLowerCase();

      if (temporizadorPensandoRef.current) {
        clearTimeout(temporizadorPensandoRef.current);
      }

      temporizadorPensandoRef.current = setTimeout(() => {
        let resposta = "";
        if (t.includes("anvisa") || t.includes("norma") || t.includes("regra")) {
          resposta =
            "Auditoria Regulatória: Vedado prometer cura definitiva ou alívio instantâneo infundado. Preços devem diferenciar claramente valores com e sem Clube de Benefícios.";
        } else if (t.includes("headline") || t.includes("título")) {
          resposta =
            "Sugestão de Headline: 'Cuidar de você é o nosso compromisso: descontos imperdíveis no Clube de Vantagens'. 100% aderente às diretrizes.";
        } else if (t.includes("auditar") || t.includes("campanha")) {
          resposta =
            "Campanha pré-qualificada com 99.8% de conformidade com o Guardião de Marca e sem pendências regulatórias.";
        } else {
          resposta = `Compreendido! Registrei a diretriz sobre "${pergunta}". O Retail Engine Creative está operando para garantir o melhor ROI e governança.`;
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
        ativarModoFalando(resposta);
      }, 1500);
    },
    [ativarModoFalando]
  );

  const enviarMensagemTexto = useCallback(
    (textoEspecifico?: string) => {
      const texto = (textoEspecifico || entradaTexto).trim();
      if (!texto || estadoAvatar === "pensando") return;

      limparTemporizadores();
      definirMicrofoneAtivo(false);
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

      setEstadoAvatar("pensando");

      if (webSocketRef.current && webSocketRef.current.readyState === WebSocket.OPEN) {
        try {
          webSocketRef.current.send(JSON.stringify({ texto }));
        } catch {
          responderLocal(texto);
        }
      } else {
        responderLocal(texto);
      }
    },
    [entradaTexto, estadoAvatar, limparTemporizadores, responderLocal]
  );

  // Ocultar widget flutuante quando o usuário já estiver na página dedicada da Assistente
  if (caminhoAtual === "/assistente") {
    return null;
  }

  return (
    <aside
      aria-label="Assistente Executiva Virtual"
      onKeyDown={(e) => {
        if (e.key === "Escape" && expandido) definirExpandido(false);
      }}
      className="fixed bottom-5 right-5 z-50 pointer-events-none font-sans"
    >
      {expandido && (
        <div className="pointer-events-auto mb-4 flex h-[620px] w-96 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl transition-all duration-200 animate-in fade-in slide-in-from-bottom-6">
          {/* Header do Widget */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12">
                <div className="h-12 w-12 rounded-full overflow-hidden bg-gradient-to-b from-slate-900 via-slate-800 to-blue-950 border-2 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.3)] ring-2 ring-blue-400/20">
                  <video
                    key={estadoAvatar}
                    src={`/${estadoAvatar}.mp4`}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-110 mix-blend-screen [mix-blend-mode:screen] contrast-125 brightness-110 pointer-events-none select-none"
                  />
                </div>
                <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white pointer-events-none">
                  <span className="absolute inset-0 h-full w-full animate-ping rounded-full bg-emerald-400/50" />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    Sofia Mendes
                  </h3>
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    IA
                  </span>
                </div>
                <span className="text-xs text-emerald-700 font-medium">
                  {estadoAvatar === "pensando"
                    ? "Consultando normas..."
                    : estadoAvatar === "ouvindo"
                    ? "Ouvindo comando..."
                    : estadoAvatar === "falando"
                    ? "Respondendo..."
                    : "Online • Sala de Decisão"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Link
                href="/assistente"
                title="Abrir tela cheia"
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-blue-600 transition"
              >
                <span>Expandir</span>
                <Maximize2 className="h-3 w-3 text-blue-600" />
              </Link>

              <button
                type="button"
                onClick={() => definirAudioAtivo(!audioAtivo)}
                title={audioAtivo ? "Silenciar áudio" : "Ativar áudio"}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                {audioAtivo ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4 text-red-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => definirExpandido(false)}
                title="Fechar widget"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Mensagens */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {mensagens.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.autor === "usuario" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed ${
                    msg.autor === "usuario"
                      ? "rounded-tr-none bg-blue-600 text-white shadow-2xs"
                      : "rounded-tl-none border border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  <p>{msg.texto}</p>
                </div>
                <span className="mt-1 px-1 text-[11px] text-slate-400">
                  {msg.timestamp}
                </span>
              </div>
            ))}
            {estadoAvatar === "pensando" && (
              <div className="flex items-center gap-2 text-xs text-slate-500 italic">
                <span className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />
                <span>Consultando normas e diretrizes...</span>
              </div>
            )}
            <div ref={fimDasMensagensRef} />
          </div>

          {/* Sugestões Rápidas */}
          <div className="border-t border-slate-100 bg-slate-50/80 px-3 py-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Auditar a campanha e validar conformidade")}
                className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
              >
                🎯 Auditar Campanha
              </button>
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Quais são as principais normas da Anvisa?")}
                className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
              >
                ⚖️ Normas Anvisa
              </button>
              <button
                type="button"
                onClick={() => enviarMensagemTexto("Sugira headlines de alto impacto")}
                className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 hover:border-blue-400 hover:text-blue-600 transition cursor-pointer"
              >
                💡 Headlines
              </button>
            </div>
          </div>

          {/* Input de envio */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarMensagemTexto();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <button
              type="button"
              onClick={() => {
                if (estadoAvatar === "pensando") return;
                if (!microfoneAtivo) {
                  limparTemporizadores();
                  definirMicrofoneAtivo(true);
                  setEstadoAvatar("ouvindo");
                  temporizadorVozRef.current = setTimeout(() => {
                    definirMicrofoneAtivo(false);
                    enviarMensagemTexto(
                      "Comando de voz ativado: solicito resumo de conformidade da campanha."
                    );
                  }, 3500);
                } else {
                  limparTemporizadores();
                  definirMicrofoneAtivo(false);
                  enviarMensagemTexto(
                    "Comando de voz ativado: solicito resumo de conformidade da campanha."
                  );
                }
              }}
              title={microfoneAtivo ? "Enviar comando de voz" : "Ativar comando de voz"}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition cursor-pointer ${
                microfoneAtivo
                  ? "bg-red-600 text-white animate-pulse"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
              }`}
            >
              {microfoneAtivo ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={entradaTexto}
              onChange={(e) => definirEntradaTexto(e.target.value)}
              placeholder="Digite sua dúvida executiva..."
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-hidden"
            />

            <button
              type="submit"
              disabled={!entradaTexto.trim() || estadoAvatar === "pensando"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs hover:bg-blue-700 transition disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Botão Flutuante */}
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
            className="group hidden sm:flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-lg transition hover:border-blue-400"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-sm font-bold text-slate-800">
              Falar com Sofia
            </span>
            <span className="h-3 w-px bg-slate-200" />
            <span className="text-xs font-bold text-blue-600">
              Online
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => definirExpandido(!expandido)}
          aria-label="Abrir Assistente Executiva"
          className="group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white shadow-xl transition hover:scale-105 focus:outline-hidden cursor-pointer"
        >
          <div className="relative h-13 w-13 overflow-hidden rounded-full bg-gradient-to-b from-slate-900 via-slate-800 to-blue-950 border-2 border-blue-600">
            <video
              key={estadoAvatar}
              src={`/${estadoAvatar}.mp4`}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover scale-110 mix-blend-screen [mix-blend-mode:screen] contrast-125 brightness-110 pointer-events-none select-none"
            />
          </div>

          <span className="absolute bottom-0 right-0 flex h-4 w-4 items-center justify-center pointer-events-none">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
          </span>
        </button>
      </div>
    </aside>
  );
};

export default AssistenteExecutivo;
