FROM node:22-alpine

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

# Puerto para Next.js
EXPOSE 3000

# Directorio de trabajo para el frontend
WORKDIR /app/apps/web

# Comando de desarrollo con hot reload
CMD ["yarn", "dev"] 