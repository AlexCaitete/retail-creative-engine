import re
import unicodedata
from typing import Dict, List, Tuple


# Os padrões são aplicados sobre o texto normalizado: minúsculo e sem acentos.
# Bloqueio impede a peça de seguir no fluxo; alerta exige atenção do revisor humano.
REGRAS_BLOQUEIO: List[Tuple[str, str]] = [
    (r"\bcur(a|as|am|ar|ado|ada|ados|adas)\b", "promessa de cura"),
    (r"\b(efeito|poder|acao) curativ[oa]\b", "promessa de cura"),
    (r"\bmilagr(e|es|oso|osa|osos|osas)\b", "promessa milagrosa"),
    (r"\binfaliv(el|eis)\b", "promessa de eficácia absoluta"),
    (r"\brevolucionari[oa]s?\b", "alegação exagerada de eficácia"),
    (r"\b100\s*%\s*(garantid[oa]s?|eficaz(es)?|segur[oa]s?)", "promessa de eficácia ou segurança absoluta"),
    (r"\b(resultados?|eficacia|efeitos?|sucesso)\s+garantid[oa]s?\b", "garantia de resultado"),
    (r"\bgarantia\s+de\s+(resultados?|eficacia|sucesso)\b", "garantia de resultado"),
    (r"\b(sem|livre de|isento de)\s+(efeitos? colatera(l|is)|contraindicac(ao|oes)|riscos?)\b", "negação de riscos"),
    (r"\bnao\s+(faz mal|tem contraindicac(ao|oes))\b", "negação de riscos"),
    (r"\b(elimina|eliminam|acaba com|acabe com)\s+(\w+\s+){0,2}(doencas?|dor|dores|gripes?)\b", "promessa de eliminar doença"),
    (r"\bemagre\w*\s+(\w+\s+)?rapid\w*", "promessa de emagrecimento rápido"),
    (r"\bperc?a\s+\d+\s*(kg|quilos?)\b", "promessa de perda de peso"),
    (r"\b(aprovad|recomendad|indicad)[oa]s?\s+(pela|pelos|por)\s+(anvisa|medicos?|especialistas?)\b", "uso indevido de autoridade"),
]

REGRAS_ALERTA: List[Tuple[str, str]] = [
    (r"\b(alivio|efeito|resultado)s?\s+(rapid|imediat|instantane)\w*", "promessa de ação imediata"),
    (r"\b(clinicamente|cientificamente)\s+comprovad[oa]s?\b", "alegação que exige comprovação"),
    (r"\bmais\s+(eficaz(es)?|segur[oa]s?)\b", "comparação de eficácia ou segurança"),
    (r"\b(sem\s+receita|automedica\w*)\b", "estímulo à automedicação"),
]

PADRAO_OFERTA = r"\d+\s*%|r\$\s*\d|\bleve\s+\d+\s+pague\s+\d+\b|\bfrete\s+gratis\b|\bdescontos?\b"


def normalizar_texto(texto: str) -> str:
    decomposto = unicodedata.normalize("NFKD", texto)
    return "".join(caractere for caractere in decomposto if not unicodedata.combining(caractere)).lower()


def _aplicar_regras(regras: List[Tuple[str, str]], campos: Dict[str, str]) -> List[str]:
    apontamentos: List[str] = []
    for nome_campo, conteudo in campos.items():
        texto = normalizar_texto(conteudo)
        for padrao, descricao in regras:
            encontrado = re.search(padrao, texto)
            if encontrado:
                apontamentos.append(f"{nome_campo}: {descricao} (\"{encontrado.group(0)}\")")
    return apontamentos


def auditar_regras(campos: Dict[str, str]) -> Dict[str, List[str]]:
    return {
        "bloqueios": _aplicar_regras(REGRAS_BLOQUEIO, campos),
        "alertas": _aplicar_regras(REGRAS_ALERTA, campos),
    }


def possui_oferta(campos: Dict[str, str]) -> bool:
    return any(re.search(PADRAO_OFERTA, normalizar_texto(conteudo)) for conteudo in campos.values())
