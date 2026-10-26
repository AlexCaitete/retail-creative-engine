# Retail Creative Engine - Documentação Técnica e README

## 1. Visão Geral e Finalidade do Projeto
O **Retail Creative Engine** é um ecossistema inteligente de criação, automação e governança voltado para o varejo (com forte ênfase no setor farmacêutico). O objetivo principal da plataforma é agilizar a geração de campanhas de marketing multicanal (redes sociais, WhatsApp, etc.) garantindo rigor absoluto na conformidade regulatória (como as normas da Anvisa) e consistência total de marca em escala industrial.

---

## 2. Tecnologias Utilizadas e Planejadas

### Tecnologias Implementadas (Stack Atual)
* **Front-end:** Next.js (React), TypeScript, Tailwind CSS, WebSockets nativos para comunicação em tempo real.
* **Back-end:** Python, FastAPI (Framework assíncrono de alta performance), Uvicorn (Servidor ASGI), Pydantic v2 (Validação de dados e tipagem estrita).
* **Comunicação em Tempo Real:** WebSockets (`/api/v1/stream/assistente-executivo`) para interação bidirecional com o assistente inteligente.
* **Controle de Versão & Qualidade:** Git, GitHub (branch `feature/agente-orquestrador-backend`), Linter (ESLint).
* **Docker & DevOps:** Dockerfile do back-end (Python/FastAPI), Dockerfile multi-stage do front-end (Next.js standalone) e `docker-compose.yml` que sobe tudo com um único comando, com *health check*.

### Tecnologias e Módulos Futuros (Próximas Fases)
* **Banco de Dados Relacional:** SQLite / PostgreSQL para persistência de campanhas e histórico de auditorias.
* **Banco de Dados Vetorial:** ChromaDB ou Qdrant para busca semântica de regulamentações da Anvisa.
* **IA Generativa de Imagens:** Integração com APIs de difusão para renderização gráfica automatizada (DALL-E, Stable Diffusion ou Imagen).
* **Protocolo MCP (*Model Context Protocol*):** Padronização oficial da comunicação e descoberta de ferramentas entre os agentes.

---

## 3. Arquitetura do Sistema e Agentes

```mermaid
graph TD
    Client[Cliente / Front-end Next.js] -->|HTTP POST / WebSocket| Controller[FastAPI Controller / main.py]
    Controller --> Orchestrator[Agente Orquestrador]
    
    subgraph Ecossistema de Agentes
        Orchestrator --> Copy[Agente Copywriting]
        Orchestrator --> Design[Agente Design]
        Orchestrator --> Compliance[Agente Compliance]
    end

    Copy --> Audit[Auditoria de Conteúdo]
    Design --> Audit
    Compliance --> Audit
    
    Audit --> Response[Resposta Consolidada / API]
    Controller -.->|Tempo Real| Chat[Servico Chat Assistente]
```

---

##  Entidades e Agentes Especializados

### 1. `AgenteOrquestrador`
* **Finalidade:** Cérebro central e coordenador dos fluxos de trabalho.
* **Atividades:** Gerencia o ciclo de vida do briefing, armazena o contexto estratégico da sessão e dispara os agentes especializados em sequência.

### 2. `AgenteCopywriting`
* **Finalidade:** Redação publicitária e estruturação de chamadas comerciais.
* **Atividades:** Gera títulos de alto impacto (`titulo_principal`), textos de apoio e chamadas para ação (CTAs) customizadas para cada canal.

### 3. `AgenteDesign`
* **Finalidade:** Direção de arte e especificações visuais.
* **Atividades:** Define formatos (Feed 1:1, Stories 9:16), paletas de cores e elementos obrigatórios de layout.

### 4. `AgenteCompliance`
* **Finalidade:** Auditoria de conformidade sanitária e regulatória.
* **Atividades:** Barre ativamente termos vetados pela Anvisa (como "cura" ou "milagroso") e valida a transparência de preços.

### 5. `ServicoChatAssistente`
* **Finalidade:** Interface conversacional em tempo real.
* **Atividades:** Gerencia o canal WebSocket (`/api/v1/stream/assistente-executivo`) para interagir com a equipe e sugerir melhorias baseadas no contexto.

---

## ⚙️ Fluxo de Requisições (Controller, Service e Memória)

```mermaid
graph LR
    User[Cliente / Briefing] -->|Requisição| FastAPI[Controller FastAPI]
    FastAPI --> Service[Agente Orquestrador / Service]
    Service --> Models[Modelos Pydantic]
    Service --> Memory[(Memória Volátil da Sessão)]
    Service --> Response[Resposta HTTP / WS]
```

---

## 4. Funcionalidades Implementadas
* **Estúdio de Criação Dinâmico:** Formulário de briefing estruturado com validações rigorosas em tempo real.
* **Orquestração Automatizada de Campanhas:** Disparo de dados via API que aciona simultaneamente Copy, Design e Compliance.
* **Assistente Executivo com WebSocket:** Canal de comunicação bidirecional de baixa latência para interação conversacional com IA.
* **Auditoria Sanitária Ativa:** Validação automática contra propagandas enganosas ou restrições da Anvisa.

---

## 5. Regras de Negócio
1. **Conformidade Sanitária Obrigatória:** Nenhuma campanha que contenha termos vetados pela Anvisa pode receber o status de homologada para publicação sem alertas ou revisões.
2. **Nomenclatura Estrita:** Todo o código, variáveis, métodos e mensagens de erro do sistema devem ser redigidos obrigatoriamente em **Português**.
3. **Validação de Canais:** É obrigatório o preenchimento de ao menos um canal de distribuição e um nome de campanha com tamanho mínimo válido para disparar a orquestração.
4. **Tratamento de Exceções Descritivo:** Falhas de validação ou processamento devem retornar códigos HTTP adequados acompanhados de mensagens claras e amigáveis em português.

---

## 6. Camadas da Aplicação (Model, Repository, Service, Controller)

Embora o projeto utilize uma arquitetura enxuta baseada em microsserviços FastAPI e serviços especializados, a separação lógica de responsabilidades segue o padrão corporativo:

* **Model (Pydantic Schemas / DTOs):** Localizados em `main.py` e nos módulos de agentes, garantem a tipagem rigorosa e a validação de entrada e saída de dados (`RequisicaoBriefing`, `FormatoCanal`).
* **Repository (Gerenciamento de Contexto):** Atualmente implementado em memória volátil dentro do `AgenteOrquestrador` e do histórico de decisões da sessão (com persistência relacional planejada para as próximas fases).
* **Service (Regras de Negócio):** Composto pelos serviços dedicados como o `ServicoChatAssistente` e as regras de tomada de decisão.
* **Controller (Rotas da API):** Endpoints do FastAPI mapeados em `main.py` que controlam o fluxo HTTP e WebSocket.

---

## 7. Endpoints da API

### 1. Rota Raiz (Health Check)
* **URL:** `GET /`
* **Descrição:** Verifica se o servidor FastAPI está operacional.
* **Resposta de Sucesso (200 OK):** JSON com o status do sistema.

### 1.1. Health Check
* **URL:** `GET /health`
* **Descrição:** Retorna `{"status": "ok"}`. Usado pelo front-end para indicar a conexão com o servidor e pelo Docker para verificar a saúde do container.

### 2. Status do Orquestrador
* **URL:** `GET /status-orquestrador`
* **Descrição:** Retorna o estado operacional e se há contexto de campanha carregado na sessão.

### 3. Orquestração de Briefing
* **URL:** `POST /api/v1/orquestracao/briefing`
* **Descrição:** Recebe o briefing preenchido, executa a cadeia de agentes especializados e retorna o plano completo de canais, criativos e auditoria.
* **Payload Exemplo (JSON):**

```json
{
  "nomeCampanha": "Saúde e Bem-Estar",
  "objetivo": "Conversão e Engajamento",
  "publicoAlvo": "Famílias",
  "mensagemGeral": "Cuide da sua saúde com vantagens exclusivas.",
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

### 4. WebSocket do Assistente Executivo
* **URL:** `WS /api/v1/stream/assistente-executivo`
* **Descrição:** Canal bidirecional em tempo real para o chat com o assistente inteligente. Envia mensagem inicial contextualizada ao conectar e escuta mensagens subsequentes.

---

## 8. Como Executar o Projeto

O projeto tem duas partes que precisam estar rodando ao mesmo tempo:

| Serviço | Tecnologia | Endereço |
|---|---|---|
| **Back-end** (API + WebSocket da assistente) | Python / FastAPI | `http://localhost:8000` |
| **Front-end** (Estúdio de Criação) | Next.js | `http://localhost:3000` |

Existem duas formas de executar:

* **Opção A – Docker (recomendada para avaliar ou demonstrar):** sobe tudo com um único comando, sem precisar instalar Python nem Node.js.
* **Opção B – Execução local (recomendada para desenvolver):** cada parte roda em um terminal, com recarregamento automático a cada alteração no código.

---

### Opção A: Executando com Docker

#### Pré-requisitos
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado.
* O Docker Desktop precisa estar **aberto e em execução**. O ícone da baleia na bandeja do sistema deve indicar *"Engine running"*.

Para conferir se o Docker está funcionando, rode:

```powershell
docker --version
docker compose version
```

#### Passo 1: Abrir um terminal na raiz do projeto
A raiz é a pasta `retail-creative-engine`, onde fica o arquivo `docker-compose.yml`.

#### Passo 2: (Opcional) Criar o arquivo de variáveis de ambiente
O projeto funciona sem esse arquivo. Crie-o somente se precisar configurar chaves de API:

```powershell
copy backend\.env.example backend\.env
```

Depois, edite `backend\.env` e preencha os valores necessários.

#### Passo 3: Construir as imagens e subir os containers

```powershell
docker compose up --build
```

O que esse comando faz:
1. Constrói a imagem do **back-end** (`backend/Dockerfile`): instala as dependências Python e prepara o servidor Uvicorn.
2. Constrói a imagem do **front-end** (`frontend/Dockerfile`): instala as dependências, gera o build de produção do Next.js (`next build`) e monta uma imagem final enxuta.
3. Sobe o back-end e aguarda o *health check* (`GET /health`) confirmar que a API está saudável.
4. Só então sobe o front-end.

> ⏳ **O primeiro build pode levar vários minutos**, principalmente por causa da instalação das bibliotecas Python. Nas próximas execuções o Docker reaproveita o cache e o processo fica bem mais rápido.

A aplicação está pronta quando aparecer no terminal algo parecido com:

```
retail_creative_engine_backend   | INFO:     Uvicorn running on http://0.0.0.0:8000
retail_creative_engine_frontend  | ✓ Ready in ...
```

#### Passo 4: Acessar a aplicação
* **Estúdio de Criação:** http://localhost:3000
* **Sala da Assistente:** http://localhost:3000/assistente
* **Documentação da API (Swagger):** http://localhost:8000/docs

#### Comandos úteis

| Ação | Comando |
|---|---|
| Subir em segundo plano, liberando o terminal | `docker compose up --build -d` |
| Ver os containers e o status de saúde | `docker compose ps` |
| Acompanhar os logs | `docker compose logs -f` |
| Ver os logs de um serviço só | `docker compose logs -f backend` |
| Parar e remover os containers | `docker compose down` |
| Reconstruir depois de alterar o código | `docker compose up --build` |

> ℹ️ No Docker, a aplicação roda em **modo de produção** e não tem recarregamento automático. Depois de alterar o código, rode `docker compose up --build` de novo. Para desenvolver com *hot reload*, use a Opção B.

#### Problemas comuns
* **`error during connect` / `cannot find the file specified`:** o Docker Desktop não está aberto. Inicie-o e aguarde até ele indicar *"Engine running"*.
* **`port is already allocated`:** a porta 3000 ou 8000 já está em uso, por exemplo pela execução local da Opção B. Encerre o outro processo ou rode `docker compose down`.
* **Front-end mostra o servidor como desconectado:** confira se o back-end está saudável com `docker compose ps`. A coluna `STATUS` deve mostrar `healthy`.

---

### Opção B: Executando Localmente (sem Docker)

#### Pré-requisitos
* **Python 3.11** ou superior. Confira com `python --version`.
* **Node.js 20** ou superior. Confira com `node --version`.

#### Passo 1: Executando o Back-end (FastAPI)
Abra um terminal PowerShell na raiz do projeto e execute:

```powershell
cd backend

# 1. Cria o ambiente virtual (apenas na primeira vez)
python -m venv venv

# 2. Ativa o ambiente virtual
.\venv\Scripts\Activate.ps1

# 3. Instala as dependências (apenas na primeira vez)
pip install -r requirements.txt

# 4. (Opcional) Cria o arquivo de variáveis de ambiente
copy .env.example .env

# 5. Inicia o servidor com recarregamento automático
uvicorn app.main:aplicativo --host 0.0.0.0 --port 8000 --reload --reload-dir app
```

> 💡 Se o PowerShell bloquear a ativação do ambiente virtual com um erro de *execution policy*, rode uma única vez:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

* *Verifique se a API está no ar:* http://localhost:8000/health. A resposta deve ser `{"status":"ok"}`.
* *Acesse a documentação interativa (Swagger):* http://localhost:8000/docs

Deixe esse terminal aberto. Se ele for fechado, o servidor para.

#### Passo 2: Executando o Front-end (Next.js)
Abra um **segundo terminal** PowerShell na raiz do projeto e execute:

```powershell
cd frontend

# 1. Instala as dependências (apenas na primeira vez)
npm install

# 2. Inicia o servidor de desenvolvimento
npm run dev
```

* *Acesse o Estúdio de Criação em:* http://localhost:3000
* *Acesse a Sala da Assistente em:* http://localhost:3000/assistente

#### Encerrando
Em cada um dos terminais, pressione `Ctrl + C`. Para sair do ambiente virtual Python, digite `deactivate`.

---

