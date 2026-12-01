# syntax=docker/dockerfile:1
#
# Build context: repository root (shared by every Dockerfile in this monorepo).
# Installs use --ignore-scripts: the root "prepare" hook (git hooks) is a development concern, and none of the
# runtime dependencies need install scripts.
# Only the manifests this app needs are copied first, so dependency layers stay cached until they change.

FROM node:22-alpine AS base
ENV HUSKY=0 NPM_CONFIG_UPDATE_NOTIFIER=false
WORKDIR /repo

# 1. Build dependencies (dev tools included, needed to compile TypeScript)
FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
RUN npm ci --ignore-scripts --workspace=@app/contracts --workspace=@app/api

# 2. Compile the shared contracts, then the API
FROM deps AS build
COPY packages/contracts packages/contracts
COPY apps/api apps/api
RUN npm run build -w @app/contracts && npm run build -w @app/api

# 3. Production dependencies only
FROM base AS prod-deps
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/api/package.json apps/api/
RUN npm ci --omit=dev --ignore-scripts --workspace=@app/contracts --workspace=@app/api \
 && npm cache clean --force

# 4. Runtime image: compiled JavaScript, production dependencies, non-root user
FROM node:22-alpine AS runner
ENV NODE_ENV=production PORT=5000
WORKDIR /repo
COPY --from=prod-deps --chown=node:node /repo/node_modules ./node_modules
COPY --from=prod-deps --chown=node:node /repo/package.json ./package.json
COPY --chown=node:node packages/contracts/package.json packages/contracts/package.json
COPY --from=build --chown=node:node /repo/packages/contracts/dist packages/contracts/dist
COPY --chown=node:node apps/api/package.json apps/api/package.json
COPY --from=build --chown=node:node /repo/apps/api/dist apps/api/dist
RUN mkdir -p /data/uploads && chown node:node /data/uploads
USER node
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:5000/health/live > /dev/null || exit 1
# Node receives SIGTERM from Docker; the API's process-lifecycle module closes HTTP and Mongo cleanly.
CMD ["node", "apps/api/dist/server.js"]
