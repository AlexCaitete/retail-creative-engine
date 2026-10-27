from typing import List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, model_validator

load_dotenv()

from app.agents.orquestrador import AgenteOrquestrador
from app.agents.sintese_visual import DIRETORIO_CRIATIVOS
from app.services.chat_servico import ServicoChatAssistente


class FormatoCanal(BaseModel):
    idCanal: str = Field(..., min_length=1)
    nomeCanal: str = Field(..., min_length=1)
    formatosSelecionados: List[str] = Field(default_factory=list)


class RequisicaoBriefing(BaseModel):
    nomeCampanha: str = Field(..., min_length=2)
    objetivo: str = Field(..., min_length=2)
    publicoAlvo: str = Field(..., min_length=2)
    mensagemGeral: str = Field(..., min_length=2)
    canais: List[FormatoCanal] = Field(..., min_items=1)
    modoOperacao: Optional[str] = Field(default="Padrao")


class RequisicaoSinteseVisual(BaseModel):
    prompt: str = Field(..., min_length=10)
    proporcao: str = Field(default="1:1", pattern=r"^(1:1|4:5|9:16)$")


class RequisicaoMetricasPublicacao(BaseModel):
    canal: str = Field(..., min_length=1)
    formato: str = Field(..., min_length=1)
    impressoes: int = Field(..., ge=1)
    cliques: int = Field(..., ge=0)
    conversoes: int = Field(..., ge=0)
    campanha: Optional[str] = None
    destaque_promocional: Optional[str] = None
    receita: Optional[float] = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validar_funil(self):
        if self.cliques > self.impressoes:
            raise ValueError("O número de cliques não pode ser maior que o de impressões.")
        if self.conversoes > self.cliques:
            raise ValueError("O número de conversões não pode ser maior que o de cliques.")
        return self


aplicativo = FastAPI(
    title="Retail Creative Engine - API",
    description="API do ecossistema inteligente de criação e governança para o varejo",
    version="1.0.0",
)

origens_permitidas = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

aplicativo.add_middleware(
    CORSMiddleware,
    allow_origins=origens_permitidas,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orquestrador_padrao = AgenteOrquestrador(identificador_sessao="sessao_global_varejo")
servico_chat_global = ServicoChatAssistente()

DIRETORIO_CRIATIVOS.mkdir(parents=True, exist_ok=True)
aplicativo.mount("/criativos", StaticFiles(directory=DIRETORIO_CRIATIVOS), name="criativos")


@aplicativo.get("/")
def rota_raiz():
    return {
        "sistema": "Retail Creative Engine",
        "status": "operacional",
        "versao": "1.0.0",
        "mensagem": "Servidor FastAPI ativo e conectado ao ecossistema de criação e governança.",
    }


@aplicativo.get("/health")
def verificar_saude():
    return {"status": "ok"}


@aplicativo.get("/status-orquestrador")
def obter_status_orquestrador():
    return {
        "status_operacional": orquestrador_padrao.status_operacional,
        "identificador_sessao": orquestrador_padrao.identificador_sessao,
        "contexto_carregado": bool(orquestrador_padrao.contexto_campanha),
    }


@aplicativo.post("/api/v1/orquestracao/briefing", status_code=status.HTTP_200_OK)
def orquestrar_briefing_campanha(requisicao: RequisicaoBriefing):
    try:
        dados_dicionario = requisicao.model_dump()

        if not dados_dicionario.get("nomeCampanha", "").strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="O nome da campanha é obrigatório e não pode conter apenas espaços em branco.",
            )

        if not dados_dicionario.get("canais"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="É obrigatório selecionar ao menos um canal de distribuição para a campanha.",
            )

        resultado = orquestrador_padrao.simular_tomada_decisao(dados_dicionario)

        if not resultado or resultado.get("status") != "sucesso":
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Ocorreu uma falha interna na tomada de decisão dos agentes orquestradores.",
            )

        return resultado

    except HTTPException as erro_http:
        raise erro_http
    except ValueError as erro_valor:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Dados inconsistentes fornecidos no briefing: {str(erro_valor)}",
        )
    except Exception as erro_inesperado:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erro inesperado durante o processamento da campanha: {str(erro_inesperado)}",
        )


@aplicativo.get("/api/v1/analise/comportamento")
def analisar_comportamento_cliente(publico_alvo: str = "", canais: Optional[str] = None):
    canais_selecionados = [canal.strip() for canal in canais.split(",")] if canais else None
    return orquestrador_padrao.agente_analise.analisar_comportamento(publico_alvo, canais_selecionados)


@aplicativo.post("/api/v1/sintese-visual/gerar", status_code=status.HTTP_200_OK)
def gerar_imagem_criativo(requisicao: RequisicaoSinteseVisual):
    agente = orquestrador_padrao.agente_sintese_visual
    if not agente.ia_disponivel():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Geração de imagens por IA indisponível: defina OPENAI_API_KEY no arquivo backend/.env.",
        )

    try:
        return agente.renderizar_com_ia(requisicao.prompt, requisicao.proporcao)
    except Exception as erro_geracao:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"O provedor de IA generativa não conseguiu gerar a imagem: {str(erro_geracao)}",
        )


@aplicativo.post("/api/v1/otimizacao/metricas", status_code=status.HTTP_201_CREATED)
def registrar_metricas_publicacao(requisicao: RequisicaoMetricasPublicacao):
    return orquestrador_padrao.agente_otimizacao.registrar_metricas(requisicao.model_dump())


@aplicativo.post("/api/v1/otimizacao/simular-publicacao", status_code=status.HTTP_200_OK)
def simular_publicacao_ultima_campanha(semente: Optional[int] = None):
    plano = orquestrador_padrao.ultimo_resultado.get("plano_execucao_canais")

    if not plano:
        plano = [
            {
                "canal": "Instagram",
                "detalhes_formatos": [
                    {"formato": "feed", "conteudo_criativo": {"destaque_promocional": "Até 50% OFF"}},
                    {"formato": "stories", "conteudo_criativo": {"destaque_promocional": "Leve 3 Pague 2"}}
                ]
            },
            {
                "canal": "WhatsApp",
                "detalhes_formatos": [
                    {"formato": "card", "conteudo_criativo": {"destaque_promocional": "Frete Grátis"}}
                ]
            }
        ]

    resultados = orquestrador_padrao.agente_otimizacao.simular_publicacao(plano, semente)
    return {
        "campanha": orquestrador_padrao.ultimo_resultado.get("campanha", "Campanha Demonstrativa"),
        "publicacoes_simuladas": len(resultados),
        "resultados": resultados,
    }


@aplicativo.get("/api/v1/otimizacao/relatorio")
def obter_relatorio_otimizacao():
    return orquestrador_padrao.agente_otimizacao.gerar_relatorio()


@aplicativo.websocket("/api/v1/stream/assistente-executivo")
async def websocket_assistente_executivo(conexao: WebSocket):
    await conexao.accept()
    try:
        contexto_inicial = orquestrador_padrao.obter_contexto()
        mensagem_abertura = servico_chat_global.gerar_mensagem_inicial(contexto_inicial)
        await conexao.send_json(mensagem_abertura)

        while True:
            conteudo_recebido = await conexao.receive_text()
            contexto_atualizado = orquestrador_padrao.obter_contexto()
            resposta_gerada = servico_chat_global.processar_mensagem(
                conteudo_recebido,
                contexto_atualizado,
            )
            await conexao.send_json(resposta_gerada)

    except WebSocketDisconnect:
        pass
    except Exception as erro_conexao:
        try:
            await conexao.send_json({
                "autor": "ia",
                "texto": f"Ocorreu uma inconsistência no fluxo de comunicação: {str(erro_conexao)}",
                "tipo": "erro",
                "status": "erro",
            })
        except Exception:
            pass
        finally:
            try:
                await conexao.close()
            except Exception:
                pass


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:aplicativo", host="0.0.0.0", port=8000, reload=True)
