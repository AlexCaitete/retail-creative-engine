import json
from typing import Any, Dict, List, Optional, Type, TypeVar

from app.core.config import Configuracoes, obter_configuracoes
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
    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        super().__init__(configuracoes)
        self.termos_proibidos: List[str] = [
            "cura", "milagroso", "infalível", "revolucionário", "100% garantido",
            "sem efeitos colaterais", "elimina qualquer doença",
        ]

    async def auditar_conteudo(
        self,
        titulo: str,
        texto: str,
        chamada: str,
        contexto_campanha: Dict[str, Any],
    ) -> Dict[str, Any]:
        instrucao = (
            "Audite este texto publicitário farmacêutico segundo princípios de transparência "
            "e regras da Anvisa. Liste cada risco e retorne JSON estruturado. "
            f"Título: {titulo}; texto: {texto}; chamada: {chamada}; contexto: {contexto_campanha}"
        )
        resposta = await self.gerar_resposta_estruturada(instrucao, RespostaCompliance)
        if resposta:
            return resposta.model_dump()

        conteudo = f"{titulo} {texto} {chamada}".lower()
        violacoes = [
            f"Uso do termo vetado pela Anvisa: '{termo}'"
            for termo in self.termos_proibidos
            if termo in conteudo
        ]
        aprovado = not violacoes
        return {
            "aprovado": aprovado,
            "pontuacao_conformidade": 100 if aprovado else max(60, 100 - len(violacoes) * 20),
            "violacoes": violacoes,
            "auditoria_anvisa": {
                "sem_promessas_curativas": aprovado,
                "transparencia_precos_clube": True,
                "violacoes": violacoes,
            },
            "aviso_legal_obrigatorio": "Consulte sempre um farmacêutico ou profissional de saúde habilitado.",
            "status_regulamentar": "Homologado para Publicação" if aprovado else "Requer Revisão Imediata",
        }
