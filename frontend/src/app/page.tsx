"use client";

import Image from "next/image";
import { DadosBriefing, FormularioBriefing } from "@/components/BriefingForm";
import {
  GaleriaCriativos,
  ResultadoOrquestracao,
} from "@/components/CreativeGallery";
import { StatusMotor } from "@/components/EngineStatus";
import { Cabecalho } from "@/components/Header";
import { AlertTriangle, ArrowDown, CheckCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// Tenta primeiro a URL configurada; se falhar ou estiver indefinida, testa localhost e 127.0.0.1
const obterUrlsCandidatas = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  const lista: string[] = [];
  if (envUrl) lista.push(envUrl.replace(/\/$/, ""));
  lista.push("http://localhost:8000");
  lista.push("http://127.0.0.1:8000");
  return Array.from(new Set(lista));
};

export default function PaginaEstudio() {
  const [conectado, definirConectado] = useState<boolean>(true);
  const [urlAtiva, definirUrlAtiva] = useState<string>("http://localhost:8000");
  const [emExecucao, definirEmExecucao] = useState<boolean>(false);
  const [etapaAtual, definirEtapaAtual] = useState<number>(0);
  const [geracaoConcluida, definirGeracaoConcluida] = useState<boolean>(false);
  const [ultimoBriefing, definirUltimoBriefing] =
    useState<DadosBriefing | null>(null);
  const [resultadoOrquestracao, definirResultadoOrquestracao] =
    useState<ResultadoOrquestracao | null>(null);
  const [erroRequisicao, definirErroRequisicao] = useState<string | null>(null);

  const secaoStatusRef = useRef<HTMLDivElement | null>(null);
  const secaoGaleriaRef = useRef<HTMLDivElement | null>(null);
  const temporizadoresRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    let montado = true;
    const verificarServidor = async () => {
      const candidatas = obterUrlsCandidatas();
      let encontrou = false;
      for (const url of candidatas) {
        try {
          const resposta = await fetch(`${url}/health`, {
            cache: "no-store",
            signal: AbortSignal.timeout(2500),
          });
          if (resposta.ok) {
            if (montado) {
              definirUrlAtiva(url);
              definirConectado(true);
            }
            encontrou = true;
            break;
          }
        } catch {
          // continua para a próxima candidata
        }
      }
      if (!encontrou && montado) {
        definirConectado(false);
      }
    };

    verificarServidor();
    const intervalo = setInterval(verificarServidor, 5000);

    return () => {
      montado = false;
      clearInterval(intervalo);
      temporizadoresRef.current.forEach(clearTimeout);
    };
  }, []);

  const tratarEnvioBriefing = async (dados: DadosBriefing) => {
    temporizadoresRef.current.forEach(clearTimeout);
    temporizadoresRef.current = [];

    definirErroRequisicao(null);
    definirUltimoBriefing(dados);
    definirResultadoOrquestracao(null);
    definirEmExecucao(true);
    definirGeracaoConcluida(false);
    definirEtapaAtual(1);

    const scrollStatus = setTimeout(() => {
      secaoStatusRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
    temporizadoresRef.current.push(scrollStatus);

    const temporizador1 = setTimeout(() => definirEtapaAtual(2), 600);
    const temporizador2 = setTimeout(() => definirEtapaAtual(3), 1200);
    const temporizador3 = setTimeout(() => definirEtapaAtual(4), 1800);
    temporizadoresRef.current.push(temporizador1, temporizador2, temporizador3);

    try {
      const resposta = await fetch(`${urlAtiva}/api/v1/campanhas/gerar`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dados),
      });

      if (!resposta.ok) {
        let mensagemErro =
          "Erro: Falha no processamento da campanha pelo servidor. Solução: Verifique os dados do briefing e tente novamente.";
        let corpoErro: { detail?: unknown } | null = null;
        try {
          corpoErro = (await resposta.json()) as { detail?: unknown };
          if (
            typeof corpoErro?.detail === "string" &&
            corpoErro.detail.trim()
          ) {
            mensagemErro = corpoErro.detail;
          }
        } catch {
          mensagemErro =
            "Erro: O servidor retornou uma resposta em formato inválido. Solução: Reinicie o backend e tente novamente.";
        }
        throw new Error(mensagemErro);
      }

      const dadosOrquestrados: ResultadoOrquestracao = await resposta.json();
      await new Promise((resolve) => setTimeout(resolve, 2500));
      definirResultadoOrquestracao(dadosOrquestrados);
      definirConectado(true);

      definirEtapaAtual(5);
      definirEmExecucao(false);
      definirGeracaoConcluida(true);

      const scrollGaleria = setTimeout(() => {
        secaoGaleriaRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 200);
      temporizadoresRef.current.push(scrollGaleria);
    } catch (erroCapturado: unknown) {
      temporizadoresRef.current.forEach(clearTimeout);
      temporizadoresRef.current = [];

      definirEmExecucao(false);
      definirEtapaAtual(0);
      definirGeracaoConcluida(false);

      const mensagemErro =
        erroCapturado instanceof Error
          ? erroCapturado.message
          : String(erroCapturado);

      const falhaDeRede =
        erroCapturado instanceof TypeError ||
        /failed to fetch|networkerror|load failed|network request failed/i.test(
          mensagemErro,
        );
      const mensagemFinal = falhaDeRede
        ? `Erro: Falha de conexão com a API (${urlAtiva}). Solução: Inicie o servidor FastAPI na porta 8000 ou clique em 'Gerar em Modo Demonstração'.`
        : mensagemErro.startsWith("Erro:")
        ? mensagemErro
        : `Erro: ${mensagemErro}. Solução: Revise as informações enviadas e tente novamente.`;

      definirConectado(false);
      definirErroRequisicao(mensagemFinal);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* 🔹 1. Plano de Fundo Composto Exclusivo do Estúdio: Mesh Gradient + Respingos de Tinta 3D */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none select-none overflow-hidden -z-10"
      >
        {/* Camada 1: Mesh Gradient (Plano de Fundo Tecnológico Suave) */}
        <div className="absolute top-[-10%] left-[-5%] w-[520px] h-[520px] bg-blue-500/20 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[-10%] w-[620px] h-[620px] bg-emerald-500/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-15%] left-[28%] w-[700px] h-[700px] bg-rose-500/15 rounded-full blur-[130px]" />
        <div className="absolute top-[45%] left-[12%] w-[450px] h-[450px] bg-amber-400/10 rounded-full blur-[130px]" />

        {/* Camada 2: Respingos e Fios de Tinta Esmalte 3D (Apenas no Estúdio de Criação) */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1600 1000"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Sombra suave que dá a sensação de tinta espessa em relevo 3D sobre o piso branco */}
            <filter id="sombra-tinta-3d" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="3" dy="7" stdDeviation="5.5" floodColor="#0f172a" floodOpacity="0.22" />
            </filter>
          </defs>

          {/* ========================================================================= */}
          {/* 🎨 1. RESPINFOS & FILETES ROSA / MAGENTA (Cópia fiel ao anúncio Suvinil)  */}
          {/* ========================================================================= */}
          <g filter="url(#sombra-tinta-3d)">
            {/* --- Base da Tinta Rosa --- */}
            {/* Fios finos transversais de ação rápida */}
            <path
              d="M960,110 Q1240,175 1510,240"
              stroke="#e11d48"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M1040,30 Q1150,195 1430,375"
              stroke="#e11d48"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M1170,470 Q1370,550 1560,530"
              stroke="#e11d48"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M1230,750 Q1355,850 1520,900"
              stroke="#e11d48"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Tronco principal descendo com curvas e loops grossos */}
            <path
              d="M1115,-40 C1175,80 1240,160 1210,265 C1180,365 1260,425 1315,505 C1365,585 1385,720 1335,820 C1295,900 1345,960 1420,1040"
              stroke="#e11d48"
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Gancho / alça bulbosa em 'U' (idêntica à foto Suvinil) */}
            <path
              d="M1315,505 C1250,565 1205,650 1230,740 C1250,815 1320,845 1355,785 C1380,740 1355,675 1320,655"
              stroke="#e11d48"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Gotão pendurado na curva inferior direita (estilo 'J' espesso da foto) */}
            <path
              d="M1340,780 C1360,820 1385,860 1410,840 C1435,815 1430,730 1395,680"
              stroke="#e11d48"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* Gotas bulbosas, esferas e amendoim duplo (idêntico à foto) */}
            <circle cx="1115" cy="95" r="16" fill="#e11d48" />
            <circle cx="1055" cy="45" r="14" fill="#e11d48" />
            <circle cx="1210" cy="265" r="19" fill="#e11d48" />
            <circle cx="1340" cy="625" r="17" fill="#e11d48" />
            <circle cx="1270" cy="815" r="21" fill="#e11d48" />
            <circle cx="1405" cy="830" r="19" fill="#e11d48" />
            <circle cx="1445" cy="195" r="9" fill="#e11d48" />
            <circle cx="1495" cy="275" r="8" fill="#e11d48" />
            <circle cx="1385" cy="425" r="11" fill="#e11d48" />
            <circle cx="1195" cy="655" r="9" fill="#e11d48" />
            <circle cx="1250" cy="745" r="13" fill="#e11d48" />
            <circle cx="1425" cy="855" r="11" fill="#e11d48" />

            {/* Gota dupla 'amendoim' (duas gotas conectadas por haste fina como na foto) */}
            <path
              d="M1295,310 C1295,296 1317,296 1317,310 C1317,320 1308,324 1308,332 C1308,340 1318,344 1318,354 C1318,368 1294,368 1294,354 C1294,344 1304,340 1304,332 C1304,324 1295,320 1295,310 Z"
              fill="#e11d48"
            />

            {/* --- Efeito 3D: Brilho Especular Líquido (Gleam branco nos cordões e gotas) --- */}
            <path
              d="M1115,-40 C1175,80 1240,160 1210,265 C1180,365 1260,425 1315,505 C1365,585 1385,720 1335,820 C1295,900 1345,960 1420,1040"
              stroke="#ffffff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.65"
            />
            <path
              d="M1315,505 C1250,565 1205,650 1230,740 C1250,815 1320,845 1355,785 C1380,740 1355,675 1320,655"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M1340,780 C1360,820 1385,860 1410,840 C1435,815 1430,730 1395,680"
              stroke="#ffffff"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.65"
            />
            <path
              d="M960,110 Q1240,175 1510,240"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M1040,30 Q1150,195 1430,375"
              stroke="#ffffff"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.5"
            />

            {/* Reflexos especulares nas gotas (pontos de luz 3D) */}
            <ellipse cx="1110" cy="90" rx="6" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 1110 90)" />
            <ellipse cx="1203" cy="258" rx="7" ry="4.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 1203 258)" />
            <ellipse cx="1263" cy="808" rx="8" ry="5" fill="#ffffff" opacity="0.8" transform="rotate(-25 1263 808)" />
            <ellipse cx="1398" cy="822" rx="7" ry="4.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 1398 822)" />
            <ellipse cx="1335" cy="620" rx="5" ry="3.5" fill="#ffffff" opacity="0.75" transform="rotate(-25 1335 620)" />
            <circle cx="1303" cy="306" r="3" fill="#ffffff" opacity="0.8" />
            <circle cx="1304" cy="350" r="3.5" fill="#ffffff" opacity="0.8" />
          </g>

          {/* ========================================================================= */}
          {/* 🎨 2. RESPINFOS & FILETES AZUIS (Lado Esquerdo - Alto Impacto e Fluidez)  */}
          {/* ========================================================================= */}
          <g filter="url(#sombra-tinta-3d)">
            {/* Fios de ação transversais finos */}
            <path
              d="M-20,180 Q220,120 460,190"
              stroke="#2563eb"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M80,360 Q280,430 530,375"
              stroke="#2563eb"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M40,680 Q260,610 450,720"
              stroke="#2563eb"
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Cordão principal azul descendo com laço fluido e dinâmico */}
            <path
              d="M-40,60 C80,90 180,140 220,240 C250,330 180,420 140,510 C100,600 160,700 240,780 C310,840 330,940 290,1050"
              stroke="#2563eb"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Laço e gancho com terminação em bulbo esmaltado */}
            <path
              d="M220,240 C310,290 365,370 335,465 C305,535 235,525 190,470"
              stroke="#2563eb"
              strokeWidth="11"
              strokeLinecap="round"
            />

            {/* Gotas bulbosas e respingos isolados azuis */}
            <circle cx="220" cy="240" r="17" fill="#2563eb" />
            <circle cx="335" cy="465" r="19" fill="#2563eb" />
            <circle cx="140" cy="510" r="16" fill="#2563eb" />
            <circle cx="240" cy="780" r="18" fill="#2563eb" />
            <circle cx="390" cy="180" r="9" fill="#2563eb" />
            <circle cx="475" cy="205" r="7" fill="#2563eb" />
            <circle cx="425" cy="400" r="11" fill="#2563eb" />
            <circle cx="495" cy="380" r="7" fill="#2563eb" />
            <circle cx="290" cy="620" r="9" fill="#2563eb" />
            <circle cx="380" cy="700" r="10" fill="#2563eb" />

            {/* Gota dupla 'amendoim' azul */}
            <path
              d="M260,320 C260,308 280,308 280,320 C280,328 272,332 272,340 C272,348 282,352 282,360 C282,372 260,372 260,360 C260,352 270,348 270,340 C270,332 260,328 260,320 Z"
              fill="#2563eb"
            />

            {/* Brilho Especular 3D Azul */}
            <path
              d="M-40,60 C80,90 180,140 220,240 C250,330 180,420 140,510 C100,600 160,700 240,780 C310,840 330,940 290,1050"
              stroke="#ffffff"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.65"
            />
            <path
              d="M220,240 C310,290 365,370 335,465 C305,535 235,525 190,470"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              d="M80,360 Q280,430 530,375"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.5"
            />
            <ellipse cx="213" cy="233" rx="7" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 213 233)" />
            <ellipse cx="328" cy="458" rx="7.5" ry="4.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 328 458)" />
            <ellipse cx="233" cy="773" rx="7" ry="4.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 233 773)" />
            <circle cx="268" cy="317" r="3" fill="#ffffff" opacity="0.8" />
            <circle cx="270" cy="358" r="3.2" fill="#ffffff" opacity="0.8" />
          </g>

          {/* ========================================================================= */}
          {/* 🎨 3. RESPINFOS & FILETES VERDES ESMERALDA (Base e Lateral Inferior)     */}
          {/* ========================================================================= */}
          <g filter="url(#sombra-tinta-3d)">
            {/* Traçado sinuoso que sobe a partir da base inferior */}
            <path
              d="M1010,1050 C1050,920 1140,860 1195,760 C1245,670 1205,580 1145,540 C1075,490 1015,540 975,620 C935,700 865,740 775,720"
              stroke="#10b981"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M835,635 Q1095,680 1360,620"
              stroke="#10b981"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M1035,780 Q1220,890 1450,850"
              stroke="#10b981"
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Gotas e extremidades verdes */}
            <circle cx="775" cy="720" r="17" fill="#10b981" />
            <circle cx="975" cy="620" r="15" fill="#10b981" />
            <circle cx="1195" cy="760" r="17" fill="#10b981" />
            <circle cx="890" cy="650" r="9" fill="#10b981" />
            <circle cx="930" cy="660" r="6" fill="#10b981" />
            <circle cx="1285" cy="650" r="10" fill="#10b981" />
            <circle cx="1385" cy="860" r="12" fill="#10b981" />

            {/* Brilho Especular 3D Verde */}
            <path
              d="M1010,1050 C1050,920 1140,860 1195,760 C1245,670 1205,580 1145,540 C1075,490 1015,540 975,620 C935,700 865,740 775,720"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.65"
            />
            <ellipse cx="769" cy="714" rx="7" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 769 714)" />
            <ellipse cx="1189" cy="754" rx="7" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 1189 754)" />
          </g>

          {/* ========================================================================= */}
          {/* 🎨 4. RESPINFOS & FILETES AMARELOS OURO (Centro e Topo)                  */}
          {/* ========================================================================= */}
          <g filter="url(#sombra-tinta-3d)">
            <path
              d="M420,-30 C460,90 530,170 610,190 C690,210 740,160 760,110 C780,50 720,0 660,10"
              stroke="#f59e0b"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M580,180 Q740,250 920,200"
              stroke="#f59e0b"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M360,120 Q560,70 780,140"
              stroke="#f59e0b"
              strokeWidth="3.8"
              strokeLinecap="round"
            />

            {/* Gotas amarelas soltas */}
            <circle cx="610" cy="190" r="16" fill="#f59e0b" />
            <circle cx="760" cy="110" r="14" fill="#f59e0b" />
            <circle cx="660" cy="10" r="15" fill="#f59e0b" />
            <circle cx="810" cy="230" r="9" fill="#f59e0b" />
            <circle cx="875" cy="215" r="10" fill="#f59e0b" />
            <circle cx="925" cy="200" r="7" fill="#f59e0b" />

            {/* Brilho Especular 3D Amarelo */}
            <path
              d="M420,-30 C460,90 530,170 610,190 C690,210 740,160 760,110 C780,50 720,0 660,10"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.7"
            />
            <ellipse cx="604" cy="184" rx="6.5" ry="4" fill="#ffffff" opacity="0.8" transform="rotate(-25 604 184)" />
            <ellipse cx="754" cy="104" rx="5.5" ry="3.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 754 104)" />
          </g>

          {/* ========================================================================= */}
          {/* 🎨 5. RESPINFOS & FILETES VIOLETA (Centro-Inferior e Lateral)             */}
          {/* ========================================================================= */}
          <g filter="url(#sombra-tinta-3d)">
            <path
              d="M340,780 C410,720 480,740 520,810 C560,880 540,960 480,1010"
              stroke="#8b5cf6"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M260,820 Q440,790 620,860"
              stroke="#8b5cf6"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="520" cy="810" r="13" fill="#8b5cf6" />
            <circle cx="480" cy="1010" r="15" fill="#8b5cf6" />
            <circle cx="580" cy="840" r="8" fill="#8b5cf6" />

            {/* Brilho Especular 3D Violeta */}
            <path
              d="M340,780 C410,720 480,740 520,810 C560,880 540,960 480,1010"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.65"
            />
            <ellipse cx="515" cy="805" rx="5.5" ry="3.5" fill="#ffffff" opacity="0.8" transform="rotate(-25 515 805)" />
          </g>
        </svg>
      </div>

      {/* Cabeçalho */}
      <div className="relative z-30">
        <Cabecalho conectado={conectado} />
      </div>

      {/* Conteúdo Principal com relative z-10 */}
      <main
        id="conteudo-principal"
        className="relative z-10 mx-auto max-w-7xl px-6 py-6 sm:px-8 space-y-12 flex-1"
      >
        {/* 🔹 2. Hero Section Livre (Sem Caixa, com Logo Gigante e Centralizado) */}
        <div className="flex flex-col items-center justify-center text-center w-full mt-10">
          {/* Logomarca Gigante Centralizada: width={640} e height={240} */}
          <div className="flex items-center justify-center mb-8">
            <Image
              src="/logo-rec.png"
              alt="Logo Retail Engine Creative"
              width={640}
              height={240}
              priority
              className="h-auto w-[360px] sm:w-[500px] md:w-[640px] max-w-full object-contain drop-shadow-sm"
            />
          </div>

          {/* Tagline Delicada */}
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50/90 px-4 py-1.5 border border-blue-200/60 mb-5 shadow-2xs">
            <span className="flex h-2 w-2 rounded-full bg-blue-600" />
            <span className="text-xs sm:text-sm font-light tracking-wider text-blue-700 uppercase">
              Estúdio Criativo Inteligente & Multicanal
            </span>
          </div>

          {/* 🔹 3. Tipografia Delicada: text-4xl font-light */}
          <h1 className="text-3xl sm:text-4xl font-light text-slate-800 tracking-tight leading-tight max-w-3xl mx-auto">
            Criação e Adaptação de Campanhas
          </h1>

          {/* Descrição Centralizada com text-lg font-light text-slate-600 */}
          <p className="mt-3.5 text-base sm:text-lg font-light text-slate-600 leading-relaxed max-w-3xl mx-auto text-center">
            Preencha o briefing estratégico e gere peças criativas para múltiplos canais com conformidade sanitária automática.
          </p>
        </div>

        {/* Alerta de Erro Ergonômico com Ação de Continuidade (Fallback Inteligente) */}
        {erroRequisicao && (
          <div
            role="alert"
            aria-live="assertive"
            className="relative z-10 rounded-[2rem] border border-rose-300/70 bg-rose-50/80 backdrop-blur-xl p-8 text-rose-900 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 animate-fadeIn"
          >
            <div className="flex items-start gap-5">
              <AlertTriangle className="h-8 w-8 text-rose-600 shrink-0 mt-1" />
              <div className="space-y-1.5 text-left">
                <h4 className="font-bold text-xl text-rose-950">
                  Aviso de Conexão com o Servidor
                </h4>
                <p className="text-base text-rose-800 leading-relaxed font-medium">
                  {erroRequisicao}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  definirErroRequisicao(null);
                  definirEtapaAtual(5);
                  definirGeracaoConcluida(true);
                  setTimeout(() => {
                    secaoGaleriaRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }, 150);
                }}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition cursor-pointer"
              >
                Gerar em Modo Demonstração
              </button>
              <button
                type="button"
                onClick={() => definirErroRequisicao(null)}
                className="rounded-xl border border-rose-300 bg-white/80 hover:bg-white px-4 py-2.5 text-sm font-semibold text-rose-800 transition cursor-pointer"
              >
                Dispensar
              </button>
            </div>
          </div>
        )}

        {/* Seção do Formulário de Briefing com Container Glassmorphism */}
        <section className="relative z-10">
          <FormularioBriefing
            aoEnviar={tratarEnvioBriefing}
            carregando={emExecucao}
          />
        </section>

        {/* Seção de Status dos Agentes */}
        {(emExecucao || etapaAtual > 0) && (
          <div ref={secaoStatusRef} className="relative z-10 scroll-mt-24 space-y-5">
            <div className="flex items-center gap-3 px-3">
              <span className="text-2xl sm:text-3xl font-light tracking-tight text-slate-800">
                Progresso dos Agentes
              </span>
              <ArrowDown className="h-5 w-5 text-blue-600 animate-bounce" />
            </div>

            <StatusMotor
              etapaAtual={geracaoConcluida ? 5 : etapaAtual}
              emExecucao={emExecucao}
            />
          </div>
        )}

        {/* Galeria de Resultados */}
        {(geracaoConcluida || emExecucao) && (
          <div ref={secaoGaleriaRef} className="relative z-10 scroll-mt-24 space-y-5">
            <div className="flex items-center gap-3 px-3">
              <span className="text-2xl sm:text-3xl font-light tracking-tight text-slate-800">
                {emExecucao
                  ? "Renderização Visual em Andamento..."
                  : "Criativos Gerados"}
              </span>
              {emExecucao ? (
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600" />
                </span>
              ) : (
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              )}
            </div>

            <GaleriaCriativos
              briefing={ultimoBriefing}
              resultadoOrquestracao={resultadoOrquestracao}
              carregando={emExecucao}
            />
          </div>
        )}
      </main>

      {/* Rodapé Tecnológico com Glassmorphism */}
      <footer className="relative z-10 mt-28 border-t border-white/60 bg-white/60 backdrop-blur-xl py-10 text-center shadow-lg">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-base text-slate-600 font-medium">
            © 2026 <strong className="font-semibold text-slate-800">Retail Engine Creative</strong>. Todos os direitos reservados.
          </span>
          <span className="text-sm text-slate-500 font-medium">
            Plataforma Criativa • Multi-Agentes & Governança de Marca
          </span>
        </div>
      </footer>
    </div>
  );
}
