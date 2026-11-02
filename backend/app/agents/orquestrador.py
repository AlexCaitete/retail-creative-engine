import asyncio
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

from app.agents.analise_comportamental import AgenteAnaliseComportamental
from app.agents.especializados import AgenteCompliance, AgenteCopywriting, AgenteDesign
from app.agents.otimizacao_continua import AgenteOtimizacaoContinua
from app.agents.sintese_visual import AgenteSinteseVisual
from app.core.config import Configuracoes, obter_configuracoes
from app.services.governanca_servico import ServicoGovernanca


class AgenteOrquestrador:
    def __init__(
        self,
        identificador_sessao: Optional[str] = None,
        configuracoes: Optional[Configuracoes] = None,
    ) -> None:
        self.configuracoes = configuracoes or obter_configuracoes()
        self.identificador_sessao = identificador_sessao or "sessao_padrao"
        self.contexto_campanha: Dict[str, Any] = {}
        self.historico_decisoes: List[Dict[str, Any]] = []
        self.historico_feedback_compliance: List[Dict[str, Any]] = []
        self.status_operacional = "disponivel"
        self.agente_copy = AgenteCopywriting(self.configuracoes)
        self.agente_design = AgenteDesign()
        self.agente_compliance = AgenteCompliance(self.configuracoes)
        self.agente_analise = AgenteAnaliseComportamental()
        self.agente_sintese_visual = AgenteSinteseVisual()
        self.agente_otimizacao = AgenteOtimizacaoContinua()
        self.governanca = ServicoGovernanca(self.configuracoes.caminho_banco_governanca)
        self.ultimo_resultado: Dict[str, Any] = {}

    async def definir_contexto_campanha(self, dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        self.contexto_campanha = {
            "nome_campanha": dados_briefing.get("nomeCampanha", "Campanha Sem Título"),
            "objetivo": dados_briefing.get("objetivo", "Conversão e Engajamento"),
            "publico_alvo": dados_briefing.get("publicoAlvo", "Público Geral"),
            "mensagem_geral": dados_briefing.get("mensagemGeral", ""),
            "condicoes_oferta": dados_briefing.get("condicoesOferta", ""),
            "canais": dados_briefing.get("canais", []),
            "modo_operacao": dados_briefing.get("modoOperacao", "Padrao"),
            "data_registro": datetime.now().isoformat(),
        }
        self.status_operacional = "contexto_definido"
        return self.contexto_campanha

    async def obter_contexto(self) -> Dict[str, Any]:
        return self.contexto_campanha

    async def avaliar_diretrizes_estrategicas(self) -> Dict[str, Any]:
        if not self.contexto_campanha:
            return {"valido": False, "mensagem": "Nenhum contexto de campanha foi definido previamente."}
        nome = self.contexto_campanha.get("nome_campanha", "")
        canais = self.contexto_campanha.get("canais", [])
        avaliacao = {
            "valido": bool(canais) and len(nome.strip()) >= 3,
            "total_canais_selecionados": len(canais),
            "recomendacao_tom": "Acolhedor e focado no bem-estar e na transparência de ofertas",
            "exige_auditoria_anvisa": True,
            "data_avaliacao": datetime.now().isoformat(),
        }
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
    ) -> Dict[str, Any]:
        feedback_atual: List[str] = []
        resultado_copy: Dict[str, Any] = {}
        resultado_compliance: Dict[str, Any] = {}
        ajuste_aprendizado: Optional[Dict[str, Any]] = None
        tentativas = self.configuracoes.maximo_tentativas_compliance

        for tentativa in range(1, tentativas + 1):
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

            resultado_compliance = await self.agente_compliance.auditar_conteudo(
                titulo=resultado_copy["titulo_principal"],
                texto=resultado_copy["texto_apoio"],
                chamada=resultado_copy["chamada_acao"],
                destaque=resultado_copy["destaque_promocional"],
                condicoes_oferta=condicoes_oferta,
                contexto_campanha=self.contexto_campanha,
            )
            if resultado_compliance["sem_bloqueios"]:
                break

            feedback_atual = resultado_compliance.get("violacoes", [])
            self.historico_feedback_compliance.append({
                "canal": canal,
                "formato": formato,
                "tentativa": tentativa,
                "violacoes": feedback_atual,
                "instrucao_gerada": (
                    "Reescrever o conteúdo removendo as violações da Anvisa: "
                    + "; ".join(feedback_atual)
                ),
                "timestamp": datetime.now().isoformat(),
            })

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
        self.historico_feedback_compliance = []
        await self.definir_contexto_campanha(dados_briefing)
        self.status_operacional = "em_orquestracao"
        avaliacao, analise_comportamental = await asyncio.gather(
            self.avaliar_diretrizes_estrategicas(),
            asyncio.to_thread(
                self.agente_analise.analisar_comportamento,
                self.contexto_campanha["publico_alvo"],
                [canal.get("nomeCanal", "") for canal in self.contexto_campanha["canais"]],
            ),
        )
        self.contexto_campanha["insights_comportamentais"] = analise_comportamental
        categoria_destaque = analise_comportamental["categorias_prioritarias"][0]["categoria"]
        tarefas: List[asyncio.Future[Dict[str, Any]]] = []
        canais_briefing = self.contexto_campanha["canais"]
        for canal in canais_briefing:
            nome_canal = canal.get("nomeCanal", canal.get("idCanal", "desconhecido"))
            for formato in canal.get("formatosSelecionados", ["Feed"]):
                tarefas.append(self._processar_formato(
                    nome_canal,
                    formato,
                    categoria_destaque,
                    self.contexto_campanha["nome_campanha"],
                    self.contexto_campanha["objetivo"],
                    self.contexto_campanha["publico_alvo"],
                    self.contexto_campanha["mensagem_geral"],
                    self.contexto_campanha["condicoes_oferta"],
                    self.contexto_campanha["modo_operacao"],
                ))
        resultados_formatos = await asyncio.gather(*tarefas)
        canais_processados: List[Dict[str, Any]] = []
        indice_resultado = 0
        segmento = await asyncio.to_thread(
            self.agente_analise.identificar_segmento, self.contexto_campanha["publico_alvo"]
        )
        for canal in canais_briefing:
            nome_canal = canal.get("nomeCanal", canal.get("idCanal", "desconhecido"))
            formatos = canal.get("formatosSelecionados", ["Feed"])
            detalhes = resultados_formatos[indice_resultado:indice_resultado + len(formatos)]
            indice_resultado += len(formatos)
            canais_processados.append({
                "canal": nome_canal,
                "identificador_canal": canal.get("idCanal", "desconhecido"),
                "total_formatos": len(formatos),
                "afinidade_publico": self.agente_analise.avaliar_afinidade_canal(nome_canal, segmento),
                "detalhes_formatos": detalhes,
            })
        campanha_id = uuid.uuid4().hex
        self.contexto_campanha["campanha_id"] = campanha_id
        resumo_governanca = await asyncio.to_thread(
            self.governanca.registrar_campanha,
            campanha_id,
            self.contexto_campanha["nome_campanha"],
            canais_processados,
        )
        resultado_orquestracao = {
            "status": "sucesso",
            "identificador_sessao": self.identificador_sessao,
            "campanha_id": campanha_id,
            "campanha": self.contexto_campanha["nome_campanha"],
            "resumo_governanca": resumo_governanca,
            "avaliacao_estrategica": avaliacao,
            "analise_comportamental": analise_comportamental,
            "plano_execucao_canais": canais_processados,
            "recomendacoes_otimizacao": self.agente_otimizacao.gerar_relatorio()["recomendacoes"],
            "agentes_participantes": [
                "AgenteAnaliseComportamental", "AgenteCopywriting", "AgenteDesign",
                "AgenteCompliance", "AgenteSinteseVisual", "AgenteOtimizacaoContinua",
            ],
            "historico_feedback_compliance": self.historico_feedback_compliance,
            "tentativas_correcao": len(self.historico_feedback_compliance),
            "historico_erros_compliance": self.historico_feedback_compliance,
            "data_conclusao": datetime.now().isoformat(),
        }
        self.status_operacional = "concluido"
        self.ultimo_resultado = resultado_orquestracao
        self.historico_decisoes.append({
            "etapa": "orquestracao_completa",
            "resultado": resultado_orquestracao,
            "timestamp": datetime.now().isoformat(),
        })
        return resultado_orquestracao

    async def simular_tomada_decisao(self, dados_briefing: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if dados_briefing is None:
            dados_briefing = self.contexto_campanha
        return await self.gerar_campanha(dados_briefing)
