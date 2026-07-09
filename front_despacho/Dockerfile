# ---------- Etapa 1: Build ----------
FROM node:20-alpine AS build
WORKDIR /app

# Copiamos primero los archivos de dependencias para aprovechar la cache
COPY package.json package-lock.json ./
RUN npm ci

# Copiamos el resto del código y generamos el build de producción
# (usa automáticamente las variables definidas en .env.production)
COPY . .
RUN npm run build

# ---------- Etapa 2: Runtime ----------
FROM nginx:1.27-alpine

# Configuración propia de Nginx (soporte SPA con React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiamos solo el resultado del build (carpeta dist) desde la etapa anterior
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
