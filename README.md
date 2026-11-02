# Retail Creative Engine - Documentação Técnica e README

## 1. Visão Geral e Finalidade do Projeto

O **Retail Creative Engine** é um ecossistema inteligente de criação, automação e governança voltado para o varejo (com forte ênfase no setor farmacêutico). O objetivo principal da plataforma é agilizar a geração de campanhas de marketing multicanal (redes sociais, WhatsApp, etc.) garantindo rigor absoluto na conformidade regulatória (como as normas da Anvisa) e consistência total de marca em escala industrial.

---

## 2. Tecnologias Utilizadas e Planejadas

### Tecnologias Implementadas (Stack Atual)

- **Front-end:** Next.js (React), TypeScript, Tailwind CSS, WebSockets nativos para comunicação em tempo real.
- **Back-end:** Python, FastAPI (Framework assíncrono de alta performance), Uvicorn (Servidor ASGI), Pydantic v2 (Validação de dados e tipagem estrita).
- **Comunicação em Tempo Real:** WebSockets (`/api/v1/stream/assistente-executivo`) para interação bidirecional com o assistente inteligente.
- **Controle de Versão & Qualidade:** Git, GitHub (branch `feature/agente-orquestrador-backend`), Linter (ESLint).
- **Docker & DevOps:** Dockerfile do back-end (Python/FastAPI), Dockerfile multi-stage do front-end (Next.js standalone) e `docker-compose.yml` que sobe tudo com um único comando, com _health check_.
- **Persistência da Governança:** SQLite (peças, estados e trilha de auditoria), em `backend/dados/governanca.db`, com volume próprio no Docker.
- **IA Generativa de Imagens:** Integração com a API Google Gemini (Nano Banana, configurável), acionada sob demanda pelo `AgenteSinteseVisual`.

### Tecnologias e Módulos Futuros (Próximas Fases)

- **Banco de Dados Relacional:** PostgreSQL para ambientes com múltiplos usuários.
- **Banco de Dados Vetorial:** ChromaDB ou Qdrant para busca semântica de regulamentações da Anvisa.
- **IA Generativa de Imagens (expansão):** Suporte a provedores adicionais além do Google Gemini e composição automática da arte final sobre a imagem gerada.
- **Protocolo MCP (_Model Context Protocol_):** Padronização oficial da comunicação e descoberta de ferramentas entre os agentes.

---

## 3. Arquitetura do Sistema e Agentes

```mermaid
graph TD
    Client[Cliente / Front-end Next.js] -->|HTTP POST / WebSocket| Controller[FastAPI Controller / main.py]
    Controller --> Orchestrator[Agente Orquestrador]

    subgraph Ecossistema de Agentes
        Orchestrator --> Analise[Agente Análise Comportamental]
        Analise --> Copy[Agente Copywriting]
        Orchestrator --> Copy
        Orchestrator --> Design[Agente Design]
        Orchestrator --> Compliance[Agente Compliance]
        Orchestrator --> Sintese[Agente Síntese Visual]
        Orchestrator --> Otimizacao[Agente Otimização Contínua]
    end

    Historico[(Histórico de Compras e Sazonalidade)] --> Analise
    Copy --> Audit[Auditoria de Conteúdo]
    Design --> Audit
    Compliance --> Audit
    Audit --> Sintese
    Sintese -.->|Sob demanda| Gemini[API de Imagens Google Gemini]

    Sintese --> Response[Resposta Consolidada / API]
    Metricas[Métricas Pós-Publicação] --> Otimizacao
    Otimizacao -.->|Aprendizado: ajuste de destaque e previsão| Orchestrator
    Controller -.->|Tempo Real| Chat[Servico Chat Assistente]
```

---

## Entidades e Agentes Especializados

### 1. `AgenteOrquestrador`

- **Finalidade:** Cérebro central e coordenador dos fluxos de trabalho.
- **Atividades:** Gerencia o ciclo de vida do briefing, armazena o contexto estratégico da sessão e dispara os agentes especializados em sequência.

### 2. `AgenteCopywriting`

- **Finalidade:** Redação publicitária e estruturação de chamadas comerciais.
- **Atividades:** Gera títulos de alto impacto (`titulo_principal`), textos de apoio e chamadas para ação (CTAs) customizadas para cada canal.

### 3. `AgenteDesign`

- **Finalidade:** Direção de arte e especificações visuais.
- **Atividades:** Define formatos (Feed 1:1, Stories 9:16), paletas de cores e elementos obrigatórios de layout.

### 4. `AgenteCompliance`

- **Finalidade:** Auditoria de conformidade sanitária e regulatória.
- **Atividades:** Audita título, texto de apoio, chamada, destaque promocional e condições da oferta em duas camadas:
  - **Regras determinísticas** (`backend/app/core/regras_compliance.py`): rodam sempre, com ou sem IA. Separam **bloqueios**, que impedem a peça de seguir, de **alertas**, que orientam o revisor humano.
  - **Análise por IA** (Gemini, quando há chave): só acrescenta apontamentos e nunca remove o que as regras encontraram.
  - **Transparência de preços:** peça com oferta (percentual, preço, "Leve X Pague Y", frete grátis ou desconto) sem as condições do briefing recebe alerta. As condições informadas aparecem na arte.
  - A auditoria automática nunca homologa uma peça: a decisão final é sempre humana.

### 5. `ServicoChatAssistente`

- **Finalidade:** Interface conversacional em tempo real.
- **Atividades:** Gerencia o canal WebSocket (`/api/v1/stream/assistente-executivo`) para interagir com a equipe e sugerir melhorias baseadas no contexto.

### 6. `AgenteAnaliseComportamental`

- **Arquivo:** `backend/app/agents/analise_comportamental.py`
- **Finalidade:** Análise de dados e do comportamento do cliente, a partir do histórico de compras e da sazonalidade.
- **Base de dados:** `backend/app/data/historico_compras.json`, com índices sazonais mensais por categoria, segmentos de clientes (ticket médio, frequência, afinidade por canal, horários de pico) e calendário de datas comerciais.
- **Atividades:**
  - Identifica o segmento de clientes a partir do texto do público-alvo. Exemplos: "idosos" → Melhor Idade, "gestantes" → Gestantes e Mães. Sem correspondência, usa uma média ponderada de toda a base.
  - Ordena as categorias por oportunidade no mês atual (índice sazonal × afinidade do segmento) e indica a tendência para o próximo mês.
  - Lista as datas comerciais dos próximos 60 dias (ex.: Outubro Rosa, Black Friday).
  - Recomenda canais e horários de publicação e alerta quando o briefing escolhe um canal com baixa afinidade histórica.
  - A categoria de maior oportunidade orienta o tema visual gerado pelo `AgenteSinteseVisual`.

### 7. `AgenteSinteseVisual`

- **Arquivo:** `backend/app/agents/sintese_visual.py`
- **Finalidade:** Geração e síntese visual integrada à IA generativa de imagens.
- **Atividades:**
  - Monta o **prompt de geração** a partir do conceito criativo (Copywriting), da paleta e da proporção (Design) e da categoria em alta (Análise Comportamental), junto com um **prompt negativo** alinhado às restrições sanitárias.
  - Define a **composição em camadas**: imagem base, gradiente de legibilidade, selo promocional, título, CTA, aviso legal e elementos obrigatórios da marca.
  - Gera uma **prévia SVG** do criativo na resolução do formato, de forma instantânea e sem depender de chave de API.
  - Sob demanda, gera a **imagem base com IA** pela API Google Gemini (`POST /api/v1/sintese-visual/gerar`), salva o arquivo e o disponibiliza em `/criativos/<arquivo>.png`.
- **Configuração:** defina `GEMINI_API_KEY` e, opcionalmente, `GEMINI_IMAGE_MODEL` em `backend/.env`. Sem a chave, o restante do fluxo funciona normalmente e só a geração por IA fica indisponível.

### 8. `AgenteOtimizacaoContinua`

- **Arquivo:** `backend/app/agents/otimizacao_continua.py`
- **Finalidade:** Analytics pós-publicação e aprendizado evolutivo.
- **Como o aprendizado funciona:** cada combinação de canal e formato começa com um **benchmark de mercado** de CTR e de taxa de conversão. A cada métrica registrada, a estimativa é atualizada por **suavização bayesiana**: com poucos dados, prevalece o benchmark; conforme as impressões se acumulam, prevalece o desempenho real observado, e o nível de confiança sobe.
- **Atividades:**
  - Registra impressões, cliques e conversões de cada publicação e devolve a estimativa antes e depois do registro.
  - Inclui em cada criativo do briefing uma **previsão de desempenho** (`previsao_desempenho`).
  - Aprende qual **mecânica promocional** (ex.: "Leve 3 Pague 2") converte melhor. Com pelo menos 3 publicações e ganho estimado de 15% ou mais, o orquestrador **substitui automaticamente** o destaque da nova campanha e registra o ajuste em `ajuste_aprendizado`. O texto ajustado continua passando pela auditoria de Compliance.
  - Gera um relatório com ranking de canais e formatos, ranking de mecânicas promocionais e recomendações acionáveis.
  - Permite **simular a publicação** da última campanha para demonstrar o ciclo de aprendizado sem dados reais.
- **Observação:** assim como o contexto do orquestrador, o histórico de aprendizado fica em memória e é reiniciado quando o servidor reinicia.

### 9. `ServicoGovernanca`

- **Arquivo:** `backend/app/services/governanca_servico.py`
- **Finalidade:** Controlar o ciclo de vida de cada peça e registrar quem decidiu o quê, quando e por quê.
- **Fluxo de estados:**

```mermaid
graph LR
    Rascunho[Rascunho] -->|Enviar| Revisao[Em revisão]
    Revisao -->|Aprovar com nome e motivo| Aprovado[Aprovado]
    Revisao -->|Reprovar com nome e motivo| Reprovado[Reprovado]
    Aprovado -->|Liberar| Liberado[Liberado]
    Aprovado -->|Reprovar| Reprovado
    Liberado -->|Recolher| Reprovado
    Compliance[Bloqueio do Compliance] -->|Automático| Reprovado
    Liberado -->|Único estado que exporta| Exportacao[Download da arte]
```

- **O que impede uma peça inadequada de ser publicada:**
  - Peça com bloqueio nasce **reprovada**, sem caminho para aprovação. A correção é ajustar o briefing e gerar de novo, o que cria outra peça com nova auditoria. As demais peças da campanha seguem normalmente.
  - As regras do fluxo ficam no back-end: não é possível pular etapas, e a exportação só funciona para peças liberadas.
  - A imagem de IA é gerada a partir do prompt da peça já auditada, nunca de um texto livre, e não é gerada para peça bloqueada ou já decidida.
- **Onde fica a aprovação humana:** na tela **Aprovações** (`/aprovacoes`) e na galeria do estúdio. Aprovar e reprovar exigem nome e motivo. Se a peça tiver imagem de IA, o revisor também precisa confirmar que a conferiu.
- **Trilha de auditoria:** cada ação grava responsável, data, estados e motivo. Gatilhos do SQLite impedem alterar ou apagar esses registros.
- **Limitação atual:** ainda não há login, então o nome do responsável é informado pela própria pessoa. A lista de termos é um ponto de partida e precisa de validação de um especialista regulatório.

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

- **Estúdio de Criação Dinâmico:** Formulário de briefing estruturado com validações rigorosas em tempo real.
- **Orquestração Automatizada de Campanhas:** Disparo de dados via API que aciona em cadeia Análise Comportamental, Copy, Design, Compliance, Síntese Visual e Otimização Contínua.
- **Inteligência de Cliente e Sazonalidade:** Recomendações de categorias, canais, horários e datas comerciais com base no histórico de compras.
- **Síntese Visual com IA Generativa:** Prompt de imagem, composição em camadas, prévia SVG instantânea e geração da imagem base via Google Gemini.
- **Ciclo de Aprendizagem Contínua:** Registro de métricas pós-publicação, previsão de desempenho por canal e formato e ajuste automático da mecânica promocional.
- **Assistente Executivo com WebSocket:** Canal de comunicação bidirecional de baixa latência para interação conversacional com IA.
- **Auditoria Sanitária Ativa:** Regras determinísticas e análise por IA sobre todos os campos de texto da peça.
- **Governança com Aprovação Humana:** Fluxo de estados, Central de Aprovação, trilha de auditoria persistente e exportação restrita a peças liberadas.

---

## 5. Regras de Negócio

1. **Conformidade Sanitária Obrigatória:** Nenhuma peça é publicada sem aprovação humana registrada, e peças com termos vetados são bloqueadas sem possibilidade de aprovação.
2. **Nomenclatura Estrita:** Todo o código, variáveis, métodos e mensagens de erro do sistema devem ser redigidos obrigatoriamente em **Português**.
3. **Validação de Canais:** É obrigatório o preenchimento de ao menos um canal de distribuição e um nome de campanha com tamanho mínimo válido para disparar a orquestração.
4. **Tratamento de Exceções Descritivo:** Falhas de validação ou processamento devem retornar códigos HTTP adequados acompanhados de mensagens claras e amigáveis em português.

---

## 6. Camadas da Aplicação (Model, Repository, Service, Controller)

Embora o projeto utilize uma arquitetura enxuta baseada em microsserviços FastAPI e serviços especializados, a separação lógica de responsabilidades segue o padrão corporativo:

- **Model (Pydantic Schemas / DTOs):** Localizados em `main.py` e nos módulos de agentes, garantem a tipagem rigorosa e a validação de entrada e saída de dados (`RequisicaoBriefing`, `FormatoCanal`).
- **Repository (Gerenciamento de Contexto):** O contexto da sessão fica em memória dentro do `AgenteOrquestrador`. Peças, estados e trilha de auditoria ficam no SQLite, pelo `ServicoGovernanca`.
- **Service (Regras de Negócio):** Composto pelos serviços dedicados como o `ServicoChatAssistente` e as regras de tomada de decisão.
- **Controller (Rotas da API):** Endpoints do FastAPI mapeados em `main.py` que controlam o fluxo HTTP e WebSocket.

---

## 7. Endpoints da API

### 1. Rota Raiz (Health Check)

- **URL:** `GET /`
- **Descrição:** Verifica se o servidor FastAPI está operacional.
- **Resposta de Sucesso (200 OK):** JSON com o status do sistema.

### 1.1. Health Check

- **URL:** `GET /health`
- **Descrição:** Retorna `{"status": "ok"}`. Usado pelo front-end para indicar a conexão com o servidor e pelo Docker para verificar a saúde do container.

### 2. Status do Orquestrador

- **URL:** `GET /status-orquestrador`
- **Descrição:** Retorna o estado operacional e se há contexto de campanha carregado na sessão.

### 3. Orquestração de Briefing

- **URL:** `POST /api/v1/orquestracao/briefing`
- **Descrição:** Recebe o briefing preenchido, executa a cadeia de agentes especializados e retorna o plano completo de canais, criativos e auditoria. A resposta inclui `analise_comportamental`, `recomendacoes_otimizacao` e, em cada formato, `sintese_visual` (prompt, composição e prévia SVG), `previsao_desempenho`, `ajuste_aprendizado` e `governanca` (identificador, estado e auditoria da peça). Peças bloqueadas voltam na resposta como reprovadas, sem interromper as demais.
- **Payload Exemplo (JSON):**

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

### 4. WebSocket do Assistente Executivo

- **URL:** `WS /api/v1/stream/assistente-executivo`
- **Descrição:** Canal bidirecional em tempo real para o chat com o assistente inteligente. Envia mensagem inicial contextualizada ao conectar e escuta mensagens subsequentes.

### 5. Análise de Comportamento do Cliente

- **URL:** `GET /api/v1/analise/comportamento?publico_alvo=idosos&canais=WhatsApp,TikTok`
- **Descrição:** Executa o `AgenteAnaliseComportamental` de forma isolada e retorna o segmento identificado, as categorias prioritárias do mês, as datas comerciais próximas, os canais e horários recomendados e os insights.

### 6. Geração de Imagem com IA

- **URL:** `POST /api/v1/sintese-visual/gerar`
- **Descrição:** Gera a imagem base de uma peça em rascunho ou em revisão pela API Google Gemini, usando o prompt já auditado. A imagem fica vinculada à peça e entra na trilha de auditoria. Retorna `url_imagem` (ex.: `/criativos/criativo_20261026_....jpg`, servido pelo próprio back-end) e a peça atualizada.
- **Erros:** `404` para peça inexistente; `409` quando o estado da peça não permite gerar imagem; `503` quando `GEMINI_API_KEY` não está configurada; `502` quando o provedor falha.
- **Payload Exemplo (JSON):**

```json
{
  "pecaId": "identificador retornado em governanca.peca_id",
  "responsavel": "Ana Revisora"
}
```

### 7. Registro de Métricas Pós-Publicação

- **URL:** `POST /api/v1/otimizacao/metricas`
- **Descrição:** Registra o desempenho real de uma publicação e realimenta o `AgenteOtimizacaoContinua`. Valida o funil: cliques não podem passar das impressões, nem conversões dos cliques (`422` caso contrário).
- **Payload Exemplo (JSON):**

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

### 8. Simulação de Publicação (Demonstração)

- **URL:** `POST /api/v1/otimizacao/simular-publicacao?semente=42`
- **Descrição:** Gera métricas sintéticas, próximas dos benchmarks de mercado, para todos os formatos da última campanha orquestrada e as registra no ciclo de aprendizado. Retorna `409` se nenhum briefing foi enviado ainda.

### 9. Relatório de Otimização

- **URL:** `GET /api/v1/otimizacao/relatorio`
- **Descrição:** Retorna os ciclos de aprendizado, os totais consolidados, o ranking de canais e formatos, o ranking de mecânicas promocionais e as recomendações.

### 10. Governança das Peças

- **Listar peças:** `GET /api/v1/governanca/pecas?limite=100`
- **Consultar uma peça e sua trilha:** `GET /api/v1/governanca/pecas/{peca_id}`
- **Executar uma ação:** `POST /api/v1/governanca/pecas/{peca_id}/acoes`, com `acao` igual a `enviar`, `aprovar`, `reprovar` ou `liberar`. `aprovar` e `reprovar` exigem `motivo`; `imagem_revisada` é obrigatório na aprovação de peça com imagem de IA.
- **Exportar a arte:** `GET /api/v1/governanca/pecas/{peca_id}/exportar?responsavel=Ana%20Revisora`. Retorna o SVG e registra a exportação.
- **Erros:** `404` para peça inexistente; `409` para ação não permitida no estado atual; `422` para dados obrigatórios ausentes.
- **Payload Exemplo da ação (JSON):**

```json
{
  "acao": "aprovar",
  "responsavel": "Ana Revisora",
  "motivo": "Texto e condições conferidos.",
  "imagem_revisada": false
}
```

> 💡 **Roteiro de demonstração do aprendizado:** envie um briefing → chame `simular-publicacao` (ou registre métricas reais) algumas vezes → consulte o `relatorio` → envie um novo briefing e compare `previsao_desempenho` e `ajuste_aprendizado`. Todos os endpoints podem ser testados pelo Swagger em http://localhost:8000/docs.

---

## 8. Testes

Com o ambiente virtual ativo, na pasta `backend`:

```powershell
python -m unittest discover -s tests -t .
```

Os testes usam um banco temporário e não chamam a API do Gemini.

---

## 9. Como Executar o Projeto

O projeto tem duas partes que precisam estar rodando ao mesmo tempo:

| Serviço                                      | Tecnologia       | Endereço                |
| -------------------------------------------- | ---------------- | ----------------------- |
| **Back-end** (API + WebSocket da assistente) | Python / FastAPI | `http://localhost:8000` |
| **Front-end** (Estúdio de Criação)           | Next.js          | `http://localhost:3000` |

Existem duas formas de executar:

- **Opção A – Docker (recomendada para avaliar ou demonstrar):** sobe tudo com um único comando, sem precisar instalar Python nem Node.js.
- **Opção B – Execução local (recomendada para desenvolver):** cada parte roda em um terminal, com recarregamento automático a cada alteração no código.

---

### Opção A: Executando com Docker

#### Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado.
- O Docker Desktop precisa estar **aberto e em execução**. O ícone da baleia na bandeja do sistema deve indicar _"Engine running"_.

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
3. Sobe o back-end e aguarda o _health check_ (`GET /health`) confirmar que a API está saudável.
4. Só então sobe o front-end.

> ⏳ **O primeiro build pode levar vários minutos**, principalmente por causa da instalação das bibliotecas Python. Nas próximas execuções o Docker reaproveita o cache e o processo fica bem mais rápido.

A aplicação está pronta quando aparecer no terminal algo parecido com:

```
retail_creative_engine_backend   | INFO:     Uvicorn running on http://0.0.0.0:8000
retail_creative_engine_frontend  | ✓ Ready in ...
```

#### Passo 4: Acessar a aplicação

- **Estúdio de Criação:** http://localhost:3000
- **Sala da Assistente:** http://localhost:3000/assistente
- **Aprovações:** http://localhost:3000/aprovacoes
- **Documentação da API (Swagger):** http://localhost:8000/docs

#### Comandos úteis

| Ação                                         | Comando                          |
| -------------------------------------------- | -------------------------------- |
| Subir em segundo plano, liberando o terminal | `docker compose up --build -d`   |
| Ver os containers e o status de saúde        | `docker compose ps`              |
| Acompanhar os logs                           | `docker compose logs -f`         |
| Ver os logs de um serviço só                 | `docker compose logs -f backend` |
| Parar e remover os containers                | `docker compose down`            |
| Reconstruir depois de alterar o código       | `docker compose up --build`      |

> ℹ️ No Docker, a aplicação roda em **modo de produção** e não tem recarregamento automático. Depois de alterar o código, rode `docker compose up --build` de novo. Para desenvolver com _hot reload_, use a Opção B.

#### Problemas comuns

- **`error during connect` / `cannot find the file specified`:** o Docker Desktop não está aberto. Inicie-o e aguarde até ele indicar _"Engine running"_.
- **`port is already allocated`:** a porta 3000 ou 8000 já está em uso, por exemplo pela execução local da Opção B. Encerre o outro processo ou rode `docker compose down`.
- **Front-end mostra o servidor como desconectado:** confira se o back-end está saudável com `docker compose ps`. A coluna `STATUS` deve mostrar `healthy`.

---

### Opção B: Executando Localmente (sem Docker)

#### Pré-requisitos

- **Python 3.11** ou superior. Confira com `python --version`.
- **Node.js 20** ou superior. Confira com `node --version`.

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

> 💡 Se o PowerShell bloquear a ativação do ambiente virtual com um erro de _execution policy_, rode uma única vez:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

- _Verifique se a API está no ar:_ http://localhost:8000/health. A resposta deve ser `{"status":"ok"}`.
- _Acesse a documentação interativa (Swagger):_ http://localhost:8000/docs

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

- _Acesse o Estúdio de Criação em:_ http://localhost:3000
- _Acesse a Sala da Assistente em:_ http://localhost:3000/assistente

#### Encerrando

Em cada um dos terminais, pressione `Ctrl + C`. Para sair do ambiente virtual Python, digite `deactivate`.

---
