# Angular UI architecture and workflows

This document describes the Angular application in this repository. The [main API](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution) and [AI service](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/tree/CoreMvcRepository) are developed and deployed separately.

## System context

```mermaid
flowchart LR
    UI["Angular 20 browser UI"] -->|"HTTP / JSON / JWT"| API
    subgraph Main["Main API - .NET 10"]
        API["Controllers and composition"] --> APP["Application orchestration"]
        APP --> DOMAIN["Domain use cases and ports"]
        API --> INFRA["Infrastructure adapters"]
        INFRA -. "implements" .-> DOMAIN
        INFRA --> ML["ML.NET poetry model and trainer"]
    end
    INFRA --> SQL[("Main SQL Server")]
    ML -->|"public poetry and reactions"| SQL
    INFRA -->|"server-side service key"| AI["Separate AI API - .NET 11"]
    AI --> PG[("PostgreSQL / pgvector")]
    AI --> Provider["Local Ollama or configured provider"]
```

The UI is an Angular 20 standalone application with public, user, and admin route groups. It communicates only with the main API. The API owns authorization, data persistence and AI service credentials; the browser never receives an AI key. Its Domain interfaces are implemented by Infrastructure HTTP, EF Core and ML.NET adapters. Creativity recommendations currently cover public poetry only and do not use the external AI service.

## Application structure

```mermaid
flowchart TD
    Main[main.ts] --> Config[app.config.ts]
    Config --> Router[Angular router]
    Router --> Public[Public routes: home, login, registration, questions, feed, messages]
    Router --> User[User routes: dashboard, Creativity and summary]
    Router --> Admin[Admin routes and dashboard]
    User --> Forms[Create/edit forms and optional writing review]
    User --> Summary[Owner feedback summary and AI sentiment]
    Public --> QnA[Public AI questions]
    Public --> Rec[Creativity recommendations: public poetry]
    Forms --> Client[Angular API services]
    Summary --> Client
    QnA --> Client
    Rec --> Client
    Client --> API[Main ASP.NET Core API]
    API --> App[Application orchestration]
    App --> Ports[Domain use cases and ports]
    API --> Infra[Infrastructure adapters]
    Infra -. implements .-> Ports
    Infra --> SQL[(SQL Server)]
    Infra --> AI[AI service server-to-server]
    Infra --> ML[ML.NET public-poetry recommendations]
    ML -->|public corpus and reactions| SQL
    AI --> Provider[Local Ollama or configured provider]
```

| Part | Responsibility |
| --- | --- |
| `src/app/Public` | Public layout, home, registration, sign-in, questions, messages and creativity feed. |
| `src/app/User/Creativity` | Create, edit and list the signed-in author's work; writing-review control and feedback-summary dashboard. |
| `src/app/Admin` | Admin layout and dashboard. |
| `src/app/Services` | Authentication, Creativity, question-answering, messaging HTTP requests and utilities. |
| `src/app/Models` | Client request and response types. |
| `src/app/Guards` | Client-side route checks; they do not replace backend authorization. |
| `src/environments` | Build-time browser configuration and API base URL. |

## Creativity workflow

1. A user signs in and opens `/user/creativity/new`.
2. The form collects a type, title, content, status and optional metadata or media link. The service posts to `/api/Creativity`.
3. The listing loads work from `/api/Creativity/author/{authorId}` and applies the selected type filter locally.
4. An author may open an item for editing or delete it. Update sends the required type and explicit visibility status.
5. The backend checks the authenticated author and determines which items are visible. A media URL is an external link; a separate upload flow supports one validated image, video or document per creation (up to 25 MiB), with visibility enforced by the API.

Old `/user/poetries/new`, `/view` and `/edit/:id` URLs redirect to their Creativity equivalents. Poetry remains one supported content type, not a separate feature.

## AI and recommendation workflows

- **Public Q&A:** `/questions` calls `POST /api/public-questions`. The main API sends excerpts from up to 50 recent public creations to the AI service, which searches those candidates per request and returns an answer plus source IDs. The UI displays links and warns that answers/citations may be inaccurate. If the source set changes while the request runs, the API returns 409 and the UI asks the user to retry.
- **Writing review:** Create/edit forms optionally call authenticated `POST /api/writing-assistant/review`. The current draft, including private text, is sent only after the user asks for suggestions. Suggestions are separate from the form and are never applied automatically. Do not send sensitive text without permission.
- **Author feedback:** `/user/creativity/summary/:id` calls the owner-authorized feedback-summary endpoint. The API returns reaction counts and comment sentiment status; Angular displays estimated positive/neutral/negative labels and an overall distribution, and polls while comments remain pending. An unavailable model/service is shown with a status message; classifications are estimates, not facts.
- **Creativity suggestions:** The public home/feed requests `/api/creativity-recommendations` from the main API (the old `/api/poetry-recommendations` route remains an alias). Only public poetry is currently eligible. Positive reactions in the current browser seed similarity suggestions; otherwise recent public poetry is shown. The API trains an in-memory ML.NET model on up to 1,000 public poems and refreshes it once per minute. Private and draft items are excluded.
- **Credentials and data:** The Angular app never calls the AI service directly and contains no AI key. The main API holds the service credentials and forwards only the content required by each requested feature. Provider retention and handling are deployment-specific; consult the integration guide and obtain consent as required.

## Integration and limitations

- Chat sentiment preserves readable Unicode when passing comments to the model. The main API caches results in memory for 24 hours; restart it after fixing the AI provider to clear earlier labels, then refresh the author summary. Model predictions can still be wrong.
- The API base URL defaults to `https://localhost:7074/api`; set it to the running backend's address. The current build configuration does not automatically replace `environment.ts` with `environment.prod.ts`.
- The backend wraps JSON in `Success`, `Data`, and `Message`; successful delete returns HTTP 204. Binary media responses bypass the JSON envelope.
- `app.config.ts` registers `apiAuthInterceptor`. It attaches a signed-in user's token only to the configured API path, excluding login, registration and refresh requests. A 401 on a token-bearing API request logs the user out. Client-side guards are not a security boundary.
- AI service base URLs and keys are configured only on the backend. The AI service and its model provider may receive the user's submitted question, requested writing draft, or public comment text; public answers and sentiment labels are not guaranteed correct.
- Some dashboard reports and cover-design content are illustrative. End-to-end tests against a live backend/provider and production deployment setup are not provided.
- The Angular test suite covers Creativity service and interceptor behavior using mock HTTP; it does not exercise a live backend. The Angular build currently emits a bundle-size warning.
- Frontend environment values and client-side keys are publicly visible. Never store secrets in browser code.
