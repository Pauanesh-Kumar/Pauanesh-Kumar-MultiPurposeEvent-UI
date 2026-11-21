# App.Presentation - Angular UI

An Angular 20 client for the [Multi-Purpose Event backend](https://github.com/Pauanesh-Kumar/MultiPurposeEventSolution). This is a separate application and Git repository; it communicates with the ASP.NET Core API over HTTP. The backend repository does not contain this UI.

## Features and current scope

- User registration and sign-in against the backend authentication endpoints.
- Authenticated authors can create, list, filter, edit and delete creative work. Types are Poetry, Story, Song, VisualArt, Photography and Other; status is Public, Private or Draft.
- The API enforces ownership and visibility. An optional media URL is a link; media uploading is not implemented.
- The UI has public, user and admin areas. Some dashboard/report and cover-design content is illustrative; those workflows are not complete.
- Old `/user/poetries/...` links redirect to `/user/creativity/...`. Some internal component, model and service names retain the earlier Poetry naming.

## Project structure

```text
src/app/
  Public/          Home, sign-in and registration pages
  User/            Author dashboard and creative-work screens
  Admin/           Admin layout and dashboard
  Services/        Authentication, Creativity API and utilities
  Models/          API request and response types
  Guards/          Route guards
  Interceptors/    HTTP interceptor
src/environments/  Client-side API configuration
```

## Local setup

Install a Node.js version supported by Angular 20 and npm. Start the backend separately; follow its README to configure JWT and SQL Server and prepare the Creativity table. In `src/environments/environment.ts`, set `apiAddress` to the backend API base URL without a trailing slash; the default is `http://localhost:5000/api`. Match the URL and port to the running backend.

```powershell
npm ci
npm start
```

Open `http://localhost:4200/`. For a production build, configure the actual deployment environment and HTTPS endpoint. The current Angular build configuration does not automatically replace `environment.ts` with `environment.prod.ts`.

Browser-delivered environment values are public, not a secret store. The existing client-side encryption key is a placeholder and cannot protect secrets; do not put credentials or private keys in the UI.

## Build and tests

```powershell
npm run build
npm test -- --watch=false
```

Karma requires a compatible Chrome installation. The Creativity service tests pass in Chrome Headless; the full suite currently has failing older component/service tests because their test setup does not provide zoneless change detection. The existing bundle exceeds the 500 kB warning budget. End-to-end tests and production deployment configuration are not provided.

## Backend integration

The UI uses `POST /api/Token/generate-token` and `/api/Creativity` endpoints. Create and update send the creativity `type`; updates also send `status`. The backend wraps JSON in `Success`, `Data`, and `Message`. See the backend README for endpoint details, database setup, migration limitations and security requirements.
