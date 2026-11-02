import base64
import json
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, Iterator, List, Optional, Tuple


# Cada ação só parte dos estados listados. Peça reprovada é definitiva: a correção
# acontece gerando a campanha de novo, o que cria outra peça com nova auditoria.
TRANSICOES: Dict[str, Tuple[Tuple[str, ...], str]] = {
    "enviar": (("rascunho",), "em_revisao"),
    "aprovar": (("em_revisao",), "aprovado"),
    "reprovar": (("em_revisao", "aprovado", "liberado"), "reprovado"),
    "liberar": (("aprovado",), "liberado"),
}

ESTRUTURA_BANCO = """
CREATE TABLE IF NOT EXISTS pecas (
    id TEXT PRIMARY KEY,
    campanha_id TEXT NOT NULL,
    campanha TEXT NOT NULL,
    canal TEXT NOT NULL,
    formato TEXT NOT NULL,
    estado TEXT NOT NULL,
    dados TEXT NOT NULL,
    imagem_url TEXT,
    imagem_revisada INTEGER NOT NULL DEFAULT 0,
    criado_em TEXT NOT NULL,
    atualizado_em TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS eventos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    peca_id TEXT NOT NULL REFERENCES pecas(id),
    acao TEXT NOT NULL,
    estado_anterior TEXT,
    estado_novo TEXT NOT NULL,
    responsavel TEXT NOT NULL,
    motivo TEXT,
    criado_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS indice_pecas_campanha ON pecas(campanha_id);
CREATE INDEX IF NOT EXISTS indice_eventos_peca ON eventos(peca_id);
CREATE TRIGGER IF NOT EXISTS trilha_sem_alteracao BEFORE UPDATE ON eventos
BEGIN SELECT RAISE(ABORT, 'A trilha de auditoria não pode ser alterada.'); END;
CREATE TRIGGER IF NOT EXISTS trilha_sem_exclusao BEFORE DELETE ON eventos
BEGIN SELECT RAISE(ABORT, 'A trilha de auditoria não pode ser alterada.'); END;
"""


class ErroGovernanca(Exception):
    def __init__(self, mensagem: str, codigo_http: int = 409) -> None:
        super().__init__(mensagem)
        self.mensagem = mensagem
        self.codigo_http = codigo_http


def agora() -> str:
    return datetime.now().isoformat(timespec="seconds")


class ServicoGovernanca:
    def __init__(self, caminho_banco: str) -> None:
        self.caminho_banco = Path(caminho_banco)
        self.caminho_banco.parent.mkdir(parents=True, exist_ok=True)
        with self._conexao() as conexao:
            conexao.executescript(ESTRUTURA_BANCO)

    @contextmanager
    def _conexao(self) -> Iterator[sqlite3.Connection]:
        conexao = sqlite3.connect(self.caminho_banco)
        conexao.row_factory = sqlite3.Row
        try:
            with conexao:
                yield conexao
        finally:
            conexao.close()

    def _registrar_evento(
        self,
        conexao: sqlite3.Connection,
        peca_id: str,
        acao: str,
        estado_anterior: Optional[str],
        estado_novo: str,
        responsavel: str,
        motivo: Optional[str] = None,
    ) -> None:
        conexao.execute(
            "INSERT INTO eventos (peca_id, acao, estado_anterior, estado_novo, responsavel, motivo, criado_em) "
            "VALUES (?, ?, ?, ?, ?, ?, ?)",
            (peca_id, acao, estado_anterior, estado_novo, responsavel, motivo, agora()),
        )

    def _buscar_linha(self, conexao: sqlite3.Connection, peca_id: str) -> sqlite3.Row:
        linha = conexao.execute("SELECT * FROM pecas WHERE id = ?", (peca_id,)).fetchone()
        if linha is None:
            raise ErroGovernanca("Peça não encontrada.", 404)
        return linha

    def _montar_peca(
        self, conexao: sqlite3.Connection, linha: sqlite3.Row, incluir_previa: bool = False
    ) -> Dict[str, Any]:
        dados = json.loads(linha["dados"])
        eventos = conexao.execute(
            "SELECT acao, estado_anterior, estado_novo, responsavel, motivo, criado_em "
            "FROM eventos WHERE peca_id = ? ORDER BY id",
            (linha["id"],),
        ).fetchall()
        peca = {
            "peca_id": linha["id"],
            "campanha_id": linha["campanha_id"],
            "campanha": linha["campanha"],
            "canal": linha["canal"],
            "formato": linha["formato"],
            "estado": linha["estado"],
            "auditoria": dados["auditoria"],
            "imagem_url": linha["imagem_url"],
            "imagem_revisada": bool(linha["imagem_revisada"]),
            "atualizado_em": linha["atualizado_em"],
            "eventos": [dict(evento) for evento in eventos],
        }
        if incluir_previa:
            peca["previa_svg"] = dados["previa_svg"]
        return peca

    def registrar_campanha(
        self, campanha_id: str, campanha: str, canais_processados: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        with self._conexao() as conexao:
            for canal in canais_processados:
                for detalhe in canal["detalhes_formatos"]:
                    auditoria = detalhe["auditoria_compliance"]
                    bloqueada = not auditoria["sem_bloqueios"]
                    estado = "reprovado" if bloqueada else "rascunho"
                    peca_id = uuid.uuid4().hex
                    dados = {
                        "auditoria": auditoria,
                        "previa_svg": detalhe["sintese_visual"]["previa_svg"],
                        "prompt_geracao": detalhe["sintese_visual"]["prompt_geracao"],
                        "proporcao": detalhe["sintese_visual"]["proporcao"],
                    }
                    conexao.execute(
                        "INSERT INTO pecas (id, campanha_id, campanha, canal, formato, estado, dados, "
                        "criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                        (peca_id, campanha_id, campanha, canal["canal"], detalhe["formato"], estado,
                         json.dumps(dados, ensure_ascii=False), agora(), agora()),
                    )
                    self._registrar_evento(
                        conexao,
                        peca_id,
                        "reprovacao_automatica" if bloqueada else "criada",
                        None,
                        estado,
                        "AgenteCompliance",
                        "; ".join(auditoria["violacoes"]) if bloqueada else None,
                    )
                    detalhe["governanca"] = self._montar_peca(conexao, self._buscar_linha(conexao, peca_id))
        return self.resumir_campanha(campanha_id)

    def obter_peca(self, peca_id: str) -> Dict[str, Any]:
        with self._conexao() as conexao:
            return self._montar_peca(conexao, self._buscar_linha(conexao, peca_id), incluir_previa=True)

    def listar_pecas(self, limite: int = 100) -> List[Dict[str, Any]]:
        with self._conexao() as conexao:
            linhas = conexao.execute(
                "SELECT * FROM pecas ORDER BY atualizado_em DESC, id LIMIT ?", (limite,)
            ).fetchall()
            return [self._montar_peca(conexao, linha, incluir_previa=True) for linha in linhas]

    def aplicar_acao(
        self,
        peca_id: str,
        acao: str,
        responsavel: str,
        motivo: Optional[str] = None,
        imagem_revisada: bool = False,
    ) -> Dict[str, Any]:
        origens, destino = TRANSICOES[acao]
        with self._conexao() as conexao:
            linha = self._buscar_linha(conexao, peca_id)
            estado_atual = linha["estado"]
            if estado_atual not in origens:
                raise ErroGovernanca(f"A ação '{acao}' não é permitida para uma peça em '{estado_atual}'.")
            if acao == "aprovar" and linha["imagem_url"] and not imagem_revisada:
                raise ErroGovernanca("Confirme a revisão da imagem gerada por IA antes de aprovar a peça.", 422)

            alteracao = conexao.execute(
                "UPDATE pecas SET estado = ?, imagem_revisada = ?, atualizado_em = ? WHERE id = ? AND estado = ?",
                (destino, int(imagem_revisada or linha["imagem_revisada"]), agora(), peca_id, estado_atual),
            )
            if alteracao.rowcount == 0:
                raise ErroGovernanca("A peça foi alterada por outra pessoa. Atualize a tela e tente novamente.")
            self._registrar_evento(conexao, peca_id, acao, estado_atual, destino, responsavel, motivo)
            return self._montar_peca(conexao, self._buscar_linha(conexao, peca_id), incluir_previa=True)

    def obter_dados_imagem(self, peca_id: str) -> Dict[str, str]:
        with self._conexao() as conexao:
            linha = self._buscar_linha(conexao, peca_id)
        if linha["estado"] not in ("rascunho", "em_revisao"):
            raise ErroGovernanca("Só é possível gerar imagem para peças em rascunho ou em revisão.")
        dados = json.loads(linha["dados"])
        return {"prompt": dados["prompt_geracao"], "proporcao": dados["proporcao"]}

    def registrar_imagem(self, peca_id: str, url_imagem: str, responsavel: str) -> Dict[str, Any]:
        with self._conexao() as conexao:
            linha = self._buscar_linha(conexao, peca_id)
            alteracao = conexao.execute(
                "UPDATE pecas SET imagem_url = ?, imagem_revisada = 0, atualizado_em = ? "
                "WHERE id = ? AND estado IN ('rascunho', 'em_revisao')",
                (url_imagem, agora(), peca_id),
            )
            if alteracao.rowcount == 0:
                raise ErroGovernanca("Só é possível gerar imagem para peças em rascunho ou em revisão.")
            self._registrar_evento(
                conexao, peca_id, "imagem_gerada", linha["estado"], linha["estado"], responsavel, url_imagem
            )
            return self._montar_peca(conexao, self._buscar_linha(conexao, peca_id), incluir_previa=True)

    def exportar_peca(self, peca_id: str, responsavel: str) -> str:
        with self._conexao() as conexao:
            linha = self._buscar_linha(conexao, peca_id)
            if linha["estado"] != "liberado":
                raise ErroGovernanca("A exportação só é permitida para peças liberadas após aprovação humana.")
            self._registrar_evento(conexao, peca_id, "exportar", "liberado", "liberado", responsavel)
            previa = json.loads(linha["dados"])["previa_svg"]
        return base64.b64decode(previa.split(",", 1)[1]).decode("utf-8")

    def resumir_campanha(self, campanha_id: str) -> Dict[str, Any]:
        with self._conexao() as conexao:
            linhas = conexao.execute(
                "SELECT canal, formato, estado, dados FROM pecas WHERE campanha_id = ?", (campanha_id,)
            ).fetchall()

        por_estado: Dict[str, int] = {}
        bloqueios: List[str] = []
        alertas = 0
        for linha in linhas:
            por_estado[linha["estado"]] = por_estado.get(linha["estado"], 0) + 1
            auditoria = json.loads(linha["dados"])["auditoria"]
            alertas += len(auditoria["alertas"])
            bloqueios.extend(
                f"{linha['canal']} {linha['formato']}: {violacao}" for violacao in auditoria["violacoes"]
            )
        return {
            "campanha_id": campanha_id,
            "total_pecas": len(linhas),
            "por_estado": por_estado,
            "total_alertas": alertas,
            "bloqueios": bloqueios,
        }
