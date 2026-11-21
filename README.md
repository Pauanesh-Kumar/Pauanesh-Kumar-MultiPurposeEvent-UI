# Multi-Purpose Event - Angular UI

An Angular 20 frontend for account access and a type-aware creative-work workspace. The UI and the ASP.NET Core API are independent applications with separate repositories and deployment lifecycles.

**Repositories:** [Angular UI](https://github.com/Pauanesh-Kumar/Pauanesh-Kumar-MultiPurposeEvent-UI) | [Backend API](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution)

![Angular UI portfolio overview](docs/angular-portfolio.png)

[Animated portfolio GIF](docs/angular-portfolio.gif) | [Architecture and workflow documentation](docs/architecture.md)

## What the UI does

- Provides public home, registration and sign-in screens, plus separate user and admin areas.
- Provides create, list, edit and delete screens for creative work, with local filtering by type.
- Supports Poetry, Story, Song, VisualArt, Photography and Other, independently of Public, Private or Draft status.
- Sends optional metadata and a media URL to the API. A URL is a link, not a file upload.
- Preserves old `/user/poetries/...` URLs as redirects to `/user/creativity/...`.

**Integration status:** The HTTP interceptor that adds an access token exists but is not registered in the current app configuration. Authenticated Creativity operations therefore require further integration before they work end to end. Backend authorization remains the authoritative boundary. Some dashboard reports and cover-design content are illustrative, not completed features.

## Architecture

```mermaid
flowchart LR
    Browser[Browser] --> UI[Angular UI: routes, forms, services]
    UI -->|HTTP and JSON| API[ASP.NET Core API]
    API --> DB[(SQL Server)]
```

See [architecture and workflows](docs/architecture.md) for route groups, components, business flow, and integration limitations.

## Technology and structure

| Area | Technology |
| --- | --- |
| UI | Angular 20 standalone components, TypeScript, reactive forms, RxJS |
| Styling | Bootstrap and SCSS |
| Backend integration | Angular HttpClient and an independent ASP.NET Core API |
| Tests | Jasmine, Karma and Chrome |

```text
src/app/
  Public/              Home, sign-in and registration
  User/Creativity/     Create, edit and list creative work
  Admin/               Admin layout and dashboard
  Services/            Authentication and Creativity API clients
  Models/              Request and response types
  Guards/              Client route checks
  Interceptors/        HTTP interceptor (not currently registered)
src/environments/      Browser-side API configuration
docs/                  Architecture and portfolio visuals
```

## Run locally

1. Install a Node.js version supported by Angular 20 and npm.
2. Start the [backend](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution) separately, configure its JWT and SQL Server settings, and prepare the Creativity table as described in its README.
3. Set `apiAddress` in `src/environments/environment.ts` to the running API base URL without a trailing slash; the default is `http://localhost:5000/api`.
4. From this repository's root run:

```powershell
npm ci
npm start
```

Open `http://localhost:4200/`. The build currently does not automatically replace `environment.ts` with `environment.prod.ts`. Use HTTPS for deployed applications. Browser configuration and client-side keys are public: never put credentials or private secrets in this UI.

## Build and testing

```powershell
npm run build
npm test -- --watch=false --browsers=ChromeHeadless --include=src/app/Services/creativity-api.service.spec.ts
npm test -- --watch=false --browsers=ChromeHeadless
```

Karma requires Chrome. The targeted Creativity service tests pass; the full suite has older component/service tests requiring zoneless TestBed configuration. The build currently exceeds its 500 kB warning budget. End-to-end tests and production deployment configuration are not yet provided.

## API contract

The UI uses `POST /api/Token/generate-token` and `/api/Creativity` endpoints. Create and update send `type`; updates also send `status`. JSON responses use `Success`, `Data`, and `Message`. The backend owns authorization and persistence. Consult its README for endpoint details, database setup and migration limitations.

The portfolio PNG and GIF are illustrative graphics, not screenshots. They can be regenerated with `python docs\generate_portfolio.py` on Windows with Pillow installed.
