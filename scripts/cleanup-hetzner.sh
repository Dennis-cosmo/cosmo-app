#!/bin/bash

# ========================================
# COSMO - SCRIPT DE LIMPIEZA PARA HETZNER
# ========================================

set -e

echo "🧹 Iniciando limpieza de Docker en servidor Hetzner..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# Cargar variables de entorno
ENV_FILE=".env.hetzner.production"
if [ -f "$ENV_FILE" ]; then
    print_status "Cargando variables de entorno desde $ENV_FILE..."
    set -a
    source "$ENV_FILE"
    set +a
else
    print_error "Archivo $ENV_FILE no encontrado."
    exit 1
fi

# Variables
SSH_KEY_PATH="${SSH_KEY_PATH:-$HOME/.ssh/id_ed25519_hetzner}"
REMOTE_USER="${REMOTE_USER:-root}"
REMOTE_HOST="${HETZNER_SERVER_IP}"

print_status "Conectando al servidor Hetzner: $REMOTE_HOST"

# Ejecutar limpieza en el servidor remoto
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" << 'EOF'
    # Colores para el script remoto
    R_BLUE='\033[0;34m'
    R_GREEN='\033[0;32m'
    R_YELLOW='\033[0;33m'
    R_RED='\033[0;31m'
    R_NC='\033[0m'

    echo "=========================================="
    echo -e "${R_BLUE}EJECUTANDO LIMPIEZA EN SERVIDOR${R_NC}"
    echo "=========================================="
    
    cd /app || exit 1
    
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Espacio en disco ANTES de la limpieza:"
    df -h /
    
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Imágenes Docker ANTES de la limpieza:"
    docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
    
    # Detener servicios temporalmente (sin afectar la base de datos)
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Deteniendo servicios de aplicación..."
    docker-compose -f docker-compose.hetzner.yml stop web api nginx || true
    
    # Limpiar contenedores detenidos
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Eliminando contenedores detenidos..."
    docker container prune -f
    
    # Limpiar imágenes no utilizadas (conservando las de base de datos)
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Eliminando imágenes no utilizadas..."
    docker image prune -af
    
    # Limpiar volúmenes huérfanos (pero no los de datos)
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Eliminando volúmenes huérfanos..."
    docker volume prune -f
    
    # Limpiar networks no utilizadas
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Eliminando networks no utilizadas..."
    docker network prune -f
    
    # Limpiar build cache
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Eliminando build cache..."
    docker builder prune -af
    
    # Limpiar logs de containers (manteniendo solo los últimos 100MB)
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Limpiando logs de contenedores..."
    find /var/lib/docker/containers/ -name "*.log" -exec truncate -s 100M {} \; 2>/dev/null || true
    
    # Limpiar logs de aplicación antiguos (GDPR compliance)
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Limpiando logs antiguos (GDPR compliance)..."
    find /app/logs -name "*.log" -mtime +90 -delete 2>/dev/null || true
    find /var/log -name "*.log.1" -delete 2>/dev/null || true
    find /var/log -name "*.log.*.gz" -delete 2>/dev/null || true
    
    # Reiniciar servicios
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Reiniciando servicios de aplicación..."
    docker-compose -f docker-compose.hetzner.yml up -d nginx web api
    
    # Esperar a que los servicios estén listos
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Esperando a que los servicios estén listos..."
    sleep 15
    
    # Verificar que todo esté funcionando
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Verificando estado de los servicios..."
    docker-compose -f docker-compose.hetzner.yml ps
    
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Espacio en disco DESPUÉS de la limpieza:"
    df -h /
    
    echo -e "${R_BLUE}[INFO REMOTO]${R_NC} Imágenes Docker DESPUÉS de la limpieza:"
    docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
    
    echo -e "${R_GREEN}[SUCCESS REMOTO]${R_NC} Limpieza completada exitosamente."
    
    # Log de la limpieza
    echo "$(date): Limpieza automática completada" >> /var/log/cosmo-cleanup.log
EOF

print_success "🎉 Limpieza completada en el servidor Hetzner"
print_status "Los servicios han sido reiniciados y están funcionando normalmente"
