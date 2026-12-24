FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS base
WORKDIR /app
RUN npm install --global pnpm@12.18.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/shared/package.json packages/shared/

FROM base AS web
RUN pnpm install --frozen-lockfile --filter @repo/web...
COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api/src apps/api/src
COPY apps/web apps/web
RUN pnpm --filter @repo/web build

FROM base AS deps
RUN pnpm install --frozen-lockfile --prod --filter @repo/api...

FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS runtime
RUN apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app ./
COPY packages packages
COPY apps/api/migrations apps/api/migrations
COPY apps/api/src apps/api/src
COPY --from=web /app/apps/web/dist apps/web/dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=5 \
  CMD wget -q -T 2 -O /dev/null "http://127.0.0.1:${PORT:-3000}/healthz" || exit 1
CMD ["node", "--import", "./apps/api/src/instrumentation.ts", "apps/api/src/index.ts"]
