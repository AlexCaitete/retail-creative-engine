from typing import List, Optional
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app.agents.orquestrador import AgenteOrquestrador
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
