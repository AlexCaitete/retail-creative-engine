import asyncio
from typing import Annotated, Optional

from fastapi import (
    Depends,
    FastAPI,
    HTTPException,
    Query,
    Request,
    Response,
    WebSocket,
    WebSocketDisconnect,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.agents.orquestrador import AgenteOrquestrador
from app.agents.sintese_visual import DIRETORIO_CRIATIVOS
from app.core.config import Configuracoes, obter_configuracoes
from app.models.models import (
    RequisicaoAcaoPeca,
    RequisicaoBriefing,
    RequisicaoMetricasPublicacao,
    RequisicaoSinteseVisual,
    ResultadoCampanha,
)
from app.services.chat_servico import ServicoChatAssistente
from app.services.governanca_servico import ErroGovernanca


configuracoes = obter_configuracoes()
aplicativo = FastAPI(
    title="Retail Creative Engine - API",
    description="API de criação e governança para campanhas do varejo farmacêutico.",
    version="2.0.0",
)
aplicativo.add_middleware(
    CORSMiddleware,
    allow_origins=configuracoes.origens_cors,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

orquestrador_padrao = AgenteOrquestrador(
    identificador_sessao="sessao_global_varejo",
    configuracoes=configuracoes,
)
servico_chat_global = ServicoChatAssistente(orquestrador_padrao.governanca)
DIRETORIO_CRIATIVOS.mkdir(parents=True, exist_ok=True)
aplicativo.mount("/criativos", StaticFiles(directory=DIRETORIO_CRIATIVOS), name="criativos")


def obter_orquestrador() -> AgenteOrquestrador:
    return orquestrador_padrao


def obter_servico_chat() -> ServicoChatAssistente:
    return servico_chat_global


OrquestradorDependencia = Annotated[AgenteOrquestrador, Depends(obter_orquestrador)]
ServicoChatDependencia = Annotated[ServicoChatAssistente, Depends(obter_servico_chat)]


def extrair_codigo_erro(erro: Exception) -> Optional[int]:
    for nome_atributo in ("code", "status_code"):
        valor = getattr(erro, nome_atributo, None)
        if isinstance(valor, int):
            return valor

    resposta = getattr(erro, "response", None)
    codigo_resposta = getattr(resposta, "status_code", None)
    if isinstance(codigo_resposta, int):
        return codigo_resposta

    texto_erro = str(erro).upper()
    if "RESOURCE_EXHAUSTED" in texto_erro or "RATE LIMIT" in texto_erro or "429" in texto_erro:
        return 429
    if "UNAUTHENTICATED" in texto_erro or "UNAUTHORIZED" in texto_erro or "401" in texto_erro:
        return 401
    if "PERMISSION_DENIED" in texto_erro or "FORBIDDEN" in texto_erro or "403" in texto_erro:
        return 403
    if "TIMEOUT" in texto_erro or "DEADLINE_EXCEEDED" in texto_erro:
        return 503
    return None


def mapear_falha_ia(erro: Exception) -> tuple[int, str]:
    codigo_erro = extrair_codigo_erro(erro)
    if codigo_erro == 429:
        return (
            status.HTTP_429_TOO_MANY_REQUESTS,
            "⚠️ Limite diário da Inteligência Artificial atingido. Como estamos no plano gratuito, "
            "por favor, utilize outra chave de acesso ou aguarde o ciclo de renovação.",
        )
    if codigo_erro in (401, 403):
        return (
            status.HTTP_502_BAD_GATEWAY,
            "🔒 Falha de autenticação. A chave de acesso do Gemini configurada no servidor é inválida ou expirou.",
        )
    if codigo_erro in (500, 503) or isinstance(erro, (TimeoutError, asyncio.TimeoutError, ConnectionError)):
        return (
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "⏳ Os servidores da Inteligência Artificial estão sobrecarregados no momento. "
            "Aguarde alguns instantes e tente novamente.",
        )
    return (
        status.HTTP_502_BAD_GATEWAY,
        "Não foi possível concluir a comunicação com a Inteligência Artificial. "
        "Tente novamente em alguns instantes.",
    )


def criar_erro_http(erro: Exception) -> HTTPException:
    codigo_http, mensagem = mapear_falha_ia(erro)
    return HTTPException(status_code=codigo_http, detail=mensagem)


@aplicativo.exception_handler(ErroGovernanca)
async def tratar_erro_governanca(_requisicao: Request, erro: ErroGovernanca) -> JSONResponse:
    return JSONResponse(status_code=erro.codigo_http, content={"detail": erro.mensagem})


@aplicativo.get("/")
async def rota_raiz() -> dict[str, str]:
    return {
        "sistema": "Retail Creative Engine",
        "status": "operacional",
        "versao": "2.0.0",
        "mensagem": "Servidor FastAPI ativo e conectado ao ecossistema de criação.",
    }


@aplicativo.get("/health")
async def verificar_saude() -> dict[str, str]:
    return {"status": "ok"}


@aplicativo.get("/status-orquestrador")
async def obter_status_orquestrador(orquestrador: OrquestradorDependencia) -> dict[str, object]:
    contexto = await orquestrador.obter_contexto()
    return {
        "status_operacional": orquestrador.status_operacional,
        "identificador_sessao": orquestrador.identificador_sessao,
        "contexto_carregado": bool(contexto),
    }


async def executar_geracao(
    requisicao: RequisicaoBriefing,
    orquestrador: AgenteOrquestrador,
) -> ResultadoCampanha:
    try:
        resultado = await orquestrador.gerar_campanha(requisicao.model_dump())
        return ResultadoCampanha.model_validate(resultado)
    except ValueError as erro_valor:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Dados inconsistentes fornecidos no briefing: {erro_valor}",
        ) from erro_valor
    except Exception as erro_inesperado:
        raise criar_erro_http(erro_inesperado) from erro_inesperado


@aplicativo.post(
    "/api/v1/campanhas/gerar",
    response_model=ResultadoCampanha,
    status_code=status.HTTP_200_OK,
)
async def gerar_campanha(
    requisicao: RequisicaoBriefing,
    orquestrador: OrquestradorDependencia,
) -> ResultadoCampanha:
    return await executar_geracao(requisicao, orquestrador)


@aplicativo.post(
    "/api/v1/orquestracao/briefing",
    response_model=ResultadoCampanha,
    status_code=status.HTTP_200_OK,
)
async def orquestrar_briefing_campanha(
    requisicao: RequisicaoBriefing,
    orquestrador: OrquestradorDependencia,
) -> ResultadoCampanha:
    return await executar_geracao(requisicao, orquestrador)


@aplicativo.get("/api/v1/analise/comportamento")
async def analisar_comportamento_cliente(
    orquestrador: OrquestradorDependencia,
    publico_alvo: str = "",
    canais: Optional[str] = None,
) -> dict[str, object]:
    canais_selecionados = [canal.strip() for canal in canais.split(",")] if canais else None
    return await asyncio.to_thread(
        orquestrador.agente_analise.analisar_comportamento,
        publico_alvo,
        canais_selecionados,
    )


@aplicativo.post("/api/v1/sintese-visual/gerar", status_code=status.HTTP_200_OK)
async def gerar_imagem_criativo(
    requisicao: RequisicaoSinteseVisual,
    orquestrador: OrquestradorDependencia,
) -> dict[str, object]:
    agente = orquestrador.agente_sintese_visual
    # O prompt vem da peça já auditada, nunca do cliente, e a imagem fica vinculada à revisão humana.
    dados_imagem = await asyncio.to_thread(orquestrador.governanca.obter_dados_imagem, requisicao.peca_id)
    if not agente.ia_disponivel():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Geração de imagens indisponível: defina GEMINI_API_KEY no arquivo backend/.env.",
        )
    try:
        resultado = await asyncio.to_thread(
            agente.renderizar_com_ia, dados_imagem["prompt"], dados_imagem["proporcao"]
        )
    except Exception as erro_geracao:
        raise criar_erro_http(erro_geracao) from erro_geracao
    peca = await asyncio.to_thread(
        orquestrador.governanca.registrar_imagem,
        requisicao.peca_id,
        resultado["url_imagem"],
        requisicao.responsavel,
    )
    return {**resultado, "peca": peca}


@aplicativo.get("/api/v1/governanca/pecas")
async def listar_pecas_governanca(
    orquestrador: OrquestradorDependencia,
    limite: int = Query(default=100, ge=1, le=500),
) -> list[dict[str, object]]:
    return await asyncio.to_thread(orquestrador.governanca.listar_pecas, limite)


@aplicativo.get("/api/v1/governanca/pecas/{peca_id}")
async def obter_peca_governanca(
    peca_id: str,
    orquestrador: OrquestradorDependencia,
) -> dict[str, object]:
    return await asyncio.to_thread(orquestrador.governanca.obter_peca, peca_id)


@aplicativo.post("/api/v1/governanca/pecas/{peca_id}/acoes")
async def aplicar_acao_peca(
    peca_id: str,
    requisicao: RequisicaoAcaoPeca,
    orquestrador: OrquestradorDependencia,
) -> dict[str, object]:
    return await asyncio.to_thread(
        orquestrador.governanca.aplicar_acao,
        peca_id,
        requisicao.acao,
        requisicao.responsavel,
        requisicao.motivo,
        requisicao.imagem_revisada,
    )


@aplicativo.get("/api/v1/governanca/pecas/{peca_id}/exportar")
async def exportar_peca_governanca(
    peca_id: str,
    orquestrador: OrquestradorDependencia,
    responsavel: str = Query(..., min_length=3),
) -> Response:
    svg = await asyncio.to_thread(orquestrador.governanca.exportar_peca, peca_id, responsavel.strip())
    return Response(
        content=svg,
        media_type="image/svg+xml",
        headers={"Content-Disposition": f'attachment; filename="peca_{peca_id[:8]}.svg"'},
    )


@aplicativo.post("/api/v1/otimizacao/metricas", status_code=status.HTTP_201_CREATED)
async def registrar_metricas_publicacao(
    requisicao: RequisicaoMetricasPublicacao,
    orquestrador: OrquestradorDependencia,
) -> dict[str, object]:
    return await asyncio.to_thread(
        orquestrador.agente_otimizacao.registrar_metricas,
        requisicao.model_dump(),
    )


@aplicativo.get("/api/v1/otimizacao/relatorio")
async def obter_relatorio_otimizacao(
    orquestrador: OrquestradorDependencia,
) -> dict[str, object]:
    return await asyncio.to_thread(orquestrador.agente_otimizacao.gerar_relatorio)


@aplicativo.websocket("/api/v1/stream/assistente-executivo")
async def websocket_assistente_executivo(
    conexao: WebSocket,
    orquestrador: OrquestradorDependencia,
    servico_chat: ServicoChatDependencia,
) -> None:
    await conexao.accept()
    try:
        contexto_inicial = await orquestrador.obter_contexto()
        mensagem_abertura = await asyncio.to_thread(servico_chat.gerar_mensagem_inicial, contexto_inicial)
        await conexao.send_json(mensagem_abertura)
        while True:
            conteudo_recebido = await conexao.receive_text()
            contexto_atualizado = await orquestrador.obter_contexto()
            resposta_gerada = await asyncio.to_thread(
                servico_chat.processar_mensagem,
                conteudo_recebido,
                contexto_atualizado,
            )
            await conexao.send_json(resposta_gerada)
    except WebSocketDisconnect:
        return
    except Exception as erro_conexao:
        try:
            await conexao.send_json({
                "autor": "ia",
                "texto": f"Ocorreu uma inconsistência no fluxo de comunicação: {erro_conexao}",
                "tipo": "erro",
                "status": "erro",
            })
        finally:
            await conexao.close()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:aplicativo", host="0.0.0.0", port=8000, reload=True)
