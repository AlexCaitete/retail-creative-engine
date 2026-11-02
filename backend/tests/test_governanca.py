import os
import sqlite3
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

_pasta_testes = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
os.environ["GEMINI_API_KEY"] = ""
os.environ["CAMINHO_BANCO_GOVERNANCA"] = str(Path(_pasta_testes.name) / "governanca.db")
os.environ["DIRETORIO_CRIATIVOS"] = str(Path(_pasta_testes.name) / "criativos")

from fastapi.testclient import TestClient

from app.agents.especializados import AgenteCompliance
from app.core.regras_compliance import auditar_regras
from app.main import aplicativo, orquestrador_padrao
from app.models.models import RespostaCompliance


cliente = TestClient(aplicativo)
ROTA_PECAS = "/api/v1/governanca/pecas"


def gerar_pecas(mensagem="Cuide de você", objetivo="Engajamento", condicoes="", formatos=("Feed",)):
    resposta = cliente.post("/api/v1/campanhas/gerar", json={
        "nomeCampanha": "Bem-Estar",
        "objetivo": objetivo,
        "publicoAlvo": "famílias",
        "mensagemGeral": mensagem,
        "condicoesOferta": condicoes,
        "canais": [{"idCanal": "ig", "nomeCanal": "Instagram", "formatosSelecionados": list(formatos)}],
    })
    assert resposta.status_code == 200, resposta.text
    return resposta.json()


def peca_id_de(resultado, indice=0):
    return resultado["plano_execucao_canais"][0]["detalhes_formatos"][indice]["governanca"]["peca_id"]


def agir(peca_id, acao, responsavel="Ana Revisora", motivo="Conferido contra as regras", **extras):
    return cliente.post(f"{ROTA_PECAS}/{peca_id}/acoes", json={
        "acao": acao, "responsavel": responsavel, "motivo": motivo, **extras,
    })


class TestRegras(unittest.TestCase):
    def assert_bloqueia(self, texto):
        self.assertTrue(auditar_regras({"Texto": texto})["bloqueios"], texto)

    def assert_nao_bloqueia(self, texto):
        self.assertFalse(auditar_regras({"Texto": texto})["bloqueios"], texto)

    def test_bloqueia_promessas_e_variacoes(self):
        for texto in (
            "Cura a gripe em 1 dia", "CURAR", "Fórmula milagrosa", "um verdadeiro milagre", "fórmula infalível",
            "Emagreça rápido, resultado garantido", "Resultados garantidos", "100% seguro", "100 % garantido",
            "sem efeitos colaterais", "sem contraindicações", "Acaba com a dor", "elimina qualquer doença",
            "Recomendado por médicos", "Aprovado pela Anvisa", "Perca 10 kg",
        ):
            self.assert_bloqueia(texto)

    def test_nao_gera_falso_positivo(self):
        for texto in (
            "Tudo o que você procura em bem-estar", "Procure um farmacêutico", "Curativos adesivos",
            "Arraste para cima e garanta seu desconto", "Entrega rápida e segura",
            "Fórmulas dermatologicamente testadas", "Atenção farmacêutica contínua",
        ):
            self.assert_nao_bloqueia(texto)


class TestAuditoria(unittest.IsolatedAsyncioTestCase):
    async def auditar(self, **campos):
        padrao = dict(titulo="Título", texto="Texto", chamada="Chamada", destaque="Oferta",
                      condicoes_oferta="", contexto_campanha={})
        return await AgenteCompliance().auditar_conteudo(**{**padrao, **campos})

    async def test_audita_destaque_promocional(self):
        resultado = await self.auditar(destaque="Cura garantida")
        self.assertFalse(resultado["sem_bloqueios"])
        self.assertIn("Destaque promocional", resultado["violacoes"][0])

    async def test_oferta_sem_condicoes_gera_alerta(self):
        resultado = await self.auditar(destaque="Até 40% OFF")
        self.assertTrue(resultado["sem_bloqueios"])
        self.assertFalse(resultado["auditoria_anvisa"]["transparencia_precos_clube"])
        self.assertTrue(resultado["alertas"])

    async def test_oferta_com_condicoes_nao_gera_alerta(self):
        resultado = await self.auditar(destaque="Até 40% OFF", condicoes_oferta="Válido até 30/11.")
        self.assertTrue(resultado["auditoria_anvisa"]["transparencia_precos_clube"])
        self.assertEqual(resultado["alertas"], [])

    async def test_ia_nao_anula_as_regras(self):
        resposta_ia = RespostaCompliance(aprovado=True, violacoes=[])
        with patch.object(AgenteCompliance, "gerar_resposta_estruturada", return_value=resposta_ia):
            resultado = await self.auditar(texto="Fórmula milagrosa")
        self.assertFalse(resultado["sem_bloqueios"])

    async def test_reprovacao_da_ia_bloqueia(self):
        resposta_ia = RespostaCompliance(aprovado=False, violacoes=[])
        with patch.object(AgenteCompliance, "gerar_resposta_estruturada", return_value=resposta_ia):
            resultado = await self.auditar()
        self.assertFalse(resultado["sem_bloqueios"])

    async def test_nao_homologa_automaticamente(self):
        resultado = await self.auditar()
        self.assertNotIn("Homologado", resultado["status_regulamentar"])


class TestFluxo(unittest.TestCase):
    def test_fluxo_completo_com_exportacao(self):
        peca_id = peca_id_de(gerar_pecas())

        self.assertEqual(cliente.get(f"{ROTA_PECAS}/{peca_id}").json()["estado"], "rascunho")
        self.assertEqual(agir(peca_id, "enviar").json()["estado"], "em_revisao")
        self.assertEqual(agir(peca_id, "aprovar").json()["estado"], "aprovado")
        self.assertEqual(agir(peca_id, "liberar").json()["estado"], "liberado")

        exportacao = cliente.get(f"{ROTA_PECAS}/{peca_id}/exportar", params={"responsavel": "Ana Revisora"})
        self.assertEqual(exportacao.status_code, 200)
        self.assertTrue(exportacao.text.startswith("<svg"))

        eventos = cliente.get(f"{ROTA_PECAS}/{peca_id}").json()["eventos"]
        self.assertEqual(
            [evento["acao"] for evento in eventos],
            ["criada", "enviar", "aprovar", "liberar", "exportar"],
        )
        aprovacao = eventos[2]
        self.assertEqual(aprovacao["responsavel"], "Ana Revisora")
        self.assertEqual(aprovacao["motivo"], "Conferido contra as regras")
        self.assertTrue(aprovacao["criado_em"])

    def test_peca_bloqueada_nao_derruba_as_demais_nem_avanca(self):
        resultado = gerar_pecas(mensagem="Cura a gripe em 1 dia")
        peca_id = peca_id_de(resultado)
        self.assertEqual(resultado["resumo_governanca"]["por_estado"], {"reprovado": 1})
        self.assertTrue(resultado["resumo_governanca"]["bloqueios"])
        for acao in ("enviar", "aprovar", "liberar"):
            self.assertEqual(agir(peca_id, acao).status_code, 409)
        exportacao = cliente.get(f"{ROTA_PECAS}/{peca_id}/exportar", params={"responsavel": "Ana Revisora"})
        self.assertEqual(exportacao.status_code, 409)

    def test_nao_pula_etapas(self):
        peca_id = peca_id_de(gerar_pecas())
        self.assertEqual(agir(peca_id, "aprovar").status_code, 409)
        self.assertEqual(agir(peca_id, "liberar").status_code, 409)
        agir(peca_id, "enviar")
        self.assertEqual(agir(peca_id, "liberar").status_code, 409)

    def test_exportacao_exige_liberacao(self):
        peca_id = peca_id_de(gerar_pecas())
        agir(peca_id, "enviar")
        agir(peca_id, "aprovar")
        exportacao = cliente.get(f"{ROTA_PECAS}/{peca_id}/exportar", params={"responsavel": "Ana Revisora"})
        self.assertEqual(exportacao.status_code, 409)

    def test_aprovacao_exige_nome_e_motivo(self):
        peca_id = peca_id_de(gerar_pecas())
        agir(peca_id, "enviar")
        self.assertEqual(agir(peca_id, "aprovar", motivo="").status_code, 422)
        self.assertEqual(agir(peca_id, "reprovar", motivo="   ").status_code, 422)
        self.assertEqual(agir(peca_id, "aprovar", responsavel=" ").status_code, 422)

    def test_peca_liberada_pode_ser_recolhida(self):
        peca_id = peca_id_de(gerar_pecas())
        for acao in ("enviar", "aprovar", "liberar"):
            agir(peca_id, acao)
        self.assertEqual(agir(peca_id, "reprovar").json()["estado"], "reprovado")
        exportacao = cliente.get(f"{ROTA_PECAS}/{peca_id}/exportar", params={"responsavel": "Ana Revisora"})
        self.assertEqual(exportacao.status_code, 409)

    def test_trilha_nao_pode_ser_alterada(self):
        peca_id = peca_id_de(gerar_pecas())
        conexao = sqlite3.connect(os.environ["CAMINHO_BANCO_GOVERNANCA"])
        self.addCleanup(conexao.close)
        with self.assertRaises(sqlite3.IntegrityError):
            conexao.execute("DELETE FROM eventos WHERE peca_id = ?", (peca_id,))
        with self.assertRaises(sqlite3.IntegrityError):
            conexao.execute("UPDATE eventos SET responsavel = 'Outra' WHERE peca_id = ?", (peca_id,))

    def test_condicoes_entram_na_peca_exportada(self):
        peca_id = peca_id_de(gerar_pecas(condicoes="Válido até 30/11."))
        for acao in ("enviar", "aprovar", "liberar"):
            agir(peca_id, acao)
        exportacao = cliente.get(f"{ROTA_PECAS}/{peca_id}/exportar", params={"responsavel": "Ana Revisora"})
        self.assertIn("Válido até 30/11.", exportacao.text)


class TestImagem(unittest.TestCase):
    def gerar_imagem(self, peca_id):
        agente = orquestrador_padrao.agente_sintese_visual
        with (
            patch.object(agente, "ia_disponivel", return_value=True),
            patch.object(agente, "renderizar_com_ia", return_value={"status": "gerado", "url_imagem": "/criativos/a.jpg"}),
        ):
            return cliente.post("/api/v1/sintese-visual/gerar", json={"pecaId": peca_id, "responsavel": "Ana Revisora"})

    def test_aprovacao_exige_revisao_da_imagem(self):
        peca_id = peca_id_de(gerar_pecas())
        self.assertEqual(self.gerar_imagem(peca_id).status_code, 200)
        agir(peca_id, "enviar")
        self.assertEqual(agir(peca_id, "aprovar").status_code, 422)

        aprovada = agir(peca_id, "aprovar", imagem_revisada=True).json()
        self.assertEqual(aprovada["estado"], "aprovado")
        self.assertTrue(aprovada["imagem_revisada"])
        self.assertIn("imagem_gerada", [evento["acao"] for evento in aprovada["eventos"]])

    def test_nao_gera_imagem_para_peca_bloqueada(self):
        peca_id = peca_id_de(gerar_pecas(mensagem="Fórmula milagrosa"))
        self.assertEqual(self.gerar_imagem(peca_id).status_code, 409)


class TestChat(unittest.TestCase):
    def test_auditoria_do_chat_reflete_os_dados(self):
        gerar_pecas(mensagem="Cura a gripe em 1 dia")
        with cliente.websocket_connect("/api/v1/stream/assistente-executivo") as conexao:
            conexao.receive_json()
            conexao.send_text("auditar a campanha")
            resposta = conexao.receive_json()["texto"]
        self.assertIn("1 reprovada(s)", resposta)
        self.assertIn("promessa de cura", resposta)
        self.assertNotIn("99.8", resposta)


if __name__ == "__main__":
    unittest.main()
