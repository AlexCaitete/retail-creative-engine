import base64
import html
import os
import sys
import textwrap
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

_DIRETORIO_RAIZ_BACKEND = str(Path(__file__).resolve().parent.parent.parent)
if _DIRETORIO_RAIZ_BACKEND not in sys.path:
    sys.path.insert(0, _DIRETORIO_RAIZ_BACKEND)

from app.core.config import Configuracoes, obter_configuracoes
from mock_imagens import IMG_DISPLAY, IMG_FEED, IMG_STORIES


DIRETORIO_CRIATIVOS = Path(
    os.getenv("DIRETORIO_CRIATIVOS", Path(__file__).resolve().parent.parent.parent / "criativos_gerados")
)

TAMANHOS_GERACAO_IA = {
    "1:1": "1024x1024",
    "4:5": "1024x1536",
    "9:16": "1024x1536",
}

TEMAS_VISUAIS_CATEGORIA = {
    "Dermocosméticos": "frascos de dermocosméticos elegantes sobre superfície clara, pele saudável e iluminada",
    "Vitaminas e Suplementos": "frascos de vitaminas e frutas cítricas frescas, sensação de energia e disposição",
    "Antigripais e Respiratório": "ambiente aconchegante de inverno, manta, chá quente e cuidado com a saúde",
    "Protetor Solar": "dia ensolarado de verão, protetor solar e família ao ar livre com proteção",
    "Higiene e Beleza": "produtos de higiene e beleza organizados em bancada de banheiro moderno e iluminado",
    "Infantil e Maternidade": "mãe e bebê em momento de carinho, produtos infantis suaves em tons claros",
    "Medicamentos de Uso Contínuo": "farmacêutico atencioso orientando cliente idoso no balcão de uma farmácia moderna",
}


class AgenteSinteseVisual:
    """
    Agente Sintetizador Visual (O Designer Artístico):
    Consome as diretrizes de identidade visual do Retail Engine Creative, planeja a composição
    geométrica da peça, posiciona elementos gráficos, garante proporção íntegra do logotipo
    e avisos legais legíveis, e gera a renderização final da arte.
    """

    def __init__(self, configuracoes: Optional[Configuracoes] = None) -> None:
        self.configuracoes = configuracoes or obter_configuracoes()
        self.modelo_imagem = self.configuracoes.modelo_imagem_gemini
        self.prompt_negativo = (
            "texto, letras, logotipos de terceiros, marcas d'água, embalagens de medicamentos tarjados, "
            "seringas, sangue, ambientes hospitalares, promessas de cura, pessoas doentes em sofrimento"
        )

    def ia_disponivel(self) -> bool:
        return self.configuracoes.chave_gemini_valida

    def modo_demo_ativo(self) -> bool:
        return self.configuracoes.modo_demo

    def imagem_demo_para_formato(self, formato: str) -> str:
        formato_normalizado = formato.casefold()
        if "story" in formato_normalizado or "stories" in formato_normalizado or "9:16" in formato_normalizado or "totem" in formato_normalizado:
            return IMG_STORIES
        if "display" in formato_normalizado or "banner" in formato_normalizado or "card" in formato_normalizado:
            return IMG_DISPLAY
        return IMG_FEED

    def gerar_criativo_demo(
        self,
        conteudo_criativo: Dict[str, Any],
        diretrizes_visuais: Dict[str, Any],
        aviso_legal: str,
        categoria_destaque: Optional[str] = None,
    ) -> Dict[str, Any]:
        proporcao = diretrizes_visuais["especificacao_tecnica"]["proporcao"]
        imagem_demo = self.imagem_demo_para_formato(
            str(conteudo_criativo.get("formato_alvo", proporcao))
        )
        return {
            "prompt_geracao": "Criativo estático do Modo Apresentação.",
            "prompt_negativo": self.prompt_negativo,
            "categoria_visual": categoria_destaque,
            "proporcao": proporcao,
            "tamanho_geracao_ia": TAMANHOS_GERACAO_IA.get(proporcao, "1024x1024"),
            "composicao_camadas": self.definir_composicao(diretrizes_visuais),
            "previa_svg": imagem_demo,
            "imagem_base64": imagem_demo,
            "aviso_legal": aviso_legal,
            "integridade_layout": {
                "logotipo_proporcao_preservada": True,
                "aviso_legal_legivel": True,
                "fonte_aviso_px": 22,
            },
            "renderizacao_ia": {
                "provedor": "Modo Apresentação",
                "modelo": "imagem-estatica-local",
                "status": "demo_sem_chamada_externa",
                "endpoint": "POST /api/v1/sintese-visual/gerar",
            },
        }

    def construir_prompt(
        self,
        conteudo_criativo: Dict[str, Any],
        diretrizes_visuais: Dict[str, Any],
        categoria_destaque: Optional[str] = None,
    ) -> str:
        especificacao = diretrizes_visuais["especificacao_tecnica"]
        paleta = diretrizes_visuais["paleta_cores"]
        tema = TEMAS_VISUAIS_CATEGORIA.get(
            categoria_destaque or "",
            "ambiente acolhedor de farmácia moderna, cuidado com a saúde e bem-estar da família",
        )

        return (
            f"Fotografia publicitária profissional para varejo farmacêutico (Retail Engine Creative): {tema}. "
            f"Conceito da campanha: \"{conteudo_criativo['titulo_principal']}\". "
            f"Tom visual {conteudo_criativo['tom_comunicacao'].lower()}. "
            f"Iluminação suave e natural, estética clean moderna, cores harmonizadas com a paleta da marca "
            f"(azul {paleta['cor_primaria']}, verde {paleta.get('cor_secundaria', '#10B981')} e destaque {paleta.get('cor_destaque', '#E11D48')}). "
            f"Composição na proporção {especificacao['proporcao']}, deixando o terço inferior com área limpa "
            f"para aplicação posterior de textos, logotipo e avisos legais. Sem nenhum texto na imagem."
        )

    def definir_composicao(self, diretrizes_visuais: Dict[str, Any]) -> List[Dict[str, Any]]:
        return [
            {"camada": 1, "elemento": "imagem_base", "origem": "geracao_ia", "area": "0% a 100% da altura"},
            {"camada": 2, "elemento": "gradiente_legibilidade_glass", "origem": "paleta_marca", "area": "55% a 100% da altura"},
            {"camada": 3, "elemento": "logotipo_retail_engine_creative", "origem": "agente_design", "area": "topo direito (preserveAspectRatio)"},
            {"camada": 4, "elemento": "destaque_promocional", "origem": "agente_copywriting", "area": "topo esquerdo"},
            {"camada": 5, "elemento": "titulo_principal", "origem": "agente_copywriting", "area": "terço inferior"},
            {"camada": 6, "elemento": "chamada_acao", "origem": "agente_copywriting", "area": "rodapé"},
            {"camada": 7, "elemento": "aviso_legal_anvisa", "origem": "agente_compliance", "area": "rodapé, fonte mínima 14px"},
            *[
                {"camada": 8 + indice, "elemento": elemento, "origem": "agente_design", "area": "conforme manual da marca"}
                for indice, elemento in enumerate(diretrizes_visuais.get("elementos_obrigatorios", []))
            ],
        ]

    def gerar_previa_svg(
        self,
        conteudo_criativo: Dict[str, Any],
        diretrizes_visuais: Dict[str, Any],
        aviso_legal: str,
        condicoes_oferta: str = "",
    ) -> str:
        paleta = diretrizes_visuais["paleta_cores"]
        cor_primaria = paleta.get("cor_primaria", "#2563EB")
        cor_secundaria = paleta.get("cor_secundaria", "#10B981")
        cor_destaque = paleta.get("cor_destaque", "#E11D48")
        cor_fundo = paleta.get("cor_fundo", "#0F172A")
        cor_card = paleta.get("cor_card", "#1E293B")
        cor_texto = paleta.get("cor_texto_principal", "#FFFFFF")
        cor_suporte = paleta.get("cor_texto_suporte", "#E2E8F0")

        largura, altura = (
            int(valor) for valor in
            diretrizes_visuais["especificacao_tecnica"]["resolucao_recomendada"].split(" ")[0].split("x")
        )

        margem = 80
        linhas_titulo = textwrap.wrap(conteudo_criativo["titulo_principal"], width=22)[:4]
        linhas_apoio = textwrap.wrap(conteudo_criativo["texto_apoio"], width=42)[:3]

        altura_bloco_texto = len(linhas_titulo) * 84 + len(linhas_apoio) * 48 + 270
        inicio_texto = altura - altura_bloco_texto

        elementos_titulo = "".join(
            f'<text x="{margem}" y="{inicio_texto + 84 * (indice + 1)}" font-size="68" font-weight="700" '
            f'fill="{cor_texto}">{html.escape(linha)}</text>'
            for indice, linha in enumerate(linhas_titulo)
        )
        inicio_apoio = inicio_texto + 84 * len(linhas_titulo) + 30
        elementos_apoio = "".join(
            f'<text x="{margem}" y="{inicio_apoio + 48 * (indice + 1)}" font-size="36" '
            f'fill="{cor_suporte}">{html.escape(linha)}</text>'
            for indice, linha in enumerate(linhas_apoio)
        )

        largura_selo = len(conteudo_criativo["destaque_promocional"]) * 21 + 90
        topo_cta = altura - 180
        linhas_condicoes = textwrap.wrap(condicoes_oferta, width=95)[:2]
        elementos_condicoes = "".join(
            f'<text x="{largura / 2}" y="{altura - 18 + 20 * indice}" font-size="16" text-anchor="middle" '
            f'fill="{paleta.get("cor_texto_suporte", "#E2E8F0")}">{html.escape(linha)}</text>'
            for indice, linha in enumerate(linhas_condicoes)
        )
        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="{largura}" height="{altura}" viewBox="0 0 {largura} {altura}" preserveAspectRatio="xMidYMid meet" font-family="Segoe UI, Arial, sans-serif">
<defs>
<linearGradient id="fundo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{cor_card}"/><stop offset="1" stop-color="{cor_fundo}"/></linearGradient>
<linearGradient id="legibilidade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{cor_fundo}" stop-opacity="0"/><stop offset="1" stop-color="{cor_fundo}" stop-opacity="0.96"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="url(#fundo)"/>
<circle cx="{largura * 0.78}" cy="{altura * 0.26}" r="{largura * 0.30}" fill="{cor_primaria}" opacity="0.22"/>
<circle cx="{largura * 0.88}" cy="{altura * 0.14}" r="{largura * 0.15}" fill="{cor_secundaria}" opacity="0.25"/>
<circle cx="{largura * 0.22}" cy="{altura * 0.36}" r="{largura * 0.18}" fill="{cor_destaque}" opacity="0.18"/>
<text x="{largura / 2}" y="{altura * 0.32}" font-size="30" font-weight="600" text-anchor="middle" fill="{cor_suporte}" opacity="0.7">[ Composição Visual Retail Engine Creative ]</text>
<rect y="{altura * 0.52}" width="100%" height="{altura * 0.48}" fill="url(#legibilidade)"/>
<rect x="{margem}" y="{margem}" width="{largura_selo}" height="84" rx="42" fill="{cor_destaque}"/>
<text x="{margem + largura_selo / 2}" y="{margem + 55}" font-size="36" font-weight="700" text-anchor="middle" fill="#FFFFFF">{html.escape(conteudo_criativo['destaque_promocional'])}</text>
<rect x="{largura - margem - 320}" y="{margem}" width="320" height="68" rx="20" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-opacity="0.3"/>
<text x="{largura - margem - 160}" y="{margem + 44}" font-size="24" font-weight="700" text-anchor="middle" fill="#FFFFFF">RETAIL ENGINE CREATIVE</text>
{elementos_titulo}
{elementos_apoio}
<rect x="{margem}" y="{topo_cta}" width="{largura - margem * 2}" height="78" rx="39" fill="{cor_primaria}"/>
<text x="{largura / 2}" y="{topo_cta + 50}" font-size="32" font-weight="700" text-anchor="middle" fill="#FFFFFF">{html.escape(conteudo_criativo['chamada_acao'])}</text>
<rect x="0" y="{altura - 76}" width="{largura}" height="76" fill="#020617" fill-opacity="0.9"/>
<text x="{largura / 2}" y="{altura - 28}" font-size="22" font-weight="600" text-anchor="middle" fill="#F8FAFC">{html.escape(aviso_legal)}</text>
{elementos_condicoes}
</svg>"""

        return "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")

    def sintetizar_criativo(
        self,
        conteudo_criativo: Dict[str, Any],
        diretrizes_visuais: Dict[str, Any],
        aviso_legal: str,
        categoria_destaque: Optional[str] = None,
        condicoes_oferta: str = "",
    ) -> Dict[str, Any]:
        if self.modo_demo_ativo():
            return self.gerar_criativo_demo(
                conteudo_criativo,
                diretrizes_visuais,
                aviso_legal,
                categoria_destaque,
            )

        proporcao = diretrizes_visuais["especificacao_tecnica"]["proporcao"]

        return {
            "prompt_geracao": self.construir_prompt(conteudo_criativo, diretrizes_visuais, categoria_destaque),
            "prompt_negativo": self.prompt_negativo,
            "categoria_visual": categoria_destaque,
            "proporcao": proporcao,
            "tamanho_geracao_ia": TAMANHOS_GERACAO_IA.get(proporcao, "1024x1024"),
            "composicao_camadas": self.definir_composicao(diretrizes_visuais),
            "previa_svg": self.gerar_previa_svg(conteudo_criativo, diretrizes_visuais, aviso_legal, condicoes_oferta),
            "aviso_legal": aviso_legal,
            "integridade_layout": {
                "logotipo_proporcao_preservada": True,
                "aviso_legal_legivel": True,
                "fonte_aviso_px": 22,
            },
            "renderizacao_ia": {
                "provedor": "Google Gemini",
                "modelo": self.modelo_imagem,
                "status": "sob_demanda" if self.ia_disponivel() else "indisponivel_sem_chave",
                "endpoint": "POST /api/v1/sintese-visual/gerar",
            },
        }

    def renderizar_com_ia(self, prompt: str, proporcao: str = "1:1") -> Dict[str, Any]:
        if not self.ia_disponivel():
            return {
                "status": "indisponivel",
                "mensagem": "Defina GEMINI_API_KEY válida no arquivo backend/.env para habilitar a geração de imagens por IA.",
            }

        from google import genai

        cliente = genai.Client(api_key=self.configuracoes.gemini_api_key)
        resposta = cliente.interactions.create(
            model=self.modelo_imagem,
            input=f"{prompt}\nEvitar: {self.prompt_negativo}.",
            response_format={
                "type": "image",
                "mime_type": "image/jpeg",
                "aspect_ratio": proporcao,
                "image_size": "1K",
            },
        )
        imagem = getattr(resposta, "output_image", None)
        if imagem is None or not getattr(imagem, "data", None):
            raise RuntimeError("A API Gemini não retornou uma imagem válida.")

        resultado = {
            "status": "gerado",
            "modelo": self.modelo_imagem,
            "tamanho": TAMANHOS_GERACAO_IA.get(proporcao, "1024x1024"),
            "data_geracao": datetime.now().isoformat(),
        }

        DIRETORIO_CRIATIVOS.mkdir(parents=True, exist_ok=True)
        nome_arquivo = f"criativo_{datetime.now():%Y%m%d_%H%M%S}_{uuid.uuid4().hex[:8]}.jpg"
        (DIRETORIO_CRIATIVOS / nome_arquivo).write_bytes(base64.b64decode(imagem.data))
        resultado["url_imagem"] = f"/criativos/{nome_arquivo}"

        return resultado
