import json
from typing import Any, Dict, List, Optional, Type, TypeVar

from app.core.config import Configuracoes, obter_configuracoes
from app.core.regras_compliance import auditar_regras, possui_oferta
from app.models.models import RespostaCompliance, RespostaCopywriting


ModeloResposta = TypeVar("ModeloResposta", RespostaCopywriting, RespostaCompliance)


class AgenteGemini:
    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        self.configuracoes = configuracoes or obter_configuracoes()

    async def gerar_resposta_estruturada(
        self,
        instrucao: str,
        modelo_resposta: Type[ModeloResposta],
    ) -> Optional[ModeloResposta]:
        if not self.configuracoes.gemini_api_key:
            return None

        from google import genai
        from google.genai import types

        cliente = genai.Client(api_key=self.configuracoes.gemini_api_key)
        resposta = await cliente.aio.models.generate_content(
            model=self.configuracoes.modelo_gemini,
            contents=instrucao,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=modelo_resposta,
            ),
        )
        resposta_parseada = getattr(resposta, "parsed", None)
        if isinstance(resposta_parseada, modelo_resposta):
            return resposta_parseada

        texto_resposta = getattr(resposta, "text", "")
        if not texto_resposta:
            return None
        return modelo_resposta.model_validate_json(texto_resposta)


class AgenteCopywriting(AgenteGemini):
    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        super().__init__(configuracoes)
        self.banco_chamadas: Dict[str, str] = {
            "Feed": "Confira as ofertas no app e na loja física",
            "Story": "Arraste para cima e garanta seu desconto",
            "Status": "Peça pelo WhatsApp e receba em até 2 horas",
            "Reels": "Assista ao vídeo e descubra como economizar",
            "Card": "Envie uma mensagem e aproveite o benefício",
        }

    async def gerar_headlines_e_chamadas(
        self,
        nome_campanha: str,
        objetivo: str,
        publico_alvo: str,
        canal: str,
        formato: str,
        mensagem_geral: str = "",
        feedback_compliance: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        feedback = feedback_compliance or []
        instrucao = (
            "Você é um redator sênior para varejo farmacêutico brasileiro. "
            "Crie copy acolhedora, informativa e sem promessas de cura. "
            "Não use termos proibidos pela Anvisa e corrija os apontamentos recebidos. "
            "ATENÇÃO: VOCÊ TEM TOTAL AUTORIDADE PARA DESCARTAR OU REESCREVER "
            "COMPLETAMENTE O NOME DA CAMPANHA ORIGINAL CASO ELE CONTENHA TERMOS "
            "BLOQUEADOS PELA ANVISA, COMO MILAGROSO, CURA, GARANTIDO OU RÁPIDO. "
            f"Campanha: {nome_campanha}; objetivo: {objetivo}; público: {publico_alvo}; "
            f"canal: {canal}; formato: {formato}; mensagem: {mensagem_geral}; "
            f"apontamentos anteriores: {json.dumps(feedback, ensure_ascii=False)}. "
            "Retorne somente o objeto estruturado solicitado."
        )
        resposta = await self.gerar_resposta_estruturada(instrucao, RespostaCopywriting)
        if resposta:
            return {
                **resposta.model_dump(),
                "canal_alvo": canal,
                "formato_alvo": formato,
            }

        termo_formato = next(
            (chave for chave in self.banco_chamadas if chave.lower() in formato.lower()),
            "Feed",
        )
        objetivo_baixo = objetivo.lower()
        if "dermocosmético" in objetivo_baixo or "beleza" in nome_campanha.lower():
            titulo = f"{nome_campanha}: Sua Pele Saudável e Renovada"
            apoio = "Fórmulas dermatologicamente testadas com descontos especiais no Clube de Benefícios."
            destaque = "Até 40% OFF"
        elif any(termo in objetivo_baixo for termo in ("promo", "venda", "flash")):
            titulo = f"{nome_campanha}: Economia de Verdade para Você"
            apoio = "Preços imperdíveis em produtos selecionados para o seu bem-estar diário."
            destaque = "Leve 3 Pague 2"
        else:
            titulo = f"{nome_campanha}: Cuidado e Saúde para Sua Família"
            apoio = mensagem_geral or "Atenção farmacêutica contínua e vantagens para o seu dia a dia."
            destaque = "Ofertas Especiais no Clube"
        return {
            "titulo_principal": titulo,
            "texto_apoio": apoio,
            "chamada_acao": self.banco_chamadas[termo_formato],
            "destaque_promocional": destaque,
            "tom_comunicacao": "Acolhedor, informativo e preventivo",
            "canal_alvo": canal,
            "formato_alvo": formato,
        }


class AgenteDesign:
    def __init__(self) -> None:
        self.proporcoes_formato: Dict[str, Dict[str, Any]] = {
            "Feed": {"relacao": "1:1", "classe_css": "aspect-square", "largura": 1080, "altura": 1080},
            "Story": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Status": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Vertical": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Card": {"relacao": "4:5", "classe_css": "aspect-[4/5]", "largura": 1080, "altura": 1350},
        }

    def definir_diretrizes_visuais(
        self, canal: str, formato: str, modo_operacao: str = "Padrao"
    ) -> Dict[str, Any]:
        dados_resolucao = self.proporcoes_formato["Feed"]
        for chave, valores in self.proporcoes_formato.items():
            if chave.lower() in formato.lower():
                dados_resolucao = valores
                break
        return {
            "paleta_cores": {
                "cor_primaria": "#C5111E", "cor_secundaria": "#E83D48",
                "cor_fundo": "#08172E", "cor_card": "#0D213A",
                "cor_texto_principal": "#FFFFFF", "cor_texto_suporte": "#CBD5E1",
            },
            "tipografia": {
                "fonte_titulos": "Geist Sans, Arial, sans-serif (Negrito)",
                "fonte_textos": "Geist Sans, sans-serif (Regular)",
                "contraste_minimo": "WCAG AAA 7:1",
            },
            "especificacao_tecnica": {
                "proporcao": dados_resolucao["relacao"],
                "classe_proporcao": dados_resolucao["classe_css"],
                "resolucao_recomendada": f"{dados_resolucao['largura']}x{dados_resolucao['altura']} px",
                "densidade_pixels": "300 DPI",
            },
            "elementos_obrigatorios": [
                "Assinatura institucional da rede",
                "Selo oficial do Clube de Vantagens",
                "Destaque tipográfico para o valor promocional",
            ],
            "modo_renderizacao": modo_operacao,
        }


class AgenteCompliance(AgenteGemini):
    async def auditar_conteudo(
        self,
        titulo: str,
        texto: str,
        chamada: str,
        destaque: str,
        condicoes_oferta: str,
        contexto_campanha: Dict[str, Any],
    ) -> Dict[str, Any]:
        campos = {
            "Título": titulo,
            "Texto de apoio": texto,
            "Chamada para ação": chamada,
            "Destaque promocional": destaque,
            "Condições da oferta": condicoes_oferta,
        }
        # As regras rodam sempre: a análise da IA só acrescenta apontamentos, nunca os remove.
        resultado_regras = auditar_regras(campos)
        violacoes = resultado_regras["bloqueios"]
        alertas = resultado_regras["alertas"]

        instrucao = (
            "Audite este texto publicitário farmacêutico segundo princípios de transparência "
            "e regras da Anvisa. Liste cada risco e retorne JSON estruturado. "
            f"Campos: {json.dumps(campos, ensure_ascii=False)}; contexto: {contexto_campanha}"
        )
        resposta = await self.gerar_resposta_estruturada(instrucao, RespostaCompliance)
        if resposta:
            apontamentos_ia = [f"Auditoria por IA: {violacao}" for violacao in resposta.violacoes]
            if resposta.aprovado:
                alertas = alertas + apontamentos_ia
            else:
                violacoes = violacoes + (
                    apontamentos_ia or ["Auditoria por IA: peça reprovada sem detalhamento do motivo."]
                )

        transparencia_precos = bool(condicoes_oferta.strip()) or not possui_oferta(campos)
        if not transparencia_precos:
            alertas = alertas + ["Oferta sem condições informadas (validade, estoque ou participantes)."]

        sem_bloqueios = not violacoes
        if not sem_bloqueios:
            status_regulamentar = "Bloqueado pelo Compliance"
        elif alertas:
            status_regulamentar = "Requer Atenção na Revisão Humana"
        else:
            status_regulamentar = "Aguardando Revisão Humana"

        return {
            "sem_bloqueios": sem_bloqueios,
            "pontuacao_conformidade": max(0, 100 - len(violacoes) * 20 - len(alertas) * 5),
            "violacoes": violacoes,
            "alertas": alertas,
            "auditoria_anvisa": {
                "sem_promessas_curativas": sem_bloqueios,
                "transparencia_precos_clube": transparencia_precos,
            },
            "aviso_legal_obrigatorio": "Consulte sempre um farmacêutico ou profissional de saúde habilitado.",
            "status_regulamentar": status_regulamentar,
        }
