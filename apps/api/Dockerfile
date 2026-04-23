FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages/auth/package.json packages/auth/package.json
COPY packages/calendar/package.json packages/calendar/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/database/package.json packages/database/package.json
COPY packages/pdf/package.json packages/pdf/package.json
COPY packages/storage/package.json packages/storage/package.json
COPY packages/types/package.json packages/types/package.json
COPY packages/utils/package.json packages/utils/package.json
COPY packages/validation/package.json packages/validation/package.json
COPY db/prisma/schema.prisma db/prisma/schema.prisma

RUN pnpm install --no-frozen-lockfile

COPY . .

RUN pnpm --filter @hausmeisterservice/auth build \
 && pnpm --filter @hausmeisterservice/calendar build \
 && pnpm --filter @hausmeisterservice/config build \
 && pnpm --filter @hausmeisterservice/database build \
 && pnpm --filter @hausmeisterservice/pdf build \
 && pnpm --filter @hausmeisterservice/storage build \
 && pnpm --filter @hausmeisterservice/types build \
 && pnpm --filter @hausmeisterservice/utils build \
 && pnpm --filter @hausmeisterservice/api build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/package.json ./package.json
COPY --from=base /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=base /app/tsconfig.base.json ./tsconfig.base.json
COPY --from=base /app/apps/api ./apps/api
COPY --from=base /app/packages ./packages
COPY --from=base /app/db ./db

WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/apps/api/src/main.js"]
