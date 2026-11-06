from typing import Any, Dict, List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator
from pydantic.alias_generators import to_camel


CONFIGURACAO_ENTRADA = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class FormatoCanal(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    idCanal: str = Field(..., min_length=1, max_length=60)
    nomeCanal: str = Field(..., min_length=1, max_length=80)
    formatosSelecionados: List[str] = Field(
        default_factory=lambda: ["Feed"],
        min_length=1,
        max_length=10,
    )


class RequisicaoBriefing(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    nomeCampanha: str = Field(..., min_length=2, max_length=160)
    objetivo: str = Field(..., min_length=2, max_length=160)
    publicoAlvo: str = Field(..., min_length=2, max_length=400)
    mensagemGeral: str = Field(..., min_length=2, max_length=1200)
    condicoesOferta: str = Field(default="", max_length=180)
    canais: List[FormatoCanal] = Field(..., min_length=1, max_length=10)
    modoOperacao: Optional[str] = Field(default="Padrao", max_length=40)


class ConteudoCriativo(BaseModel):
    titulo_principal: str
    texto_apoio: str
    chamada_acao: str
    destaque_promocional: str
    tom_comunicacao: str
    canal_alvo: str
    formato_alvo: str
    legenda_rede_social: Optional[str] = None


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
    protocolo_mcp: Optional[Dict[str, Any]] = None
    data_conclusao: str


class RequisicaoSinteseVisual(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    peca_id: Optional[str] = Field(default=None)
    responsavel: Optional[str] = Field(default=None)
    prompt: Optional[str] = Field(default=None, max_length=1500)
    proporcao: str = Field(default="1:1", pattern=r"^(1:1|4:5|9:16)$")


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

    canal: str = Field(..., min_length=1, max_length=80)
    formato: str = Field(..., min_length=1, max_length=80)
    impressoes: int = Field(..., ge=1)
    cliques: int = Field(..., ge=0)
    conversoes: int = Field(..., ge=0)
    campanha: Optional[str] = Field(default=None, max_length=160)
    destaque_promocional: Optional[str] = Field(default=None, max_length=120)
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
    aviso_legal_obrigatorio: str = ""
    status_regulamentar: str = "conforme"


class RequisicaoCriarNorma(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    nome: str = Field(..., min_length=2, max_length=200)
    categoria: str = Field(default="ANVISA / Sanitário", max_length=100)
    resumo_regra: str = Field(..., min_length=5, max_length=2000)
    tamanho: str = Field(default="48 KB", max_length=30)
    termos_proibidos: List[str] = Field(default_factory=list, max_length=50)


class RequisicaoAtualizarNorma(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    nome: Optional[str] = Field(default=None, max_length=200)
    categoria: Optional[str] = Field(default=None, max_length=100)
    resumo_regra: Optional[str] = Field(default=None, max_length=2000)


class RequisicaoConsultaVetorial(BaseModel):
    model_config = CONFIGURACAO_ENTRADA

    consulta: str = Field(..., min_length=2, max_length=500)
    limite: int = Field(default=3, ge=1, le=10)
