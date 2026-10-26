import json
from datetime import date, datetime
from pathlib import Path
from typing import Dict, Any, List, Optional


CAMINHO_BASE_HISTORICO = Path(__file__).resolve().parent.parent / "data" / "historico_compras.json"


class AgenteAnaliseComportamental:
    def __init__(self, caminho_base: Optional[Path] = None):
        with open(caminho_base or CAMINHO_BASE_HISTORICO, encoding="utf-8") as arquivo:
            self.base_historica: Dict[str, Any] = json.load(arquivo)

        self.meses: List[str] = self.base_historica["meses"]
        self.categorias: List[Dict[str, Any]] = self.base_historica["categorias"]
        self.segmentos: List[Dict[str, Any]] = self.base_historica["segmentos_clientes"]
        self.datas_comerciais: List[Dict[str, Any]] = self.base_historica["datas_comerciais"]

    def identificar_segmento(self, publico_alvo: str) -> Dict[str, Any]:
        texto_publico = (publico_alvo or "").lower()

        for segmento in self.segmentos:
            if any(chave in texto_publico for chave in segmento["palavras_chave"]):
                return {**segmento, "correspondencia": "direta"}

        return self._compor_segmento_geral()

    def _compor_segmento_geral(self) -> Dict[str, Any]:
        afinidade_canais: Dict[str, float] = {}
        for segmento in self.segmentos:
            peso = segmento["participacao_base"]
            for canal, afinidade in segmento["afinidade_canais"].items():
                afinidade_canais[canal] = afinidade_canais.get(canal, 0.0) + afinidade * peso

        return {
            "id": "publico_geral",
            "nome": "Público Geral",
            "participacao_base": 1.0,
            "ticket_medio": round(sum(s["ticket_medio"] * s["participacao_base"] for s in self.segmentos), 2),
            "frequencia_mensal": round(sum(s["frequencia_mensal"] * s["participacao_base"] for s in self.segmentos), 2),
            "afinidade_canais": {canal: round(valor, 2) for canal, valor in afinidade_canais.items()},
            "horarios_pico": ["12h-14h", "19h-21h"],
            "categorias_afinidade": [],
            "correspondencia": "ponderada",
        }

    def analisar_sazonalidade(self, mes_referencia: int, segmento: Dict[str, Any]) -> List[Dict[str, Any]]:
        indice_mes = mes_referencia - 1
        indice_proximo_mes = mes_referencia % 12
        categorias_afinidade = segmento.get("categorias_afinidade", [])

        ranking = []
        for categoria in self.categorias:
            indice_atual = categoria["indices_sazonais"][indice_mes]
            indice_seguinte = categoria["indices_sazonais"][indice_proximo_mes]
            fator_afinidade = 1.3 if categoria["nome"] in categorias_afinidade else 1.0

            variacao = indice_seguinte - indice_atual
            if variacao >= 0.1:
                tendencia = "alta"
            elif variacao <= -0.1:
                tendencia = "queda"
            else:
                tendencia = "estavel"

            ranking.append({
                "categoria": categoria["nome"],
                "indice_sazonal": indice_atual,
                "pontuacao_oportunidade": round(indice_atual * fator_afinidade, 2),
                "faturamento_projetado_mes": round(categoria["faturamento_medio_mensal"] * indice_atual, 2),
                "tendencia_proximo_mes": tendencia,
                "afinidade_publico": fator_afinidade > 1.0,
            })

        ranking.sort(key=lambda item: item["pontuacao_oportunidade"], reverse=True)
        return ranking

    def listar_datas_proximas(self, data_referencia: date, janela_dias: int = 60) -> List[Dict[str, Any]]:
        proximas = []
        for data_comercial in self.datas_comerciais:
            ocorrencia = date(data_referencia.year, data_comercial["mes"], data_comercial["dia"])
            if ocorrencia < data_referencia:
                ocorrencia = date(data_referencia.year + 1, data_comercial["mes"], data_comercial["dia"])

            dias_restantes = (ocorrencia - data_referencia).days
            if dias_restantes <= janela_dias:
                proximas.append({
                    "nome": data_comercial["nome"],
                    "data": ocorrencia.isoformat(),
                    "dias_restantes": dias_restantes,
                    "categorias_relacionadas": data_comercial["categorias_relacionadas"],
                })

        proximas.sort(key=lambda item: item["dias_restantes"])
        return proximas

    def avaliar_afinidade_canal(self, nome_canal: str, segmento: Dict[str, Any]) -> float:
        for canal, afinidade in segmento.get("afinidade_canais", {}).items():
            if canal.lower() in (nome_canal or "").lower():
                return afinidade
        return 0.5

    def analisar_comportamento(
        self,
        publico_alvo: str,
        canais_selecionados: Optional[List[str]] = None,
        data_referencia: Optional[date] = None,
    ) -> Dict[str, Any]:
        data_analise = data_referencia or datetime.now().date()
        segmento = self.identificar_segmento(publico_alvo)
        ranking_categorias = self.analisar_sazonalidade(data_analise.month, segmento)
        datas_proximas = self.listar_datas_proximas(data_analise)

        canais_recomendados = sorted(
            (
                {"canal": canal, "afinidade": afinidade}
                for canal, afinidade in segmento["afinidade_canais"].items()
            ),
            key=lambda item: item["afinidade"],
            reverse=True,
        )

        categoria_destaque = ranking_categorias[0]
        insights = [
            f"'{categoria_destaque['categoria']}' é a maior oportunidade de {self.meses[data_analise.month - 1]} "
            f"para o segmento {segmento['nome']} (índice sazonal {categoria_destaque['indice_sazonal']:.2f}).",
            f"Melhor janela de publicação para este público: {', '.join(segmento['horarios_pico'])}.",
        ]

        if datas_proximas:
            proxima = datas_proximas[0]
            insights.append(
                f"{proxima['nome']} em {proxima['dias_restantes']} dias: antecipe a comunicação de "
                f"{', '.join(proxima['categorias_relacionadas'])}."
            )

        categorias_em_alta = [c["categoria"] for c in ranking_categorias if c["tendencia_proximo_mes"] == "alta"]
        if categorias_em_alta:
            insights.append(
                f"Tendência de alta para o próximo mês em: {', '.join(categorias_em_alta)}. Reforce o estoque e a mídia."
            )

        canais_baixa_afinidade = [
            canal for canal in (canais_selecionados or [])
            if self.avaliar_afinidade_canal(canal, segmento) < 0.4
        ]
        if canais_baixa_afinidade:
            insights.append(
                f"Baixa afinidade histórica do público com {', '.join(canais_baixa_afinidade)}. "
                f"Considere priorizar {canais_recomendados[0]['canal']}."
            )

        return {
            "mes_referencia": self.meses[data_analise.month - 1],
            "segmento_identificado": {
                "id": segmento["id"],
                "nome": segmento["nome"],
                "correspondencia": segmento["correspondencia"],
                "ticket_medio": segmento["ticket_medio"],
                "frequencia_compra_mensal": segmento["frequencia_mensal"],
                "participacao_base_clientes": segmento["participacao_base"],
            },
            "categorias_prioritarias": ranking_categorias[:3],
            "datas_comerciais_proximas": datas_proximas,
            "canais_recomendados": canais_recomendados,
            "horarios_pico_publicacao": segmento["horarios_pico"],
            "insights": insights,
            "data_analise": datetime.now().isoformat(),
        }
