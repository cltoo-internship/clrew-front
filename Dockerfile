FROM oven/bun:1 AS base
WORKDIR /app

# 의존성
FROM base AS deps
COPY package.json bun.lockb* ./
RUN bun install --frozen-lockfile || bun install

# 빌드. API 타입은 빌드 시점에 백엔드가 없으면 placeholder 로 대체된다 (lib/generate-api-types.mjs)
FROM base AS builder
ARG NEXT_PUBLIC_APP_URL=http://localhost:3000
ARG NEXT_PUBLIC_API_URL=http://localhost:8080
ARG NEXT_PUBLIC_SWAGGER_ENDPOINT=/v3/api-docs
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL} \
    NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_SWAGGER_ENDPOINT=${NEXT_PUBLIC_SWAGGER_ENDPOINT}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

# 실행
FROM base AS runner
ENV NODE_ENV=production
COPY --from=builder /app/ /app/
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
USER nextjs
EXPOSE 3000
CMD ["bun", "run", "start"]
