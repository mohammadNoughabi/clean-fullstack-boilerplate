# syntax=docker/dockerfile:1
#
# Build context: repository root. Output: Next.js standalone server at apps/web/server.js.
#
# BUILD-TIME values (NEXT_PUBLIC_*) are inlined into the JavaScript bundle and passed as build arguments.
# They are public by definition and must never contain secrets.
# RUNTIME values (API_SERVER_URL) are read when the container starts.

FROM node:22-alpine AS base
ENV HUSKY=0 NPM_CONFIG_UPDATE_NOTIFIER=false NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo

# 1. Dependencies
FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/
COPY apps/web/package.json apps/web/
RUN npm ci --ignore-scripts --workspace=@app/contracts --workspace=@app/web

# 2. Build
FROM deps AS builder
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL=""
ARG NEXT_PUBLIC_SITE_NAME="Next Clean Boilerplate"
ARG NEXT_PUBLIC_DEFAULT_LOCALE="en"
ARG NEXT_PUBLIC_IMAGE_DOMAIN=""
ARG NEXT_PUBLIC_DEFAULT_OG_IMAGE="/og-default.png"
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_SITE_NAME=${NEXT_PUBLIC_SITE_NAME} \
    NEXT_PUBLIC_DEFAULT_LOCALE=${NEXT_PUBLIC_DEFAULT_LOCALE} \
    NEXT_PUBLIC_IMAGE_DOMAIN=${NEXT_PUBLIC_IMAGE_DOMAIN} \
    NEXT_PUBLIC_DEFAULT_OG_IMAGE=${NEXT_PUBLIC_DEFAULT_OG_IMAGE} \
    NEXT_OUTPUT=standalone
COPY packages/contracts packages/contracts
COPY apps/web apps/web
RUN if [ -z "$NEXT_PUBLIC_SITE_URL" ]; then echo "Build argument NEXT_PUBLIC_SITE_URL is required" >&2; exit 1; fi \
 && npm run build -w @app/contracts \
 && npm run build -w @app/web

# 3. Runtime: standalone server only
FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /repo/apps/web/public ./apps/web/public
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health > /dev/null || exit 1
CMD ["node", "apps/web/server.js"]
