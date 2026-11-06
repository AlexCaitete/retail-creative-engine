import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional


AGENTES_REGISTRADOS_MCP: List[Dict[str, Any]] = [
    {
        "id": "agente_orquestrador",
        "nome": "Agente Orquestrador (O Maestro)",
        "papel": "Coordenação central via MCP, fatiamento de tarefas e controle do ciclo de revisão.",
        "ferramentas_mcp": ["orquestrar_campanha", "distribuir_formato", "empacotar_entrega_final"],
    },
    {
        "id": "agente_redator",
        "nome": "Agente Redator (Especialista em Copywriting)",
        "papel": "Persuasão textual adaptada para Instagram, E-commerce, PDV e WhatsApp.",
        "ferramentas_mcp": ["gerar_headlines_e_chamadas", "reescrever_com_feedback_anvisa"],
    },
    {
        "id": "agente_sintetizador_visual",
        "nome": "Agente Sintetizador Visual (O Designer Artístico)",
        "papel": "Direção de arte, aplicação da paleta Retail Engine Creative e renderização gráfica.",
        "ferramentas_mcp": ["definir_diretrizes_visuais", "sintetizar_criativo", "renderizar_com_ia"],
    },
    {
        "id": "agente_guardiao",
        "nome": "Agente Guardião (Validador de Compliance e Governança)",
        "papel": "Auditoria determinística e semântica no Banco Vetorial (RDC 44/96 Anvisa e Manual da Marca).",
        "ferramentas_mcp": ["auditar_conteudo_textual", "auditar_layout_visual", "consultar_banco_vetorial"],
    },
    {
        "id": "agente_analise_comportamental",
        "nome": "Agente de Inteligência Comportamental",
        "papel": "Mapeamento de hábitos de consumo, sazonalidade e afinidade por canal.",
        "ferramentas_mcp": ["analisar_comportamento", "identificar_segmento"],
    },
    {
        "id": "agente_otimizacao_continua",
        "nome": "Agente de Otimização Contínua",
        "papel": "Estimativa bayesiana de conversão e aprendizado pós-publicação.",
        "ferramentas_mcp": ["estimar_desempenho", "sugerir_ajuste_destaque"],
    },
]


class SessaoContextoMCP:
    """
    Sessão isolada por requisição do Model Context Protocol (MCP).
    Garante rastreabilidade total das mensagens trocadas entre o Orquestrador,
    o Redator, o Sintetizador Visual e o Guardião sem condições de corrida.
    """

    def __init__(self, nome_servidor: str = "retail-engine-creative-mcp") -> None:
        self.id_correlacao = f"mcp_{uuid.uuid4().hex[:12]}"
        self.nome_servidor = nome_servidor
        self.versao_protocolo = "2025-03-26"
        self.criado_em = datetime.now().isoformat()
        self.mensagens: List[Dict[str, Any]] = []

    def registrar_transacao(
        self,
        origem: str,
        destino: str,
        ferramenta: str,
        status: str,
        detalhe: str,
        metadados: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        evento = {
            "id_mensagem": f"msg_{len(self.mensagens) + 1:03d}",
            "id_correlacao": self.id_correlacao,
            "protocolo": "MCP",
            "origem": origem,
            "destino": destino,
            "ferramenta": ferramenta,
            "status": status,
            "detalhe": detalhe,
            "metadados": metadados or {},
            "timestamp": datetime.now().isoformat(),
        }
        self.mensagens.append(evento)
        return evento

    def exportar_resumo(self) -> Dict[str, Any]:
        return {
            "servidor_mcp": self.nome_servidor,
            "versao_protocolo": self.versao_protocolo,
            "id_correlacao": self.id_correlacao,
            "total_mensagens_trocadas": len(self.mensagens),
            "agentes_conectados": [a["id"] for a in AGENTES_REGISTRADOS_MCP],
            "trilha_auditoria_mcp": self.mensagens,
        }


def obter_especificacao_mcp(nome_servidor: str = "retail-engine-creative-mcp") -> Dict[str, Any]:
    return {
        "servidor": nome_servidor,
        "protocolo": "Model Context Protocol (MCP)",
        "versao": "2025-03-26",
        "status": "ativo",
        "agentes_registrados": AGENTES_REGISTRADOS_MCP,
    }

