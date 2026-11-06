import asyncio
import logging
import re
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from app.agents.analise_comportamental import AgenteAnaliseComportamental
from app.agents.especializados import AgenteCompliance, AgenteCopywriting, AgenteDesign
from app.agents.otimizacao_continua import AgenteOtimizacaoContinua
from app.agents.sintese_visual import AgenteSinteseVisual
from app.core.config import Configuracoes, obter_configuracoes
from app.core.mcp_protocol import SessaoContextoMCP
from app.services.banco_vetorial import BancoVetorialNormas, obter_banco_vetorial
from app.services.governanca_servico import ServicoGovernanca


logger = logging.getLogger("retail_engine.orquestrador")

PADRAO_HARD_BLOCK = re.compile(
    r"\b(emagrecimento|emagrecer\s+r[áa]pido|seca\s+barriga|venda\s+sem\s+receita\s+tarja\s+preta)\b",
    re.IGNORECASE,
)


class AgenteOrquestrador:
    """
    Agente Orquestrador (O Maestro):
    Cérebro gerencial do Retail Engine Creative. Recebe o briefing via API, fatia o pedido
    em tarefas menores por canal/formato, coordena os agentes especialistas pelo protocolo MCP
    e gerencia o ciclo contínuo de revisão de texto e layout junto ao Agente Guardião.
    """

    def __init__(
        self,
        identificador_sessao: Optional[str] = None,
        configuracoes: Optional[Configuracoes] = None,
        banco_vetorial: Optional[BancoVetorialNormas] = None,
    ) -> None:
        self.configuracoes = configuracoes or obter_configuracoes()
        self.identificador_sessao = identificador_sessao or "sessao_padrao"
        self.banco_vetorial = banco_vetorial or obter_banco_vetorial()
        self._trava_estado = asyncio.Lock()
        self._semaforo_ia = asyncio.Semaphore(self.configuracoes.concorrencia_maxima_ia)

        self.contexto_campanha: Dict[str, Any] = {}
        self.historico_decisoes: List[Dict[str, Any]] = []
        self.historico_feedback_compliance: List[Dict[str, Any]] = []
        self.status_operacional = "disponivel"

        self.agente_copy = AgenteCopywriting(self.configuracoes)
        self.agente_design = AgenteDesign()
        self.agente_compliance = AgenteCompliance(self.configuracoes, self.banco_vetorial)
        self.agente_analise = AgenteAnaliseComportamental()
        self.agente_sintese_visual = AgenteSinteseVisual(self.configuracoes)
        self.agente_otimizacao = AgenteOtimizacaoContinua()
        self.governanca = ServicoGovernanca(self.configuracoes.caminho_banco_governanca)
        self.ultimo_resultado: Dict[str, Any] = {}

    @staticmethod
    def _construir_contexto(dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "nome_campanha": dados_briefing.get("nomeCampanha", "Campanha Sem Título"),
            "objetivo": dados_briefing.get("objetivo", "Conversão e Engajamento"),
            "publico_alvo": dados_briefing.get("publicoAlvo", "Público Geral"),
            "mensagem_geral": dados_briefing.get("mensagemGeral", ""),
            "condicoes_oferta": dados_briefing.get("condicoesOferta", ""),
            "canais": dados_briefing.get("canais", []),
            "modo_operacao": dados_briefing.get("modoOperacao", "Padrao"),
            "data_registro": datetime.now().isoformat(),
        }

    async def definir_contexto_campanha(self, dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        novo_contexto = self._construir_contexto(dados_briefing)
        async with self._trava_estado:
            self.contexto_campanha = novo_contexto
            self.status_operacional = "contexto_definido"
        return novo_contexto

    async def obter_contexto(self) -> Dict[str, Any]:
        async with self._trava_estado:
            return dict(self.contexto_campanha)

    def _validar_hard_block(self, dados_briefing: Dict[str, Any]) -> None:
        texto_briefing = " ".join(str(valor) for valor in dados_briefing.values())
        correspondencia = PADRAO_HARD_BLOCK.search(texto_briefing)
        if correspondencia:
            termo = correspondencia.group(0)
            raise ValueError(
                "Falha Crítica de Compliance: Campanha reprovada por diretrizes de saúde (RDC 44/96 ANVISA). "
                f"O briefing contém o termo bloqueado '{termo}' e requer revisão humana."
            )

    async def avaliar_diretrizes_estrategicas(
        self, contexto_local: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        ctx = contexto_local if contexto_local is not None else self.contexto_campanha
        if not ctx:
            return {"valido": False, "mensagem": "Nenhum contexto de campanha foi definido previamente."}
        nome = ctx.get("nome_campanha", "")
        canais = ctx.get("canais", [])
        avaliacao = {
            "valido": bool(canais) and len(nome.strip()) >= 3,
            "total_canais_selecionados": len(canais),
            "recomendacao_tom": "Acolhedor, informativo e focado no bem-estar e na transparência de ofertas",
            "exige_auditoria_anvisa": True,
            "protocolo_orquestracao": "Model Context Protocol (MCP)",
            "data_avaliacao": datetime.now().isoformat(),
        }
        async with self._trava_estado:
            self.historico_decisoes.append({
                "etapa": "avaliacao_estrategica",
                "resultado": avaliacao,
                "timestamp": datetime.now().isoformat(),
            })
        return avaliacao

    async def _processar_formato(
        self,
        canal: str,
        formato: str,
        categoria_destaque: str,
        nome_campanha: str,
        objetivo: str,
        publico_alvo: str,
        mensagem_geral: str,
        condicoes_oferta: str,
        modo_operacao: str,
        contexto_execucao: Dict[str, Any],
        historico_feedback_local: List[Dict[str, Any]],
        sessao_mcp: SessaoContextoMCP,
    ) -> Dict[str, Any]:
        async with self._semaforo_ia:
            feedback_atual: List[str] = []
            resultado_copy: Dict[str, Any] = {}
            resultado_compliance: Dict[str, Any] = {}
            ajuste_aprendizado: Optional[Dict[str, Any]] = None
            tentativas = self.configuracoes.maximo_tentativas_compliance
            tentativa = 1

            for tentativa in range(1, tentativas + 1):
                sessao_mcp.registrar_transacao(
                    origem="agente_orquestrador",
                    destino="agente_redator",
                    ferramenta="gerar_headlines_e_chamadas",
                    status="enviado",
                    detalhe=f"Solicitando copy para {canal} ({formato}) - tentativa {tentativa}",
                )
                resultado_copy = await self.agente_copy.gerar_headlines_e_chamadas(
                    nome_campanha=nome_campanha,
                    objetivo=objetivo,
                    publico_alvo=publico_alvo,
                    canal=canal,
                    formato=formato,
                    mensagem_geral=mensagem_geral,
                    feedback_compliance=feedback_atual,
                )
                ajuste_aprendizado = self.agente_otimizacao.sugerir_ajuste_destaque(
                    resultado_copy["destaque_promocional"]
                )
                if ajuste_aprendizado:
                    resultado_copy["destaque_promocional"] = ajuste_aprendizado["destaque_aplicado"]

                sessao_mcp.registrar_transacao(
                    origem="agente_orquestrador",
                    destino="agente_guardiao",
                    ferramenta="auditar_conteudo_textual",
                    status="em_auditoria",
                    detalhe=f"Submetendo texto de {canal} ({formato}) à validação no Banco Vetorial (RDC 44/96)",
                )
                resultado_compliance = await self.agente_compliance.auditar_conteudo(
                    titulo=resultado_copy["titulo_principal"],
                    texto=resultado_copy["texto_apoio"],
                    chamada=resultado_copy["chamada_acao"],
                    destaque=resultado_copy["destaque_promocional"],
                    condicoes_oferta=condicoes_oferta,
                    contexto_campanha=contexto_execucao,
                )
                if resultado_compliance.get("sem_bloqueios"):
                    sessao_mcp.registrar_transacao(
                        origem="agente_guardiao",
                        destino="agente_orquestrador",
                        ferramenta="auditar_conteudo_textual",
                        status="aprovado",
                        detalhe=f"Texto aprovado pelo Guardião com score {resultado_compliance.get('pontuacao_conformidade')}%",
                    )
                    break

                feedback_atual = resultado_compliance.get("violacoes", [])
                registro_reprovacao = {
                    "canal": canal,
                    "formato": formato,
                    "tentativa": tentativa,
                    "violacoes": feedback_atual,
                    "instrucao_gerada": (
                        "Reescrever o conteúdo removendo as violações apontadas pelo Banco Vetorial da Anvisa: "
                        + "; ".join(feedback_atual)
                    ),
                    "timestamp": datetime.now().isoformat(),
                }
                historico_feedback_local.append(registro_reprovacao)
                sessao_mcp.registrar_transacao(
                    origem="agente_guardiao",
                    destino="agente_redator",
                    ferramenta="reescrever_com_feedback_anvisa",
                    status="reprovado_para_revisao",
                    detalhe=registro_reprovacao["instrucao_gerada"],
                )

            # Aciona o Sintetizador Visual via MCP
            sessao_mcp.registrar_transacao(
                origem="agente_orquestrador",
                destino="agente_sintetizador_visual",
                ferramenta="sintetizar_criativo",
                status="enviado",
                detalhe=f"Montando composição geométrica e arte para {canal} ({formato})",
            )
            resultado_design = self.agente_design.definir_diretrizes_visuais(
                canal=canal, formato=formato, modo_operacao=modo_operacao
            )
            resultado_sintese = self.agente_sintese_visual.sintetizar_criativo(
                conteudo_criativo=resultado_copy,
                diretrizes_visuais=resultado_design,
                aviso_legal=resultado_compliance["aviso_legal_obrigatorio"],
                categoria_destaque=categoria_destaque,
                condicoes_oferta=condicoes_oferta,
            )

            # Submete a arte montada pelo Sintetizador Visual ao Agente Guardião (Validação de Logo e Avisos Legais)
            auditoria_visual = self.agente_compliance.auditar_layout_visual(
                sintese_visual=resultado_sintese,
                diretrizes_visuais=resultado_design,
                aviso_legal=resultado_compliance["aviso_legal_obrigatorio"],
            )
            resultado_compliance["auditoria_visual_guardiao"] = auditoria_visual
            resultado_compliance["carimbo_aprovacao_total"] = bool(
                resultado_compliance.get("sem_bloqueios") and auditoria_visual.get("aprovado_visual")
            )

            sessao_mcp.registrar_transacao(
                origem="agente_guardiao",
                destino="agente_orquestrador",
                ferramenta="auditar_layout_visual",
                status="aprovado" if auditoria_visual["aprovado_visual"] else "alerta",
                detalhe=auditoria_visual["carimbo_guardiao"],
            )

            return {
                "formato": formato,
                "conteudo_criativo": resultado_copy,
                "diretrizes_visuais": resultado_design,
                "auditoria_compliance": resultado_compliance,
                "sintese_visual": resultado_sintese,
                "previsao_desempenho": self.agente_otimizacao.estimar_desempenho(canal, formato),
                "ajuste_aprendizado": ajuste_aprendizado,
                "tentativas_compliance": tentativa,
            }

    async def gerar_campanha(self, dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        contexto_execucao = await self.definir_contexto_campanha(dados_briefing)
        self._validar_hard_block(dados_briefing)

        if self.configuracoes.modo_demo:
            return await self._gerar_campanha_demo(dados_briefing)

        sessao_mcp = SessaoContextoMCP(self.configuracoes.nome_servidor_mcp)
        historico_feedback_local: List[Dict[str, Any]] = []

        async with self._trava_estado:
            self.status_operacional = "em_orquestracao"

        sessao_mcp.registrar_transacao(
            origem="api_fastapi",
            destino="agente_orquestrador",
            ferramenta="orquestrar_campanha",
            status="iniciado",
            detalhe=f"Briefing recebido para campanha '{contexto_execucao['nome_campanha']}'",
        )

        avaliacao, analise_comportamental = await asyncio.gather(
            self.avaliar_diretrizes_estrategicas(contexto_execucao),
            asyncio.to_thread(
                self.agente_analise.analisar_comportamento,
                contexto_execucao["publico_alvo"],
                [canal.get("nomeCanal", "") for canal in contexto_execucao["canais"]],
            ),
        )
        contexto_execucao["insights_comportamentais"] = analise_comportamental
        categoria_destaque = analise_comportamental["categorias_prioritarias"][0]["categoria"]

        tarefas = []
        canais_briefing = contexto_execucao["canais"]
        for canal in canais_briefing:
            nome_canal = canal.get("nomeCanal", canal.get("idCanal", "desconhecido"))
            for formato in canal.get("formatosSelecionados", ["Feed"]):
                tarefas.append(
                    self._processar_formato(
                        nome_canal,
                        formato,
                        categoria_destaque,
                        contexto_execucao["nome_campanha"],
                        contexto_execucao["objetivo"],
                        contexto_execucao["publico_alvo"],
                        contexto_execucao["mensagem_geral"],
                        contexto_execucao.get("condicoes_oferta", ""),
                        contexto_execucao["modo_operacao"],
                        contexto_execucao,
                        historico_feedback_local,
                        sessao_mcp,
                    )
                )
        resultados_formatos = await asyncio.gather(*tarefas)
        canais_processados: List[Dict[str, Any]] = []
        indice_resultado = 0
        segmento = await asyncio.to_thread(
            self.agente_analise.identificar_segmento, contexto_execucao["publico_alvo"]
        )
        for canal in canais_briefing:
            nome_canal = canal.get("nomeCanal", canal.get("idCanal", "desconhecido"))
            formatos = canal.get("formatosSelecionados", ["Feed"])
            detalhes = resultados_formatos[indice_resultado : indice_resultado + len(formatos)]
            indice_resultado += len(formatos)
            canais_processados.append({
                "canal": nome_canal,
                "identificador_canal": canal.get("idCanal", "desconhecido"),
                "total_formatos": len(formatos),
                "afinidade_publico": self.agente_analise.avaliar_afinidade_canal(nome_canal, segmento),
                "detalhes_formatos": detalhes,
            })
        campanha_id = uuid.uuid4().hex
        contexto_execucao["campanha_id"] = campanha_id
        self.contexto_campanha["campanha_id"] = campanha_id
        resumo_governanca = await asyncio.to_thread(
            self.governanca.registrar_campanha,
            campanha_id,
            contexto_execucao["nome_campanha"],
            canais_processados,
        )

        sessao_mcp.registrar_transacao(
            origem="agente_orquestrador",
            destino="frontend_nextjs",
            ferramenta="empacotar_entrega_final",
            status="concluido",
            detalhe="Pacote final aprovado pelo Guardião (Texto + Arte) enviado à Galeria de Criativos.",
        )

        resultado_orquestracao = {
            "status": "sucesso",
            "identificador_sessao": self.identificador_sessao,
            "campanha_id": campanha_id,
            "campanha": contexto_execucao["nome_campanha"],
            "resumo_governanca": resumo_governanca,
            "avaliacao_estrategica": avaliacao,
            "analise_comportamental": analise_comportamental,
            "plano_execucao_canais": canais_processados,
            "recomendacoes_otimizacao": self.agente_otimizacao.gerar_relatorio()["recomendacoes"],
            "agentes_participantes": [
                "AgenteOrquestrador",
                "AgenteAnaliseComportamental",
                "AgenteCopywriting",
                "AgenteDesign",
                "AgenteCompliance",
                "AgenteSinteseVisual",
                "AgenteOtimizacaoContinua",
            ],
            "historico_feedback_compliance": historico_feedback_local,
            "tentativas_correcao": len(historico_feedback_local),
            "historico_erros_compliance": historico_feedback_local,
            "protocolo_mcp": sessao_mcp.exportar_resumo(),
            "data_conclusao": datetime.now().isoformat(),
        }

        async with self._trava_estado:
            self.historico_feedback_compliance = list(historico_feedback_local)
            self.status_operacional = "concluido"
            self.ultimo_resultado = resultado_orquestracao
            self.historico_decisoes.append({
                "etapa": "orquestracao_completa",
                "resultado": resultado_orquestracao,
                "timestamp": datetime.now().isoformat(),
            })

        return resultado_orquestracao

    async def _gerar_campanha_demo(self, dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        nome_campanha = dados_briefing.get("nomeCampanha", "Campanha Modo Apresentação")
        canais_briefing = dados_briefing.get("canais", [])
        sessao_mcp = SessaoContextoMCP(self.configuracoes.nome_servidor_mcp)
        copy_demo = {
            "titulo_principal": f"{nome_campanha}: Cuidado e Bem-Estar para Todos",
            "texto_apoio": "Uma experiência de cuidado com ofertas selecionadas, informação clara e acolhimento.",
            "chamada_acao": "Confira as ofertas no app e na loja física",
            "destaque_promocional": "Até 40% OFF",
            "tom_comunicacao": "Acolhedor, informativo e preventivo",
        }
        analise_demo = {
            "mes_referencia": "Modo Apresentação",
            "segmento_identificado": {
                "id": "demo",
                "nome": "Público Geral",
                "correspondencia": "demo",
                "ticket_medio": 120.0,
                "frequencia_compra_mensal": 2.0,
                "participacao_base_clientes": 1.0,
            },
            "categorias_prioritarias": [{
                "categoria": "Higiene e Beleza",
                "indice_sazonal": 1.0,
                "tendencia_proximo_mes": "estavel",
            }],
            "datas_comerciais_proximas": [],
            "canais_recomendados": [],
            "horarios_pico_publicacao": ["12h-14h", "19h-21h"],
            "insights": ["Resultado gerado localmente para a demonstração, sem consumo da API Gemini."],
            "data_analise": datetime.now().isoformat(),
        }
        avaliacao = {
            "valido": True,
            "total_canais_selecionados": len(canais_briefing),
            "recomendacao_tom": copy_demo["tom_comunicacao"],
            "exige_auditoria_anvisa": True,
            "modo_demo": True,
        }
        canais_processados: List[Dict[str, Any]] = []
        for canal in canais_briefing:
            nome_canal = canal.get("nomeCanal", canal.get("idCanal", "Canal"))
            formatos = canal.get("formatosSelecionados", ["Feed"])
            detalhes = []
            for formato in formatos:
                diretrizes = self.agente_design.definir_diretrizes_visuais(
                    nome_canal,
                    formato,
                    dados_briefing.get("modoOperacao", "Padrao"),
                )
                aviso_padrao = "Consulte sempre um farmacêutico ou profissional de saúde habilitado."
                sintese = self.agente_sintese_visual.sintetizar_criativo(
                    {**copy_demo, "canal_alvo": nome_canal, "formato_alvo": formato},
                    diretrizes,
                    aviso_padrao,
                    "Higiene e Beleza",
                )
                auditoria_visual = self.agente_compliance.auditar_layout_visual(
                    sintese_visual=sintese,
                    diretrizes_visuais=diretrizes,
                    aviso_legal=aviso_padrao,
                )
                detalhes.append({
                    "formato": formato,
                    "conteudo_criativo": {**copy_demo, "canal_alvo": nome_canal, "formato_alvo": formato},
                    "diretrizes_visuais": diretrizes,
                    "auditoria_compliance": {
                        "aprovado": True,
                        "pontuacao_conformidade": 100,
                        "violacoes": [],
                        "aviso_legal_obrigatorio": aviso_padrao,
                        "status_regulamentar": "Homologado para Publicação",
                        "auditoria_visual_guardiao": auditoria_visual,
                        "carimbo_aprovacao_total": True,
                    },
                    "sintese_visual": sintese,
                    "previsao_desempenho": self.agente_otimizacao.estimar_desempenho(nome_canal, formato),
                    "ajuste_aprendizado": None,
                    "tentativas_compliance": 0,
                })
            canais_processados.append({
                "canal": nome_canal,
                "identificador_canal": canal.get("idCanal", nome_canal),
                "total_formatos": len(formatos),
                "afinidade_publico": 1.0,
                "detalhes_formatos": detalhes,
            })

        resultado = {
            "status": "sucesso",
            "identificador_sessao": self.identificador_sessao,
            "campanha": nome_campanha,
            "avaliacao_estrategica": avaliacao,
            "analise_comportamental": analise_demo,
            "plano_execucao_canais": canais_processados,
            "recomendacoes_otimizacao": ["Modo Apresentação ativo: nenhuma chamada externa foi realizada."],
            "agentes_participantes": [
                "AgenteOrquestrador",
                "AgenteAnaliseComportamental",
                "AgenteCopywriting",
                "AgenteDesign",
                "AgenteCompliance",
                "AgenteSinteseVisual",
                "AgenteOtimizacaoContinua",
            ],
            "historico_feedback_compliance": [],
            "tentativas_correcao": 0,
            "historico_erros_compliance": [],
            "protocolo_mcp": sessao_mcp.exportar_resumo(),
            "data_conclusao": datetime.now().isoformat(),
        }
        async with self._trava_estado:
            self.status_operacional = "concluido"
            self.ultimo_resultado = resultado
        return resultado

    async def simular_tomada_decisao(self, dados_briefing: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if dados_briefing is None:
            dados_briefing = await self.obter_contexto()
        return await self.gerar_campanha(dados_briefing)
