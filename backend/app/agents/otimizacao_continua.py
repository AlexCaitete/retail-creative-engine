import random
import threading
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple


CANAIS_CONHECIDOS = ["instagram", "whatsapp", "tiktok", "facebook", "ecommerce", "e-commerce", "pdv"]
NOMES_EXIBICAO = {
    "instagram": "Instagram",
    "whatsapp": "WhatsApp",
    "tiktok": "TikTok",
    "facebook": "Facebook",
    "ecommerce": "E-commerce",
    "e-commerce": "E-commerce",
    "pdv": "PDV / Loja Física",
}
FORMATOS_CONHECIDOS = {
    "feed": "feed",
    "stories": "story",
    "story": "story",
    "reels": "reels",
    "status": "status",
    "card": "card",
    "vertical": "vertical",
    "banner": "banner",
    "vitrine": "vitrine",
    "display": "display",
    "totem": "totem",
}

BENCHMARKS_MERCADO: Dict[Tuple[str, str], Tuple[float, float]] = {
    ("instagram", "feed"): (0.009, 0.028),
    ("instagram", "story"): (0.006, 0.022),
    ("instagram", "reels"): (0.012, 0.025),
    ("whatsapp", "status"): (0.025, 0.045),
    ("whatsapp", "card"): (0.040, 0.060),
    ("tiktok", "vertical"): (0.011, 0.018),
    ("tiktok", "reels"): (0.011, 0.018),
    ("facebook", "feed"): (0.007, 0.030),
    ("facebook", "story"): (0.005, 0.024),
    ("ecommerce", "banner"): (0.018, 0.042),
    ("ecommerce", "vitrine"): (0.024, 0.052),
    ("pdv", "display"): (0.030, 0.055),
    ("pdv", "totem"): (0.035, 0.062),
}
BENCHMARK_PADRAO = (0.010, 0.030)

PESO_PRIOR_IMPRESSOES = 2000
PESO_PRIOR_CLIQUES = 100
MINIMO_PUBLICACOES_AJUSTE = 3
GANHO_MINIMO_AJUSTE = 0.15


def normalizar_canal(canal: str) -> str:
    texto = (canal or "").lower()
    if "e-commerce" in texto or "ecommerce" in texto:
        return "ecommerce"
    return next((conhecido for conhecido in CANAIS_CONHECIDOS if conhecido in texto), texto.strip() or "desconhecido")


def normalizar_formato(formato: str) -> str:
    texto = (formato or "").lower()
    return next((valor for chave, valor in FORMATOS_CONHECIDOS.items() if chave in texto), texto.strip() or "feed")


class AgenteOtimizacaoContinua:
    def __init__(self) -> None:
        self._trava = threading.Lock()
        self.registros_publicacoes: List[Dict[str, Any]] = []
        self.agregados_canal_formato: Dict[Tuple[str, str], Dict[str, int]] = {}
        self.agregados_destaque: Dict[str, Dict[str, int]] = {}
        self.ciclos_aprendizado = 0

    @staticmethod
    def _novo_agregado() -> Dict[str, int]:
        return {"publicacoes": 0, "impressoes": 0, "cliques": 0, "conversoes": 0}

    @staticmethod
    def _acumular(agregado: Dict[str, int], impressoes: int, cliques: int, conversoes: int) -> None:
        agregado["publicacoes"] += 1
        agregado["impressoes"] += impressoes
        agregado["cliques"] += cliques
        agregado["conversoes"] += conversoes

    def _estimar(self, agregado: Dict[str, int], benchmark: Tuple[float, float]) -> Dict[str, Any]:
        ctr_prior, conversao_prior = benchmark
        ctr = (agregado["cliques"] + ctr_prior * PESO_PRIOR_IMPRESSOES) / (agregado["impressoes"] + PESO_PRIOR_IMPRESSOES)
        conversao = (agregado["conversoes"] + conversao_prior * PESO_PRIOR_CLIQUES) / (agregado["cliques"] + PESO_PRIOR_CLIQUES)
        confianca = agregado["impressoes"] / (agregado["impressoes"] + PESO_PRIOR_IMPRESSOES * 5)

        if confianca < 0.3:
            nivel_confianca = "baixa"
        elif confianca < 0.7:
            nivel_confianca = "media"
        else:
            nivel_confianca = "alta"

        indice = (ctr * conversao) / (ctr_prior * conversao_prior)
        if indice >= 1.2:
            classificacao = "acima_do_benchmark"
        elif indice <= 0.8:
            classificacao = "abaixo_do_benchmark"
        else:
            classificacao = "dentro_do_benchmark"

        return {
            "ctr_estimado": round(ctr, 5),
            "taxa_conversao_estimada": round(conversao, 5),
            "conversoes_por_mil_impressoes": round(ctr * conversao * 1000, 3),
            "indice_desempenho": round(indice, 2),
            "classificacao": classificacao,
            "confianca": round(confianca, 2),
            "nivel_confianca": nivel_confianca,
            "fonte": "benchmark_mercado" if agregado["publicacoes"] == 0 else "aprendizado_historico",
        }

    def estimar_desempenho(self, canal: str, formato: str) -> Dict[str, Any]:
        chave = (normalizar_canal(canal), normalizar_formato(formato))
        with self._trava:
            agregado = dict(self.agregados_canal_formato.get(chave, self._novo_agregado()))
        return {
            **self._estimar(agregado, BENCHMARKS_MERCADO.get(chave, BENCHMARK_PADRAO)),
            "publicacoes_analisadas": agregado["publicacoes"],
        }

    def registrar_metricas(self, metricas: Dict[str, Any]) -> Dict[str, Any]:
        canal = normalizar_canal(metricas["canal"])
        formato = normalizar_formato(metricas["formato"])
        impressoes = int(metricas["impressoes"])
        cliques = int(metricas["cliques"])
        conversoes = int(metricas["conversoes"])
        destaque = metricas.get("destaque_promocional")

        estimativa_anterior = self.estimar_desempenho(canal, formato)

        with self._trava:
            self.registros_publicacoes.append({
                **metricas,
                "canal_normalizado": canal,
                "formato_normalizado": formato,
                "data_registro": datetime.now().isoformat(),
            })
            self._acumular(
                self.agregados_canal_formato.setdefault((canal, formato), self._novo_agregado()),
                impressoes, cliques, conversoes,
            )
            if destaque:
                self._acumular(
                    self.agregados_destaque.setdefault(destaque, self._novo_agregado()),
                    impressoes, cliques, conversoes,
                )
            self.ciclos_aprendizado += 1

        estimativa_atualizada = self.estimar_desempenho(canal, formato)

        return {
            "status": "registrado",
            "canal": canal,
            "formato": formato,
            "metricas_observadas": {
                "ctr": round(cliques / impressoes, 5) if impressoes else 0.0,
                "taxa_conversao": round(conversoes / cliques, 5) if cliques else 0.0,
            },
            "estimativa_anterior": estimativa_anterior,
            "estimativa_atualizada": estimativa_atualizada,
            "variacao_indice_desempenho": round(
                estimativa_atualizada["indice_desempenho"] - estimativa_anterior["indice_desempenho"], 2
            ),
            "ciclos_aprendizado": self.ciclos_aprendizado,
        }

    def _ranking_destaques(self) -> List[Dict[str, Any]]:
        with self._trava:
            agregados = {nome: dict(valores) for nome, valores in self.agregados_destaque.items()}

        ranking = []
        for nome, agregado in agregados.items():
            estimativa = self._estimar(agregado, BENCHMARK_PADRAO)
            ranking.append({
                "destaque_promocional": nome,
                "publicacoes": agregado["publicacoes"],
                "conversoes_por_mil_impressoes": estimativa["conversoes_por_mil_impressoes"],
                "elegivel_para_ajuste": agregado["publicacoes"] >= MINIMO_PUBLICACOES_AJUSTE,
            })
        ranking.sort(key=lambda item: item["conversoes_por_mil_impressoes"], reverse=True)
        return ranking

    def sugerir_ajuste_destaque(self, destaque_atual: str) -> Optional[Dict[str, Any]]:
        elegiveis = [item for item in self._ranking_destaques() if item["elegivel_para_ajuste"]]
        if not elegiveis:
            return None

        melhor = elegiveis[0]
        if melhor["destaque_promocional"] == destaque_atual:
            return None

        desempenho_atual = next(
            (item["conversoes_por_mil_impressoes"] for item in elegiveis if item["destaque_promocional"] == destaque_atual),
            None,
        )
        if desempenho_atual is None:
            return None

        ganho = (melhor["conversoes_por_mil_impressoes"] - desempenho_atual) / desempenho_atual if desempenho_atual else 1.0
        if ganho < GANHO_MINIMO_AJUSTE:
            return None

        return {
            "destaque_original": destaque_atual,
            "destaque_aplicado": melhor["destaque_promocional"],
            "ganho_estimado_conversao": round(ganho, 2),
            "base_publicacoes": melhor["publicacoes"],
            "motivo": "Mecânica promocional com melhor conversão no histórico pós-publicação.",
        }

    def gerar_relatorio(self) -> Dict[str, Any]:
        with self._trava:
            chaves_observadas = set(self.agregados_canal_formato)
            total_registros = len(self.registros_publicacoes)
            totais = self._novo_agregado()
            for agregado in self.agregados_canal_formato.values():
                for campo in ("impressoes", "cliques", "conversoes"):
                    totais[campo] += agregado[campo]

        ranking_canais = sorted(
            (
                {"canal": canal, "formato": formato, **self.estimar_desempenho(canal, formato)}
                for canal, formato in chaves_observadas | set(BENCHMARKS_MERCADO)
            ),
            key=lambda item: item["conversoes_por_mil_impressoes"],
            reverse=True,
        )
        ranking_destaques = self._ranking_destaques()

        recomendacoes = []
        observados = [item for item in ranking_canais if item["publicacoes_analisadas"] > 0]
        if observados:
            melhor = observados[0]
            recomendacoes.append(
                f"Priorizar {NOMES_EXIBICAO.get(melhor['canal'], melhor['canal'])} {melhor['formato'].title()}: "
                f"{melhor['conversoes_por_mil_impressoes']} conversões a cada mil impressões "
                f"({melhor['indice_desempenho']}x o benchmark do formato, confiança {melhor['nivel_confianca']})."
            )
            piores = [item for item in observados if item["classificacao"] == "abaixo_do_benchmark" and item["nivel_confianca"] != "baixa"]
            for pior in piores[-2:]:
                recomendacoes.append(
                    f"Revisar criativos de {NOMES_EXIBICAO.get(pior['canal'], pior['canal'])} {pior['formato'].title()}: "
                    f"desempenho {round((1 - pior['indice_desempenho']) * 100)}% abaixo do benchmark do formato."
                )
        else:
            recomendacoes.append(
                "Nenhuma métrica pós-publicação registrada ainda. As previsões usam benchmarks de mercado "
                "e serão refinadas a cada publicação."
            )

        elegiveis = [item for item in ranking_destaques if item["elegivel_para_ajuste"]]
        if elegiveis:
            recomendacoes.append(
                f"Mecânica promocional com melhor conversão: '{elegiveis[0]['destaque_promocional']}'. "
                f"O orquestrador passa a aplicá-la automaticamente quando o ganho for de pelo menos "
                f"{int(GANHO_MINIMO_AJUSTE * 100)}%."
            )

        return {
            "ciclos_aprendizado": self.ciclos_aprendizado,
            "total_publicacoes_registradas": total_registros,
            "totais_consolidados": {
                "impressoes": totais["impressoes"],
                "cliques": totais["cliques"],
                "conversoes": totais["conversoes"],
                "ctr_medio": round(totais["cliques"] / totais["impressoes"], 5) if totais["impressoes"] else 0.0,
            },
            "ranking_canal_formato": ranking_canais,
            "ranking_destaques_promocionais": ranking_destaques,
            "recomendacoes": recomendacoes,
            "data_relatorio": datetime.now().isoformat(),
        }

    def simular_publicacao(
        self,
        plano_execucao_canais: List[Dict[str, Any]],
        semente: Optional[int] = None,
    ) -> List[Dict[str, Any]]:
        gerador = random.Random(semente)
        resultados = []

        for canal in plano_execucao_canais:
            for detalhe in canal.get("detalhes_formatos", []):
                chave = (normalizar_canal(canal["canal"]), normalizar_formato(detalhe["formato"]))
                ctr_base, conversao_base = BENCHMARKS_MERCADO.get(chave, BENCHMARK_PADRAO)

                impressoes = gerador.randint(8000, 40000)
                cliques = min(impressoes, int(impressoes * ctr_base * gerador.uniform(0.6, 1.6)))
                conversoes = min(cliques, int(cliques * conversao_base * gerador.uniform(0.6, 1.6)))

                resultados.append(self.registrar_metricas({
                    "canal": canal["canal"],
                    "formato": detalhe["formato"],
                    "impressoes": impressoes,
                    "cliques": cliques,
                    "conversoes": conversoes,
                    "destaque_promocional": detalhe["conteudo_criativo"].get("destaque_promocional"),
                    "origem": "simulacao",
                }))

        return resultados
