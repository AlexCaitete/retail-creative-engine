import json
import math
import re
import threading
import uuid
from collections import Counter
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional


CAMINHO_PERSISTENCIA_VETORIAL = (
    Path(__file__).resolve().parent.parent / "data" / "normas_vetoriais.json"
)


DOCUMENTOS_NORMATIVOS_INICIAIS: List[Dict[str, Any]] = [
    {
        "id": "doc-rdc-44",
        "nome": "RDC-44-2009-ANVISA-Boas-Praticas-Farmaceuticas.pdf",
        "categoria": "ANVISA / Sanitário",
        "tamanho": "168 KB",
        "dataUpload": "02/11/2026",
        "fragmentosVetoriais": 54,
        "status": "Indexado",
        "resumoRegra": (
            "RDC nº 44/2009 ANVISA: Estabelece Boas Práticas Farmacêuticas, vedando a promoção "
            "de medicamentos sem orientação sanitária e exigindo aviso de consulta ao farmacêutico."
        ),
        "termosGatilhoProibidos": [
            "sem receita",
            "dispensa médico",
            "dispensa farmacêutico",
            "automedicação",
            "uso livre sem risco",
        ],
        "artigoReferencia": "RDC nº 44/2009 ANVISA - Art. 40 e Boas Práticas de Dispensação",
    },
    {
        "id": "doc-1",
        "nome": "RDC-96-ANVISA-Propaganda-Medicamentos.pdf",
        "categoria": "ANVISA / Sanitário",
        "tamanho": "142 KB",
        "dataUpload": "02/11/2026",
        "fragmentosVetoriais": 48,
        "status": "Indexado",
        "resumoRegra": (
            "RDC nº 96/2008 ANVISA: Proibição estrita de promessas curativas infundadas, termos "
            "milagrosos ou garantia absoluta de resultados, e obrigatoriedade de advertências legais."
        ),
        "termosGatilhoProibidos": [
            "cura",
            "curar",
            "milagroso",
            "milagrosa",
            "milagre",
            "infalível",
            "revolucionário",
            "100% garantido",
            "sem efeitos colaterais",
            "elimina qualquer doença",
            "efeito imediato garantido",
        ],
        "artigoReferencia": "RDC nº 96/2008 ANVISA - Art. 4º e Art. 8º (Propaganda de Medicamentos)",
    },
    {
        "id": "doc-2",
        "nome": "Diretrizes-Clube-Fidelidade-Precos.txt",
        "categoria": "Preços & Promoções",
        "tamanho": "38 KB",
        "dataUpload": "28/10/2026",
        "fragmentosVetoriais": 16,
        "status": "Indexado",
        "resumoRegra": (
            "Transparência nos preços regulares vs. descontos exclusivos do programa de fidelidade "
            "no Instagram, E-commerce e PDV. Proibido anunciar 'grátis sem condição'."
        ),
        "termosGatilhoProibidos": [
            "tudo grátis",
            "100% grátis sem cadastro",
            "preço secreto",
        ],
        "artigoReferencia": "Código de Defesa do Consumidor (Art. 31) & Manual Clube de Fidelidade",
    },
    {
        "id": "doc-3",
        "nome": "Manual-Identidade-Tom-de-Voz.md",
        "categoria": "Tom de Voz & Marca",
        "tamanho": "54 KB",
        "dataUpload": "20/10/2026",
        "fragmentosVetoriais": 24,
        "status": "Indexado",
        "resumoRegra": (
            "Comunicação acolhedora e preventiva do Retail Engine Creative, evitando alarmismo, "
            "preservando a integridade do logotipo sem distorções e garantindo avisos legais legíveis."
        ),
        "termosGatilhoProibidos": [
            "você corre perigo",
            "urgência médica",
            "compre antes que adoeça",
        ],
        "artigoReferencia": "Manual de Identidade Visual & Governança Retail Engine Creative v2.0",
    },
    {
        "id": "doc-4",
        "nome": "Restricoes-Dermocosmeticos-Promessas.pdf",
        "categoria": "Dermocosméticos",
        "tamanho": "89 KB",
        "dataUpload": "01/11/2026",
        "fragmentosVetoriais": 32,
        "status": "Indexado",
        "resumoRegra": (
            "Diferenciação clara entre cuidados estéticos de hidratação/renovação e tratamentos "
            "terapêuticos dermatológicos invasivos."
        ),
        "termosGatilhoProibidos": [
            "rejuvenescimento definitivo",
            "substitui cirurgia",
            "apaga rugas em 1 hora",
        ],
        "artigoReferencia": "Guia ANVISA de Publicidade de Cosméticos e Higiene Pessoal",
    },
]


def _tokenizar(texto: str) -> List[str]:
    palavras = re.findall(r"[a-zà-ú0-9]{3,}", (texto or "").casefold())
    return palavras


def _vetorizar(texto: str) -> Counter[str]:
    tokens = _tokenizar(texto)
    ngramas = [f"{tokens[i]}_{tokens[i + 1]}" for i in range(len(tokens) - 1)]
    return Counter(tokens + ngramas)


def _similaridade_cosseno(vetor_a: Counter[str], vetor_b: Counter[str]) -> float:
    if not vetor_a or not vetor_b:
        return 0.0
    intersecao = set(vetor_a.keys()) & set(vetor_b.keys())
    numerador = sum(vetor_a[k] * vetor_b[k] for k in intersecao)
    norma_a = math.sqrt(sum(v * v for v in vetor_a.values()))
    norma_b = math.sqrt(sum(v * v for v in vetor_b.values()))
    if norma_a == 0.0 or norma_b == 0.0:
        return 0.0
    return numerador / (norma_a * norma_b)


class BancoVetorialNormas:
    """
    Banco de Dados Vetorial (Vector DB) para indexação e consulta semântica/determinística
    das normas sanitárias (RDC 44, RDC 96 da Anvisa) e diretrizes de marca do Retail Engine Creative.
    """

    def __init__(self, caminho_persistencia: Optional[Path] = None) -> None:
        self._trava = threading.Lock()
        self.caminho = caminho_persistencia or CAMINHO_PERSISTENCIA_VETORIAL
        self._documentos: List[Dict[str, Any]] = []
        self._vetores: Dict[str, Counter[str]] = {}
        self._carregar_ou_inicializar()

    def _carregar_ou_inicializar(self) -> None:
        with self._trava:
            if self.caminho.exists():
                try:
                    dados = json.loads(self.caminho.read_text(encoding="utf-8"))
                    if isinstance(dados, list) and dados:
                        self._documentos = dados
                        self._reindexar_todos_interno()
                        return
                except Exception:
                    pass
            self._documentos = [dict(doc) for doc in DOCUMENTOS_NORMATIVOS_INICIAIS]
            self._reindexar_todos_interno()
            self._salvar_interno()

    def _reindexar_todos_interno(self) -> None:
        self._vetores = {}
        for doc in self._documentos:
            corpus = (
                f"{doc.get('nome', '')} {doc.get('categoria', '')} "
                f"{doc.get('resumoRegra', '')} {doc.get('artigoReferencia', '')} "
                f"{' '.join(doc.get('termosGatilhoProibidos', []))}"
            )
            self._vetores[doc["id"]] = _vetorizar(corpus)

    def _salvar_interno(self) -> None:
        try:
            self.caminho.parent.mkdir(parents=True, exist_ok=True)
            self.caminho.write_text(
                json.dumps(self._documentos, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        except Exception:
            pass

    def listar_documentos(self) -> List[Dict[str, Any]]:
        with self._trava:
            return [dict(doc) for doc in self._documentos]

    def adicionar_documento(
        self,
        nome: str,
        categoria: str,
        resumo_regra: str,
        tamanho: str = "48 KB",
        termos_proibidos: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        with self._trava:
            fragmentos = max(12, min(96, len(resumo_regra) // 8 + 16))
            novo_doc: Dict[str, Any] = {
                "id": f"doc-{uuid.uuid4().hex[:8]}",
                "nome": nome.strip(),
                "categoria": categoria.strip() or "ANVISA / Sanitário",
                "tamanho": tamanho,
                "dataUpload": datetime.now().strftime("%d/%m/%Y"),
                "fragmentosVetoriais": fragmentos,
                "status": "Indexado",
                "resumoRegra": resumo_regra.strip(),
                "termosGatilhoProibidos": termos_proibidos or [],
                "artigoReferencia": f"Norma Indexada ({categoria.strip()})",
            }
            self._documentos.insert(0, novo_doc)
            self._reindexar_todos_interno()
            self._salvar_interno()
            return dict(novo_doc)

    def atualizar_documento(
        self,
        doc_id: str,
        nome: Optional[str] = None,
        categoria: Optional[str] = None,
        resumo_regra: Optional[str] = None,
    ) -> Optional[Dict[str, Any]]:
        with self._trava:
            for doc in self._documentos:
                if doc["id"] == doc_id:
                    if nome and nome.strip():
                        doc["nome"] = nome.strip()
                    if categoria and categoria.strip():
                        doc["categoria"] = categoria.strip()
                    if resumo_regra and resumo_regra.strip():
                        doc["resumoRegra"] = resumo_regra.strip()
                    self._reindexar_todos_interno()
                    self._salvar_interno()
                    return dict(doc)
            return None

    def remover_documento(self, doc_id: str) -> bool:
        with self._trava:
            tamanho_antes = len(self._documentos)
            self._documentos = [d for d in self._documentos if d["id"] != doc_id]
            if len(self._documentos) < tamanho_antes:
                self._reindexar_todos_interno()
                self._salvar_interno()
                return True
            return False

    def consultar_similaridade(self, consulta: str, limite: int = 3) -> List[Dict[str, Any]]:
        vetor_consulta = _vetorizar(consulta)
        with self._trava:
            documentos_copia = [dict(d) for d in self._documentos]
            vetores_copia = dict(self._vetores)

        resultados = []
        for doc in documentos_copia:
            score = _similaridade_cosseno(vetor_consulta, vetores_copia.get(doc["id"], Counter()))
            resultados.append({
                **doc,
                "similaridade_vetorial": round(max(score, 0.12), 3),
            })
        resultados.sort(key=lambda item: item["similaridade_vetorial"], reverse=True)
        return resultados[:limite]

    def inspecionar_conformidade_textual(
        self,
        titulo: str,
        texto: str,
        chamada: str,
    ) -> Dict[str, Any]:
        """
        Consulta determinística e vetorial sobre todas as normas indexadas.
        Retorna violações detalhadas citando o documento e artigo normativo do Vector DB.
        """
        conteudo_completo = f"{titulo} {texto} {chamada}".casefold()
        violacoes: List[str] = []
        normas_acionadas: List[Dict[str, Any]] = []

        with self._trava:
            documentos_ativos = [dict(d) for d in self._documentos]

        for doc in documentos_ativos:
            termos_doc = doc.get("termosGatilhoProibidos", [])
            referencia = doc.get("artigoReferencia") or doc.get("nome")
            for termo in termos_doc:
                if termo.casefold() in conteudo_completo:
                    violacoes.append(
                        f"Violação [{doc['nome']} - {referencia}]: "
                        f"Uso do termo vedado '{termo}'. Diretriz: {doc['resumoRegra']}"
                    )
                    normas_acionadas.append({
                        "documento_id": doc["id"],
                        "documento": doc["nome"],
                        "categoria": doc["categoria"],
                        "termo_detectado": termo,
                        "regra": doc["resumoRegra"],
                    })

        normas_relevantes = self.consultar_similaridade(
            f"{titulo} {texto} {chamada} ANVISA medicamentos saúde varejo",
            limite=3,
        )

        return {
            "aprovado_vetorial": len(violacoes) == 0,
            "violacoes_vetoriais": violacoes,
            "normas_violadas_detalhe": normas_acionadas,
            "normas_consultadas": [
                {
                    "id": n["id"],
                    "nome": n["nome"],
                    "categoria": n["categoria"],
                    "similaridade": n["similaridade_vetorial"],
                    "resumo": n["resumoRegra"],
                }
                for n in normas_relevantes
            ],
            "total_documentos_indexados": len(documentos_ativos),
        }


banco_vetorial_global = BancoVetorialNormas()


def obter_banco_vetorial() -> BancoVetorialNormas:
    return banco_vetorial_global

