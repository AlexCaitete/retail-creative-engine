import json
from functools import lru_cache
from pathlib import Path
from typing import Union

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


DIRETORIO_BACKEND = Path(__file__).resolve().parent.parent.parent
PREFIXOS_CHAVE_PLACEHOLDER = ("your_", "coloque_", "sua_chave", "insira_", "example")
ORIGENS_LOCAIS_PADRAO = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
]


class Configuracoes(BaseSettings):
    modo_demo: bool = Field(default=False, validation_alias="DEMO_MODE")
    gemini_api_key: str = Field(default="", validation_alias="GEMINI_API_KEY")
    modelo_gemini: str = Field(default="gemini-3.8-flash", validation_alias="GEMINI_MODEL")
    modelo_imagem_gemini: str = Field(
        default="gemini-nano-banana-2.1",
        validation_alias="GEMINI_IMAGE_MODEL",
    )
    ambiente: str = Field(default="desenvolvimento", validation_alias="AMBIENTE")
    maximo_tentativas_compliance: int = Field(
        default=3, ge=1, le=5, validation_alias="MAXIMO_TENTATIVAS_COMPLIANCE"
    )
    caminho_banco_governanca: str = Field(
        default=str(Path(__file__).resolve().parent.parent.parent / "dados" / "governanca.db"),
        validation_alias="CAMINHO_BANCO_GOVERNANCA",
    )
    concorrencia_maxima_ia: int = Field(
        default=4, ge=1, le=12, validation_alias="CONCORRENCIA_MAXIMA_IA"
    )
    nome_servidor_mcp: str = Field(
        default="retail-engine-creative-mcp",
        validation_alias="MCP_SERVER_NAME",
    )
    diretorio_banco_vetorial: str = Field(
        default="./chroma_data",
        validation_alias="CHROMA_PERSIST_DIRECTORY",
    )
    origens_cors: Union[list[str], str] = Field(
        default_factory=lambda: list(ORIGENS_LOCAIS_PADRAO),
        validation_alias="ORIGENS_CORS",
    )

    model_config = SettingsConfigDict(
        env_file=(str(DIRETORIO_BACKEND / ".env"), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    @property
    def chave_gemini_valida(self) -> bool:
        chave = (self.gemini_api_key or "").strip()
        if not chave or len(chave) < 12:
            return False
        return not chave.casefold().startswith(PREFIXOS_CHAVE_PLACEHOLDER)

    @property
    def lista_origens_cors(self) -> list[str]:
        origens: list[str] = list(ORIGENS_LOCAIS_PADRAO)
        valor = self.origens_cors
        if isinstance(valor, list):
            origens.extend(str(item).strip() for item in valor if str(item).strip())
        elif isinstance(valor, str) and valor.strip():
            texto = valor.strip()
            if texto.startswith("["):
                try:
                    carregado = json.loads(texto)
                    if isinstance(carregado, list):
                        origens.extend(str(item).strip() for item in carregado if str(item).strip())
                except ValueError:
                    origens.extend(item.strip() for item in texto.split(",") if item.strip())
            else:
                origens.extend(item.strip() for item in texto.split(",") if item.strip())
        return list(dict.fromkeys(origens))


@lru_cache(maxsize=1)
def obter_configuracoes() -> Configuracoes:
    return Configuracoes()
