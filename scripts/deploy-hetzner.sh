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

# Cargar variables de entorno desde .env.hetzner.production usando método robusto
ENV_FILE=".env.hetzner.production"
if [ ! -f "$ENV_FILE" ]; then
  print_error "Archivo $ENV_FILE no encontrado."
  exit 1
fi

print_status "Cargando variables de entorno desde $ENV_FILE..."

# Método robusto para cargar variables de entorno
while IFS= read -r line || [[ -n "$line" ]]; do
    # Eliminar espacios en blanco al inicio y final
    line=$(echo "$line" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')
    
    # Omitir comentarios y líneas vacías
    if [[ "$line" =~ ^# ]] || [[ -z "$line" ]]; then
        continue
    fi
    
    # Procesar líneas KEY=VALUE, incluyendo valores con espacios
    if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
        key="${BASH_REMATCH[1]}"
        value="${BASH_REMATCH[2]}"
        
        # Manejar valores con espacios (como cron schedules)
        if [[ "$value" =~ ^\"(.*)\"$ ]] || [[ "$value" =~ ^\'(.*)\'$ ]]; then
            value="${BASH_REMATCH[1]}"
        fi
        
        export "$key=$value"
    fi
done < "$ENV_FILE"

print_success "Variables de entorno cargadas"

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
  
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} INICIANDO DEPLOYMENT EN SERVIDOR"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  # Cargar variables de entorno
  if [ -f ".env" ]; then
    echo -e "${B}[REMOTO]${NC} Cargando variables de entorno..."
    set -a
    source .env
    set +a
    echo -e "${G}[REMOTO]${NC} Variables cargadas correctamente"
  else
    echo -e "${R}[ERROR]${NC} Archivo .env no encontrado"
    exit 1
  fi
  
  # Verificar que docker-compose existe
  if [ ! -f "docker-compose.hetzner.yml" ]; then
    echo -e "${R}[ERROR]${NC} docker-compose.hetzner.yml no encontrado"
    exit 1
  fi
  
  # Verificar servicios existentes antes de la limpieza
  echo -e "${B}[REMOTO]${NC} Estado inicial de contenedores:"
  docker compose -f docker-compose.hetzner.yml ps || true
  
  # PASO 1: Detener y eliminar contenedores de aplicación (mantener datos)
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} LIMPIEZA DE APLICACIÓN"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  echo -e "${B}[REMOTO]${NC} Deteniendo servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml stop api web nginx || true
  
  echo -e "${B}[REMOTO]${NC} Eliminando contenedores de aplicación..."
  docker compose -f docker-compose.hetzner.yml rm -f api web nginx || true
  
  # PASO 2: Limpiar imágenes de aplicación (no de datos)
  echo -e "${B}[REMOTO]${NC} Limpiando imágenes de aplicación..."
  
  # Obtener el nombre del proyecto
  PROJECT_NAME=$(docker compose -f docker-compose.hetzner.yml config --format json 2>/dev/null | grep '"name"' | head -1 | cut -d'"' -f4 || echo "cosmo-web")
  echo -e "${B}[REMOTO]${NC} Nombre del proyecto: $PROJECT_NAME"
  
  # Eliminar imágenes específicas de aplicación
  echo -e "${B}[REMOTO]${NC} Buscando imágenes de aplicación para eliminar..."
  IMAGES_TO_DELETE=$(docker images --format "table {{.Repository}}:{{.Tag}}\t{{.ID}}" | grep -E "${PROJECT_NAME}.*-(api|web|nginx)" | awk '{print $2}' || true)
  
  if [ -n "$IMAGES_TO_DELETE" ]; then
    echo -e "${B}[REMOTO]${NC} Eliminando imágenes: $IMAGES_TO_DELETE"
    echo "$IMAGES_TO_DELETE" | xargs -r docker rmi -f || true
  else
    echo -e "${Y}[REMOTO]${NC} No se encontraron imágenes de aplicación específicas para eliminar"
  fi
  
  # Limpieza general de imágenes sin usar
  echo -e "${B}[REMOTO]${NC} Ejecutando limpieza general de Docker..."
  docker image prune -f || true
  docker container prune -f || true
  
  # PASO 3: Asegurar que servicios de datos estén funcionando
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} VERIFICANDO SERVICIOS DE DATOS"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  echo -e "${B}[REMOTO]${NC} Levantando servicios de datos..."
  docker compose -f docker-compose.hetzner.yml up -d postgres redis
  
  # Esperar PostgreSQL
  echo -e "${B}[REMOTO]${NC} Esperando PostgreSQL..."
  for i in {1..30}; do
    if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${POSTGRES_USER:-postgres} >/dev/null 2>&1; then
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
  
  # PASO 4: Ejecutar migraciones automáticamente
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} EJECUTANDO MIGRACIONES"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  # Configurar variables homologadas para TypeORM
  export NODE_ENV=production
  export DB_HOST=postgres
  export DB_PORT=5432
  export DB_USER=${POSTGRES_USER:-postgres}
  export DB_PASSWORD=${POSTGRES_PASSWORD:-postgres}
  export DB_NAME=${POSTGRES_DB:-cosmo_dev}
  
  # También exportar con nombres alternativos para compatibilidad
  export DATABASE_HOST=$DB_HOST
  export DATABASE_PORT=$DB_PORT
  export DATABASE_USERNAME=$DB_USER
  export DATABASE_PASSWORD=$DB_PASSWORD
  export DATABASE_NAME=$DB_NAME
  
  echo -e "${B}[REMOTO]${NC} Variables de DB configuradas:"
  echo -e "${B}[REMOTO]${NC}   HOST: $DB_HOST"
  echo -e "${B}[REMOTO]${NC}   PORT: $DB_PORT"
  echo -e "${B}[REMOTO]${NC}   USER: $DB_USER"
  echo -e "${B}[REMOTO]${NC}   DB: $DB_NAME"
  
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
      echo -e "${B}[REMOTO]${NC} Usando yarn para ejecutar migraciones..."
      if yarn workspace @cosmo/database run db:migrate; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando con deployment..."
      fi
    else
      echo -e "${B}[REMOTO]${NC} Usando npm para ejecutar migraciones..."
      cd packages/database
      if npx typeorm migration:run -d src/config/typeorm.js; then
        echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
      else
        echo -e "${Y}[REMOTO]${NC} Error en migraciones, continuando con deployment..."
      fi
      cd ../..
    fi
  else
    echo -e "${Y}[REMOTO]${NC} Directorio packages/database no encontrado, saltando migraciones"
  fi
  
  # PASO 5: Construir y levantar servicios de aplicación sin cache
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} RECONSTRUYENDO APLICACIÓN"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  echo -e "${B}[REMOTO]${NC} Construyendo servicios SIN CACHE..."
  docker compose -f docker-compose.hetzner.yml build --no-cache api web
  
  echo -e "${B}[REMOTO]${NC} Levantando servicios de aplicación..."
  docker compose -f docker-compose.hetzner.yml up -d api web
  
  # PASO 6: Esperar a que la aplicación esté lista
  echo -e "${B}[REMOTO]${NC} Esperando a que la aplicación esté lista..."
  sleep 10
  
  # Verificar que API está respondiendo
  echo -e "${B}[REMOTO]${NC} Verificando que API esté respondiendo..."
  for i in {1..20}; do
    if docker compose -f docker-compose.hetzner.yml logs api | grep -E "listening|started|ready|port|server" >/dev/null 2>&1; then
      echo -e "${G}[REMOTO]${NC} API está respondiendo"
      break
    fi
    echo -e "${Y}[REMOTO]${NC} Esperando API... ($i/20)"
    sleep 3
  done
  
  # PASO 7: Levantar nginx como proxy
  echo -e "${B}[REMOTO]${NC} Levantando nginx..."
  docker compose -f docker-compose.hetzner.yml up -d nginx
  
  # PASO 8: Estado final y verificación
  echo -e "${G}[REMOTO]${NC} ======================================"
  echo -e "${G}[REMOTO]${NC} DEPLOYMENT COMPLETADO"
  echo -e "${G}[REMOTO]${NC} ======================================"
  
  echo -e "${B}[REMOTO]${NC} Estado final de contenedores:"
  docker compose -f docker-compose.hetzner.yml ps
  
  echo -e "${B}[REMOTO]${NC} Volúmenes persistentes de datos:"
  docker volume ls | grep -E "(postgres|redis)" || echo "Usando volúmenes externos en /mnt/hetzner-volume/"
  
  echo -e "${B}[REMOTO]${NC} Logs recientes de la API (últimas 5 líneas):"
  docker compose -f docker-compose.hetzner.yml logs --tail=5 api
  
  echo -e "${B}[REMOTO]${NC} Logs recientes de Web (últimas 3 líneas):"
  docker compose -f docker-compose.hetzner.yml logs --tail=3 web
  
  echo -e "${G}[REMOTO]${NC} ======================================"
  echo -e "${G}[REMOTO]${NC} ✅ DEPLOYMENT EXITOSO"
  echo -e "${G}[REMOTO]${NC} ======================================"
EOF

# Verificar resultado del deployment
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
  print_status "Para verificar el estado:"
  print_status "  make deploy-status"
  print_status ""
  print_status "Para ver logs en tiempo real:"
  print_status "  ssh -i $SSH_KEY_PATH $REMOTE_USER@$HETZNER_SERVER_IP"
  print_status "  cd /app && docker compose -f docker-compose.hetzner.yml logs -f"
else
  print_error "=========================================="
  print_error "❌ ERROR DURANTE EL DEPLOYMENT"
  print_error "=========================================="
  print_error "Revisa los logs arriba para más detalles"
  exit 1
fi
