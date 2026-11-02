from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Configuracoes(BaseSettings):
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
    origens_cors: list[str] = Field(
        default_factory=lambda: ["http://localhost:3000", "http://127.0.0.1:3000"],
        validation_alias="ORIGENS_CORS",
    )

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore", populate_by_name=True
    )


@lru_cache(maxsize=1)
def obter_configuracoes() -> Configuracoes:
    return Configuracoes()
