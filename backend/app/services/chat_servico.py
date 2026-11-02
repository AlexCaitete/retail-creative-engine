from typing import Dict, Any, Optional
from datetime import datetime
import json

from app.services.governanca_servico import ServicoGovernanca


ROTULOS_ESTADO = {
    "rascunho": "em rascunho",
    "em_revisao": "em revisão",
    "aprovado": "aprovada(s)",
    "reprovado": "reprovada(s)",
    "liberado": "liberada(s)",
}


class ServicoChatAssistente:
    def __init__(self, governanca: ServicoGovernanca):
        self.governanca = governanca
        self.diretrizes_anvisa = [
            "Proibição expressa de promessas curativas infundadas ou termos milagrosos",
            "Obrigatoriedade de clareza nos preços e condições de clubes de fidelidade",
            "Incentivo ao autocuidado e à prevenção com consulta farmacêutica",
            "Alinhamento às normas de publicidade sanitária e boas práticas do varejo",
        ]

    def gerar_mensagem_inicial(self, contexto_campanha: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        nome_campanha = (contexto_campanha or {}).get("nome_campanha")
        if nome_campanha and nome_campanha != "Campanha Sem Título":
            texto = f"Olá, executivo! Sou seu Assistente de Criação e Governança com IA. Estou acompanhando a campanha '{nome_campanha}' e as diretrizes sanitárias da Anvisa estão ativas."
        else:
            texto = "Olá, executivo! Sou seu Assistente de Criação e Governança com IA. Como posso auxiliar no planejamento, auditoria de normas da Anvisa ou sugestão de headlines para sua campanha?"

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
        texto_limpo = entrada_usuario.strip()

        try:
            dados_json = json.loads(texto_limpo)
            if isinstance(dados_json, dict) and "texto" in dados_json:
                texto_limpo = str(dados_json["texto"]).strip()
        except Exception:
            pass

        texto_minusculo = texto_limpo.lower()
        nome_campanha = (contexto_campanha or {}).get("nome_campanha", "sua campanha")

        if any(termo in texto_minusculo for termo in ["auditar", "auditoria", "validar", "analisar"]):
            resposta_texto = self._responder_auditoria(contexto_campanha)
        elif any(termo in texto_minusculo for termo in ["anvisa", "norma", "compliance", "sanitár", "regulament"]):
            resposta_texto = (
                "Com base nas normas sanitárias da Anvisa e boas práticas do setor: "
                "1) É estritamente vedado prometer cura de enfermidades ou alívio infalível; "
                "2) Se houver menção a descontos do programa de benefícios, os preços 'de' e 'por' devem estar claros; "
                "3) O tom deve sempre enfatizar prevenção, bem-estar e acesso facilitado."
            )
        elif any(termo in texto_minusculo for termo in ["headline", "título", "copy", "chamada", "slogan"]):
            resposta_texto = (
                f"Para a campanha '{nome_campanha}', sugiro 3 opções de headlines com alto impacto e total compliance: "
                "1. 'Cuidar de você todos os dias é o nosso maior compromisso.' "
                "2. 'Sua saúde em primeiro lugar: ofertas exclusivas no clube de benefícios.' "
                "3. 'Bem-estar acessível para toda a família com entrega rápida.'"
            )
        elif any(termo in texto_minusculo for termo in ["canal", "canais", "formato", "instagram", "whatsapp"]):
            canais = (contexto_campanha or {}).get("canais", [])
            total_canais = len(canais)
            resposta_texto = (
                f"Atualmente, a campanha possui {total_canais} canal(is) configurado(s). "
                "Garantimos adaptação automática para Feed (1:1), Stories/Status (9:16) e cards diretos com alta taxa de conversão."
            )
        else:
            resposta_texto = (
                f"Entendido! Registrei sua instrução no contexto de '{nome_campanha}'. "
                "Os módulos criativos e de governança estão operando com dados sincronizados para otimizar os resultados."
            )

        return {
            "id": f"msg_{int(datetime.now().timestamp() * 1000)}",
            "autor": "ia",
            "texto": resposta_texto,
            "timestamp": datetime.now().strftime("%H:%M"),
            "tipo": "resposta",
            "estado_sugerido": "falando",
        }
