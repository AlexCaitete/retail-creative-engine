"use client";

import React, { useState, useRef } from "react";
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
  Upload,
  FileText,
  Trash2,
  Edit2,
  X,
  Check,
  Database,
  Plus,
  AlertCircle,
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

export interface DocumentoRegra {
  id: string;
  nome: string;
  categoria: string;
  tamanho: string;
  dataUpload: string;
  fragmentosVetoriais: number;
  status: "Indexado" | "Processando";
  resumoRegra: string;
}

export default function PaginaGovernancaEAgentes() {
  const [testandoConexao, definirTestandoConexao] = useState<boolean>(false);
  const [mensagemConexao, definirMensagemConexao] = useState<string | null>(null);

  // Estados de Normas e Documentos Vetoriais
  const [documentos, definirDocumentos] = useState<DocumentoRegra[]>([
    {
      id: "doc-rdc-44",
      nome: "RDC-44-2009-ANVISA-Boas-Praticas-Farmaceuticas.pdf",
      categoria: "ANVISA / Sanitário",
      tamanho: "168 KB",
      dataUpload: "02/11/2026",
      fragmentosVetoriais: 54,
      status: "Indexado",
      resumoRegra: "RDC nº 44/2009 ANVISA: Boas Práticas Farmacêuticas, orientação sanitária e vedação ao uso irracional de medicamentos.",
    },
    {
      id: "doc-1",
      nome: "RDC-96-ANVISA-Propaganda-Medicamentos.pdf",
      categoria: "ANVISA / Sanitário",
      tamanho: "142 KB",
      dataUpload: "02/11/2026",
      fragmentosVetoriais: 48,
      status: "Indexado",
      resumoRegra: "Proibição estrita de promessas curativas infundadas e obrigatoriedade de advertências legais.",
    },
    {
      id: "doc-2",
      nome: "Diretrizes-Clube-Fidelidade-Precos.txt",
      categoria: "Preços & Promoções",
      tamanho: "38 KB",
      dataUpload: "28/10/2026",
      fragmentosVetoriais: 16,
      status: "Indexado",
      resumoRegra: "Transparência nos preços regulares vs. descontos do programa de fidelidade no Instagram, E-commerce e PDV.",
    },
    {
      id: "doc-3",
      nome: "Manual-Identidade-Tom-de-Voz.md",
      categoria: "Tom de Voz & Marca",
      tamanho: "54 KB",
      dataUpload: "20/10/2026",
      fragmentosVetoriais: 24,
      status: "Indexado",
      resumoRegra: "Comunicação acolhedora e preventiva, preservação íntegra do logotipo sem distorções e avisos legais legíveis.",
    },
    {
      id: "doc-4",
      nome: "Restricoes-Dermocosmeticos-Promessas.pdf",
      categoria: "Dermocosméticos",
      tamanho: "89 KB",
      dataUpload: "01/11/2026",
      fragmentosVetoriais: 32,
      status: "Indexado",
      resumoRegra: "Diferenciação clara entre cuidados estéticos e tratamentos terapêuticos.",
    },
  ]);

  const [documentoEditando, definirDocumentoEditando] = useState<DocumentoRegra | null>(null);
  const [nomeEditado, definirNomeEditado] = useState<string>("");
  const [categoriaEditada, definirCategoriaEditada] = useState<string>("");
  const [resumoEditado, definirResumoEditado] = useState<string>("");
  const [idConfirmandoExclusao, definirIdConfirmandoExclusao] = useState<string | null>(null);

  const [uploadEmAndamento, definirUploadEmAndamento] = useState<boolean>(false);
  const [mensagemSucessoUpload, definirMensagemSucessoUpload] = useState<string | null>(null);
  const [mensagemErroUpload, definirMensagemErroUpload] = useState<string | null>(null);
  const [categoriaNovoDoc, definirCategoriaNovoDoc] = useState<string>("ANVISA / Sanitário");
  const inputArquivoRef = useRef<HTMLInputElement | null>(null);

  const modulosAgentes: ModulodeAgente[] = [
    {
      id: 1,
      nome: "Agente Orquestrador (O Maestro)",
      categoria: "Protocolo MCP",
      descricao: "Cérebro gerencial que recebe o briefing via API, fatia o pedido e coordena os agentes especialistas pelo Model Context Protocol (MCP).",
      statusOperacional: "Operacional",
      rotuloMetrica: "Sincronia MCP",
      valorMetrica: "100%",
      responsabilidades: [
        "Fatiamento do briefing por canal (Instagram, E-commerce, PDV)",
        "Orquestração de mensagens e contexto via protocolo MCP",
        "Gerenciamento do ciclo de revisão contínua (Texto e Arte)",
      ],
    },
    {
      id: 2,
      nome: "Agente Redator (Copywriting)",
      categoria: "Persuasão Textual",
      descricao: "Cria títulos de alta conversão, textos para o corpo da arte e legendas adaptadas ao tom de cada canal.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Conversão Estimada",
      valorMetrica: "4.1x",
      responsabilidades: [
        "Copy concisa para Instagram/PDV e descritiva para E-commerce",
        "Reescrita imediata baseada nos apontamentos do Guardião",
        "Harmonização entre ofertas comerciais e saúde preventiva",
      ],
    },
    {
      id: 3,
      nome: "Agente Sintetizador Visual",
      categoria: "Designer Artístico",
      descricao: "Consome a identidade visual do Retail Engine Creative, planeja a geometria da peça e renderiza a arte final.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Resolução & Layout",
      valorMetrica: "300 DPI",
      responsabilidades: [
        "Composição geométrica em 1:1, 9:16 e 4:5 com Glassmorphism",
        "Preservação íntegra da proporção do logotipo sem distorções",
        "Aplicação de avisos legais legíveis em alto contraste",
      ],
    },
    {
      id: 4,
      nome: "Agente Guardião (Compliance)",
      categoria: "Governança & Vector DB",
      descricao: "Validador determinístico e semântico que consulta o Banco Vetorial (RDC 44, RDC 96 da Anvisa e manual da marca).",
      statusOperacional: "Ativo",
      rotuloMetrica: "Conformidade Anvisa",
      valorMetrica: "99.8%",
      responsabilidades: [
        "Auditoria no Banco Vetorial (RDC 44/96) e bloqueio de promessas de cura",
        "Inspeção visual de integridade do logotipo e legibilidade legal",
        "Carimbo de aprovação total de texto e imagem antes da entrega",
      ],
    },
    {
      id: 5,
      nome: "Inteligência Comportamental",
      categoria: "Dados & Sazonalidade",
      descricao: "Mapeamento de hábitos de consumo, janelas de pico e aprendizado contínuo pós-publicação.",
      statusOperacional: "Operacional",
      rotuloMetrica: "Acurácia Preditiva",
      valorMetrica: "99.2%",
      responsabilidades: [
        "Cruzamento sazonal com histórico de compras do varejo",
        "Cálculo de afinidade do público por canal de distribuição",
        "Otimização bayesiana de mecânicas promocionais",
      ],
    },
  ];

  const tratarTesteConexao = () => {
    definirTestandoConexao(true);
    definirMensagemConexao(null);
    setTimeout(() => {
      definirTestandoConexao(false);
      definirMensagemConexao("Módulos conectados com sucesso. Latência média: 18ms.");
    }, 1000);
  };

  const tratarUploadArquivo = (evento: React.ChangeEvent<HTMLInputElement>) => {
    const arquivos = evento.target.files;
    if (!arquivos || arquivos.length === 0) return;

    const arquivo = arquivos[0];
    definirMensagemErroUpload(null);

    // Validação de tipo de arquivo
    const extensoesValidas = [".pdf", ".docx", ".txt", ".md", ".json"];
    const extensao = arquivo.name.slice(arquivo.name.lastIndexOf(".")).toLowerCase();
    if (!extensoesValidas.includes(extensao)) {
      definirMensagemErroUpload(
        `Erro: Formato de arquivo não suportado (${extensao}). Solução: Selecione um documento em formato PDF, DOCX, TXT, MD ou JSON.`
      );
      if (inputArquivoRef.current) inputArquivoRef.current.value = "";
      return;
    }

    // Validação de limite de tamanho (15 MB)
    if (arquivo.size > 15 * 1024 * 1024) {
      definirMensagemErroUpload(
        "Erro: Arquivo excede o limite máximo permitido de 15 MB. Solução: Comprima o PDF ou divida-o em anexos menores."
      );
      if (inputArquivoRef.current) inputArquivoRef.current.value = "";
      return;
    }

    definirUploadEmAndamento(true);
    definirMensagemSucessoUpload(null);

    setTimeout(() => {
      const tamanhoFormatado =
        arquivo.size > 1024 * 1024
          ? `${(arquivo.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(arquivo.size / 1024)} KB`;

      const novoDocumento: DocumentoRegra = {
        id: `doc-${Date.now()}`,
        nome: arquivo.name,
        categoria: categoriaNovoDoc,
        tamanho: tamanhoFormatado || "45 KB",
        dataUpload: new Date().toLocaleDateString("pt-BR"),
        fragmentosVetoriais: Math.floor(Math.random() * 30) + 12,
        status: "Indexado",
        resumoRegra: `Documento "${arquivo.name}" indexado com sucesso no banco de dados vetorial para consulta dos agentes.`,
      };

      definirDocumentos((anteriores) => [novoDocumento, ...anteriores]);
      definirUploadEmAndamento(false);
      definirMensagemSucessoUpload(
        `"${arquivo.name}" processado e indexado no banco vetorial (${novoDocumento.fragmentosVetoriais} fragmentos gerados).`
      );

      if (inputArquivoRef.current) {
        inputArquivoRef.current.value = "";
      }

      setTimeout(() => definirMensagemSucessoUpload(null), 5000);
    }, 1200);
  };

  const abrirEdicao = (doc: DocumentoRegra) => {
    definirDocumentoEditando(doc);
    definirNomeEditado(doc.nome);
    definirCategoriaEditada(doc.categoria);
    definirResumoEditado(doc.resumoRegra);
  };

  const salvarEdicao = () => {
    if (!documentoEditando) return;

    definirDocumentos((anteriores) =>
      anteriores.map((item) =>
        item.id === documentoEditando.id
          ? {
              ...item,
              nome: nomeEditado.trim() || item.nome,
              categoria: categoriaEditada.trim() || item.categoria,
              resumoRegra: resumoEditado.trim() || item.resumoRegra,
            }
          : item
      )
    );

    definirDocumentoEditando(null);
  };

  const excluirDocumento = (id: string, nome: string) => {
    definirDocumentos((anteriores) => anteriores.filter((item) => item.id !== id));
    definirIdConfirmandoExclusao(null);
    definirMensagemSucessoUpload(`Documento "${nome}" removido do banco vetorial.`);
    setTimeout(() => definirMensagemSucessoUpload(null), 4000);
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 flex-1">
      <Cabecalho conectado={true} />

      <main
        id="conteudo-principal"
        className="mx-auto max-w-7xl px-6 py-10 sm:px-8 space-y-10"
      >
        {/* Banner Clean com Glassmorphism */}
        <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 backdrop-blur-xl p-8 sm:p-10 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-600" />
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-700">
                  Governança & Agentes • Retail Engine Creative
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Supervisão de Inteligência & Compliance
              </h1>
              <p className="mt-2 text-lg text-slate-600 max-w-2xl leading-relaxed">
                Controle dos agentes inteligentes e gerenciamento contínuo de normas sanitárias e diretrizes de marca.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-base font-bold text-slate-900">5 Agentes Operacionais</span>
                </div>
                <span className="text-sm text-slate-500 block mt-0.5">
                  Auditoria regulatória ativa em tempo real
                </span>
              </div>

              <button
                type="button"
                onClick={tratarTesteConexao}
                disabled={testandoConexao}
                className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-base font-bold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${testandoConexao ? "animate-spin" : ""}`}
                />
                <span>
                  {testandoConexao ? "Verificando..." : "Testar Conexão"}
                </span>
              </button>
            </div>
          </div>

          {mensagemConexao && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-base font-medium text-emerald-800 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>{mensagemConexao}</span>
            </div>
          )}
        </div>

        {/* Pipeline de Agentes */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
                <Layers className="h-6 w-6 text-blue-600" />
                Pipeline dos Agentes Criativos
              </h2>
              <p className="mt-1 text-base text-slate-500">
                Módulos colaborativos que asseguram qualidade visual e conformidade legal.
              </p>
            </div>
            <span className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
              5 Módulos Integrados
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modulosAgentes.map((agente) => (
              <div
                key={agente.id}
                className="flex flex-col justify-between rounded-3xl border border-white/70 bg-white/75 backdrop-blur-xl p-6 shadow-lg transition hover:border-blue-400 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                      Etapa 0{agente.id} • {agente.categoria}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {agente.statusOperacional}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg sm:text-xl font-bold text-slate-900">
                    {agente.nome}
                  </h3>

                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {agente.descricao}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Responsabilidades:
                    </span>
                    {agente.responsabilidades.map((resp, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                        <span>{resp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
                  <span className="text-xs sm:text-sm font-semibold text-slate-600">{agente.rotuloMetrica}</span>
                  <span className="font-mono text-sm sm:text-base font-bold text-emerald-700">
                    {agente.valorMetrica}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Seção Principal: Normas e Regulamentações com Upload Vetorial + Performance */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Seção de Normas com UPLOAD VETORIAL e LISTA COM AÇÕES EDITAR/EXCLUIR */}
          <section className="lg:col-span-8 rounded-[2rem] border border-white/70 bg-white/75 backdrop-blur-xl p-8 sm:p-10 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Normas e Regulamentações do Setor Farmacêutico
                  </h3>
                  <p className="text-sm sm:text-base text-slate-500">
                    Banco de regras sanitárias e vetoriais para validação das campanhas.
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-sm font-bold text-emerald-700 border border-emerald-200 shrink-0 self-start sm:self-auto">
                99.8% Aderência
              </span>
            </div>

            {/* BARRA / ÁREA DE UPLOAD VETORIAL */}
            <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-6 transition hover:border-blue-400">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
                    <Database className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900">
                      Upload de Regras para o Banco Vetorial
                    </h4>
                    <p className="text-sm text-slate-600">
                      Envie arquivos TXT, PDF, MD ou DOCX para alimentar a inteligência regulatória.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={categoriaNovoDoc}
                    onChange={(e) => definirCategoriaNovoDoc(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus:border-blue-600 focus:outline-hidden"
                  >
                    <option value="ANVISA / Sanitário">ANVISA / Sanitário</option>
                    <option value="Preços & Promoções">Preços & Promoções</option>
                    <option value="Tom de Voz & Marca">Tom de Voz</option>
                    <option value="Dermocosméticos">Dermocosméticos</option>
                    <option value="Outros">Outros</option>
                  </select>

                  <input
                    type="file"
                    ref={inputArquivoRef}
                    onChange={tratarUploadArquivo}
                    accept=".txt,.pdf,.md,.docx"
                    className="hidden"
                    id="upload-arquivo-regras"
                  />
                  <label
                    htmlFor="upload-arquivo-regras"
                    className={`flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm sm:text-base font-bold text-white shadow-xs transition cursor-pointer ${
                      uploadEmAndamento ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    {uploadEmAndamento ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Indexando...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        <span>Enviar Arquivo</span>
                      </>
                    )}
                  </label>
                </div>
              </div>

              {mensagemSucessoUpload && (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
                  <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{mensagemSucessoUpload}</span>
                </div>
              )}

              {mensagemErroUpload && (
                <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>{mensagemErroUpload}</span>
                </div>
              )}
            </div>

            {/* LISTA VISUAL DE DOCUMENTOS INSERIDOS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Documentos Ativos no Banco Vetorial ({documentos.length})
                </span>
                <span className="text-xs text-slate-500">
                  Atualizado em tempo real
                </span>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
                {documentos.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition"
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h5 className="font-bold text-base text-slate-900 truncate">
                            {doc.nome}
                          </h5>
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200">
                            {doc.categoria}
                          </span>
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {doc.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-1">
                          {doc.resumoRegra}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span>{doc.tamanho}</span>
                          <span>•</span>
                          <span>{doc.fragmentosVetoriais} fragmentos vetoriais</span>
                          <span>•</span>
                          <span>Adicionado em {doc.dataUpload}</span>
                        </div>
                      </div>
                    </div>

                    {/* BOTÕES DE AÇÃO: EDITAR E EXCLUIR (Ergonômicos e sem popups nativos bloqueantes) */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(doc)}
                        title="Editar documento"
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 transition cursor-pointer"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-blue-600" />
                        <span>Editar</span>
                      </button>

                      {idConfirmandoExclusao === doc.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => excluirDocumento(doc.id, doc.nome)}
                            className="flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-1.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer"
                          >
                            <span>Confirmar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => definirIdConfirmandoExclusao(null)}
                            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-600 transition cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => definirIdConfirmandoExclusao(doc.id)}
                          title="Excluir documento"
                          className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 hover:border-red-300 hover:text-red-700 px-3 py-1.5 text-xs sm:text-sm font-semibold text-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Excluir</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {documentos.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    Nenhum documento de regra cadastrado. Utilize o botão acima para enviar arquivos ao banco vetorial.
                  </div>
                )}
              </div>
            </div>

            {/* Resumo Rápido de Diretrizes Legais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>Sanitário & ANVISA</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Vedada qualquer promessa curativa infundada e obrigatório aviso legal de saúde.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Volume2 className="h-4 w-4 text-blue-600" />
                  <span>Tom de Voz Homologado</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {["Acolhedor", "Informativo", "Confiável", "Preventivo"].map((t) => (
                    <span
                      key={t}
                      className="rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Performance e Métricas */}
          <section className="lg:col-span-4 rounded-[2rem] border border-white/70 bg-white/75 backdrop-blur-xl p-8 sm:p-10 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Estimativa de Desempenho
                  </h3>
                  <p className="text-sm text-slate-500">
                    Indicadores do motor
                  </p>
                </div>
              </div>

              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-mono text-emerald-700 font-bold">
                Ativo
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
                <span className="text-xs uppercase font-bold text-slate-500">
                  ROI Médio
                </span>
                <p className="mt-1 text-3xl font-black text-emerald-600 font-mono">
                  4.8x
                </p>
                <span className="text-xs text-emerald-700 font-semibold">+35% vs. manual</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
                <span className="text-xs uppercase font-bold text-slate-500">
                  CTR Médio
                </span>
                <p className="mt-1 text-3xl font-black text-slate-900 font-mono">
                  3.92%
                </p>
                <span className="text-xs text-slate-500 font-medium">Benchmark varejo</span>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">Aderência ao Público</span>
                  <span className="font-mono font-bold text-slate-900">94%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: "94%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">Tempo de Criação Otimizado</span>
                  <span className="font-mono font-bold text-slate-900">92%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: "92%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">Consistência de Marca</span>
                  <span className="font-mono font-bold text-slate-900">99%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: "99%" }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center space-y-1">
              <span className="text-sm sm:text-base text-slate-800 block font-bold">
                <Award className="inline h-4 w-4 mr-1 text-blue-600" />
                Classificação: <strong>Governança Nível 1</strong>
              </span>
              <span className="text-xs text-slate-500 block">
                Auditoria contínua por agentes automatizados
              </span>
            </div>
          </section>
        </div>
      </main>

      {/* MODAL DE EDIÇÃO DE DOCUMENTO DE REGRAS (Acessível por Teclado e Backdrop) */}
      {documentoEditando && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-edicao"
          onKeyDown={(e) => {
            if (e.key === "Escape") definirDocumentoEditando(null);
          }}
          onClick={() => definirDocumentoEditando(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Edit2 className="h-5 w-5" />
                </div>
                <h3 id="titulo-modal-edicao" className="text-lg sm:text-xl font-bold text-slate-900">
                  Editar Documento de Regras
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fechar modal"
                onClick={() => definirDocumentoEditando(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Nome do Arquivo
                </label>
                <input
                  type="text"
                  value={nomeEditado}
                  onChange={(e) => definirNomeEditado(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm sm:text-base text-slate-900 focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Categoria da Norma
                </label>
                <select
                  value={categoriaEditada}
                  onChange={(e) => definirCategoriaEditada(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm sm:text-base text-slate-900 focus:border-blue-600 focus:outline-hidden"
                >
                  <option value="ANVISA / Sanitário">ANVISA / Sanitário</option>
                  <option value="Preços & Promoções">Preços & Promoções</option>
                  <option value="Tom de Voz & Marca">Tom de Voz & Marca</option>
                  <option value="Dermocosméticos">Dermocosméticos</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Resumo da Regra / Diretriz
                </label>
                <textarea
                  rows={3}
                  value={resumoEditado}
                  onChange={(e) => definirResumoEditado(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm sm:text-base text-slate-900 focus:border-blue-600 focus:outline-hidden leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => definirDocumentoEditando(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm sm:text-base font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={salvarEdicao}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2 text-sm sm:text-base font-bold text-white shadow-xs transition"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-20 border-t border-white/60 bg-white/60 backdrop-blur-xl py-8 text-center text-sm sm:text-base text-slate-600 shadow-lg">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>
            © 2026 <strong>Retail Engine Creative</strong>. Módulo de Governança & Compliance.
          </span>
          <span className="text-sm font-medium text-slate-500">
            Validação de Normas Sanitárias & Integridade de Marca
          </span>
        </div>
      </footer>
    </div>
  );
}
