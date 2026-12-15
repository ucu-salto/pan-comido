# ============================================================================
#  Dockerfile · Frontend de Pan Comido (Angular 22 + Ionic 9)
#  Se construye con frontend/ como raíz:  railway up frontend --path-as-root
# ============================================================================

# ---------- Etapa 1: build de Angular ----------
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production

# ---------- Etapa 2: nginx sin root sirviendo los estáticos ----------
FROM nginxinc/nginx-unprivileged:alpine

# Seguridad (Trivy): actualizar Alpine a sus versiones parcheadas
USER root
RUN apk upgrade --no-cache
USER 101

# Railway define PORT; API_UPSTREAM se configura en las variables del servicio
ENV PORT=8080 \
    API_UPSTREAM=http://pan-comido.railway.internal:3000

# La imagen de nginx reemplaza ${PORT} y ${API_UPSTREAM} al arrancar
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/www /usr/share/nginx/html

EXPOSE 8080
