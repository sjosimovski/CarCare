# Gateway = official nginx + our reverse-proxy config. Nothing to compile, so
# a single stage is enough.
#
# "nginx-unprivileged" runs nginx as a NON-ROOT user. Ports below 1024 need
# root, so it listens on 8080 (compose.yaml maps the host port to 8080).
FROM nginxinc/nginx-unprivileged:1.27-alpine

# Replace nginx's default site with our reverse-proxy rules.
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

# /healthz is answered by the gateway itself (see nginx.conf), so this checks
# the gateway alone, not the services behind it.
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz > /dev/null || exit 1
