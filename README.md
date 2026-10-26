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

### Tecnologias e Módulos Futuros (Próximas Fases)
* **Banco de Dados Relacional:** SQLite / PostgreSQL para persistência de campanhas e histórico de auditorias.
* **Banco de Dados Vetorial:** ChromaDB ou Qdrant para busca semântica de regulamentações da Anvisa.
* **IA Generativa de Imagens:** Integração com APIs de difusão para renderização gráfica automatizada (DALL-E, Stable Diffusion ou Imagen).
* **Protocolo MCP (*Model Context Protocol*):** Padronização oficial da comunicação e descoberta de ferramentas entre os agentes.
* **Docker & DevOps:** Containerização via Dockerfile e orquestração por `docker-compose.yml`.

---

## 3. Arquitetura do Sistema e Descrição dos Agentes

A arquitetura do back-end é baseada em **Multi-Agent Systems (MAS)**, onde agentes especializados operam de forma modular sob a coordenação de um orquestrador central.

### Descrição e Funcionamento de Cada Agente:

1. **Agente Orquestrador (`AgenteOrquestrador`)**
   * **Finalidade:** Cérebro central e coordenador dos fluxos de trabalho.
   * **Funcionamento:** Gerencia o ciclo de vida do briefing, armazena o contexto estratégico da sessão e aciona sequencialmente a cadeia de agentes especializados para cada canal e formato de mídia selecionado.

2. **Agente de Copywriting (`AgenteCopywriting`)**
   * **Finalidade:** Especialista em redação publicitária e formatação comercial.
   * **Funcionamento:** Analisa o objetivo da campanha e gera títulos de alto impacto (`titulo_principal`), textos de apoio (`texto_apoio`), chamadas de ação (`chamada_acao` / CTAs adaptadas para Feed, Stories ou WhatsApp) e destaques promocionais.

3. **Agente de Design (`AgenteDesign`)**
   * **Finalidade:** Especialista em direção de arte e especificações visuais.
   * **Funcionamento:** Determina a proporção visual correta (ex: Feed 1:1, Stories 9:16), paletas de cores corporativas e de contraste (WCAG), resoluções recomendadas em pixels e elementos obrigatórios (como selos do clube de vantagens).

4. **Agente de Compliance / Guardião de Marca (`AgenteCompliance`)**
   * **Finalidade:** Auditor rigoroso de conformidade regulatória e sanitária.
   * **Funcionamento:** Analisa o conteúdo unificado gerado, bloqueando ativamente termos vetados pela Anvisa (como "cura", "milagroso", "infalível") e garantindo a transparência de preços, emitindo o status regulamentar e avisos legais obrigatórios.

5. **Servidor de Chat / Assistente Executivo (`ServicoChatAssistente`)**
   * **Finalidade:** A interface humanizada de suporte à tomada de decisão via chat em tempo real utilizando WebSockets.
   * **Funcionamento:** Mantém uma conexão bidirecional assíncrona (`/api/v1/stream/assistente-executivo`) que lê o contexto da campanha atual em memória, respondendo instantaneamente a dúvidas operacionais, sugerindo variações de texto sob demanda e permitindo interações contínuas sem recarregar a página.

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

## 8. Como Executar o Projeto Localmente

### Pré-requisitos
* Python 3.10 ou superior instalado.
* Node.js (para o front-end Next.js).

### Passo 1: Executando o Back-end (FastAPI)
Abra um terminal PowerShell na raiz do projeto e execute os comandos abaixo para configurar o ambiente virtual, instalar as dependências e iniciar o servidor Uvicorn:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\pip.exe install fastapi "uvicorn[standard]" pydantic websockets
.\venv\Scripts\uvicorn.exe app.main:aplicativo --host 0.0.0.0 --port 8000 --reload --reload-dir app
```

* *Acesse a documentação interativa (Swagger) em:* `http://localhost:8000/docs`

### Passo 2: Executando o Front-end (Next.js)
Abra uma segunda aba do terminal PowerShell na raiz do projeto e execute:

```powershell
cd frontend
npm install
npm run dev
```

* *Acesse o Estúdio de Criação em:* `http://localhost:3000`
* *Acesse a Sala da Assistente em:* `http://localhost:3000/assistente`

---

## 9. Diagrama de Classes UML (Representação Textual)

```text
+---------------------------------------------------------------+
|                      FastAPI Application                      |
|                         (main.py)                             |
+---------------------------------------------------------------+
       |                                   |
       | HTTP POST / WS                    | Instancia & Coordena
       v                                   v
+-----------------------+       +-------------------------------+
|   RequisicaoBriefing  |       |      AgenteOrquestrador       |
|    (Pydantic Model)   |------>|      (orquestrador.py)        |
+-----------------------+       +-------------------------------+
                                       |              |
                    +------------------+              +------------------+
                    | Aciona                                          | Aciona
                    v                                                 v
         +---------------------+                           +---------------------+
         |  AgenteCopywriting  |                           |    AgenteDesign     |
         +---------------------+                           +---------------------+
                    |                                                 |
                    +------------------+------------------------------+
                                       |
                                       | Envia conteúdo para auditoria
                                       v
                           +---------------------+
                           |  AgenteCompliance   |
                           +---------------------+
                                       ^
                                       | Consulta contexto via WebSocket / HTTP
                           +---------------------+
                           |ServicoChatAssistente|
                           +---------------------+
```
