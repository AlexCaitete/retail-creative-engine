from typing import Dict, Any, List, Optional
from datetime import datetime
from app.agents.especializados import (
    AgenteCopywriting,
    AgenteDesign,
    AgenteCompliance,
)


class AgenteOrquestrador:
    def __init__(self, identificador_sessao: Optional[str] = None):
        self.identificador_sessao = identificador_sessao or "sessao_padrao"
        self.contexto_campanha: Dict[str, Any] = {}
        self.historico_decisoes: List[Dict[str, Any]] = []
        self.status_operacional: str = "disponivel"

        self.agente_copy = AgenteCopywriting()
        self.agente_design = AgenteDesign()
        self.agente_compliance = AgenteCompliance()

    def definir_contexto_campanha(self, dados_briefing: Dict[str, Any]) -> Dict[str, Any]:
        self.contexto_campanha = {
            "nome_campanha": dados_briefing.get("nomeCampanha", "Campanha Sem Título"),
            "objetivo": dados_briefing.get("objetivo", "Conversão e Engajamento"),
            "publico_alvo": dados_briefing.get("publicoAlvo", "Público Geral"),
            "mensagem_geral": dados_briefing.get("mensagemGeral", ""),
            "canais": dados_briefing.get("canais", []),
            "modo_operacao": dados_briefing.get("modoOperacao", "Padrao"),
            "data_registro": datetime.now().isoformat(),
        }
        self.status_operacional = "contexto_definido"
        return self.contexto_campanha

    def obter_contexto(self) -> Dict[str, Any]:
        return self.contexto_campanha

    def avaliar_diretrizes_estrategicas(self) -> Dict[str, Any]:
        if not self.contexto_campanha:
            return {
                "valido": False,
                "mensagem": "Nenhum contexto de campanha foi definido previamente.",
            }

        nome = self.contexto_campanha.get("nome_campanha", "")
        canais = self.contexto_campanha.get("canais", [])

        possui_canais = len(canais) > 0
        tamanho_nome_valido = len(nome.strip()) >= 3

        aprovado = possui_canais and tamanho_nome_valido

        avaliacao = {
            "valido": aprovado,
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

    def simular_tomada_decisao(self, dados_briefing: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if dados_briefing:
            self.definir_contexto_campanha(dados_briefing)

        self.status_operacional = "em_orquestracao"
        avaliacao = self.avaliar_diretrizes_estrategicas()

        nome_campanha = self.contexto_campanha.get("nome_campanha", "")
        objetivo = self.contexto_campanha.get("objetivo", "")
        publico_alvo = self.contexto_campanha.get("publico_alvo", "")
        mensagem_geral = self.contexto_campanha.get("mensagem_geral", "")
        modo_operacao = self.contexto_campanha.get("modo_operacao", "Padrao")

        canais_processados = []
        canais_briefing = self.contexto_campanha.get("canais", [])

        for canal in canais_briefing:
            id_canal = canal.get("idCanal", "desconhecido")
            nome_canal = canal.get("nomeCanal", id_canal)
            formatos = canal.get("formatosSelecionados", ["Feed"])

            decisoes_formatos = []
            for formato in formatos:
                resultado_copy = self.agente_copy.gerar_headlines_e_chamadas(
                    nome_campanha=nome_campanha,
                    objetivo=objetivo,
                    publico_alvo=publico_alvo,
                    canal=nome_canal,
                    formato=formato,
                    mensagem_geral=mensagem_geral,
                )

                resultado_design = self.agente_design.definir_diretrizes_visuais(
                    canal=nome_canal,
                    formato=formato,
                    modo_operacao=modo_operacao,
                )

                resultado_compliance = self.agente_compliance.auditar_conteudo(
                    titulo=resultado_copy["titulo_principal"],
                    texto=resultado_copy["texto_apoio"],
                    chamada=resultado_copy["chamada_acao"],
                    contexto_campanha=self.contexto_campanha,
                )

                decisoes_formatos.append({
                    "formato": formato,
                    "conteudo_criativo": resultado_copy,
                    "diretrizes_visuais": resultado_design,
                    "auditoria_compliance": resultado_compliance,
                })

            canais_processados.append({
                "canal": nome_canal,
                "identificador_canal": id_canal,
                "total_formatos": len(formatos),
                "detalhes_formatos": decisoes_formatos,
            })

        resultado_orquestracao = {
            "status": "sucesso",
            "identificador_sessao": self.identificador_sessao,
            "campanha": nome_campanha,
            "avaliacao_estrategica": avaliacao,
            "plano_execucao_canais": canais_processados,
            "agentes_participantes": [
                "AgenteCopywriting",
                "AgenteDesign",
                "AgenteCompliance",
            ],
            "data_conclusao": datetime.now().isoformat(),
        }

        self.status_operacional = "concluido"
        self.historico_decisoes.append({
            "etapa": "orquestracao_completa",
            "resultado": resultado_orquestracao,
            "timestamp": datetime.now().isoformat(),
        })

        return resultado_orquestracao
