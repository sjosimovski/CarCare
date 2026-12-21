# =============================================================================
#  Dockerfile for the web frontend: a MULTI-STAGE build.
#    Stage 1 (build): install deps + compile the React app with Vite.
#    Stage 2 (serve): copy ONLY the built static files into a tiny nginx image.
#  The final image contains no Node.js and no source, just HTML/CSS/JS.
#
#  Build context is the repo root (npm workspaces needs every manifest, and the
#  app imports the shared package by source).
# =============================================================================

# ---- Stage 1: build ----
FROM node:20-alpine AS build
WORKDIR /app

# The API base URL must be known at build time (Vite inlines it into the bundle).
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

# Manifests first, so `npm ci` stays cached while only the code changes.
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY services/auth-service/package.json services/auth-service/
COPY services/core-service/package.json services/core-service/
COPY web/package.json web/
RUN npm ci

COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY web web

WORKDIR /app/web
RUN npm run build   # outputs to /app/web/dist

# ---- Stage 2: serve ----
# "nginx-unprivileged" = official nginx that runs as a NON-ROOT user. Because
# ports below 1024 need root, it listens on 8080 instead of 80.
FROM nginxinc/nginx-unprivileged:1.27-alpine
# SPA routing config (unknown paths → index.html so React Router handles them).
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
# The compiled static site.
COPY --from=build /app/web/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/ > /dev/null || exit 1
