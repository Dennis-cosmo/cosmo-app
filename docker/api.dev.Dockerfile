FROM node:22-alpine

# Instalar postgresql-client para pg_isready
RUN apk add --no-cache postgresql-client

WORKDIR /app

# Copiar archivos de configuración del monorepo
COPY package.json yarn.lock ./

# Copiar todos los package.json de workspaces para que yarn resuelva dependencias
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/shared/package.json ./packages/shared/package.json
COPY packages/database/package.json ./packages/database/package.json
COPY packages/ui/package.json ./packages/ui/package.json
COPY packages/connectors/package.json ./packages/connectors/package.json

# Crear directorios vacíos para los workspaces (yarn los necesita)
RUN mkdir -p apps/api/src apps/web/src packages/shared/src packages/database/src packages/ui/src packages/connectors/src

# Instalar todas las dependencias del monorepo
RUN yarn install --frozen-lockfile

# Copiar todo el código fuente después de instalar dependencias
COPY . .

# Puerto para NestJS
EXPOSE 4000

# Directorio de trabajo para el API
WORKDIR /app/apps/api

# Comando de inicio simple que espera PostgreSQL y ejecuta migraciones
CMD sh -c "echo '🔄 Esperando PostgreSQL...' && until pg_isready -h \$DATABASE_HOST -p \$DATABASE_PORT -U \$DATABASE_USER; do sleep 2; done && echo '✅ PostgreSQL listo' && echo '🔄 Ejecutando migraciones...' && cd /app && yarn db:build && yarn db:migrate && echo '✅ Migraciones completadas' && echo '🚀 Iniciando servidor...' && cd /app/apps/api && yarn dev"