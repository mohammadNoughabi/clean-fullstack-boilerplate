# Clean Monolith

A Next.js frontend (`web`) and an Express API (`api`) in one repository. Both run as containers. All infrastructure
(MongoDB, PostgreSQL, Redis, TLS, load balancing) is provided as external services at deployment time: this
repository does not run or configure any of it. The browser talks to a single origin, and the API stays a modular
monolith.

```
   Browser
      │  http://localhost:3000   (development)
      ▼
┌─────────────┐   /api/*  (same-origin proxy route)   ┌─────────────┐
│    web      │ ────────────────────────────────────▶ │    api      │
│  Next.js    │      API_SERVER_URL=http://api:5000   │  Express    │
└─────────────┘                                       └──────┬──────┘
                                                             │ MONGO_URI / POSTGRES_URL / REDIS_URL
                                                             ▼
                                              External services (provided at deployment)
```

## Repository structure

```
apps/
  web/              Next.js 16 frontend (App Router, Tailwind, TanStack Query, React Hook Form)
  api/              Express 5 API (Clean Architecture, JWT cookies, CSRF, Mongo/Postgres/Redis adapters)
packages/
  contracts/        Shared TypeScript types and Zod rules used by both apps (@app/contracts)
docker-compose.yml  Development stack: web + api with hot reload
.env.example        Every variable the apps read, documented
```

Each app has its own production `Dockerfile` (`apps/web/Dockerfile`, `apps/api/Dockerfile`). The build context is the
repository root.

## Requirements

- Node.js 22 and npm 10 (local development without Docker)
- Docker Engine 24+ with Compose v2 (Docker development)
- Git, for the Husky pre-commit hook

## Quick start (Docker, development)

```bash
docker compose up --build
```

No `.env` file is needed: `docker-compose.yml` ships development defaults (including development-only JWT secrets).

The first start installs dependencies into a Docker volume, which takes a few minutes. Then:

| What      | Address                           |
| --------- | --------------------------------- |
| Web       | http://localhost:3000             |
| API       | http://localhost:5000             |
| API docs  | http://localhost:5000/api-docs    |
| API probe | http://localhost:5000/health/live |

Source code is mounted from the host, so changes in `apps/web`, `apps/api` and `packages/contracts` reload
automatically. (After changing `packages/contracts`, restart with `docker compose restart deps api web`, because the
contracts are compiled once at startup.)

Stop: `docker compose down`. Remove the dependency volumes too: `docker compose down -v`.

**Data in development.** Without `MONGO_URI`, the API keeps users, sessions, images and descriptions in memory, so
they are lost whenever the `api` container restarts. Uploaded file bytes are kept in the `api-uploads` volume. To keep
data, create a `.env` file next to `docker-compose.yml` with the address of an external database (see
[Configuration](#configuration)), then run `docker compose up -d`.

## Quick start (local, without Docker)

```bash
npm install                      # one install for every workspace (also installs the Husky hook)
```

Create the two app configuration files:

```bash
# apps/api/.env  (JWT secrets must be at least 32 characters, and different from each other)
PORT=5000
CORS_ORIGINS=http://localhost:3000
JWT_ACCESS_SECRET=<openssl rand -hex 48>
JWT_REFRESH_SECRET=<openssl rand -hex 48>
COOKIE_SECURE=false
# No MONGO_URI: the development server falls back to an in-memory store.
# To use an external MongoDB:  MONGO_URI=mongodb://user:password@host:27017/app?authSource=admin
```

```bash
# apps/web/.env.local
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=
API_SERVER_URL=http://localhost:5000
```

Then start both applications:

```bash
npm run dev                      # API on :5000 and web on :3000, with hot reload
```

Open http://localhost:3000. The browser calls `/api/*` on the web origin, and Next.js proxies it to the API, exactly
as in the Docker setup.

## Deployment

The repository produces two images. Everything else is supplied by your platform.

```bash
# Build context is the repository root
docker build -f apps/api/Dockerfile -t clean-monolith-api .
docker build -f apps/web/Dockerfile -t clean-monolith-web \
  --build-arg NEXT_PUBLIC_SITE_URL=https://example.com .
```

Provide at deployment time:

- **Runtime environment variables** for `api` and `web` (see [Configuration](#configuration)).
- **Database services** reachable from the `api` container: set `MONGO_URI` and/or `POSTGRES_URL`, and optionally
  `REDIS_URL`. The API refuses to start in production without a user database, and needs MongoDB for images and
  descriptions.
- **A persistent volume** mounted at `UPLOAD_DIR` (`/data/uploads` in the image) for uploaded files, or accept that
  they are lost when the container is replaced.
- **TLS and public routing** (load balancer, ingress or reverse proxy), set up by the platform. See
  [Routing and proxies](#routing-and-proxies).

In production the API requires `COOKIE_SECURE=true`, so the site must be served over HTTPS.

## Configuration

Variables are documented in `.env.example`. Two kinds exist and they behave differently:

| Kind                | Variables                                                               | When it takes effect                                         |
| ------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| Build-time (public) | `NEXT_PUBLIC_*` (build arguments of the web image)                      | Compiled into the frontend. Changing one requires a rebuild. |
| Runtime (server)    | `JWT_*`, `MONGO_URI`, `POSTGRES_URL`, `REDIS_URL`, `CORS_ORIGINS`, etc. | Read when a container starts. Change, then restart.          |

Rules that keep the system correct:

- `NEXT_PUBLIC_API_URL` stays **empty**. Frontend paths already include `/api/...`.
- `CORS_ORIGINS` (api) equals the public site origin exactly (scheme and host, no trailing slash). Browsers send an
  `Origin` header even on same-origin POSTs. In Docker development it is `http://localhost:3000`.
- `API_SERVER_URL` (web) is an internal address of the API (`http://api:5000` in Docker). It never reaches the browser.
- Secrets live only in environment variables of the running containers. No image contains them, and `.dockerignore`
  excludes `.env*`.

## Authentication

- Login sets three cookies on the public origin:
  - `access_token` (HttpOnly, 15 minutes).
  - `refresh_token` (HttpOnly, scoped to `/api/auth`, 7 days).
  - `csrf_token` (readable by JavaScript).
- Tokens are never stored in `localStorage` or `sessionStorage`.
- Every state-changing request carries `X-CSRF-Token`, which must equal the `csrf_token` cookie. The browser client
  adds it automatically.
- Refresh rotates the refresh token. Presenting an old one revokes the whole session (`REFRESH_TOKEN_REUSED`).
- Expired sessions in server-rendered pages are recovered through `/api/auth/session-refresh`, a Next.js route. This
  exact path must always be served by the web app, because the refresh cookie is only sent under `/api/auth`.
- Roles are `admin` and `regular`. A role change takes effect at the user's next login, because the role is
  carried in the signed access token.

## Routing and proxies

- The browser only talks to the web origin. Requests to `/api/*` are handled by the Next.js proxy route
  (`apps/web/src/app/api/[...path]/route.ts`), which forwards them to `API_SERVER_URL`. Cookies stay first-party and
  the API address is never exposed to the browser.
- `/api/auth/session-refresh` is a dedicated Next.js route and is not forwarded to Express.
- The proxy forwards an allowlist of request headers, including `X-Forwarded-For`. Server-side rendering also forwards
  the client's `X-Forwarded-For` chain, so rate limits apply per real user, not to the web container.
- The API trusts `TRUST_PROXY` proxy hops (default `0`). Behind a platform load balancer or ingress, set it to the
  number of proxies in front of the API, so rate limiting and logs see real client addresses. If every user gets
  `429`, this value is wrong.
- Optional optimisation at deployment: have your ingress send `/api/*` straight to the API and everything else to
  web, but keep `/api/auth/session-refresh` pointed at web.
- Redirects use relative `Location` headers. Absolute URLs would embed the container's bind address.
- Request body limits are enforced by the API (100 KB for JSON, 5 MB per upload). Set a larger limit on your
  ingress or load balancer than the API's own.
- In development the API docs are served directly by the API at `http://localhost:5000/api-docs`. They are not
  proxied through web. Keep `API_DOCS_ENABLED=false` in production.

## Database

All databases are external services, configured only through environment variables of the `api` container:

| Variable       | Service                | Used for                                                  |
| -------------- | ---------------------- | --------------------------------------------------------- |
| `MONGO_URI`    | MongoDB                | Users, images and descriptions                            |
| `POSTGRES_URL` | PostgreSQL             | Users only (images and descriptions still need MongoDB)   |
| `REDIS_URL`    | Redis                  | Refresh-session store (otherwise in memory)               |

- Each service also has a `*_REQUIRED` flag (`MONGO_REQUIRED`, `POSTGRES_REQUIRED`, `REDIS_REQUIRED`). When `true`,
  `/health/ready` returns `503` while that service is unreachable.
- Use letters and digits only in database passwords, or URL-encode them inside the connection string.
- Without any database variable, the API falls back to in-memory stores in development and refuses to start in
  production.
- Backups, replication and credentials are the responsibility of the database provider.
- `api-uploads` (Docker development) holds uploaded files. Deployments need their own persistent volume or object
  storage strategy for `UPLOAD_DIR`.

## Content: images and descriptions

Two reusable entities ship with the boilerplate. Any part of the application can use them.

- **Images** (`/api/images`): uploads of PNG, JPEG, WebP and GIF files up to 5 MB. The API reads the real format and
  dimensions from the file bytes and rejects content that does not match its declared type. Images are public to view
  (`/api/images/:id` and `/api/images/:id/file`). Only the owner or an admin can edit or delete them.
- **Descriptions** (`/api/descriptions/:targetType/:targetId`): rich text attached to any resource by type and id.
  Rich text is stored as Tiptap JSON and validated against the shared contract in `packages/contracts`, which
  allows a fixed set of blocks and marks and only safe link protocols. Each description also stores plain text for
  search and metadata. Anyone can read a description, and only its author or an admin can replace or delete it.

Frontend:

- The Tiptap editor (`features/descriptions/presentation/components/rich-text-editor.tsx`) uses the same extension
  list as the server renderer (`features/descriptions/domain/extensions.ts`), so editing and publishing match.
- Descriptions are rendered on the server to plain HTML, with no client JavaScript for visitors, so search engines
  index the text. Editing code loads only for people allowed to edit.
- `/images` is the image library (upload and gallery). `/images/[id]` is a public image page with its description,
  JSON-LD `ImageObject`, and Open Graph metadata.

Reusing the pattern for another resource:

1. Show the description on that resource's page with `<DescriptionView doc={...} />` (server) and
   `<DescriptionSection target={{ targetType: 'product', targetId: id }} ... />` (client, for editors).
2. Use a new `targetType` slug. Nothing in the API needs to change; the slug is validated by the contract.

Storage: images and descriptions are stored in MongoDB, so production needs `MONGO_URI`. File bytes live in the
directory set by `UPLOAD_DIR` (the `api-uploads` volume in Docker development).

## Commands

| Task               | Command                                                           |
| ------------------ | ----------------------------------------------------------------- |
| Install everything | `npm install`                                                     |
| Dev servers (both) | `npm run dev`                                                     |
| Dev servers (one)  | `npm run dev:web` · `npm run dev:api`                             |
| Production builds  | `npm run build` (contracts → api → web)                           |
| Typecheck          | `npm run typecheck`                                               |
| Lint               | `npm run lint` · fix with `npm run lint:fix`                      |
| Format             | `npm run format` · verify with `npm run format:check`             |
| Tests              | `npm test` · `npm run test:coverage`                              |
| End-to-end (web)   | `npm run test:e2e` (first run: `npx playwright install chromium`) |
| Docker development | `docker compose up --build`                                       |
| Logs               | `docker compose logs -f api` (or `web`)                           |
| Status             | `docker compose ps`                                               |
| Stop               | `docker compose down`                                             |

## Quality gates

- **Pre-commit (Husky + lint-staged):** staged TypeScript is linted (`eslint --fix`) and formatted; staged JSON,
  CSS, Markdown and YAML are formatted. Commits fail when a lint rule fails.
- **Before deploying:** `npm run typecheck && npm run lint && npm run format:check && npm test && npm run build`.

## Troubleshooting

| Symptom                                                    | Likely cause and fix                                                                                              |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `web` never starts, `deps` shows an error                  | Dependency install failed. Check `docker compose logs deps`, then retry with `docker compose down -v` and `up`.   |
| `web` waits forever                                        | It starts only after `api` is healthy. Check `docker compose logs api`.                                           |
| `web` build fails with "NEXT_PUBLIC_SITE_URL is required"  | The `NEXT_PUBLIC_SITE_URL` build argument is missing from the production image build.                             |
| Login returns 403 `Origin is not allowed`                  | `CORS_ORIGINS` does not match the address you use in the browser (`http://localhost:3000` in Docker development). |
| Login succeeds but the user is logged out on the next page | Cookies are Secure: the site is not served over HTTPS, or `COOKIE_SECURE` is wrong for the environment.           |
| Every user gets 429                                        | `TRUST_PROXY` does not match the number of proxies in front of the API, so all requests share one address.        |
| Users or images disappear after a restart                  | No `MONGO_URI`/`POSTGRES_URL` is set, so the API uses in-memory stores. Configure an external database.           |
| `api` never becomes healthy in production                  | `docker logs` of the api container. Usually a bad `MONGO_URI`, or a password with special characters in it.       |
| 502 `UPSTREAM_UNAVAILABLE` from `/api/*`                   | `web` cannot reach `API_SERVER_URL`. Check that the API is running and the address is correct.                    |
| File changes are not picked up in Docker                   | Polling is enabled for web (`WATCHPACK_POLLING`). For the API, restart it: `docker compose restart api`.          |

## Known limits (backend features not implemented)

These are in the frontend's scope but have no backend endpoints, so they are not wired:

- Forgot-password and reset-password.
- Profile editing and avatar upload.
- Creating an admin account through the API (see below).

### Creating the first admin

The API has no endpoint for creating admins, on purpose. Register a normal account through the website, then promote
it directly in the database. With MongoDB, from any client that can reach it:

```js
db.users.updateOne({ email: 'you@example.com' }, { $set: { role: 'admin' } });
```

Use the email exactly as registered (lowercase). The role is part of the access token, so the account must log out
and log in again before admin pages work.

The API's documentation UI (`/api-docs`) is on in development and off in production (`API_DOCS_ENABLED=false`).