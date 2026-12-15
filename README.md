# Multi-Purpose Event - Angular UI

An Angular 20 frontend for account access and a type-aware creative-work workspace. The UI and the ASP.NET Core API are independent applications with separate repositories and deployment lifecycles.

**Repositories:** [Angular UI](https://github.com/Pauanesh-Kumar/Pauanesh-Kumar-MultiPurposeEvent-UI) | [Backend API](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution) | [AI service](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/tree/CoreMvcRepository)

![Angular UI portfolio overview](docs/angular-portfolio.png)

[Animated portfolio GIF](docs/angular-portfolio.gif) | [Architecture and workflow documentation](docs/architecture.md)

For the complete integrated system, see [architecture](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/blob/CoreMvcRepository/docs/ARCHITECTURE.md), [developer guide](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/blob/CoreMvcRepository/docs/DEVELOPER-GUIDE.md), [integration setup](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/blob/CoreMvcRepository/docs/MULTIPURPOSE-INTEGRATION.md), and [testing and expected results](https://github.com/Pauanesh-Kumar/MultiPurposeEvent.Ai/blob/CoreMvcRepository/docs/TESTING-AND-RESULTS.md). The browser calls the main API, which calls the AI service server-to-server; browser configuration must not contain AI keys.

## What the UI does

- Provides public home, registration and sign-in screens, plus separate user and admin areas.
- Provides create, list, edit and delete screens for creative work, with local filtering by type.
- Supports Poetry, Story, Song, VisualArt, Photography and Other, independently of Public, Private or Draft status.
- Supports an optional external media URL and one uploaded JPG, PNG, WebP, MP4, WebM, PDF or DOCX file per creation (maximum 25 MiB). Files are stored by the backend in SQL Server and respect the creation's visibility. Public video supports streaming; private media is fetched as an authenticated blob before playback. PDF and DOCX download. The media SQL upgrade in the backend README is required.
- Offers optional AI writing suggestions on create and edit. The button sends the current text, including a private draft, to the AI service; suggestions are shown separately and never applied automatically. The server-side AI integration must be configured; do not send sensitive content without permission.
- Offers public `/questions` for AI answers with links to matching recent public creations. The browser calls only the main API; AI service credentials remain server-side. Answers and citations may be inaccurate.
- Offers an author-only `/user/creativity/summary/:id` dashboard with reaction aggregates and optional AI comment-sentiment labels. The backend can use its trained ML sentiment model or configured chat mode; classifications are estimates and service/model failures are shown as status, not hidden.
- Offers `/messages` to signed-in users for name search and two-person messaging. Deleting a conversation deletes the caller's copy, not the other participant's; messages are not end-to-end encrypted. The main API's direct-messages database upgrade must be applied.
- Preserves old `/user/poetries/...` URLs as redirects to `/user/creativity/...`.
- Shows public creations filtered by type, with browser-based reactions, public comment threads (one level of replies), and share links. Reactions are per browser, not per person; clearing site storage resets the browser identifier. Comments and replies are public and unmoderated.
- Shows poetry recommendations on the public feed. Positive reactions in the current browser seed similarity suggestions; otherwise recent public poetry is shown. Refresh the suggestions after reacting. The backend checks for updated poetry once a minute and keeps its ML.NET model in memory.
- Share URLs use the current app origin and base path. To share with other people or Facebook, deploy on a publicly reachable HTTPS domain and configure the web server to serve the Angular app on `/creativity/<id>` routes. Localhost links only work on the same machine. Facebook controls the shared post and preview; the current Angular app does not generate per-creation Open Graph previews for crawlers.

**Integration status:** The registered HTTP interceptor sends the access token only to the configured API, excluding sign-in, registration and refresh requests. Backend authorization remains the authoritative boundary. Full end-to-end operation requires a configured backend, database and (for AI features) AI service. Some dashboard reports and cover-design content are illustrative, not completed features.

### AI request and data flows

For local chat sentiment, Hindi comments reach the model as readable Unicode. If the summary reports that AI is unavailable, check the AI API and local model first; after a provider fix, restart the main API to clear its process-local sentiment cache, then refresh the summary. Labels are estimates, not guaranteed classifications.

- **Questions:** the browser submits a question to the main API. The API supplies excerpts from recent public creations to the AI service and returns the answer with validated source links. Stale source snapshots produce a retry response.
- **Writing suggestions:** after the author explicitly clicks the review action, the Angular form sends its current text to the authenticated API endpoint. That text can be private or unpublished; suggestions are displayed separately and are never saved automatically.
- **Comment sentiment:** the author's summary page requests reaction/comment aggregates from the API. The API owns the authorization and delegates comment labels to the configured sentiment mode; the UI presents the labels as uncertain estimates and surfaces unavailable/model-not-trained statuses.
- **Creativity recommendations:** the public feed calls the main API's local ML.NET recommendation endpoint, currently limited to public poetry. Browser reactions can seed content-similarity ranking; otherwise the API returns recent public poems. This feature does not use the AI service.

Only the main API stores AI-service credentials. The requested question, explicitly submitted draft, or public comment text may be forwarded to the AI service/model provider. Provider retention and handling are deployment-specific; never put secrets in frontend configuration and do not send sensitive text without permission.

## Architecture

```mermaid
flowchart LR
    UI["Angular 20<br/>feed, questions, editor, messages"] -->|"HTTP / JSON / JWT"| API
    subgraph Main["Main API - .NET 10"]
        API["Controllers and composition"] --> APP["Application orchestration"]
        APP --> DOMAIN["Domain use cases and ports"]
        API --> INFRA["Infrastructure adapters"]
        INFRA -. "implements" .-> DOMAIN
        INFRA --> ML["ML.NET poetry model and trainer"]
    end
    INFRA --> SQL[("SQL Server")]
    ML -->|"public poetry and reactions"| SQL
    INFRA -->|"server-side service key"| AI["Separate AI API - .NET 11"]
    AI --> PG[("PostgreSQL / pgvector")]
    AI --> Provider["Local Ollama or configured provider"]
```

The AI service is never called directly by the browser. The API composition root wires Domain interfaces to Infrastructure adapters; local Creativity recommendations currently cover public poetry only and do not depend on the AI service.

See [architecture and workflows](docs/architecture.md) for route groups, components, business flow, and integration limitations.

## Technology and structure

| Area | Technology |
| --- | --- |
| UI | Angular 20 standalone components, TypeScript, reactive forms, RxJS |
| Styling | Bootstrap and SCSS |
| Backend integration | Angular HttpClient and an independent ASP.NET Core API |
| AI features | AI-service-backed Q&A, writing suggestions and optional comment sentiment; API-local ML.NET recommendations |
| Tests | Jasmine, Karma and Chrome |

```text
src/app/
  Public/              Home, sign-in, registration, questions, messaging and feed
  User/Creativity/     Create, edit, list, AI review and feedback summary
  Admin/               Admin layout and dashboard
  Services/            Authentication, Creativity, messaging and API clients
  Models/              Request and response types
  Guards/              Client route checks
  Interceptors/        Registered API authentication interceptor
src/environments/      Browser-side API configuration
docs/                  Architecture and portfolio visuals
```

## Run locally

1. Install a Node.js version supported by Angular 20 and npm.
2. Start the [backend](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution) separately, configure its JWT and SQL Server settings, and prepare the Creativity table as described in its README.
3. Set `apiAddress` in `src/environments/environment.ts` to the running main API base URL without a trailing slash; the current local default is `https://localhost:7074/api`. For questions, writing review and AI sentiment also configure and start the AI service as described in the integration guide.
4. From this repository's root run:

```powershell
npm ci
npm start
```

Open `http://localhost:4200/`. The build currently does not automatically replace `environment.ts` with `environment.prod.ts`. Use HTTPS for deployed applications. Browser configuration and client-side keys are public: never put credentials or private secrets in this UI.

## Build and testing

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Karma requires Chrome. The suite includes Creativity service and authentication-interceptor tests. The build currently exceeds its 500 kB warning budget. End-to-end tests against a live backend and production deployment configuration are not yet provided.

## API contract

The UI uses `POST /api/Token/generate-token` and `/api/Creativity` endpoints, plus `/api/public-questions`, authenticated `/api/writing-assistant/review`, author-only `/api/Creativity/{id}/feedback-summary`, and `/api/creativity-recommendations` (the backend retains `/api/poetry-recommendations` as a compatibility alias). Create and update send `type`; updates also send `status`. JSON responses use `Success`, `Data`, and `Message`. The backend owns authorization and persistence. Consult its README and architecture guide for the API, AI modes, data-handling boundaries, database setup and migration limitations.

The portfolio PNG and GIF are illustrative graphics, not screenshots. They can be regenerated with `python docs\generate_portfolio.py` on Windows with Pillow installed.
