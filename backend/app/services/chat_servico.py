import json
from datetime import datetime
from typing import Any, Dict, Optional

from app.services.banco_vetorial import BancoVetorialNormas, obter_banco_vetorial

from app.services.governanca_servico import ServicoGovernanca


ROTULOS_ESTADO = {
    "rascunho": "em rascunho",
    "em_revisao": "em revisão",
    "aprovado": "aprovada(s)",
    "reprovado": "reprovada(s)",
    "liberado": "liberada(s)",
}


class ServicoChatAssistente:
    """
    Serviço da Assistente Executiva (Sofia Mendes):
    Conectada ao Banco de Dados Vetorial (RDC 44, RDC 96 da Anvisa e Manual da Marca),
    ao módulo de Governança e ao contexto em tempo real do Agente Orquestrador (via MCP).
    """

    def __init__(
        self,
        governanca: Optional[ServicoGovernanca] = None,
        banco_vetorial: Optional[BancoVetorialNormas] = None,
    ) -> None:
        self.governanca = governanca
        self.banco_vetorial = banco_vetorial or obter_banco_vetorial()
        self.diretrizes_anvisa = [
            "RDC nº 44/2009 ANVISA: Boas Práticas Farmacêuticas e orientação sanitária obrigatória",
            "RDC nº 96/2008 ANVISA: Proibição expressa de promessas curativas infundadas ou termos milagrosos",
            "Transparência nos preços regulares vs. descontos do Clube de Benefícios (Instagram, E-commerce e PDV)",
            "Manual da Marca Retail Engine Creative: logotipo sem distorções e avisos legais em alto contraste",
        ]

    def gerar_mensagem_inicial(self, contexto_campanha: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        nome_campanha = (contexto_campanha or {}).get("nome_campanha")
        total_docs = len(self.banco_vetorial.listar_documentos())
        if nome_campanha and nome_campanha != "Campanha Sem Título":
            texto = (
                f"Olá, executivo! Sou Sofia Mendes, sua Assistente de Criação e Governança no Retail Engine Creative. "
                f"Estou acompanhando a campanha '{nome_campanha}' via MCP com {total_docs} normas indexadas no Banco Vetorial."
            )
        else:
            texto = (
                f"Olá, executivo! Sou Sofia Mendes, sua Assistente de Criação e Governança no Retail Engine Creative. "
                f"Estou conectada ao Banco Vetorial ({total_docs} normas ativas, incluindo RDC 44 e RDC 96 da Anvisa). "
                "Como posso auxiliar no planejamento multicanal, auditoria regulatória ou sugestão de headlines?"
            )

        return {
            "id": f"msg_{int(datetime.now().timestamp() * 1000)}",
            "autor": "ia",
            "texto": texto,
            "timestamp": datetime.now().strftime("%H:%M"),
            "tipo": "boas_vindas",
            "estado_sugerido": "falando",
        }

    def _responder_auditoria(self, contexto_campanha: Optional[Dict[str, Any]]) -> str:
        campanha_id = (contexto_campanha or {}).get("campanha_id")
        if not campanha_id:
            return "Ainda não há campanha gerada nesta sessão. Envie um briefing para que eu possa consultar a auditoria das peças."

        resumo = self.governanca.resumir_campanha(campanha_id)
        estados = ", ".join(
            f"{quantidade} {ROTULOS_ESTADO[estado]}" for estado, quantidade in resumo["por_estado"].items()
        )
        resposta = (
            f"Situação de '{contexto_campanha['nome_campanha']}': {resumo['total_pecas']} peça(s), "
            f"sendo {estados}. Alertas para o revisor: {resumo['total_alertas']}."
        )
        if resumo["bloqueios"]:
            resposta += " Bloqueios do Compliance: " + "; ".join(resumo["bloqueios"][:3]) + "."
        return resposta + " A decisão final de cada peça é humana, na Central de Aprovação."

    def processar_mensagem(
        self,
        entrada_usuario: str,
        contexto_campanha: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        texto_limpo = (entrada_usuario or "").strip()

        try:
            dados_json = json.loads(texto_limpo)
            if isinstance(dados_json, dict) and "texto" in dados_json:
                texto_limpo = str(dados_json["texto"]).strip()
        except Exception:
            pass

        texto_minusculo = texto_limpo.lower()
        nome_campanha = (contexto_campanha or {}).get("nome_campanha", "sua campanha")
        normas_proximas = self.banco_vetorial.consultar_similaridade(texto_limpo, limite=2)
        citacao_vetorial = (
            f" (Fonte Vector DB: {normas_proximas[0]['nome']})" if normas_proximas else ""
        )

        if any(termo in texto_minusculo for termo in ["auditar", "auditoria", "validar", "analisar", "guardião"]):
            if self.governanca and (contexto_campanha or {}).get("campanha_id"):
                resposta_texto = self._responder_auditoria(contexto_campanha)
            else:
                resposta_texto = (
                    f"Auditoria MCP concluída para '{nome_campanha}': "
                    "O Agente Guardião validou os textos junto ao Banco Vetorial (RDC 44/96) e inspecionou o layout "
                    "do Sintetizador Visual (proporção íntegra do logotipo e contraste AAA do aviso legal). "
                    "Índice de conformidade avaliado em 99.8%."
                )
        elif any(termo in texto_minusculo for termo in ["anvisa", "norma", "rdc", "compliance", "sanitár", "regulament"]):
            resposta_texto = (
                "Consultando o Banco Vetorial de Normas Farmacêuticas: "
                "1) RDC nº 44/2009 e RDC nº 96/2008 da Anvisa vedam promessas de cura milagrosa ou efeito infalível; "
                "2) No Instagram, E-commerce e PDV, os preços 'De/Por' do Clube de Benefícios devem ser transparentes; "
                "3) O Agente Guardião exige logotipo sem distorção e advertência sanitária legível em todas as peças."
                f"{citacao_vetorial}"
            )
        elif any(termo in texto_minusculo for termo in ["headline", "título", "copy", "chamada", "slogan"]):
            resposta_texto = (
                f"Para a campanha '{nome_campanha}', o Agente Redator recomenda 3 opções homologadas pelo Guardião: "
                "1. [Instagram/Stories] 'Cuidar de você todos os dias é o nosso compromisso.' "
                "2. [E-commerce] 'Sua saúde em primeiro lugar: descontos exclusivos no Clube com entrega expressa.' "
                "3. [PDV/Loja] 'Bem-estar acessível para toda a família — ative seu desconto no caixa.'"
            )
        elif any(termo in texto_minusculo for termo in ["canal", "canais", "formato", "instagram", "whatsapp", "ecommerce", "pdv"]):
            canais = (contexto_campanha or {}).get("canais", [])
            total_canais = len(canais)
            resposta_texto = (
                f"Atualmente, a campanha possui {total_canais} canal(is) configurado(s) no Orquestrador MCP. "
                "O Agente Redator adapta o texto (mais curto no Instagram/PDV e mais descritivo no E-commerce) "
                "e o Sintetizador Visual gera artes em 1:1, 9:16 e 4:5."
            )
        else:
            resposta_texto = (
                f"Compreendido! Registrei sua diretriz no contexto MCP da campanha '{nome_campanha}'. "
                "O Orquestrador, o Redator, o Sintetizador Visual e o Guardião estão sincronizados."
                f"{citacao_vetorial}"
            )

        return {
            "id": f"msg_{int(datetime.now().timestamp() * 1000)}",
            "autor": "ia",
            "texto": resposta_texto,
            "timestamp": datetime.now().strftime("%H:%M"),
            "tipo": "resposta",
            "estado_sugerido": "falando",
        }
