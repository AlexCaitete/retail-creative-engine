<div align="center">

# 🚀 Retail Creative Engine

**Plataforma multi-agente em Python (FastAPI) e Next.js para criação, auditoria regulatória e governança de campanhas de varejo em tempo real.**

![Python 3.11+](https://img.shields.io/badge/Python_3.11+-161B22?style=for-the-badge&logo=python&logoColor=00E676)
![FastAPI](https://img.shields.io/badge/FastAPI-161B22?style=for-the-badge&logo=fastapi&logoColor=00E676)
![Next.js](https://img.shields.io/badge/Next.js-161B22?style=for-the-badge&logo=nextdotjs&logoColor=00E676)
![TypeScript](https://img.shields.io/badge/TypeScript-161B22?style=for-the-badge&logo=typescript&logoColor=00E676)
![MCP](https://img.shields.io/badge/MCP_Multi--Agent-161B22?style=for-the-badge&logoColor=00E676)
![SQLite](https://img.shields.io/badge/SQLite_Auditoria-161B22?style=for-the-badge&logo=sqlite&logoColor=00E676)
![Docker](https://img.shields.io/badge/Docker_Compose-161B22?style=for-the-badge&logo=docker&logoColor=00E676)

[Destaques](#-destaques-de-engenharia) • [Arquitetura](#-arquitetura-e-agentes) • [Governança](#-governança-e-máquina-de-estados) • [Endpoints](#-endpoints-da-api) • [Como Executar](#-como-executar) • [Testes](#-testes-automatizados) • [Contribuidores](#-contribuidores)

</div>

> **Contexto do Projeto:** Solução desenvolvida em equipe para participação em um **hackathon**, com o objetivo de resolver um desafio real de automação criativa multicanal com rigor de conformidade regulatória no varejo.

---

## 🖼️ Interface da Plataforma

<div align="center">
  <img src="docs/estudio-criacao.png" alt="Estúdio de Criação do Retail Creative Engine" width="100%" />
  <br />
  <sub>Estúdio de Criação — Orquestração multi-agente de briefings e prévia criativa</sub>
</div>

---

## ⭐ Destaques de Engenharia

- **Compliance em duas camadas (defesa em profundidade):** regras determinísticas (`regras_compliance.py`) sempre executam primeiro e bloqueiam violações sem possibilidade de reversão pela IA; a análise semântica com **banco vetorial (Anvisa)** e **Google Gemini** atua apenas de forma aditiva.
- **Trilha de auditoria imutável no SQLite:** máquina de estados aplicada no back-end (sem pular etapas) protegida por **gatilhos (`triggers`) no SQLite** que impedem `UPDATE` ou `DELETE` nos registros históricos de aprovação.
- **Orquestração multi-agente com MCP + aprendizado contínuo:** coordenação estruturada via **Model Context Protocol (MCP)** e atualização de previsões de CTR/conversão por **suavização bayesiana**, com ajuste automático da mecânica promocional após comprovação estatística.
- **Pronto para rodar e testar:** `docker compose up --build` com *health check* ativo (`GET /health`), prévia SVG instantânea sem exigir chave de API e suíte de testes unitários isolada em banco temporário.

---


## 🎯 Visão Geral e Regras de Negócio

O **Retail Creative Engine** automatiza a geração de campanhas multicanal (redes sociais, WhatsApp e formatos digitais) para o varejo — com forte ênfase em requisitos sanitários e regulatórios (normas da Anvisa) — conectando inteligência comportamental, geração criativa, síntese visual e aprovação humana auditável.

### Regras de Negócio Centrais
1. **Conformidade sanitária obrigatória:** nenhuma peça é exportada sem aprovação humana registrada; peças com termos vetados nascem bloqueadas e não podem ser aprovadas.
2. **Transparência de ofertas:** peças promocionais (percentual, preço, *"Leve X Pague Y"*, frete grátis ou desconto) sem condições explícitas no briefing geram alerta automático para o revisor.
3. **Validação estrita de entrada:** toda orquestração exige nome de campanha válido e ao menos um canal de distribuição, com validações tipadas em **Pydantic v2** e mensagens claras em português.
4. **Padronização de domínio em português:** código, rotas, contratos de dados e mensagens de exceção seguem nomenclatura consistente em português.

---

## 🧩 Arquitetura e Agentes

O projeto adota uma **arquitetura modular orientada a agentes** com separação clara entre front-end (**Next.js**), API assíncrona (**FastAPI** + **WebSockets**), camada de orquestração (**MCP**), serviços especializados e persistência (**SQLite** + **banco vetorial Anvisa**).

```mermaid
flowchart TD
    UI[Front-end Next.js / Estúdio & Aprovações] -->|HTTP REST / WebSocket| API[FastAPI Controller - main.py]
    API --> WS[ServicoChatAssistente - WebSocket]
    API --> ORQ[AgenteOrquestrador - MCP]

    ORQ --> AC[AgenteAnaliseComportamental]
    ORQ --> CW[AgenteCopywriting]
    ORQ --> DG[AgenteDesign]
    ORQ --> CP[AgenteCompliance]
    ORQ --> SV[AgenteSinteseVisual]
    ORQ --> OC[AgenteOtimizacaoContinua]

    AC -.-> HIST[(Histórico de Compras & Sazonalidade)]
    CP -.-> VEC[(Banco Vetorial Anvisa)]
    CP -.-> GEM[API Google Gemini]
    SV -.->|Sob demanda| GEM
    ORQ --> GOV[ServicoGovernanca]
    GOV --> DB[(SQLite governanca.db + Triggers)]
```

### Camadas da Aplicação
- **Controller (`main.py`):** rotas REST e canal WebSocket com tratamento descritivo de exceções (`404`, `409`, `422`, `502`, `503`).
- **Schemas / DTOs (Pydantic v2):** contratos rigorosos de entrada e saída (`RequisicaoBriefing`, `FormatoCanal`, payloads de governança e métricas).
- **Orquestração & Services (`app/agents/` e `app/services/`):** agentes especializados coordenados via MCP, regras determinísticas de compliance, suavização bayesiana e máquina de estados da governança.
- **Persistência (`backend/dados/governanca.db` + base vetorial):** SQLite com volume Docker dedicado para peças e trilha imutável de auditoria, histórico comportamental em JSON e banco vetorial para consultas regulatórias da Anvisa.

### Mapa de Agentes e Serviços

| Módulo | Responsabilidade Principal |
| :--- | :--- |
| **`AgenteOrquestrador`** | Coordena o ciclo de vida do briefing via MCP, mantém o contexto estratégico da sessão e dispara os agentes em cadeia. |
| **`AgenteAnaliseComportamental`** | Identifica segmento de público, calcula oportunidade sazonal por categoria, lista datas comerciais (próximos 60 dias) e recomenda canais/horários. |
| **`AgenteCopywriting`** | Gera `titulo_principal`, texto de apoio e CTAs adaptados para cada canal e formato. |
| **`AgenteDesign`** | Define proporções (Feed 1:1, Stories 9:16), paleta de cores e elementos obrigatórios de layout. |
| **`AgenteCompliance`** | Executa auditoria em duas camadas: regras determinísticas + validação semântica (banco vetorial Anvisa / Gemini). Nunca homologa automaticamente. |
| **`AgenteSinteseVisual`** | Constrói prompt positivo/negativo sanitário, gera prévia **SVG instantânea** e cria imagem base sob demanda via Google Gemini. |
| **`AgenteOtimizacaoContinua`** | Atualiza previsões de CTR e conversão via **suavização bayesiana** e substitui automaticamente a mecânica promocional quando identifica ganho estimado de 15% ou mais (mínimo de 3 publicações). |
| **`ServicoGovernanca`** | Controla a máquina de estados das peças, aprovação humana obrigatória, exportação bloqueada até liberação e auditoria imutável. |
| **`ServicoChatAssistente`** | Canal WebSocket (`/api/v1/stream/assistente-executivo`) para interação conversacional em tempo real com a equipe. |

<details>
<summary><strong>🔎 Ver detalhamento técnico de cada agente</strong></summary>

- **`AgenteAnaliseComportamental` (`backend/app/agents/analise_comportamental.py`):** consome `backend/app/data/historico_compras.json` (índices sazonais mensais, segmentos, ticket médio, afinidade por canal e horários de pico). Mapeia o público-alvo do briefing (ex.: *"idosos"* → Melhor Idade; *"gestantes"* → Gestantes e Mães), ordena categorias por `índice sazonal × afinidade`, alerta sobre canais de baixa afinidade e orienta o tema visual do `AgenteSinteseVisual`.
- **`AgenteCompliance` (`backend/app/core/regras_compliance.py`):** audita título, texto de apoio, CTA, destaque promocional e condições da oferta. Separa **bloqueios** (impedem a peça de avançar) de **alertas** (orientam o revisor humano). Quando `GEMINI_API_KEY` está configurada, a análise por IA complementa o diagnóstico com apoio da base regulatória vetorial, sem nunca remover bloqueios determinísticos.
- **`AgenteSinteseVisual` (`backend/app/agents/sintese_visual.py`):** combina o conceito de Copywriting, paleta/proporção de Design e categoria em alta da Análise Comportamental. Define composição em camadas (imagem base, gradiente de legibilidade, selo promocional, título, CTA, aviso legal e marca), gera SVG instantâneo sem chave externa e salva imagens geradas sob demanda via `POST /api/v1/sintese-visual/gerar` em `/criativos/`.
- **`AgenteOtimizacaoContinua` (`backend/app/agents/otimizacao_continua.py`):** inicia cada par canal/formato com benchmarks de mercado e recalibra as estimativas conforme novas métricas reais (ou simuladas) entram. Valida o funil (`conversoes <= cliques <= impressoes`) e registra ajustes automáticos no campo `ajuste_aprendizado`, mantendo o texto ajustado sob auditoria do Compliance.

</details>

---

## 🔒 Governança e Máquina de Estados

Nenhuma peça inadequada pode ser exportada: o fluxo de estados é validado exclusivamente no back-end e cada transição exige identificação do responsável.

```mermaid
stateDiagram-v2
    [*] --> Reprovado : Bloqueio do Compliance (automático)
    [*] --> Rascunho : Sem bloqueios
    Rascunho --> Em_revisao : Enviar
    Em_revisao --> Aprovado : Aprovar (nome + motivo)
    Em_revisao --> Reprovado : Reprovar (nome + motivo)
    Aprovado --> Liberado : Liberar
    Aprovado --> Reprovado : Reprovar
    Liberado --> Em_revisao : Recolher
    Liberado --> Exportacao : Único estado que libera download da arte
```

- **Bloqueio irreversível:** peça com bloqueio do Compliance nasce `reprovada`, sem caminho para aprovação (as demais peças da campanha seguem normalmente).
- **Geração segura de imagem:** a imagem de IA só pode ser gerada a partir do prompt de uma peça já auditada em `rascunho` ou `em_revisao` — nunca para peças bloqueadas ou já decididas.
- **Revisão humana rastreável:** aprovar e reprovar exigem nome e motivo; se houver imagem de IA, o revisor precisa confirmar `imagem_revisada: true`.
- **Auditoria imutável:** triggers nativos do SQLite bloqueiam alterações ou exclusões na trilha de auditoria.

---

## 🛠️ Stack Tecnológica e Evolução

### Stack Atual
- **Back-end:** Python 3.11+, FastAPI, Uvicorn (ASGI), Pydantic v2, WebSockets.
- **Orquestração & IA:** Protocolo MCP (*Model Context Protocol*), banco vetorial para regulamentações da Anvisa e integração sob demanda com Google Gemini API.
- **Front-end:** Next.js (React), TypeScript, Tailwind CSS, WebSockets nativos.
- **Persistência:** SQLite (`backend/dados/governanca.db`) com triggers de imutabilidade e volume Docker.
- **Infraestrutura & Qualidade:** Docker (build multi-stage para Next.js standalone + imagem Python), `docker-compose.yml` com *health check*, `unittest` e ESLint.

### Limitações Conhecidas e Próximas Fases
- **Autenticação e RBAC (próxima fase):** atualmente não há login; o nome do responsável na auditoria é informado na ação.
- **Persistência do aprendizado e sessão:** o histórico do `AgenteOtimizacaoContinua` e o contexto do orquestrador permanecem em memória (reiniciados com o servidor), com evolução planejada para banco relacional cliente-servidor (ex.: SQL Server) em cenários multiusuário.
- **Validação regulatória contínua:** a base atual de regras e termos sanitários serve como fundação técnica e deve ser homologada por especialista regulatório antes de uso em produção.
- **Expansão visual:** suporte a múltiplos provedores de geração de imagem e composição automatizada da arte final sobre a imagem base.

---

## 📡 Endpoints da API

Documentação interativa (Swagger) disponível em `http://localhost:8000/docs`.

| Método | Rota | Finalidade |
| :--- | :--- | :--- |
| `GET` | `/` e `/health` | Verificação de disponibilidade da API e *health check* do Docker (`{"status": "ok"}`). |
| `GET` | `/status-orquestrador` | Estado operacional e contexto de campanha carregado na sessão. |
| `POST` | `/api/v1/orquestracao/briefing` | Dispara a cadeia completa de agentes e retorna criativos, SVG, previsões e IDs de governança. |
| `WS` | `/api/v1/stream/assistente-executivo` | Chat bidirecional em tempo real com o assistente executivo. |
| `GET` | `/api/v1/analise/comportamento` | Executa análise comportamental isolada (`?publico_alvo=...&canais=...`). |
| `POST` | `/api/v1/sintese-visual/gerar` | Gera imagem base via Gemini a partir de peça auditada (`404`, `409`, `502`, `503`). |
| `POST` | `/api/v1/otimizacao/metricas` | Registra impressões, cliques e conversões com validação de funil (`422` se inválido). |
| `POST` | `/api/v1/otimizacao/simular-publicacao` | Gera métricas sintéticas (`?semente=42`) para demonstrar o aprendizado contínuo. |
| `GET` | `/api/v1/otimizacao/relatorio` | Ranking de canais, formatos, mecânicas promocionais e recomendações. |
| `GET` | `/api/v1/governanca/pecas` | Lista peças cadastradas (`?limite=100`) ou detalha uma peça e sua trilha (`/{peca_id}`). |
| `POST` | `/api/v1/governanca/pecas/{peca_id}/acoes` | Executa transição de estado (`enviar`, `aprovar`, `reprovar`, `liberar`). |
| `GET` | `/api/v1/governanca/pecas/{peca_id}/exportar` | Exporta o SVG da peça liberada e grava o evento na trilha de auditoria. |

### Exemplos Principais

**1. Orquestrar campanha (`POST /api/v1/orquestracao/briefing`)**
```json
{
  "nomeCampanha": "Saúde e Bem-Estar",
  "objetivo": "Conversão e Engajamento",
  "publicoAlvo": "Famílias",
  "mensagemGeral": "Cuide da sua saúde com vantagens exclusivas.",
  "condicoesOferta": "Válido até 30/11 ou enquanto durarem os estoques.",
  "canais": [
    {
      "idCanal": "instagram",
      "nomeCanal": "Instagram",
      "formatosSelecionados": ["Feed", "Story"]
    }
  ],
  "modoOperacao": "Padrao"
}
```

**2. Aprovar peça na governança (`POST /api/v1/governanca/pecas/{peca_id}/acoes`)**
```json
{
  "acao": "aprovar",
  "responsavel": "Ana Revisora",
  "motivo": "Texto e condições conferidos.",
  "imagem_revisada": false
}
```

<details>
<summary><strong>📄 Ver payloads de Síntese Visual, Métricas e roteiro de demonstração do aprendizado</strong></summary>

**Gerar imagem com IA (`POST /api/v1/sintese-visual/gerar`)**
```json
{
  "pecaId": "identificador-retornado-em-governanca.peca_id",
  "responsavel": "Ana Revisora"
}
```

**Registrar métricas pós-publicação (`POST /api/v1/otimizacao/metricas`)**
```json
{
  "canal": "Instagram",
  "formato": "Story",
  "impressoes": 20000,
  "cliques": 180,
  "conversoes": 9,
  "campanha": "Saúde e Bem-Estar",
  "destaque_promocional": "Leve 3 Pague 2"
}
```

**Roteiro rápido para testar o aprendizado contínuo:**
1. Envie um briefing em `POST /api/v1/orquestracao/briefing`.
2. Execute `POST /api/v1/otimizacao/simular-publicacao?semente=42` (ou registre métricas reais) algumas vezes.
3. Consulte `GET /api/v1/otimizacao/relatorio`.
4. Envie um novo briefing e compare os campos `previsao_desempenho` e `ajuste_aprendizado`.

</details>

---

## 🚀 Como Executar

### Opção A — Docker (recomendada)

Pré-requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) em execução.

```bash
# 1. Clone o repositório
git clone [https://github.com/AlexCaitete/retail-creative-engine.git](https://github.com/AlexCaitete/retail-creative-engine.git)
cd retail-creative-engine

# 2. (Opcional) Configure variáveis de ambiente apenas se quiser gerar imagens via Gemini
cp backend/.env.example backend/.env

# 3. Construa e suba back-end + front-end com health check automático
docker compose up --build
```

> No Windows (CMD/PowerShell), use `copy backend\.env.example backend\.env`. Sem `GEMINI_API_KEY`, todo o sistema funciona normalmente (incluindo prévia SVG e compliance determinístico), ficando indisponível apenas a geração de imagens por IA.

### Acessos
| Interface | Endereço |
| :--- | :--- |
| **Estúdio de Criação** | `http://localhost:3000` |
| **Sala da Assistente (WebSocket)** | `http://localhost:3000/assistente` |
| **Central de Aprovações** | `http://localhost:3000/aprovacoes` |
| **Swagger UI (API)** | `http://localhost:8000/docs` |
| **Health Check** | `http://localhost:8000/health` |

<details>
<summary><strong>🛠️ Comandos úteis do Docker, execução local (sem Docker) e solução de problemas</strong></summary>

#### Comandos úteis (Docker)
| Ação | Comando |
| :--- | :--- |
| Subir em segundo plano | `docker compose up --build -d` |
| Verificar containers e status de saúde | `docker compose ps` |
| Acompanhar logs | `docker compose logs -f` |
| Logs apenas do back-end | `docker compose logs -f backend` |
| Parar e remover containers | `docker compose down` |

#### Opção B — Execução Local (hot reload para desenvolvimento)
Pré-requisitos: **Python 3.11+** e **Node.js 20+**.

**Terminal 1 — Back-end (FastAPI):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # opcional
uvicorn app.main:aplicativo --host 0.0.0.0 --port 8000 --reload --reload-dir app
```
*(Se o PowerShell bloquear a ativação do `venv`, execute uma vez: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.)*

**Terminal 2 — Front-end (Next.js):**
```powershell
cd frontend
npm install
npm run dev
```

#### Problemas comuns
- **`error during connect` / `cannot find the file specified`:** o Docker Desktop não está aberto ou ainda está inicializando.
- **`port is already allocated`:** as portas `3000` ou `8000` já estão ocupadas; encerre o processo local ou rode `docker compose down`.
- **Front-end desconectado:** confira com `docker compose ps` se o serviço `backend` está marcado como `healthy`.

</details>

---

## 🧪 Testes Automatizados

Com o ambiente virtual ativo na pasta `backend/`:

```bash
python -m unittest discover -s tests -t .
```

- Os testes executam contra um **banco SQLite temporário isolado** e **não dependem da API externa do Google Gemini**, garantindo execução rápida e reproduzível.
- Cobrem regras determinísticas de compliance, transições da máquina de estados na governança, proteção da trilha de auditoria e validações de métricas/orquestração.

---

## 👥 Contribuidores

| Integrante | GitHub |
| :--- | :--- |
| **Alex Alves Caitete** | [@AlexCaitete](https://github.com/AlexCaitete) |
| **Bruno Assunção** | [@brunooassuncao](https://github.com/brunooassuncao) |
