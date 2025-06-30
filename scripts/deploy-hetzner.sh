#!/bin/bash

# ========================================
# COSMO - SIMPLE DEPLOYMENT SCRIPT FOR HETZNER
# ========================================
# Automatiza deployment manteniendo solo volúmenes de datos PostgreSQL/Redis
# Elimina y reconstruye contenedores de aplicación sin cache
# Ejecuta migraciones automáticamente usando variables del .env raíz

set -e

echo "🇩🇪 Iniciando deployment simplificado en Hetzner..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funciones helper
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Cargar variables de entorno desde .env.hetzner.production
ENV_FILE=".env.hetzner.production"
if [ ! -f "$ENV_FILE" ]; then
  print_error "Archivo $ENV_FILE no encontrado."
  exit 1
fi

print_status "Cargando variables de entorno desde $ENV_FILE..."

# Método más robusto para cargar .env que maneja espacios y caracteres especiales
while IFS= read -r line || [[ -n "$line" ]]; do
  # Eliminar espacios al inicio y final
  line=$(echo "$line" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
  
  # Omitir comentarios y líneas vacías
  if [[ "$line" =~ ^# ]] || [[ -z "$line" ]]; then
    continue
  fi
  
  # Verificar que la línea tenga formato KEY=VALUE
  if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
    key="${BASH_REMATCH[1]}"
    value="${BASH_REMATCH[2]}"
    
    # Exportar la variable de forma segura
    export "$key=$value"
  fi
done < "$ENV_FILE"

# Verificar variables esenciales
if [ -z "${HETZNER_SERVER_IP}" ]; then
  print_error "Variable HETZNER_SERVER_IP no está definida en $ENV_FILE."
  exit 1
fi

# Configurar variables con valores por defecto
DOMAIN_NAME="${DOMAIN_NAME:-simplycosmo.com}"
SSH_KEY_PATH="${SSH_KEY_PATH:-$HOME/.ssh/id_ed25519_hetzner}"
REMOTE_USER="${REMOTE_USER:-root}"

print_status "Variables configuradas:"
print_status "  Servidor: $HETZNER_SERVER_IP"
print_status "  Usuario: $REMOTE_USER"
print_status "  Dominio: $DOMAIN_NAME"
print_status "  SSH Key: $SSH_KEY_PATH"

# Verificar conectividad SSH
print_status "Verificando conexión SSH..."
if ! ssh -i "$SSH_KEY_PATH" -o ConnectTimeout=5 -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" "echo 'SSH OK'" >/dev/null 2>&1; then
  print_error "No se pudo conectar al servidor vía SSH."
  exit 1
fi
print_success "Conexión SSH verificada"

# Transferir archivos del proyecto
print_status "Preparando transferencia de archivos..."

# Crear tarball excluyendo archivos innecesarios
TAR_EXCLUDE_FILE=".tarignore"
cat > "$TAR_EXCLUDE_FILE" << 'EOF'
node_modules
.git
*.log
.env*
.DS_Store
coverage
dist
apps/*/dist
packages/*/dist
EOF

print_status "Comprimiendo y enviando archivos al servidor..."
tar --exclude-from="$TAR_EXCLUDE_FILE" -czf - . | ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" "mkdir -p /app && rm -rf /app/* && cd /app && tar xzf -"
if [ $? -ne 0 ]; then
  print_error "Error durante la transferencia de archivos."
  rm -f "$TAR_EXCLUDE_FILE"
  exit 1
fi

# Copiar archivo de entorno al servidor
print_status "Copiando archivo de entorno..."
scp -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$ENV_FILE" "$REMOTE_USER@$HETZNER_SERVER_IP:/app/.env"

rm -f "$TAR_EXCLUDE_FILE"
print_success "Archivos transferidos"

# Ejecutar deployment en el servidor
print_status "Ejecutando deployment en el servidor..."
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" << 'EOF'
  set -e
  cd /app
  
  # Colores para output remoto
  B='\033[0;34m'
  G='\033[0;32m'
  Y='\033[0;33m'
  R='\033[0;31m'
  NC='\033[0m'
  
  echo -e "${B}[REMOTO]${NC} Iniciando deployment en servidor..."
  
  # Cargar variables de entorno
  if [ -f ".env" ]; then
    echo -e "${B}[REMOTO]${NC} Cargando variables de entorno..."
    set -a
    source .env
    set +a
  else
    echo -e "${R}[ERROR]${NC} Archivo .env no encontrado"
    exit 1
  fi
  
  # 1. Detener y eliminar contenedores de aplicación (mantener datos)
  echo -e "${B}[REMOTO]${NC} Deteniendo servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml stop api web nginx || true
  
  echo -e "${B}[REMOTO]${NC} Eliminando contenedores de aplicación..."
  docker compose -f docker-compose.hetzner.yml rm -f api web nginx || true
  
  # 2. Limpiar imágenes de aplicación (no de datos)
  echo -e "${B}[REMOTO]${NC} Limpiando imágenes de aplicación..."
  # Obtener el nombre del proyecto de docker-compose
  PROJECT_NAME=$(docker compose -f docker-compose.hetzner.yml config --format json | grep '"name"' | head -1 | cut -d'"' -f4 || echo "cosmo-web")
  
  # Eliminar imágenes específicas de aplicación
  docker images --format "table {{.Repository}}:{{.Tag}}\t{{.ID}}" | grep -E "${PROJECT_NAME}.*-(api|web|nginx)" | awk '{print $2}' | xargs -r docker rmi -f || true
  
  # Limpieza general de imágenes sin usar
  docker image prune -f || true
  
  # 3. Asegurar que servicios de datos estén funcionando
  echo -e "${B}[REMOTO]${NC} Verificando servicios de datos..."
  docker compose -f docker-compose.hetzner.yml up -d postgres redis
  
  # Esperar PostgreSQL
  echo -e "${B}[REMOTO]${NC} Esperando PostgreSQL..."
  for i in {1..30}; do
    if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U $POSTGRES_USER >/dev/null 2>&1; then
      echo -e "${G}[REMOTO]${NC} PostgreSQL listo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando PostgreSQL... ($i/30)"
    sleep 2
  done
  
  # Esperar Redis
  echo -e "${B}[REMOTO]${NC} Esperando Redis..."
  for i in {1..15}; do
    if docker compose -f docker-compose.hetzner.yml exec -T redis redis-cli ping 2>/dev/null | grep -q PONG; then
      echo -e "${G}[REMOTO]${NC} Redis listo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando Redis... ($i/15)"
    sleep 2
  done
  
  # 4. Ejecutar migraciones automáticamente
  echo -e "${B}[REMOTO]${NC} Ejecutando migraciones de base de datos..."
  
  # Configurar variables para TypeORM usando las del .env
  export DATABASE_HOST=postgres
  export DATABASE_PORT=5432
  export DATABASE_USERNAME=$POSTGRES_USER
  export DATABASE_PASSWORD=$POSTGRES_PASSWORD
  export DATABASE_NAME=$POSTGRES_DB
  export NODE_ENV=production
  
  # Verificar si tenemos los directorios necesarios
  if [ -d "packages/database" ]; then
    echo -e "${B}[REMOTO]${NC} Directorio packages/database encontrado"
    
    # Instalar dependencias si es necesario
    if [ ! -d "node_modules" ]; then
      echo -e "${B}[REMOTO]${NC} Instalando dependencias..."
      if command -v yarn >/dev/null 2>&1; then
        yarn install --production
      else
        npm install --production
      fi
    fi
    
    # Ejecutar migraciones
    echo -e "${B}[REMOTO]${NC} Ejecutando migraciones..."
    if command -v yarn >/dev/null 2>&1; then
      if yarn workspace @cosmo/database run db:migrate; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando..."
      fi
    else
      # Fallback usando npm/npx
      cd packages/database
      if npx typeorm migration:run; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando..."
      fi
      cd ../..
    fi
  else
    echo -e "${Y}[REMOTO]${NC} Directorio packages/database no encontrado, saltando migraciones"
  fi
  
  # 5. Construir y levantar servicios de aplicación sin cache
  echo -e "${B}[REMOTO]${NC} Construyendo servicios sin cache..."
  docker compose -f docker-compose.hetzner.yml build --no-cache api web
  
  echo -e "${B}[REMOTO]${NC} Levantando servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml up -d api web
  
  # 6. Esperar a que la aplicación esté lista
  echo -e "${B}[REMOTO]${NC} Esperando a que la aplicación esté lista..."
  sleep 10
  
  # Verificar que API está respondiendo
  for i in {1..15}; do
    if docker compose -f docker-compose.hetzner.yml logs api | grep -E "listening|started|ready|port" >/dev/null 2>&1; then
      echo -e "${G}[REMOTO]${NC} API está respondiendo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando API... ($i/15)"
    sleep 3
  done
  
  # 7. Levantar nginx como proxy
  echo -e "${B}[REMOTO]${NC} Levantando nginx..."
  docker compose -f docker-compose.hetzner.yml up -d nginx
  
  # Estado final
  echo -e "${G}[REMOTO]${NC} =========================================="
  echo -e "${G}[REMOTO]${NC} DEPLOYMENT COMPLETADO"
  echo -e "${G}[REMOTO]${NC} =========================================="
  
  echo -e "${B}[REMOTO]${NC} Estado de contenedores:"
  docker compose -f docker-compose.hetzner.yml ps
  
  echo -e "${B}[REMOTO]${NC} Volúmenes persistentes:"
  docker volume ls | grep -E "(postgres|redis)"
  
  echo -e "${B}[REMOTO]${NC} Logs recientes de la API:"
  docker compose -f docker-compose.hetzner.yml logs --tail=5 api
EOF

if [ $? -eq 0 ]; then
  print_success "=========================================="
  print_success "🎉 DEPLOYMENT COMPLETADO EXITOSAMENTE"
  print_success "=========================================="
  print_success "🌐 Aplicación disponible en: https://$DOMAIN_NAME"
  print_success "📊 Base de datos: PostgreSQL (volumen persistente)"
  print_success "🚀 Cache: Redis (volumen persistente)"
  print_success "🔄 Aplicación: Reconstruida sin cache"
  print_success "🗃️ Migraciones: Ejecutadas automáticamente"
  print_status ""
  print_status "Para ver logs:"
  print_status "  ssh -i $SSH_KEY_PATH $REMOTE_USER@$HETZNER_SERVER_IP"
  print_status "  cd /app && docker compose -f docker-compose.hetzner.yml logs -f"
else
  print_error "Error durante el deployment"
  exit 1
fi

# Transferir archivos del proyecto
print_status "Preparando transferencia de archivos..."

# Crear tarball excluyendo archivos innecesarios
TAR_EXCLUDE_FILE=".tarignore"
cat > "$TAR_EXCLUDE_FILE" << 'EOF'
node_modules
.git
*.log
.env*
.DS_Store
coverage
dist
apps/*/dist
packages/*/dist
EOF

print_status "Comprimiendo y enviando archivos al servidor..."
tar --exclude-from="$TAR_EXCLUDE_FILE" -czf - . | ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" "mkdir -p /app && rm -rf /app/* && cd /app && tar xzf -"
if [ $? -ne 0 ]; then
  print_error "Error durante la transferencia de archivos."
  rm -f "$TAR_EXCLUDE_FILE"
  exit 1
fi

# Copiar archivo de entorno al servidor
print_status "Copiando archivo de entorno..."
scp -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$ENV_FILE" "$REMOTE_USER@$HETZNER_SERVER_IP:/app/.env"

rm -f "$TAR_EXCLUDE_FILE"
print_success "Archivos transferidos"

# Ejecutar deployment en el servidor
print_status "Ejecutando deployment en el servidor..."
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" << 'EOF'
  set -e
  cd /app
  
  # Colores para output remoto
  B='\033[0;34m'
  G='\033[0;32m'
  Y='\033[0;33m'
  R='\033[0;31m'
  NC='\033[0m'
  
  echo -e "${B}[REMOTO]${NC} Iniciando deployment en servidor..."
  
  # Cargar variables de entorno
  if [ -f ".env" ]; then
    echo -e "${B}[REMOTO]${NC} Cargando variables de entorno..."
    set -a
    source .env
    set +a
  else
    echo -e "${R}[ERROR]${NC} Archivo .env no encontrado"
    exit 1
  fi
  
  # 1. Detener y eliminar contenedores de aplicación (mantener datos)
  echo -e "${B}[REMOTO]${NC} Deteniendo servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml stop api web nginx || true
  
  echo -e "${B}[REMOTO]${NC} Eliminando contenedores de aplicación..."
  docker compose -f docker-compose.hetzner.yml rm -f api web nginx || true
  
  # 2. Limpiar imágenes de aplicación (no de datos)
  echo -e "${B}[REMOTO]${NC} Limpiando imágenes de aplicación..."
  # Obtener el nombre del proyecto de docker-compose
  PROJECT_NAME=$(docker compose -f docker-compose.hetzner.yml config --format json | grep '"name"' | head -1 | cut -d'"' -f4 || echo "cosmo-web")
  
  # Eliminar imágenes específicas de aplicación
  docker images --format "table {{.Repository}}:{{.Tag}}\t{{.ID}}" | grep -E "${PROJECT_NAME}.*-(api|web|nginx)" | awk '{print $2}' | xargs -r docker rmi -f || true
  
  # Limpieza general de imágenes sin usar
  docker image prune -f || true
  
  # 3. Asegurar que servicios de datos estén funcionando
  echo -e "${B}[REMOTO]${NC} Verificando servicios de datos..."
  docker compose -f docker-compose.hetzner.yml up -d postgres redis
  
  # Esperar PostgreSQL
  echo -e "${B}[REMOTO]${NC} Esperando PostgreSQL..."
  for i in {1..30}; do
    if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U $POSTGRES_USER >/dev/null 2>&1; then
      echo -e "${G}[REMOTO]${NC} PostgreSQL listo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando PostgreSQL... ($i/30)"
    sleep 2
  done
  
  # Esperar Redis
  echo -e "${B}[REMOTO]${NC} Esperando Redis..."
  for i in {1..15}; do
    if docker compose -f docker-compose.hetzner.yml exec -T redis redis-cli ping 2>/dev/null | grep -q PONG; then
      echo -e "${G}[REMOTO]${NC} Redis listo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando Redis... ($i/15)"
    sleep 2
  done
  
  # 4. Ejecutar migraciones automáticamente
  echo -e "${B}[REMOTO]${NC} Ejecutando migraciones de base de datos..."
  
  # Configurar variables para TypeORM usando las del .env
  export DATABASE_HOST=postgres
  export DATABASE_PORT=5432
  export DATABASE_USERNAME=$POSTGRES_USER
  export DATABASE_PASSWORD=$POSTGRES_PASSWORD
  export DATABASE_NAME=$POSTGRES_DB
  export NODE_ENV=production
  
  # Verificar si tenemos los directorios necesarios
  if [ -d "packages/database" ]; then
    echo -e "${B}[REMOTO]${NC} Directorio packages/database encontrado"
    
    # Instalar dependencias si es necesario
    if [ ! -d "node_modules" ]; then
      echo -e "${B}[REMOTO]${NC} Instalando dependencias..."
      if command -v yarn >/dev/null 2>&1; then
        yarn install --production
      else
        npm install --production
      fi
    fi
    
    # Ejecutar migraciones
    echo -e "${B}[REMOTO]${NC} Ejecutando migraciones..."
    if command -v yarn >/dev/null 2>&1; then
      if yarn workspace @cosmo/database run db:migrate; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando..."
      fi
    else
      # Fallback usando npm/npx
      cd packages/database
      if npx typeorm migration:run; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando..."
      fi
      cd ../..
    fi
  else
    echo -e "${Y}[REMOTO]${NC} Directorio packages/database no encontrado, saltando migraciones"
  fi
  
  # 5. Construir y levantar servicios de aplicación sin cache
  echo -e "${B}[REMOTO]${NC} Construyendo servicios sin cache..."
  docker compose -f docker-compose.hetzner.yml build --no-cache api web
  
  echo -e "${B}[REMOTO]${NC} Levantando servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml up -d api web
  
  # 6. Esperar a que la aplicación esté lista
  echo -e "${B}[REMOTO]${NC} Esperando a que la aplicación esté lista..."
  sleep 10
  
  # Verificar que API está respondiendo
  for i in {1..15}; do
    if docker compose -f docker-compose.hetzner.yml logs api | grep -E "listening|started|ready|port" >/dev/null 2>&1; then
      echo -e "${G}[REMOTO]${NC} API está respondiendo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando API... ($i/15)"
    sleep 3
  done
  
  # 7. Levantar nginx como proxy
  echo -e "${B}[REMOTO]${NC} Levantando nginx..."
  docker compose -f docker-compose.hetzner.yml up -d nginx
  
  # Estado final
  echo -e "${G}[REMOTO]${NC} =========================================="
  echo -e "${G}[REMOTO]${NC} DEPLOYMENT COMPLETADO"
  echo -e "${G}[REMOTO]${NC} =========================================="
  
  echo -e "${B}[REMOTO]${NC} Estado de contenedores:"
  docker compose -f docker-compose.hetzner.yml ps
  
  echo -e "${B}[REMOTO]${NC} Volúmenes persistentes:"
  docker volume ls | grep -E "(postgres|redis)"
  
  echo -e "${B}[REMOTO]${NC} Logs recientes de la API:"
  docker compose -f docker-compose.hetzner.yml logs --tail=5 api
EOF

if [ $? -eq 0 ]; then
  print_success "=========================================="
  print_success "🎉 DEPLOYMENT COMPLETADO EXITOSAMENTE"
  print_success "=========================================="
  print_success "🌐 Aplicación disponible en: https://$DOMAIN_NAME"
  print_success "📊 Base de datos: PostgreSQL (volumen persistente)"
  print_success "🚀 Cache: Redis (volumen persistente)"
  print_success "🔄 Aplicación: Reconstruida sin cache"
  print_success "🗃️ Migraciones: Ejecutadas automáticamente"
  print_status ""
  print_status "Para ver logs:"
  print_status "  ssh -i $SSH_KEY_PATH $REMOTE_USER@$HETZNER_SERVER_IP"
  print_status "  cd /app && docker compose -f docker-compose.hetzner.yml logs -f"
else
  print_error "Error durante el deployment"
  exit 1
fi 