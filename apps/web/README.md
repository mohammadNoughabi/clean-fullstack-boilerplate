# @app/web

Next.js 16 frontend (App Router). Run it from the repository root with `npm run dev:web`, or from this folder with
`npm run dev`. Configuration is in `.env.example`: copy it to `.env.local` for local development.

With Docker, run `docker compose up --build` from the repository root. The web app is then at
http://localhost:3000 and receives its configuration from `docker-compose.yml`.

Browser requests go to `/api/*` on the same origin. The proxy route in `src/app/api/[...path]/route.ts` forwards them
to `API_SERVER_URL` (`http://api:5000` in Docker, `http://localhost:5000` locally). The session-recovery path
`/api/auth/session-refresh` is its own route and is served by this app.

The production image is built from `apps/web/Dockerfile` with the repository root as build context. `NEXT_PUBLIC_*`
values are build arguments; `API_SERVER_URL` is read at runtime.

See the root README for the architecture and deployment.