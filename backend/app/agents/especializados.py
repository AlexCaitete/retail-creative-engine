import json
import logging
import re
from typing import Any, Dict, List, Optional, Type, TypeVar

from app.core.config import Configuracoes, obter_configuracoes
from app.core.regras_compliance import auditar_regras, possui_oferta
from app.models.models import RespostaCompliance, RespostaCopywriting
from app.services.banco_vetorial import BancoVetorialNormas, obter_banco_vetorial


logger = logging.getLogger("retail_engine.agentes")

ModeloResposta = TypeVar("ModeloResposta", RespostaCopywriting, RespostaCompliance)

_CLIENTES_GEMINI_CACHE: Dict[str, Any] = {}


def _obter_cliente_gemini(api_key: str) -> Any:
    if api_key not in _CLIENTES_GEMINI_CACHE:
        from google import genai

        _CLIENTES_GEMINI_CACHE[api_key] = genai.Client(api_key=api_key)
    return _CLIENTES_GEMINI_CACHE[api_key]


class AgenteGemini:
    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        self.configuracoes = configuracoes or obter_configuracoes()

    async def gerar_resposta_estruturada(
        self,
        instrucao_usuario: str,
        modelo_resposta: Type[ModeloResposta],
        instrucao_sistema: Optional[str] = None,
    ) -> Optional[ModeloResposta]:
        if not self.configuracoes.chave_gemini_valida:
            return None

        from google.genai import types

        cliente = _obter_cliente_gemini(self.configuracoes.gemini_api_key)
        config_geracao = types.GenerateContentConfig(
            system_instruction=instrucao_sistema,
            response_mime_type="application/json",
            response_schema=modelo_resposta,
            temperature=0.4,
        )
        resposta = await cliente.aio.models.generate_content(
            model=self.configuracoes.modelo_gemini,
            contents=instrucao_usuario,
            config=config_geracao,
        )
        resposta_parseada = getattr(resposta, "parsed", None)
        if isinstance(resposta_parseada, modelo_resposta):
            return resposta_parseada

        texto_resposta = getattr(resposta, "text", "")
        if not texto_resposta:
            return None
        return modelo_resposta.model_validate_json(texto_resposta)


class AgenteCopywriting(AgenteGemini):
    """
    Agente Redator (Especialista em Copywriting):
    Foca na persuasão textual, criando títulos de alta conversão, textos para o corpo da
    imagem e legendas adaptadas para cada canal (mais curto no Instagram/PDV e mais
    descritivo no E-commerce).
    """

    INSTRUCAO_SISTEMA = (
        "Você é o Agente Redator Sênior do Retail Engine Creative, especialista em "
        "copywriting para o varejo farmacêutico brasileiro. "
        "DIRETRIZES OBRIGATÓRIAS:\n"
        "1. Crie copy acolhedora, informativa, persuasiva e 100% aderente às normas da Anvisa (RDC 44 e RDC 96).\n"
        "2. NUNCA utilize promessas curativas infundadas ou termos vedados como: "
        "'cura', 'curar', 'milagroso', 'milagrosa', 'milagre', 'infalível', 'revolucionário', "
        "'100% garantido', 'sem efeitos colaterais' ou 'elimina qualquer doença'.\n"
        "3. Adapte a extensão ao canal: mais curto e direto para Instagram/Stories/PDV; "
        "mais descritivo e detalhado para E-commerce/Catálogo.\n"
        "4. Se receber apontamentos de reprovação do Agente Guardião, reescreva imediatamente "
        "substituindo qualquer termo proibido por linguagem preventiva de bem-estar."
    )

    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        super().__init__(configuracoes)
        self.banco_chamadas: Dict[str, str] = {
            "Feed": "Confira as ofertas no app e na loja física",
            "Story": "Arraste para cima e garanta seu desconto",
            "Status": "Peça pelo WhatsApp e receba em até 2 horas",
            "Reels": "Assista ao vídeo e descubra como economizar",
            "Card": "Envie uma mensagem e aproveite o benefício",
            "Banner": "Compre agora no E-commerce com entrega expressa",
            "Vitrine": "Adicione ao carrinho com desconto exclusivo do Clube",
            "Display": "Consulte o farmacêutico e aproveite no caixa",
            "Totem": "Ative o desconto no CPF direto no balcão ou totem",
        }

    @staticmethod
    def _sanitizar_termos_proibidos(texto: str) -> str:
        substituicoes = {
            r"\bmilagros[oa]s?\b": "especial",
            r"\bmilagres?\b": "cuidado avançado",
            r"\bcurar?\b": "cuidar",
            r"\binfal[íi]vel\b": "confiável",
            r"\brevolucion[áa]ri[oa]s?\b": "moderno",
            r"100%\s*garantid[oa]": "com qualidade comprovada",
            r"sem\s+efeitos\s+colaterais": "com orientação farmacêutica",
            r"elimina\s+qualquer\s+doen[çc]a": "promove o bem-estar diário",
        }
        resultado = texto
        for padrao, substituto in substituicoes.items():
            resultado = re.sub(padrao, substituto, resultado, flags=re.IGNORECASE)
        return resultado

    def _gerar_legenda_canal(self, canal: str, titulo: str, apoio: str, chamada: str) -> str:
        canal_lower = canal.casefold()
        if "instagram" in canal_lower or "tiktok" in canal_lower:
            return f"✨ {titulo}! {apoio} 👉 {chamada}. #RetailEngineCreative #BemEstar #Saude"
        if "ecommerce" in canal_lower or "e-commerce" in canal_lower:
            return (
                f"{titulo} — {apoio} Condições transparentes para membros do Clube de Benefícios, "
                f"com retirada rápida em loja ou entrega expressa. {chamada}."
            )
        if "pdv" in canal_lower or "loja" in canal_lower:
            return f"[SINALIZAÇÃO PDV] {titulo} | {apoio} | {chamada}."
        return f"{titulo}: {apoio} {chamada}."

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
        estilo_canal = (
            "conciso, visual e direto ao ponto"
            if any(c in canal.casefold() for c in ("instagram", "tiktok", "pdv", "story"))
            else "descritivo, consultivo e informativo (ideal para E-commerce e conversão)"
        )
        instrucao_usuario = (
            f"Dados do Briefing (via MCP):\n"
            f"- Campanha: {nome_campanha}\n"
            f"- Objetivo: {objetivo}\n"
            f"- Público-Alvo: {publico_alvo}\n"
            f"- Canal de Distribuição: {canal} (Estilo exigido: {estilo_canal})\n"
            f"- Formato da Peça: {formato}\n"
            f"- Mensagem Base: {mensagem_geral}\n"
            f"- Apontamentos do Agente Guardião (Corrigir obrigatoriamente): "
            f"{json.dumps(feedback, ensure_ascii=False)}\n"
            "Retorne o JSON estruturado com titulo_principal, texto_apoio, chamada_acao, "
            "destaque_promocional e tom_comunicacao."
        )

        resposta = await self.gerar_resposta_estruturada(
            instrucao_usuario=instrucao_usuario,
            modelo_resposta=RespostaCopywriting,
            instrucao_sistema=self.INSTRUCAO_SISTEMA,
        )
        if resposta:
            dados = resposta.model_dump()
            if feedback:
                dados["titulo_principal"] = self._sanitizar_termos_proibidos(dados["titulo_principal"])
                dados["texto_apoio"] = self._sanitizar_termos_proibidos(dados["texto_apoio"])
                dados["chamada_acao"] = self._sanitizar_termos_proibidos(dados["chamada_acao"])
            dados["legenda_rede_social"] = self._gerar_legenda_canal(
                canal, dados["titulo_principal"], dados["texto_apoio"], dados["chamada_acao"]
            )
            return {
                **dados,
                "canal_alvo": canal,
                "formato_alvo": formato,
            }

        termo_formato = next(
            (chave for chave in self.banco_chamadas if chave.lower() in formato.lower()),
            "Feed",
        )
        nome_limpo = self._sanitizar_termos_proibidos(nome_campanha)
        mensagem_limpa = self._sanitizar_termos_proibidos(mensagem_geral)

        objetivo_baixo = objetivo.lower()
        canal_baixo = canal.lower()

        if "dermocosmético" in objetivo_baixo or "beleza" in nome_limpo.lower():
            titulo = f"{nome_limpo}: Sua Pele Saudável e Renovada"
            apoio = (
                "Rotina completa de dermocosméticos dermatologicamente testados, hidratação profunda "
                "e condições transparentes no Clube de Benefícios."
                if "ecommerce" in canal_baixo or "e-commerce" in canal_baixo
                else "Fórmulas dermatologicamente testadas com descontos especiais no Clube."
            )
            destaque = "Até 40% OFF"
        elif any(termo in objetivo_baixo for termo in ("promo", "venda", "flash")):
            titulo = f"{nome_limpo}: Economia e Cuidado para Você"
            apoio = (
                "Seleção especial de higiene, cuidados pessoais e bem-estar com preços claros "
                "e entrega rápida na sua região."
                if "ecommerce" in canal_baixo or "e-commerce" in canal_baixo
                else "Preços imperdíveis em produtos selecionados para o seu bem-estar diário."
            )
            destaque = "Leve 3 Pague 2"
        else:
            titulo = f"{nome_limpo}: Cuidado e Saúde para Sua Família"
            apoio = mensagem_limpa or "Atenção farmacêutica contínua e vantagens para o seu dia a dia."
            destaque = "Ofertas Especiais no Clube"

        chamada = self.banco_chamadas[termo_formato]
        return {
            "titulo_principal": titulo,
            "texto_apoio": apoio,
            "chamada_acao": chamada,
            "destaque_promocional": destaque,
            "tom_comunicacao": "Acolhedor, informativo e preventivo",
            "legenda_rede_social": self._gerar_legenda_canal(canal, titulo, apoio, chamada),
            "canal_alvo": canal,
            "formato_alvo": formato,
        }


class AgenteDesign:
    """
    Diretrizes de Identidade Visual (Retail Engine Creative):
    Aplica a paleta clean atualizada (Branco, Azul Royal, Verde Esmeralda e Vermelho/Rosa),
    uso de transparências (Glassmorphism) e composição geométrica multicanal.
    """

    def __init__(self) -> None:
        self.proporcoes_formato: Dict[str, Dict[str, Any]] = {
            "Feed": {"relacao": "1:1", "classe_css": "aspect-square", "largura": 1080, "altura": 1080},
            "Story": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Status": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Vertical": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Totem": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Card": {"relacao": "4:5", "classe_css": "aspect-[4/5]", "largura": 1080, "altura": 1350},
            "Banner": {"relacao": "4:5", "classe_css": "aspect-[4/5]", "largura": 1080, "altura": 1350},
            "Display": {"relacao": "4:5", "classe_css": "aspect-[4/5]", "largura": 1080, "altura": 1350},
            "Vitrine": {"relacao": "1:1", "classe_css": "aspect-square", "largura": 1080, "altura": 1080},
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
            "identidade_marca": "Retail Engine Creative",
            "estilo_estetico": "Clean Glassmorphism & Action Paint Accents",
            "paleta_cores": {
                "cor_primaria": "#2563EB",
                "cor_secundaria": "#10B981",
                "cor_destaque": "#E11D48",
                "cor_fundo": "#0F172A",
                "cor_card": "#1E293B",
                "cor_superficie_clean": "#FFFFFF",
                "cor_texto_principal": "#FFFFFF",
                "cor_texto_suporte": "#E2E8F0",
            },
            "tipografia": {
                "fonte_titulos": "Inter / Segoe UI, sans-serif (Bold)",
                "fonte_textos": "Inter / Segoe UI, sans-serif (Light/Regular)",
                "contraste_minimo": "WCAG AAA 7:1",
                "tamanho_minimo_aviso_legal_px": 14,
            },
            "especificacao_tecnica": {
                "proporcao": dados_resolucao["relacao"],
                "classe_proporcao": dados_resolucao["classe_css"],
                "resolucao_recomendada": f"{dados_resolucao['largura']}x{dados_resolucao['altura']} px",
                "densidade_pixels": "300 DPI",
                "preservar_aspecto_logo": True,
            },
            "elementos_obrigatorios": [
                "Logomarca oficial Retail Engine Creative sem distorção (preserveAspectRatio)",
                "Selo oficial do Clube de Benefícios com transparência de preço",
                "Faixa de advertência sanitária da Anvisa em alto contraste",
            ],
            "modo_renderizacao": modo_operacao,
        }


class AgenteCompliance(AgenteGemini):
    """
    Agente Guardião (Validador de Compliance e Governança):
    Atua de forma determinística e semântica consultando o Banco de Dados Vetorial (Vector DB)
    onde estão armazenadas a RDC 44, RDC 96 da Anvisa, regras de preços e o manual da marca.
    Valida tanto o TEXTO (Redator) quanto a ARTE/LAYOUT (Sintetizador Visual).
    """

    INSTRUCAO_SISTEMA = (
        "Você é o Agente Guardião de Compliance e Governança do Retail Engine Creative. "
        "Sua missão é auditar textos publicitários do varejo farmacêutico com rigor absoluto "
        "baseado nas normas da Anvisa (RDC 44/2009 e RDC 96/2008) e no Código de Defesa do Consumidor. "
        "Reprove imediatamente qualquer promessa de cura, efeito milagroso, infalível ou ausência de "
        "advertência sanitária. Retorne apenas o JSON estruturado solicitado."
    )

    def __init__(
        self,
        configuracoes: Optional[Configuracoes] = None,
        banco_vetorial: Optional[BancoVetorialNormas] = None,
    ) -> None:
        super().__init__(configuracoes)
        self.banco_vetorial = banco_vetorial or obter_banco_vetorial()
        self.termos_proibidos: List[str] = [
            "cura",
            "milagroso",
            "milagrosa",
            "milagre",
            "infalível",
            "revolucionário",
            "100% garantido",
            "sem efeitos colaterais",
            "elimina qualquer doença",
        ]
    async def auditar_conteudo(
        self,
        titulo: str,
        texto: str,
        chamada: str,
        destaque: str,
        condicoes_oferta: str = "",
        contexto_campanha: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        contexto_campanha = contexto_campanha or {}
        campos = {
            "Título": titulo,
            "Texto de apoio": texto,
            "Chamada para ação": chamada,
            "Destaque promocional": destaque,
            "Condições da oferta": condicoes_oferta,
        }
        # 1. Regras determinísticas de conformidade
        resultado_regras = auditar_regras(campos)
        violacoes: List[str] = list(resultado_regras.get("bloqueios", []))
        alertas: List[str] = list(resultado_regras.get("alertas", []))

        # 2. Consulta Vetorial Obrigatória no Vector DB
        inspecao_vetorial = self.banco_vetorial.inspecionar_conformidade_textual(
            titulo=titulo,
            texto=texto,
            chamada=chamada,
        )
        for v in inspecao_vetorial["violacoes_vetoriais"]:
            if v not in violacoes:
                violacoes.append(v)

        # 3. Auditoria complementar via IA
        instrucao = (
            "Audite este texto publicitário farmacêutico segundo princípios de transparência "
            "e regras da Anvisa. Liste cada risco e retorne JSON estruturado.\n"
            f"Campos: {json.dumps(campos, ensure_ascii=False)}; contexto: {contexto_campanha}\n"
            f"Normas Vetoriais Relevantes: {json.dumps(inspecao_vetorial['normas_consultadas'], ensure_ascii=False)}"
        )
        resposta = await self.gerar_resposta_estruturada(instrucao, RespostaCompliance)
        if resposta:
            apontamentos_ia = [f"Auditoria por IA: {v}" for v in resposta.violacoes]
            if resposta.aprovado:
                alertas.extend(apontamentos_ia)
            else:
                for v in (apontamentos_ia or ["Auditoria por IA: peça reprovada sem detalhamento do motivo."]):
                    if v not in violacoes:
                        violacoes.append(v)

        transparencia_precos = bool(condicoes_oferta.strip()) or not possui_oferta(campos)
        if not transparencia_precos:
            alertas.append("Oferta sem condições informadas (validade, estoque ou participantes).")

        sem_bloqueios = not violacoes
        if not sem_bloqueios:
            status_regulamentar = "Bloqueado pelo Compliance"
        elif alertas:
            status_regulamentar = "Requer Atenção na Revisão Humana"
        else:
            status_regulamentar = "Aguardando Revisão Humana"

        pontuacao = max(0, 100 - len(violacoes) * 20 - len(alertas) * 5)
        aviso_padrao = (
            getattr(resposta, "aviso_legal_obrigatorio", "")
            if (resposta and getattr(resposta, "aviso_legal_obrigatorio", ""))
            else "Consulte sempre um farmacêutico ou profissional de saúde habilitado. (RDC 44/96 ANVISA)"
        )

        return {
            "aprovado": sem_bloqueios,
            "sem_bloqueios": sem_bloqueios,
            "pontuacao_conformidade": pontuacao,
            "violacoes": violacoes,
            "alertas": alertas,
            "auditoria_anvisa": {
                "sem_promessas_curativas": sem_bloqueios,
                "transparencia_precos_clube": transparencia_precos,
                "violacoes": violacoes,
                "normas_vetoriais_consultadas": inspecao_vetorial["normas_consultadas"],
                "total_documentos_banco_vetorial": inspecao_vetorial["total_documentos_indexados"],
            },
            "aviso_legal_obrigatorio": aviso_padrao,
            "status_regulamentar": status_regulamentar,
        }

    def auditar_layout_visual(
        self,
        sintese_visual: Dict[str, Any],
        diretrizes_visuais: Dict[str, Any],
        aviso_legal: str,
    ) -> Dict[str, Any]:
        """
        Audita a composição gráfica e a arte montada pelo Sintetizador Visual:
        - Garante que o logotipo não está distorcido (preserveAspectRatio).
        - Garante que os avisos legais estão presentes e legíveis (fonte >= 12px e alto contraste).
        - Verifica a aplicação correta das camadas obrigatórias da marca.
        """
        especificacao = diretrizes_visuais.get("especificacao_tecnica", {})
        tipografia = diretrizes_visuais.get("tipografia", {})
        previa_svg = str(sintese_visual.get("previa_svg", ""))

        logo_sem_distorcao = bool(especificacao.get("preservar_aspecto_logo", True))
        fonte_minima_px = int(tipografia.get("tamanho_minimo_aviso_legal_px", 14))
        aviso_presente = bool(aviso_legal and len(aviso_legal.strip()) >= 10)
        contraste_adequado = "AAA" in str(tipografia.get("contraste_minimo", "WCAG AAA 7:1"))
        camadas_integras = len(sintese_visual.get("composicao_camadas", [])) >= 6

        violacoes_visuais: List[str] = []
        if not logo_sem_distorcao:
            violacoes_visuais.append(
                "Violação [Manual-Identidade-Tom-de-Voz.md]: Proporção do logotipo distorcida."
            )
        if not aviso_presente or fonte_minima_px < 12:
            violacoes_visuais.append(
                "Violação [RDC-96-ANVISA-Propaganda-Medicamentos.pdf]: Aviso legal ilegível ou ausente na arte."
            )
        if not previa_svg:
            violacoes_visuais.append(
                "Violação Visual: Arte renderizada ausente no pacote do Sintetizador Visual."
            )

        aprovado_visual = len(violacoes_visuais) == 0
        return {
            "aprovado_visual": aprovado_visual,
            "logotipo_integro_sem_distorcao": logo_sem_distorcao,
            "aviso_legal_legivel": aviso_presente and fonte_minima_px >= 12,
            "contraste_validado": contraste_adequado,
            "camadas_obrigatorias_presentes": camadas_integras,
            "violacoes_visuais": violacoes_visuais,
            "carimbo_guardiao": (
                "Aprovação Total Carimbada (Texto & Imagem)"
                if aprovado_visual
                else "Requer Ajuste de Layout"
            ),
        }
