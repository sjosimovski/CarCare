# =============================================================================
#  Dockerfile for core-service: a MULTI-STAGE build.
#
#  Stage 1 "build"   (big, ~1 GB): all tools, installs every package, generates
#                    the Prisma client and bundles the app into ONE .mjs file.
#                    compose.yaml ALSO reuses this stage as the one-shot
#                    "core-migrate" container (creates tables + demo data).
#  Stage 2 "runtime" (small, ~190 MB): plain Alpine + the node program + the
#                    bundle + the Prisma client. Runs as a NON-ROOT user and
#                    has a HEALTHCHECK.
#
#  Build context = repository ROOT (npm workspaces need the root lock file and
#  the shared package).
# =============================================================================

# ---------------------------------------------------------------------------
#  Stage 1: build
# ---------------------------------------------------------------------------
FROM node:20-alpine AS build
WORKDIR /app

# Prisma's engines need OpenSSL, which Alpine does not include by default.
RUN apk add --no-cache openssl

# 1) Copy ONLY the package manifests first, then install.
#    Docker caches each step ("layer"): as long as these files don't change,
#    the slow `npm ci` is skipped on the next build even if the code changed.
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY services/auth-service/package.json services/auth-service/
COPY services/core-service/package.json services/core-service/
COPY web/package.json web/
RUN npm ci

# 2) Now copy the source code this service needs.
COPY tsconfig.base.json ./
COPY scripts scripts
COPY packages/shared packages/shared
COPY services/core-service services/core-service

# 3) Generate the Prisma client (for Linux/Alpine) and bundle the app.
WORKDIR /app/services/core-service
RUN npx prisma generate && node /app/scripts/bundle-service.mjs .

# Used only when this stage runs as the "core-migrate" container:
# create/update the tables, load the demo data, then exit.
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm run db:seed"]

# ---------------------------------------------------------------------------
#  Stage 2: runtime (the image that actually runs the API)
#
#  We start from PLAIN Alpine (~8 MB), not node:20-alpine, and copy in only the
#  `node` program. node:20-alpine also ships npm, yarn and corepack (~23 MB)
#  that a running API never uses. Deleting them later would NOT shrink the
#  image (each Docker layer only adds), so we simply never put them in.
#  Alpine 3.23 = the same version node:20-alpine is built on.
# ---------------------------------------------------------------------------
FROM alpine:3.23 AS runtime

# libstdc++/libgcc: needed by the node binary. openssl: needed by Prisma.
RUN apk add --no-cache libstdc++ libgcc openssl \
 && addgroup -g 1000 node \
 && adduser -u 1000 -G node -s /bin/sh -D node

COPY --from=build /usr/local/bin/node /usr/local/bin/node

WORKDIR /app
ENV NODE_ENV=production

# Image version, returned by /health. Set at build time:
#   docker build --build-arg APP_VERSION=v2 ...
ARG APP_VERSION=v1
ENV APP_VERSION=$APP_VERSION

# Only the finished output from stage 1: server.mjs + generated/prisma.
# The files stay owned by root, so the app (running as "node") can read them
# but cannot change its own code.
COPY --from=build /app/services/core-service/dist ./

# Security: never run as root. "node" is the normal user created above.
USER node

EXPOSE 4002

# Docker calls /health every 10 s and marks the container healthy/unhealthy.
# (wget is built into Alpine, so no extra tool is needed.)
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${CORE_SERVICE_PORT:-4002}/health" > /dev/null || exit 1

CMD ["node", "server.mjs"]
