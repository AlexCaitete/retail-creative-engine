import asyncio
import logging
import sys
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Annotated, Optional

_DIRETORIO_BACKEND = str(Path(__file__).resolve().parent.parent)
if _DIRETORIO_BACKEND not in sys.path:
    sys.path.insert(0, _DIRETORIO_BACKEND)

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
from app.core.config import obter_configuracoes
from app.core.mcp_protocol import obter_especificacao_mcp
from app.models.models import (
    RequisicaoAcaoPeca,
    RequisicaoAtualizarNorma,
    RequisicaoBriefing,
    RequisicaoConsultaVetorial,
    RequisicaoCriarNorma,
    RequisicaoMetricasPublicacao,
    RequisicaoSinteseVisual,
    ResultadoCampanha,
)
from app.services.banco_vetorial import BancoVetorialNormas, obter_banco_vetorial
from app.services.chat_servico import ServicoChatAssistente
from app.services.governanca_servico import ErroGovernanca


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("retail_engine.api")

configuracoes = obter_configuracoes()
aplicativo = FastAPI(
    title="Retail Engine Creative - API",
    description=(
        "Plataforma Multi-Agentes orquestrada via Model Context Protocol (MCP) "
        "com Banco de Dados Vetorial para criação e governança sanitária (ANVISA) no varejo farmacêutico."
    ),
    version="2.1.0",
)
app = aplicativo


@aplicativo.middleware("http")
async def adicionar_cabecalhos_seguranca(
    requisicao: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    # Ignora requisições de preflight do CORS
    if requisicao.method == "OPTIONS":
        return await call_next(requisicao)

    resposta: Response = await call_next(requisicao)
    resposta.headers["X-Content-Type-Options"] = "nosniff"
    resposta.headers["X-Frame-Options"] = "DENY"
    resposta.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return resposta


# Configuração global permissiva de CORS para desenvolvimento local
aplicativo.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


banco_vetorial_padrao = obter_banco_vetorial()
orquestrador_padrao = AgenteOrquestrador(
    identificador_sessao="sessao_global_varejo",
    configuracoes=configuracoes,
    banco_vetorial=banco_vetorial_padrao,
)
servico_chat_global = ServicoChatAssistente(
    governanca=orquestrador_padrao.governanca,
    banco_vetorial=banco_vetorial_padrao,
)
DIRETORIO_CRIATIVOS.mkdir(parents=True, exist_ok=True)
aplicativo.mount("/criativos", StaticFiles(directory=DIRETORIO_CRIATIVOS), name="criativos")


def obter_orquestrador() -> AgenteOrquestrador:
    return orquestrador_padrao


def obter_servico_chat() -> ServicoChatAssistente:
    return servico_chat_global


OrquestradorDependencia = Annotated[AgenteOrquestrador, Depends(obter_orquestrador)]
ServicoChatDependencia = Annotated[ServicoChatAssistente, Depends(obter_servico_chat)]
BancoVetorialDependencia = Annotated[BancoVetorialNormas, Depends(obter_banco_vetorial)]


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
            "Erro: Limite de requisições da IA atingido. Solução: Aguarde alguns instantes para renovação da cota ou altere a GEMINI_API_KEY no arquivo .env.",
        )
    if codigo_erro in (401, 403):
        return (
            status.HTTP_502_BAD_GATEWAY,
            "Erro: Falha de autenticação na API do Gemini. Solução: Verifique e informe uma GEMINI_API_KEY válida no arquivo backend/.env.",
        )
    if codigo_erro in (500, 503) or isinstance(erro, (TimeoutError, asyncio.TimeoutError, ConnectionError)):
        return (
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Erro: Servidor da IA indisponível ou instável. Solução: Tente novamente em alguns segundos ou ative o 'Modo Demonstração' no formulário.",
        )
    return (
        status.HTTP_502_BAD_GATEWAY,
        f"Erro: Falha na orquestração com a IA ({type(erro).__name__}). Solução: Revise o conteúdo do briefing ou tente novamente.",
    )


def criar_erro_http(erro: Exception) -> HTTPException:
    logger.error("Erro na comunicação com provedor de IA: %s", erro)
    codigo_http, mensagem = mapear_falha_ia(erro)
    return HTTPException(status_code=codigo_http, detail=mensagem)


@aplicativo.exception_handler(ErroGovernanca)
async def tratar_erro_governanca(_requisicao: Request, erro: ErroGovernanca) -> JSONResponse:
    return JSONResponse(status_code=erro.codigo_http, content={"detail": erro.mensagem})


@aplicativo.get("/")
async def rota_raiz() -> dict[str, str]:
    return {
        "sistema": "Retail Engine Creative",
        "protocolo": "Model Context Protocol (MCP)",
        "status": "operacional",
        "versao": "2.1.0",
        "mensagem": "Servidor FastAPI ativo e conectado ao ecossistema Multi-Agentes e Banco Vetorial.",
    }


@aplicativo.get("/health")
async def verificar_saude() -> dict[str, str]:
    return {"status": "ok"}


@aplicativo.get("/status-orquestrador")
async def obter_status_orquestrador(
    orquestrador: OrquestradorDependencia,
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    contexto = await orquestrador.obter_contexto()
    return {
        "status_operacional": orquestrador.status_operacional,
        "identificador_sessao": orquestrador.identificador_sessao,
        "protocolo": "Model Context Protocol (MCP)",
        "contexto_carregado": bool(contexto),
        "documentos_banco_vetorial": len(banco_vetorial.listar_documentos()),
    }


@aplicativo.get("/api/v1/mcp/status")
async def status_protocolo_mcp() -> dict[str, object]:
    return obter_especificacao_mcp(configuracoes.nome_servidor_mcp)


# =========================================================================
# Rotas do Banco de Dados Vetorial (Normas ANVISA, Preços e Manual da Marca)
# =========================================================================


@aplicativo.get("/api/v1/normas")
async def listar_normas_vetoriais(
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    documentos = await asyncio.to_thread(banco_vetorial.listar_documentos)
    return {
        "total": len(documentos),
        "documentos": documentos,
    }


@aplicativo.post("/api/v1/normas", status_code=status.HTTP_201_CREATED)
async def adicionar_norma_vetorial(
    requisicao: RequisicaoCriarNorma,
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    documento = await asyncio.to_thread(
        banco_vetorial.adicionar_documento,
        requisicao.nome,
        requisicao.categoria,
        requisicao.resumo_regra,
        requisicao.tamanho,
        requisicao.termos_proibidos,
    )
    return {"status": "indexado", "documento": documento}


@aplicativo.put("/api/v1/normas/{doc_id}")
async def atualizar_norma_vetorial(
    doc_id: str,
    requisicao: RequisicaoAtualizarNorma,
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    atualizado = await asyncio.to_thread(
        banco_vetorial.atualizar_documento,
        doc_id,
        requisicao.nome,
        requisicao.categoria,
        requisicao.resumo_regra,
    )
    if not atualizado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Erro: Documento '{doc_id}' não localizado no Banco Vetorial. Solução: Verifique a lista de documentos ativos antes de atualizar.",
        )
    return {"status": "atualizado", "documento": atualizado}


@aplicativo.delete("/api/v1/normas/{doc_id}")
async def remover_norma_vetorial(
    doc_id: str,
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    removido = await asyncio.to_thread(banco_vetorial.remover_documento, doc_id)
    if not removido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Erro: Documento '{doc_id}' não localizado para exclusão. Solução: Atualize a página e verifique se o item ainda existe.",
        )
    return {"status": "removido", "id": doc_id}


@aplicativo.post("/api/v1/normas/consultar")
async def consultar_normas_vetoriais(
    requisicao: RequisicaoConsultaVetorial,
    banco_vetorial: BancoVetorialDependencia,
) -> dict[str, object]:
    resultados = await asyncio.to_thread(
        banco_vetorial.consultar_similaridade,
        requisicao.consulta,
        requisicao.limite,
    )
    return {
        "consulta": requisicao.consulta,
        "resultados": resultados,
    }


# =========================================================================
# Rotas de Orquestração de Campanhas e Agentes Especialistas
# =========================================================================


async def executar_geracao(
    requisicao: RequisicaoBriefing,
    orquestrador: AgenteOrquestrador,
) -> ResultadoCampanha:
    try:
        resultado = await orquestrador.gerar_campanha(requisicao.model_dump())
        return ResultadoCampanha.model_validate(resultado)
    except ValueError as erro_valor:
        texto_erro = str(erro_valor)
        if texto_erro.startswith("Falha Crítica de Compliance"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=(
                    f"Erro: {texto_erro}. "
                    "Solução: Remova promessas de cura, termos de emagrecimento rápido ou menção a tarja preta do briefing."
                ),
            ) from erro_valor
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Erro: Dados inválidos no briefing ({texto_erro}). Solução: Preencha todos os campos obrigatórios corretamente.",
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
            detail="Erro: Geração de imagens via IA indisponível. Solução: Configure uma GEMINI_API_KEY válida em backend/.env ou utilize o modo mock.",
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
        logger.exception("Falha na sessão WebSocket da Assistente Executiva: %s", erro_conexao)
        try:
            await conexao.send_json({
                "autor": "ia",
                "texto": "Erro: Instabilidade temporária no canal WebSocket. Solução: Envie sua mensagem novamente ou atualize a página.",
                "tipo": "erro",
                "status": "erro",
            })
        finally:
            await conexao.close()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:aplicativo", host="0.0.0.0", port=8000, reload=True)
