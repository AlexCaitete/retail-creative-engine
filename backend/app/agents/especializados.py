from typing import Dict, Any, List


class AgenteCopywriting:
    def __init__(self):
        self.banco_chamadas = {
            "Feed": "Confira as ofertas no app e na loja física",
            "Story": "Arraste para cima e garanta seu desconto",
            "Status": "Peça pelo WhatsApp e receba em até 2 horas",
            "Reels": "Assista ao vídeo e descubra como economizar",
            "Card": "Envie uma mensagem e aproveite o benefício",
        }

    def gerar_headlines_e_chamadas(
        self,
        nome_campanha: str,
        objetivo: str,
        publico_alvo: str,
        canal: str,
        formato: str,
        mensagem_geral: str = "",
    ) -> Dict[str, Any]:
        termo_formato = "Feed"
        for chave in self.banco_chamadas:
            if chave.lower() in formato.lower():
                termo_formato = chave
                break

        chamada_acao = self.banco_chamadas.get(termo_formato, "Aproveite as ofertas exclusivas")

        if "dermocosmético" in objetivo.lower() or "beleza" in nome_campanha.lower():
            titulo_principal = f"{nome_campanha}: Sua Pele Saudável e Renovada"
            texto_apoio = "Fórmulas dermatologicamente testadas com descontos especiais no Clube de Benefícios."
            destaque_promocional = "Até 40% OFF"
        elif "promo" in objetivo.lower() or "venda" in objetivo.lower() or "flash" in objetivo.lower():
            titulo_principal = f"{nome_campanha}: Economia de Verdade para Você"
            texto_apoio = "Preços imperdíveis em produtos selecionados para o seu bem-estar diário."
            destaque_promocional = "Leve 3 Pague 2"
        else:
            titulo_principal = f"{nome_campanha}: Cuidado e Saúde para Sua Família"
            texto_apoio = mensagem_geral or "Atenção farmacêutica contínua e as melhores vantagens para o seu dia a dia."
            destaque_promocional = "Ofertas Especiais no Clube"

        return {
            "titulo_principal": titulo_principal,
            "texto_apoio": texto_apoio,
            "chamada_acao": chamada_acao,
            "destaque_promocional": destaque_promocional,
            "tom_comunicacao": "Acolhedor, informativo e preventivo",
            "canal_alvo": canal,
            "formato_alvo": formato,
        }


class AgenteDesign:
    def __init__(self):
        self.proporcoes_formato = {
            "Feed": {"relacao": "1:1", "classe_css": "aspect-square", "largura": 1080, "altura": 1080},
            "Story": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Status": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Vertical": {"relacao": "9:16", "classe_css": "aspect-[9/16]", "largura": 1080, "altura": 1920},
            "Card": {"relacao": "4:5", "classe_css": "aspect-[4/5]", "largura": 1080, "altura": 1350},
        }

    def definir_diretrizes_visuais(
        self,
        canal: str,
        formato: str,
        modo_operacao: str = "Padrao",
    ) -> Dict[str, Any]:
        dados_resolucao = self.proporcoes_formato.get("Feed")
        for chave, valores in self.proporcoes_formato.items():
            if chave.lower() in formato.lower():
                dados_resolucao = valores
                break

        return {
            "paleta_cores": {
                "cor_primaria": "#C5111E",
                "cor_secundaria": "#E83D48",
                "cor_fundo": "#08172E",
                "cor_card": "#0D213A",
                "cor_texto_principal": "#FFFFFF",
                "cor_texto_suporte": "#CBD5E1",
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


class AgenteCompliance:
    def __init__(self):
        self.termos_proibidos = [
            "cura",
            "milagroso",
            "infalível",
            "revolucionário",
            "100% garantido",
            "sem efeitos colaterais",
            "elimina qualquer doença",
        ]

    def auditar_conteudo(
        self,
        titulo: str,
        texto: str,
        chamada: str,
        contexto_campanha: Dict[str, Any],
    ) -> Dict[str, Any]:
        conteudo_unificado = f"{titulo} {texto} {chamada}".lower()
        violacoes_detectadas: List[str] = []

        for termo in self.termos_proibidos:
            if termo in conteudo_unificado:
                violacoes_detectadas.append(f"Uso do termo vetado pela Anvisa: '{termo}'")

        aprovado = len(violacoes_detectadas) == 0
        pontuacao = 100 if aprovado else max(60, 100 - (len(violacoes_detectadas) * 20))

        return {
            "aprovado": aprovado,
            "pontuacao_conformidade": pontuacao,
            "auditoria_anvisa": {
                "sem_promessas_curativas": aprovado,
                "transparencia_precos_clube": True,
                "violacoes": violacoes_detectadas,
            },
            "aviso_legal_obrigatorio": "Consulte sempre um farmacêutico ou profissional de saúde habilitado.",
            "status_regulamentar": "Homologado para Publicação" if aprovado else "Requer Revisão Imediata",
        }
