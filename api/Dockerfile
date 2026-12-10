# ---------- Etapa 1: build (compila TypeScript) ----------
FROM node:22-alpine AS build
WORKDIR /app

# Primero solo los package*.json: si no cambian, Docker reutiliza la capa de npm ci
COPY api/package*.json ./
RUN npm ci

COPY api/tsconfig.json ./
COPY api/src ./src
RUN npm run build:ts

# ---------- Etapa 2: imagen final (solo lo necesario para correr) ----------
FROM node:22-alpine
ENV NODE_ENV=production \
    FASTIFY_ADDRESS=0.0.0.0 \
    PORT=3000
WORKDIR /app

COPY api/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

# Parche temporal (issue #2): app.ts hace loadEnvFile('../../.env') y falla si no existe.
# Las variables reales llegan por entorno (Railway), este archivo queda vacío.
RUN touch /.env

USER node
EXPOSE 3000
CMD ["node_modules/.bin/fastify", "start", "-l", "info", "dist/app.js"]