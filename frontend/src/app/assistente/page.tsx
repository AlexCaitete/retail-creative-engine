"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { Cabecalho } from "@/components/Header";
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ShieldCheck,
  TrendingUp,
  MessageSquare,
  Bot,
  User,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

type EstadoAvatar = "espera" | "ouvindo" | "pensando" | "falando";

interface MensagemChat {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  timestamp: string;
}

const ROTULOS_ESTADO_AVATAR: Record<EstadoAvatar, string> = {
  espera: "Online • Em espera",
  ouvindo: "Ouvindo comando de voz...",
  pensando: "Consultando normas e pensando...",
  falando: "Respondendo ao executivo...",
};

export default function PaginaAssistenteExecutiva() {
  const [estadoAvatar, setEstadoAvatar] = useState<EstadoAvatar>("espera");
  const [mensagens, definirMensagens] = useState<MensagemChat[]>([
    {
      id: "1",
      autor: "ia",
      texto:
        "Olá! Sou sua Assistente Executiva no Retail Engine Creative. Estou conectada às normas regulatórias e aos dados de campanha. Como posso orientar sua decisão ou auditoria hoje?",
      timestamp: "Agora",
    },
  ]);
  const [entradaTexto, definirEntradaTexto] = useState<string>("");
  const [ouvindo, definirOuvindo] = useState<boolean>(false);
  const [audioAtivo, definirAudioAtivo] = useState<boolean>(true);
  const [processando, definirProcessando] = useState<boolean>(false);
  const [statusConexao, definirStatusConexao] = useState<"conectado" | "offline">("conectado");

  const fimMensagensRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const temporizadorFalaRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const temporizadorVozRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const temporizadorPensandoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const limparTemporizadoresAvatar = useCallback(() => {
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

  const ativarEstadoFalando = useCallback(
    (textoResposta: string) => {
      if (temporizadorFalaRef.current) {
        clearTimeout(temporizadorFalaRef.current);
      }
      setEstadoAvatar("falando");

      const duracaoFalaMs = Math.min(Math.max(textoResposta.length * 35, 3800), 6500);
      temporizadorFalaRef.current = setTimeout(() => {
        setEstadoAvatar("espera");
        temporizadorFalaRef.current = null;
      }, duracaoFalaMs);
    },
    []
  );

  useEffect(() => {
    fimMensagensRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens, processando]);

  useEffect(() => {
    const enderecoWs =
      process.env.NEXT_PUBLIC_WS_ASSISTENTE_URL ||
      "ws://localhost:8000/api/v1/stream/assistente-executivo";

    let socket: WebSocket | null = null;
    try {
      socket = new WebSocket(enderecoWs);
      socketRef.current = socket;

      socket.onopen = () => {
        definirStatusConexao("conectado");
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
            definirProcessando(false);
            ativarEstadoFalando(String(dados.texto));
          }
        } catch {
          definirProcessando(false);
          setEstadoAvatar("espera");
        }
      };

      socket.onerror = () => {
        definirStatusConexao("offline");
      };

      socket.onclose = () => {
        definirStatusConexao("offline");
      };
    } catch {
      setTimeout(() => {
        definirStatusConexao("offline");
      }, 0);
    }

    return () => {
      limparTemporizadoresAvatar();
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [ativarEstadoFalando, limparTemporizadoresAvatar]);

  const responderLocalmente = useCallback(
    (pergunta: string) => {
      definirProcessando(true);
      setEstadoAvatar("pensando");
      const termo = pergunta.toLowerCase();

      if (temporizadorPensandoRef.current) {
        clearTimeout(temporizadorPensandoRef.current);
      }

      temporizadorPensandoRef.current = setTimeout(() => {
        let resposta = "";

        if (termo.includes("anvisa") || termo.includes("regra") || termo.includes("compliance")) {
          resposta =
            "Auditoria Regulatória Anvisa: Para produtos e dermocosméticos, é proibido veicular promessas curativas infundadas ou termos como 'cura garantida'. As campanhas devem sempre destacar o preço real do Clube e orientar a consulta a um profissional habilitado.";
        } else if (
          termo.includes("desempenho") ||
          termo.includes("ontem") ||
          termo.includes("resultado")
        ) {
          resposta =
            "Desempenho da Campanha: Atingimos 3.92% de taxa de cliques (CTR) e um ROI estimado de 4.8x. O formato Stories e Status no WhatsApp apresentaram 34% mais conversão em compras.";
        } else if (
          termo.includes("headline") ||
          termo.includes("título") ||
          termo.includes("beleza")
        ) {
          resposta =
            "Aqui estão 3 opções de headlines com alto índice de atração e conformidade: 1) 'Sua pele bem cuidada todos os dias com descontos exclusivos no Clube'; 2) 'Renove sua rotina de autocuidado com até 40% OFF'; 3) 'Cuidado e bem-estar para toda a sua família na loja e no app'.";
        } else if (termo.includes("canal") || termo.includes("roi") || termo.includes("whatsapp")) {
          resposta =
            "Análise Multicanal: O WhatsApp continua sendo o canal mais eficiente para disparo de ofertas diretas. Para construção de marca e lembrança, recomendamos o feed do Instagram e banners no E-commerce.";
        } else {
          resposta = `Compreendido! Analisei sua solicitação sobre "${pergunta}". O ecossistema inteligente de governança registrou a diretriz e os agentes estão alinhados para maximizar a conversão respeitando as normas.`;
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
        definirProcessando(false);
        ativarEstadoFalando(resposta);
      }, 1600);
    },
    [ativarEstadoFalando]
  );

  const enviarMensagem = useCallback(
    (textoParaEnviar?: string) => {
      const texto = (textoParaEnviar || entradaTexto).trim();
      if (!texto || processando) return;

      limparTemporizadoresAvatar();
      definirOuvindo(false);

      const novaMsg: MensagemChat = {
        id: String(Date.now()),
        autor: "usuario",
        texto,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      definirMensagens((ant) => [...ant, novaMsg]);
      definirEntradaTexto("");
      definirProcessando(true);
      setEstadoAvatar("pensando");

      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        try {
          socketRef.current.send(JSON.stringify({ texto }));
        } catch {
          responderLocalmente(texto);
        }
      } else {
        responderLocalmente(texto);
      }
    },
    [entradaTexto, limparTemporizadoresAvatar, processando, responderLocalmente]
  );

  const alternarComandoDeVoz = () => {
    if (processando) return;

    if (!ouvindo) {
      limparTemporizadoresAvatar();
      definirOuvindo(true);
      setEstadoAvatar("ouvindo");

      temporizadorVozRef.current = setTimeout(() => {
        definirOuvindo(false);
        enviarMensagem("Auditar conformidade e sugerir melhorias para a campanha atual.");
      }, 3500);
    } else {
      limparTemporizadoresAvatar();
      definirOuvindo(false);
      enviarMensagem("Auditar conformidade e sugerir melhorias para a campanha atual.");
    }
  };

  const sugestoesRapidas = [
    "Como está o desempenho da campanha?",
    "Resuma as regras da Anvisa para esta categoria",
    "Sugira headlines para o Festival de Beleza",
    "Quais canais têm o melhor ROI?",
  ];

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 flex-1">
      <Cabecalho conectado={statusConexao === "conectado"} />

      <main
        id="conteudo-principal"
        className="relative z-10 mx-auto max-w-7xl px-6 py-8 sm:px-8"
      >
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-700">
                Assistente Executiva • Retail Engine Creative
              </span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black text-slate-900">
              Tomada de Decisão & Consultoria de Compliance
            </h1>
            <p className="text-base text-slate-600">
              Interação em tempo real para auditoria de campanhas, sugestão de headlines e conformidade sanitária.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl border border-white/70 bg-white/80 backdrop-blur-md px-4 py-2 text-sm font-bold text-slate-700 hover:border-blue-500 hover:text-blue-600 transition shadow-xs"
            >
              <span>Voltar ao Estúdio</span>
              <ExternalLink className="h-4 w-4 text-blue-600" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Coluna do Avatar da Sofia (Transparente, sem "caixa" fechada) */}
          <aside className="lg:col-span-5 flex flex-col items-center space-y-6 bg-transparent">
            <div className="relative z-10 flex w-full flex-col items-center text-center pt-2 bg-transparent">
              {/* Contentor Circular Livre com Realce Tecnológico */}
              <div className="relative flex flex-col items-center justify-center mb-4 bg-transparent">
                <div className="relative flex items-center justify-center w-64 h-64 mx-auto">
                  {/* Anel Exterior Tecnológico com Pulso Suave */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-0 rounded-full ring-2 ring-blue-400/30 ring-offset-4 ring-offset-transparent animate-pulse"
                  />

                  {/* Contentor Circular com Fundo Escuro Corporativo e Máscara */}
                  <div className="relative w-64 h-64 rounded-full overflow-hidden bg-gradient-to-b from-slate-900 via-slate-800 to-blue-950 border-2 border-blue-500/30 shadow-[0_0_25px_rgba(59,130,246,0.3)] ring-2 ring-blue-400/20 ring-offset-4 ring-offset-transparent">
                    <video
                      key={estadoAvatar}
                      src={`/${estadoAvatar}.mp4`}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-110 mix-blend-screen [mix-blend-mode:screen] contrast-125 brightness-110 pointer-events-none select-none transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Badge Online / Estado Reativo Interativa (Acima do vídeo, clicável) */}
                <button
                  type="button"
                  onClick={() => {
                    if (!processando && !ouvindo) {
                      setEstadoAvatar("espera");
                    }
                  }}
                  title="Status atual da Sofia Mendes"
                  className="relative z-20 -mt-4 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200 shadow-lg hover:scale-105 transition cursor-pointer"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        ouvindo
                          ? "bg-rose-400"
                          : processando
                          ? "bg-amber-400"
                          : "bg-emerald-400"
                      }`}
                    />
                    <span
                      className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                        ouvindo
                          ? "bg-rose-500"
                          : processando
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                    />
                  </span>
                  <span>{ROTULOS_ESTADO_AVATAR[estadoAvatar]}</span>
                </button>
              </div>

              {/* Identificação da Sofia */}
              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2">
                  <h2 className="text-2xl font-black text-slate-900">
                    Sofia Mendes
                  </h2>
                  <span className="rounded-md bg-blue-50/90 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-blue-700 ring-1 ring-blue-600/30">
                    IA Executiva
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-600">
                  Especialista em Marketing Varejista, Governança & IA
                </p>
              </div>

              {/* Controles de Voz e Áudio */}
              <div className="relative z-20 mt-5 flex w-full max-w-sm items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={alternarComandoDeVoz}
                  disabled={processando}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-sm font-bold text-white transition shadow-lg cursor-pointer disabled:opacity-50 ${
                    ouvindo
                      ? "bg-rose-600 ring-4 ring-rose-300/60 animate-pulse"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {ouvindo ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  <span>{ouvindo ? "Ouvindo... (Clique p/ Enviar)" : "Comando de Voz"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => definirAudioAtivo(!audioAtivo)}
                  title={audioAtivo ? "Silenciar áudio" : "Ativar áudio"}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-white/85 backdrop-blur-md text-slate-700 hover:text-blue-600 shadow-md transition cursor-pointer"
                >
                  {audioAtivo ? (
                    <Volume2 className="h-5 w-5" />
                  ) : (
                    <VolumeX className="h-5 w-5 text-rose-500" />
                  )}
                </button>
              </div>
            </div>

            {/* Cards de Indicadores Executivos */}
            <div className="relative z-20 grid w-full grid-cols-2 gap-3.5 pt-2">
              <div className="rounded-2xl border border-white/70 bg-white/75 backdrop-blur-xl p-4 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Compliance</span>
                </div>
                <p className="mt-2 text-2xl font-black text-emerald-700 font-mono">99.8%</p>
                <span className="text-xs text-slate-500">Normas vigentes</span>
              </div>

              <div className="rounded-2xl border border-white/70 bg-white/75 backdrop-blur-xl p-4 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span>ROI Estimado</span>
                </div>
                <p className="mt-2 text-2xl font-black text-slate-900 font-mono">4.8x</p>
                <span className="text-xs text-slate-500">Projeção multicanal</span>
              </div>
            </div>
          </aside>

          {/* Chat Executivo */}
          <section className="relative z-20 lg:col-span-7 flex flex-col h-[700px] rounded-[2rem] border border-white/70 bg-white/75 backdrop-blur-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Canal Executivo de Decisão</h3>
                  <span className="text-xs text-slate-500">
                    Respostas fundamentadas em dados históricos e normas
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  limparTemporizadoresAvatar();
                  definirOuvindo(false);
                  definirProcessando(false);
                  setEstadoAvatar("espera");
                  definirMensagens([
                    {
                      id: String(Date.now()),
                      autor: "ia",
                      texto: "Conversa reinicializada. Como posso orientar suas campanhas agora?",
                      timestamp: "Agora",
                    },
                  ]);
                }}
                title="Reiniciar conversa"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:text-slate-900 transition cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {mensagens.map((msg) => {
                const ehUsuario = msg.autor === "usuario";
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${
                      ehUsuario ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                        ehUsuario
                          ? "bg-blue-600"
                          : "border border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {ehUsuario ? (
                        <User className="h-4 w-4" />
                      ) : (
                        <Bot className="h-4 w-4 text-blue-600" />
                      )}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-2xl px-5 py-3.5 text-base leading-relaxed ${
                        ehUsuario
                          ? "rounded-tr-none bg-blue-600 text-white shadow-xs"
                          : "rounded-tl-none border border-slate-200 bg-slate-50 text-slate-800"
                      }`}
                    >
                      <p>{msg.texto}</p>
                      <span
                        className={`mt-1.5 block text-right text-xs ${
                          ehUsuario ? "text-blue-100" : "text-slate-400"
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}

              {processando && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 border border-slate-200 text-blue-600">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-none border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-600 animate-ping" />
                    <span>Sofia está consultando as regras e formulando a resposta...</span>
                  </div>
                </div>
              )}

              <div ref={fimMensagensRef} />
            </div>

            <div className="border-t border-slate-100 bg-slate-50/80 p-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block px-2 mb-2">
                Sugestões Rápidas:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1">
                {sugestoesRapidas.map((sugestao) => (
                  <button
                    key={sugestao}
                    type="button"
                    disabled={processando}
                    onClick={() => enviarMensagem(sugestao)}
                    className="whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-700 hover:border-blue-500 hover:text-blue-600 transition cursor-pointer disabled:opacity-50"
                  >
                    💡 {sugestao}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviarMensagem();
              }}
              className="flex items-center gap-3 border-t border-slate-200 bg-white p-4"
            >
              <input
                type="text"
                aria-label="Mensagem para a Assistente Executiva"
                value={entradaTexto}
                onChange={(e) => definirEntradaTexto(e.target.value)}
                placeholder="Pergunte sobre campanhas, métricas de ROI ou regras da Anvisa..."
                className="flex-1 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="submit"
                aria-label="Enviar mensagem"
                disabled={!entradaTexto.trim() || processando}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs hover:bg-blue-700 transition disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-5 w-5" />
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
