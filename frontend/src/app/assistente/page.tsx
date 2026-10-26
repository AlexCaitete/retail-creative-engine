"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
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

interface MensagemChat {
  id: string;
  autor: "ia" | "usuario";
  texto: string;
  timestamp: string;
}

export default function PaginaAssistenteExecutiva() {
  const [mensagens, definirMensagens] = useState<MensagemChat[]>([
    {
      id: "1",
      autor: "ia",
      texto:
        "Olá! Sou sua Assistente Executiva de IA para o varejo farmacêutico. Estou conectada ao Guardião de Compliance e aos dados de campanhas. Como posso orientar sua tomada de decisão ou auditoria hoje?",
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
                timestamp: dados.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ]);
            definirProcessando(false);
          }
        } catch {
          definirProcessando(false);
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
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, []);

  const responderLocalmente = (pergunta: string) => {
    definirProcessando(true);
    const termo = pergunta.toLowerCase();

    setTimeout(() => {
      let resposta = "";

      if (termo.includes("anvisa") || termo.includes("regra") || termo.includes("compliance")) {
        resposta =
          "Auditoria Regulatória Anvisa: Para produtos farmacêuticos e dermocosméticos, é proibido veicular promessas curativas infundadas ou termos como 'cura garantida'. As campanhas devem sempre destacar o preço real do Clube de Fidelidade e orientar a consulta a um profissional de saúde habilitado.";
      } else if (termo.includes("desempenho") || termo.includes("ontem") || termo.includes("resultado")) {
        resposta =
          "Desempenho da Campanha Anterior (Dados Sintéticos): Atingimos 3.92% de taxa de cliques (CTR) e um ROI simulado de 4.8x. O formato Stories no Instagram e Status no WhatsApp apresentaram 34% mais conversão em compras na loja física.";
      } else if (termo.includes("headline") || termo.includes("título") || termo.includes("beleza")) {
        resposta =
          "Aqui estão 3 opções de headlines com alto índice de atração e conformidade: 1) 'Sua pele bem cuidada todos os dias com descontos exclusivos no Clube'; 2) 'Renove sua rotina de autocuidado: dermocosméticos selecionados com até 40% OFF'; 3) 'Cuidado e bem-estar para toda a sua família na loja e no app'.";
      } else if (termo.includes("canal") || termo.includes("roi") || termo.includes("whatsapp")) {
        resposta =
          "Análise Multicanal: O WhatsApp Empresas continua sendo o canal mais eficiente para disparo de ofertas de proximidade (tempo médio de resposta de 4 minutos). Para construção de marca e lembrança, recomendamos o feed do Instagram e carrosséis promocionais no Facebook.";
      } else {
        resposta =
          `Compreendido! Analisei sua solicitação sobre "${pergunta}". O ecossistema inteligente de governança registrou a diretriz e os agentes criativos estão alinhados para maximizar a conversão respeitando 100% das normas sanitárias.`;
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
    }, 900);
  };

  const enviarMensagem = (textoParaEnviar?: string) => {
    const texto = (textoParaEnviar || entradaTexto).trim();
    if (!texto || processando) return;

    const novaMsg: MensagemChat = {
      id: String(Date.now()),
      autor: "usuario",
      texto,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    definirMensagens((ant) => [...ant, novaMsg]);
    definirEntradaTexto("");
    definirProcessando(true);

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        socketRef.current.send(JSON.stringify({ texto }));
      } catch {
        responderLocalmente(texto);
      }
    } else {
      responderLocalmente(texto);
    }
  };

  const sugestoesRapidas = [
    "Como está o desempenho da campanha de ontem?",
    "Resuma as regras da Anvisa para esta categoria",
    "Sugira headlines para o Festival de Beleza",
    "Quais canais têm o melhor ROI no varejo?",
  ];

  return (
    <div className="min-h-screen bg-[#08172E] text-[#F1F5F9]">
      <Cabecalho conectado={statusConexao === "conectado"} />

      <main className="mx-auto max-w-7xl px-6 py-8 sm:px-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#18375E] pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C5111E]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#E83D48]">
                Sala de Decisão Executiva • Inteligência Artificial
              </span>
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
              Assistente Executiva de Criação & Governança
            </h1>
            <p className="text-sm text-slate-300">
              Interação em tempo real para auditoria de campanhas, sugestão de headlines e consultoria regulatória
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl border border-[#18375E] bg-[#0A1B33] px-4 py-2 text-xs font-bold text-slate-200 transition hover:border-[#C5111E] hover:text-white"
            >
              <span>Voltar ao Estúdio</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#E83D48]" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-5 space-y-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#18375E] bg-[#0D213A]/95 p-6 shadow-2xl backdrop-blur-md">
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#C5111E]/15 blur-2xl" />

              <div className="relative z-10 flex flex-col items-center text-center">
                <div className="relative mb-5 h-56 w-56 overflow-hidden rounded-3xl border-2 border-[#18375E] shadow-2xl shadow-[#C5111E]/20 ring-4 ring-white/5 transition-all duration-300 hover:border-[#C5111E]">
                  <Image
                    src="/avatar_assistente.jpg"
                    alt="Assistente Executiva de IA"
                    fill
                    sizes="(max-width: 768px) 224px, 224px"
                    priority
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08172E]/80 via-transparent to-transparent" />

                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#061226]/90 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30 backdrop-blur-md shadow-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    Online • Pronta para reunião
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="text-xl font-black text-white tracking-wide">
                      Sofia Mendes
                    </h2>
                    <span className="rounded-md bg-[#C5111E]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E83D48] ring-1 ring-[#C5111E]/40">
                      IA Executiva
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Especialista em Marketing Farmacêutico, Governança & IA Generativa
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-center gap-1 h-6">
                  {[...Array(9)].map((_, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full bg-[#E83D48] transition-all duration-200 ${
                        processando
                          ? "animate-bounce"
                          : i % 2 === 0
                          ? "h-2 bg-[#18375E]"
                          : "h-3 bg-[#E83D48]/50"
                      }`}
                      style={{
                        animationDelay: `${i * 90}ms`,
                        height: processando ? `${Math.max(8, (i % 5) * 6 + 10)}px` : undefined,
                      }}
                    />
                  ))}
                </div>

                <div className="mt-6 flex w-full items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      definirOuvindo(!ouvindo);
                      if (!ouvindo) {
                        enviarMensagem("Auditar conformidade e sugerir melhorias para a campanha atual.");
                      }
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 px-4 text-xs font-bold text-white transition-all shadow-md ${
                      ouvindo
                        ? "bg-[#C5111E] ring-2 ring-[#E83D48]/50 animate-pulse"
                        : "border border-[#18375E] bg-[#08172E] hover:border-[#C5111E] hover:bg-[#102747]"
                    }`}
                  >
                    {ouvindo ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                    <span>{ouvindo ? "Ouvindo Executivo..." : "Comando de Voz"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => definirAudioAtivo(!audioAtivo)}
                    title={audioAtivo ? "Silenciar áudio" : "Ativar áudio"}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#18375E] bg-[#08172E] text-slate-300 transition hover:border-[#C5111E] hover:text-white"
                  >
                    {audioAtivo ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-400" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-[#18375E] bg-[#0D213A]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>Compliance</span>
                </div>
                <p className="mt-2 text-2xl font-black text-emerald-400 font-mono">99.8%</p>
                <span className="text-[11px] text-slate-400">Diretrizes da Anvisa</span>
              </div>

              <div className="rounded-2xl border border-[#18375E] bg-[#0D213A]/80 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <TrendingUp className="h-4 w-4 text-[#E83D48]" />
                  <span>ROI Estimado</span>
                </div>
                <p className="mt-2 text-2xl font-black text-white font-mono">4.8x</p>
                <span className="text-[11px] text-slate-400">Benchmark multicanal</span>
              </div>
            </div>
          </aside>

          <section className="lg:col-span-7 flex flex-col h-[700px] rounded-3xl border border-[#18375E] bg-[#0D213A]/95 shadow-2xl backdrop-blur-md overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#18375E] bg-[#091C33]/90 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C5111E]/15 text-[#E83D48]">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Canal Executivo de Decisão</h3>
                  <span className="text-xs text-slate-300">Respostas fundamentadas em dados e normas sanitárias</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  definirMensagens([
                    {
                      id: String(Date.now()),
                      autor: "ia",
                      texto: "Conversa reinicializada. Como posso orientar suas campanhas agora?",
                      timestamp: "Agora",
                    },
                  ])
                }
                title="Reiniciar conversa"
                className="rounded-xl border border-[#18375E] bg-[#08172E] p-2 text-slate-400 hover:text-white transition"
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
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md ${
                        ehUsuario
                          ? "bg-[#C5111E]"
                          : "border border-[#18375E] bg-gradient-to-br from-[#0E2C52] to-[#08172E]"
                      }`}
                    >
                      {ehUsuario ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-[#E83D48]" />}
                    </div>

                    <div
                      className={`max-w-[82%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-lg ${
                        ehUsuario
                          ? "rounded-tr-none bg-[#C5111E] text-white"
                          : "rounded-tl-none border border-[#18375E] bg-[#08172E] text-slate-200"
                      }`}
                    >
                      <p>{msg.texto}</p>
                      <span className="mt-1.5 block text-right text-[10px] text-slate-400">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                );
              })}

              {processando && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#08172E] border border-[#18375E] text-[#E83D48]">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-none border border-[#18375E] bg-[#08172E] px-4 py-3 text-xs text-slate-300 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#E83D48] animate-ping" />
                    <span>Sofia está consultando diretrizes e formulando resposta...</span>
                  </div>
                </div>
              )}

              <div ref={fimMensagensRef} />
            </div>

            <div className="border-t border-[#18375E] bg-[#08172E]/90 p-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block px-2 mb-2">
                Sugestões Rápidas de Consulta:
              </span>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1">
                {sugestoesRapidas.map((sugestao) => (
                  <button
                    key={sugestao}
                    type="button"
                    onClick={() => enviarMensagem(sugestao)}
                    className="whitespace-nowrap rounded-xl border border-[#18375E] bg-[#0A1B33] px-3 py-1.5 text-xs text-slate-300 transition hover:border-[#C5111E] hover:text-white"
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
              className="flex items-center gap-3 border-t border-[#18375E] bg-[#061226] p-4"
            >
              <input
                type="text"
                value={entradaTexto}
                onChange={(e) => definirEntradaTexto(e.target.value)}
                placeholder="Pergunte sobre campanhas, métricas de ROI ou conformidade da Anvisa..."
                className="flex-1 rounded-2xl border border-[#18375E] bg-[#0A1B33] px-5 py-3.5 text-sm text-white placeholder-slate-400 focus:border-[#C5111E] focus:outline-hidden focus:ring-1 focus:ring-[#C5111E]"
              />

              <button
                type="submit"
                disabled={!entradaTexto.trim() || processando}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-[#C5111E] to-[#A30C17] text-white shadow-lg shadow-[#C5111E]/30 transition hover:brightness-110 disabled:opacity-40"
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
