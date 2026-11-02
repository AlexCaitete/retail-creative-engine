from typing import Any, Dict, List, Literal, Optional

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
    condicoesOferta: str = Field(default="", max_length=180)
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
    campanha_id: str
    campanha: str
    resumo_governanca: Dict[str, Any]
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

    peca_id: str = Field(..., min_length=1)
    responsavel: str = Field(..., min_length=3)


class RequisicaoAcaoPeca(BaseModel):
    model_config = ConfigDict(**CONFIGURACAO_ENTRADA, str_strip_whitespace=True)

    acao: Literal["enviar", "aprovar", "reprovar", "liberar"]
    responsavel: str = Field(..., min_length=3)
    motivo: Optional[str] = None
    imagem_revisada: bool = False

    @model_validator(mode="after")
    def validar_motivo(self) -> "RequisicaoAcaoPeca":
        if self.acao in ("aprovar", "reprovar") and len(self.motivo or "") < 5:
            raise ValueError("Informe o motivo da decisão com pelo menos 5 caracteres.")
        return self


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
    violacoes: List[str] = Field(default_factory=list)
