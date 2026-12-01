# @app/api

Express 5 API with Clean Architecture. Run it from the repository root with `npm run dev:api`, or from this folder
with `npm run dev`. Configuration is in `.env.example`: copy it to `.env` for local development. With Docker, run
`docker compose up --build` from the repository root; the API is then at http://localhost:5000.

The API runs without a database in development (in-memory store, lost on restart). Databases are external services
configured through `MONGO_URI`, `POSTGRES_URL` and `REDIS_URL`. Production requires `MONGO_URI` or `POSTGRES_URL`, and
MongoDB for images and descriptions.

Routes: `/api/auth/*`, `/api/users/*`, `/api/uploads/*`, and health probes at `/health/live` and `/health/ready`. API
documentation is served at `/api-docs` when `API_DOCS_ENABLED=true` (the default in development).

The production image is built from `apps/api/Dockerfile` with the repository root as build context.

See the root README for authentication, configuration and deployment.