# ---------- Etapa 1: build (compila TypeScript) ----------
FROM node:26-alpine AS build
WORKDIR /app

# Primero solo los package*.json: si no cambian, Docker reutiliza la capa de npm ci
COPY api/package*.json ./
RUN npm ci

COPY api/tsconfig.json ./
COPY api/src ./src
RUN npm run build:ts

# ---------- Etapa 2: imagen final (solo lo necesario para correr) ----------
FROM node:26-alpine
ENV NODE_ENV=production \
    FASTIFY_ADDRESS=0.0.0.0 \
    PORT=3000
WORKDIR /app

COPY api/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

# Migraciones de base (opt-in, ver infra/README.md). El pre-deploy de Railway
# ejecuta "node infra/migrate.mjs": si database/migrations/ no tiene .sql, no hace nada.
COPY infra/migrate.mjs ./infra/migrate.mjs
COPY database/migrations ./database/migrations

USER node
EXPOSE 3000
CMD ["node_modules/.bin/fastify", "start", "-l", "info", "dist/app.js"]