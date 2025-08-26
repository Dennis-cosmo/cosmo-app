FROM node:22-alpine AS builder

WORKDIR /app

# Install TypeScript globally for building packages
RUN npm install -g typescript

# Build-time arguments (needed for Next.js build)
ARG NEXT_PUBLIC_API_URL
ARG NODE_ENV=production
ARG DEPLOYMENT_ENV=production
ARG NEXTAUTH_SECRET
ARG NEXTAUTH_URL
ARG QUICKBOOKS_CLIENT_ID
ARG QUICKBOOKS_CLIENT_SECRET
ARG QUICKBOOKS_REDIRECT_URI

# Set environment variables for build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NODE_ENV=$NODE_ENV
ENV DEPLOYMENT_ENV=$DEPLOYMENT_ENV
ENV NEXTAUTH_SECRET=$NEXTAUTH_SECRET
ENV NEXTAUTH_URL=$NEXTAUTH_URL
ENV QUICKBOOKS_CLIENT_ID=$QUICKBOOKS_CLIENT_ID
ENV QUICKBOOKS_CLIENT_SECRET=$QUICKBOOKS_CLIENT_SECRET
ENV QUICKBOOKS_REDIRECT_URI=$QUICKBOOKS_REDIRECT_URI
ENV DOCKER_BUILD=true

# Copiamos el package.json raíz y el lockfile
COPY package.json yarn.lock ./

# Copiamos todo el código fuente del monorepo (para que detecte todos los workspaces)
COPY . .

# Instalamos todas las dependencias de los workspaces (incluyendo devDependencies para el build)
RUN yarn install --frozen-lockfile --production=false

# Construimos primero los packages dependientes
RUN yarn workspace @cosmo/shared run build
RUN yarn workspace @cosmo/ui run build

# Build específico de la app web
RUN yarn workspace @cosmo/web build

# Etapa de producción
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV DEPLOYMENT_ENV=production

# Copiamos el build generado de web
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/package.json ./apps/web/package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

# Comando de arranque - usar next start directo en producción
WORKDIR /app/apps/web
CMD ["npx", "next", "start"]
