# Etapa de build
FROM node:22-alpine AS builder

WORKDIR /app

# Install TypeScript globally for building packages
RUN npm install -g typescript

# Copiamos primero los archivos de config al root
COPY package.json yarn.lock babel.config.js ./

# Copiamos el resto del código fuente del monorepo (apps, packages, etc)
COPY . .

# Instalamos todas las dependencias con workspaces habilitados
RUN yarn install --frozen-lockfile

# Construimos primero los packages dependientes
RUN yarn workspace @cosmo/shared run build
RUN yarn workspace @cosmo/database run build

# Ejecutamos el build de la API desde el root
RUN yarn workspace @cosmo/api run build

# Etapa de producción
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

# Copiamos el build de la API
COPY --from=builder /app/apps/api/dist ./apps/api/dist

# Copiamos el package.json del workspace de API
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

# Copiamos los packages también (shared, database, etc)
COPY --from=builder /app/packages ./packages

# Copiamos node_modules completo (instalado en builder)
COPY --from=builder /app/node_modules ./node_modules

# Copiamos package.json raíz para workspace resolution
COPY --from=builder /app/package.json ./package.json

EXPOSE 4000

# Comando de arranque - usar node directo en el dist de la API
WORKDIR /app/apps/api
CMD ["node", "dist/apps/api/src/main.js"]
