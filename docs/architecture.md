# Angular UI architecture and workflows

This document describes the Angular application in this repository. The API and database are developed and deployed separately in the [backend repository](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution).

## System context

```mermaid
flowchart LR
    Browser[Browser] --> UI[Angular UI]
    UI -->|HTTP and JSON| API[ASP.NET Core API]
    API --> DB[(SQL Server)]
```

The UI is an Angular 20 standalone application. It contains public, user, and admin areas with lazy-loaded route groups. Angular services exchange JSON with the API; the backend owns authorization and persistence.

## Application structure

```mermaid
flowchart TD
    Main[main.ts] --> Config[app.config.ts]
    Config --> Router[Angular router]
    Router --> Public[Public routes: home, login, registration]
    Router --> User[User routes: dashboard and Creativity]
    Router --> Admin[Admin routes and dashboard]
    User --> Forms[Create and edit reactive forms]
    User --> List[Author list and local type filter]
    Forms --> Client[Creativity API service]
    List --> Client
    Client --> API[Backend Creativity API]
    Public --> Auth[Authentication service]
    Auth --> API
```

| Part | Responsibility |
| --- | --- |
| `src/app/Public` | Public layout, home, registration and sign-in pages. |
| `src/app/User/Creativity` | Create, edit and list the signed-in author's creative work. |
| `src/app/Admin` | Admin layout and dashboard. |
| `src/app/Services` | Authentication, Creativity HTTP requests and utilities. |
| `src/app/Models` | Client request and response types. |
| `src/app/Guards` | Client-side route checks; they do not replace backend authorization. |
| `src/environments` | Build-time browser configuration and API base URL. |

## Creativity workflow

1. A user signs in and opens `/user/creativity/new`.
2. The form collects a type, title, content, status and optional metadata or media link. The service posts to `/api/Creativity`.
3. The listing loads work from `/api/Creativity/author/{authorId}` and applies the selected type filter locally.
4. An author may open an item for editing or delete it. Update sends the required type and explicit visibility status.
5. The backend checks the authenticated author and determines which items are visible. A media URL is only a link; uploads are not implemented.

Old `/user/poetries/new`, `/view` and `/edit/:id` URLs redirect to their Creativity equivalents. Poetry remains one supported content type, not a separate feature.

## Integration and limitations

- The API base URL defaults to `http://localhost:5000/api`; set it to the running backend's address. The current build configuration does not automatically replace `environment.ts` with `environment.prod.ts`.
- The backend wraps JSON in `Success`, `Data`, and `Message`; successful delete returns HTTP 204.
- `app.config.ts` registers `apiAuthInterceptor`. It attaches a signed-in user's token only to the configured API path, excluding login, registration and refresh requests. A 401 on a token-bearing API request logs the user out. Client-side guards are not a security boundary.
- Some dashboard reports and cover-design content are illustrative. No upload, end-to-end test suite, or production deployment setup is provided.
- The Angular test suite covers Creativity service and interceptor behavior using mock HTTP; it does not exercise a live backend. The Angular build currently emits a bundle-size warning.
- Frontend environment values and client-side keys are publicly visible. Never store secrets in browser code.
