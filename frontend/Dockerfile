FROM node:22-alpine AS build

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY app/ ./app/
COPY next.config.ts tsconfig.json ./

# The browser calls the reverse proxy at the same origin.
ENV NEXT_PUBLIC_API_URL=/api \
    NEXT_PUBLIC_REVIEW_PREVIEW=false
RUN npm run typecheck && npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out/ /usr/share/nginx/html/

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=5 \
    CMD wget -q -T 4 -O /dev/null http://127.0.0.1:8080/api/health || exit 1
