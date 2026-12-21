# =============================================================================
#  Dockerfile for auth-service: a MULTI-STAGE build.
#  (Same structure as services/core-service/Dockerfile; see that file for the
#  longer explanations.)
#
#  Stage 1 "build"   : all tools; generates the Prisma client and bundles the
#                      app into one .mjs file. Also reused by compose.yaml as
#                      the one-shot "auth-migrate" container.
#  Stage 2 "runtime" : small image, non-root user, HEALTHCHECK.
# =============================================================================

# ---------------------------------------------------------------------------
#  Stage 1: build
# ---------------------------------------------------------------------------
FROM node:20-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl

# Manifests first, so `npm ci` stays cached while only the code changes.
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY services/auth-service/package.json services/auth-service/
COPY services/core-service/package.json services/core-service/
COPY web/package.json web/
RUN npm ci

COPY tsconfig.base.json ./
COPY scripts scripts
COPY packages/shared packages/shared
COPY services/auth-service services/auth-service

WORKDIR /app/services/auth-service
RUN npx prisma generate && node /app/scripts/bundle-service.mjs .

# "auth-migrate" container: create/update the tables, seed the demo user, exit.
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm run db:seed"]

# ---------------------------------------------------------------------------
#  Stage 2: runtime
# ---------------------------------------------------------------------------
# Plain Alpine + only the `node` program copied from stage 1 (no npm/yarn),
# with a normal "node" user created for running the app.
FROM alpine:3.23 AS runtime

RUN apk add --no-cache libstdc++ libgcc openssl \
 && addgroup -g 1000 node \
 && adduser -u 1000 -G node -s /bin/sh -D node

COPY --from=build /usr/local/bin/node /usr/local/bin/node

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/services/auth-service/dist ./

USER node

EXPOSE 4001

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${AUTH_SERVICE_PORT:-4001}/health" > /dev/null || exit 1

CMD ["node", "server.mjs"]
