# CLOCK Lab build of Open Jellykit: static export served by nginx.
#   podman build -t localhost/openjellykit:latest .
#   podman run --rm -p 127.0.0.1:8086:8080 localhost/openjellykit:latest
# TLS is Caddy's job on serviceuser (:3106); nginx here speaks plain HTTP on 8080.
# Analytics and error reporting are compiled out of non-Vercel builds (see .env.example).

FROM docker.io/library/node:24-alpine AS build
RUN apk add --no-cache git && corepack enable
WORKDIR /src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY vendor ./vendor
RUN pnpm install --frozen-lockfile
COPY . .
ARG SITE_URL=https://10.0.68.215:3106
ENV NEXT_PUBLIC_SITE_URL=${SITE_URL} \
    NEXT_PUBLIC_ALLOW_INDEXING=false \
    NEXT_PUBLIC_ANALYTICS=false \
    NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

FROM docker.io/library/nginx:1.29-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /src/out /usr/share/nginx/html
EXPOSE 8080
