from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel


CONFIGURACAO_ENTRADA = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class FormatoCanal(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    idCanal: str = Field(..., min_length=1)
    nomeCanal: str = Field(..., min_length=1)
    formatosSelecionados: List[str] = Field(default_factory=lambda: ["Feed"])


class RequisicaoBriefing(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    nomeCampanha: str = Field(..., min_length=2)
    objetivo: str = Field(..., min_length=2)
    publicoAlvo: str = Field(..., min_length=2)
    mensagemGeral: str = Field(..., min_length=2)
    canais: List[FormatoCanal] = Field(..., min_length=1)
    modoOperacao: Optional[str] = Field(default="Padrao")


class ConteudoCriativo(BaseModel):
    titulo_principal: str
    texto_apoio: str
    chamada_acao: str
    destaque_promocional: str
    tom_comunicacao: str
    canal_alvo: str
    formato_alvo: str


class ResultadoCampanha(BaseModel):
    status: str
    identificador_sessao: str
    campanha: str
    avaliacao_estrategica: Dict[str, Any]
    analise_comportamental: Dict[str, Any]
    plano_execucao_canais: List[Dict[str, Any]]
    recomendacoes_otimizacao: List[str]
    agentes_participantes: List[str]
    historico_feedback_compliance: List[Dict[str, Any]] = Field(default_factory=list)
    tentativas_correcao: int = Field(default=0, ge=0)
    historico_erros_compliance: List[Dict[str, Any]] = Field(default_factory=list)
    data_conclusao: str


class RequisicaoSinteseVisual(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    prompt: str = Field(..., min_length=10)
    proporcao: str = Field(default="1:1", pattern=r"^(1:1|4:5|9:16)$")


class RequisicaoMetricasPublicacao(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    canal: str = Field(..., min_length=1)
    formato: str = Field(..., min_length=1)
    impressoes: int = Field(..., ge=1)
    cliques: int = Field(..., ge=0)
    conversoes: int = Field(..., ge=0)
    campanha: Optional[str] = None
    destaque_promocional: Optional[str] = None
    receita: Optional[float] = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validar_funil(self) -> "RequisicaoMetricasPublicacao":
        if self.cliques > self.impressoes:
            raise ValueError("O número de cliques não pode ser maior que o de impressões.")
        if self.conversoes > self.cliques:
            raise ValueError("O número de conversões não pode ser maior que o de cliques.")
        return self


class RespostaCopywriting(BaseModel):
    titulo_principal: str
    texto_apoio: str
    chamada_acao: str
    destaque_promocional: str
    tom_comunicacao: str


class RespostaCompliance(BaseModel):
    aprovado: bool
    pontuacao_conformidade: int = Field(ge=0, le=100)
    violacoes: List[str] = Field(default_factory=list)
    aviso_legal_obrigatorio: str
    status_regulamentar: str
