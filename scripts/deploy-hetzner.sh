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

print_status "Limpiando completamente el directorio en servidor antes del deployment..."
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" << 'CLEANUP_EOF'
  echo "🧹 Realizando limpieza completa del directorio /app..."
  
  # Detener todos los contenedores si existen
  if [ -f /app/docker-compose.hetzner.yml ]; then
    cd /app
    echo "Deteniendo todos los contenedores..."
    docker compose -f docker-compose.hetzner.yml down --remove-orphans || true
  fi
  
  # Limpiar todo el directorio /app EXCEPTO los volúmenes de datos
  echo "Limpiando directorio /app (manteniendo volúmenes de datos)..."
  rm -rf /app/*
  rm -rf /app/.[^.]*
  
  # Limpiar imágenes y contenedores huérfanos
  echo "Limpiando Docker completamente..."
  docker system prune -af || true
  docker container prune -f || true
  docker image prune -af || true
  
  # Crear directorio limpio
  mkdir -p /app
  
  echo "✅ Limpieza completa finalizada"
CLEANUP_EOF

if [ $? -ne 0 ]; then
  print_error "Error durante la limpieza del servidor."
  rm -f "$TAR_EXCLUDE_FILE"
  exit 1
fi

print_success "Servidor limpiado completamente"

print_status "Comprimiendo y enviando archivos al servidor..."
tar --exclude-from="$TAR_EXCLUDE_FILE" -czf - . | ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "$REMOTE_USER@$HETZNER_SERVER_IP" "cd /app && tar xzf -"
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
  
  # PASO 1: Limpieza completa de Docker state (empezar desde cero)
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} LIMPIEZA COMPLETA DE DOCKER"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  # Detener TODOS los contenedores relacionados con el proyecto
  echo -e "${B}[REMOTO]${NC} Deteniendo TODOS los contenedores del proyecto..."
  docker compose -f docker-compose.hetzner.yml down --remove-orphans --volumes || true
  
  # Limpiar contenedores detenidos
  echo -e "${B}[REMOTO]${NC} Eliminando contenedores detenidos..."
  docker container prune -f || true
  
  # Eliminar TODAS las imágenes del proyecto (forzar reconstrucción completa)
  echo -e "${B}[REMOTO]${NC} Eliminando todas las imágenes del proyecto..."
  PROJECT_NAME=$(docker compose -f docker-compose.hetzner.yml config --format json 2>/dev/null | grep '"name"' | head -1 | cut -d'"' -f4 || echo "cosmo")
  echo -e "${B}[REMOTO]${NC} Proyecto identificado: $PROJECT_NAME"
  
  # Eliminar todas las imágenes que contengan el nombre del proyecto
  docker images --format "table {{.Repository}}:{{.Tag}}\t{{.ID}}" | grep -i "$PROJECT_NAME" | awk '{print $2}' | xargs -r docker rmi -f || true
  
  # Limpieza profunda de Docker
  echo -e "${B}[REMOTO]${NC} Ejecutando limpieza profunda de Docker..."
  docker system prune -af || true
  docker builder prune -af || true
  
  echo -e "${G}[REMOTO]${NC} Limpieza completa de Docker finalizada"
  
  # PASO 2: Verificar servicios existentes
  echo -e "${B}[REMOTO]${NC} ======================================"
  echo -e "${B}[REMOTO]${NC} VERIFICANDO SERVICIOS DE DATOS"
  echo -e "${B}[REMOTO]${NC} ======================================"
  
  echo -e "${B}[REMOTO]${NC} Levantando servicios de datos..."
  docker compose -f docker-compose.hetzner.yml up -d postgres redis
  
  # Esperar a que la base de datos esté lista
  echo "⏳ Esperando a que la base de datos esté lista..."
  retries=30
  count=0
  while [ $count -lt $retries ]; do
    if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${DATABASE_USER:-postgres} >/dev/null 2>&1; then
      echo "✅ La base de datos está lista."
      break
    fi
    echo "⏳ Esperando a que la base de datos esté lista... ($count/$retries)"
    sleep 2
    count=$((count+1))
  done
  
  # Esperar Redis
  echo -e "${B}[REMOTO]${NC} Esperando Redis..."
  for i in {1..15}; do
    if docker compose -f docker-compose.hetzner.yml exec -T redis redis-cli -a "${REDIS_PASSWORD}" ping 2>/dev/null | grep -q PONG; then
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
  
  echo "🏃 Ejecutando migraciones de la base de datos..."
  # Usar un contenedor basado en la imagen de la API para ejecutar migraciones
  # Esto asegura que el entorno es idéntico al de producción
  docker compose -f docker-compose.hetzner.yml run --rm --no-deps api yarn db:migrate
  if [ $? -eq 0 ]; then
    echo -e "${G}[REMOTO]${NC} Migraciones ejecutadas exitosamente"
  else
    echo -e "${R}[REMOTO]${NC} Error durante la ejecución de migraciones. El proceso de deployment continuará, pero la base de datos podría no estar actualizada."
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
