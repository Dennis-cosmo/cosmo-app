#!/bin/bash

# ========================================
# COSMO - SCRIPT DE DIAGNÓSTICO HETZNER
# ========================================

set -e

echo "🔍 Iniciando diagnóstico de Cosmo en Hetzner..."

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

echo "=========================================="
echo "🔍 DIAGNÓSTICO COMPLETO DEL SISTEMA"
echo "=========================================="

# Ejecutar diagnóstico en el servidor remoto
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" << 'EOF'
    # Colores para el script remoto
    R_BLUE='\033[0;34m'
    R_GREEN='\033[0;32m'
    R_YELLOW='\033[0;33m'
    R_RED='\033[0;31m'
    R_NC='\033[0m'

    echo "=========================================="
    echo -e "${R_BLUE}DIAGNÓSTICO EN SERVIDOR REMOTO${R_NC}"
    echo "=========================================="
    
    cd /app || { echo -e "${R_RED}ERROR: No se puede acceder a /app${R_NC}"; exit 1; }
    
    echo -e "${R_BLUE}📊 INFORMACIÓN DEL SISTEMA${R_NC}"
    echo "Hostname: $(hostname)"
    echo "Fecha: $(date)"
    echo "Uptime: $(uptime)"
    echo "Usuarios conectados: $(who | wc -l)"
    echo ""
    
    echo -e "${R_BLUE}💾 RECURSOS DEL SISTEMA${R_NC}"
    echo "--- Espacio en disco ---"
    df -h /
    echo ""
    echo "--- Memoria ---"
    free -h
    echo ""
    echo "--- CPU ---"
    top -bn1 | grep "Cpu(s)" || echo "No se pudo obtener info de CPU"
    echo ""
    
    echo -e "${R_BLUE}🐳 ESTADO DE DOCKER${R_NC}"
    echo "--- Versión de Docker ---"
    docker --version
    docker-compose --version
    echo ""
    
    echo "--- Estado de contenedores ---"
    docker-compose -f docker-compose.hetzner.yml ps
    echo ""
    
    echo "--- Imágenes Docker ---"
    docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"
    echo ""
    
    echo "--- Networks Docker ---"
    docker network ls
    echo ""
    
    echo "--- Volúmenes Docker ---"
    docker volume ls
    echo ""
    
    echo -e "${R_BLUE}🗄️ ESTADO DE BASE DE DATOS${R_NC}"
    echo "--- Conexión a PostgreSQL ---"
    if docker-compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${POSTGRES_USER:-cosmo_prod_user}; then
        echo -e "${R_GREEN}✅ PostgreSQL está respondiendo${R_NC}"
        
        echo "--- Información de la base de datos ---"
        docker-compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${POSTGRES_USER:-cosmo_prod_user} -d ${POSTGRES_DB:-cosmo_production} -c "\l" || true
        
        echo "--- Tablas en la base de datos ---"
        docker-compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${POSTGRES_USER:-cosmo_prod_user} -d ${POSTGRES_DB:-cosmo_production} -c "\dt" || true
        
        echo "--- Conexiones activas ---"
        docker-compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${POSTGRES_USER:-cosmo_prod_user} -d ${POSTGRES_DB:-cosmo_production} -c "SELECT count(*) as conexiones_activas FROM pg_stat_activity;" || true
    else
        echo -e "${R_RED}❌ PostgreSQL no está respondiendo${R_NC}"
    fi
    echo ""
    
    echo "--- Conexión a Redis ---"
    if docker-compose -f docker-compose.hetzner.yml exec -T redis redis-cli -a ${REDIS_PASSWORD:-password} ping 2>/dev/null | grep -q PONG; then
        echo -e "${R_GREEN}✅ Redis está respondiendo${R_NC}"
        echo "--- Información de Redis ---"
        docker-compose -f docker-compose.hetzner.yml exec -T redis redis-cli -a ${REDIS_PASSWORD:-password} info server | head -10 || true
    else
        echo -e "${R_RED}❌ Redis no está respondiendo${R_NC}"
    fi
    echo ""
    
    echo -e "${R_BLUE}🌐 ESTADO DE LA APLICACIÓN${R_NC}"
    echo "--- Logs recientes del API (últimas 20 líneas) ---"
    docker-compose -f docker-compose.hetzner.yml logs --tail=20 api
    echo ""
    
    echo "--- Logs recientes del Web (últimas 20 líneas) ---"
    docker-compose -f docker-compose.hetzner.yml logs --tail=20 web
    echo ""
    
    echo "--- Variables de entorno del API ---"
    docker-compose -f docker-compose.hetzner.yml exec -T api printenv | grep -E "DATABASE|REDIS|NODE_ENV" || echo "No se pudieron obtener las variables de entorno"
    echo ""
    
    echo -e "${R_BLUE}🔌 CONECTIVIDAD DE RED${R_NC}"
    echo "--- Test de conectividad interna ---"
    echo "API -> PostgreSQL:"
    docker-compose -f docker-compose.hetzner.yml exec -T api nc -zv postgres 5432 || echo "No se pudo conectar de API a PostgreSQL"
    
    echo "API -> Redis:"
    docker-compose -f docker-compose.hetzner.yml exec -T api nc -zv redis 6379 || echo "No se pudo conectar de API a Redis"
    
    echo "Web -> API:"
    docker-compose -f docker-compose.hetzner.yml exec -T web nc -zv api 4000 || echo "No se pudo conectar de Web a API"
    echo ""
    
    echo -e "${R_BLUE}🔧 CONFIGURACIÓN DE NGINX${R_NC}"
    echo "--- Estado de Nginx ---"
    systemctl status nginx --no-pager -l || echo "No se pudo obtener el estado de Nginx"
    echo ""
    
    echo "--- Test de configuración de Nginx ---"
    nginx -t || echo "Error en la configuración de Nginx"
    echo ""
    
    echo -e "${R_BLUE}🔒 CERTIFICADOS SSL${R_NC}"
    echo "--- Certificados disponibles ---"
    ls -la /etc/letsencrypt/live/ 2>/dev/null || echo "No se encontraron certificados de Let's Encrypt"
    echo ""
    
    echo -e "${R_BLUE}📝 ARCHIVOS DE CONFIGURACIÓN${R_NC}"
    echo "--- Archivos en /app ---"
    ls -la /app/
    echo ""
    
    echo "--- Contenido de docker-compose.hetzner.yml (primeras 50 líneas) ---"
    head -50 /app/docker-compose.hetzner.yml || echo "No se pudo leer docker-compose.hetzner.yml"
    echo ""
    
    echo "--- Variables de entorno (.env) ---"
    if [ -f "/app/.env" ]; then
        echo "Archivo .env existe y tiene $(wc -l < /app/.env) líneas"
        echo "Primeras variables (sin valores sensibles):"
        grep -E "^[A-Z_]+" /app/.env | grep -v -E "PASSWORD|SECRET|KEY" | head -10 || true
    else
        echo "❌ Archivo .env no encontrado"
    fi
    echo ""
    
    echo -e "${R_BLUE}📊 MONITOREO Y LOGS${R_NC}"
    echo "--- Tamaño de logs ---"
    du -sh /var/log/ 2>/dev/null || echo "No se pudo verificar el tamaño de logs"
    du -sh /app/logs/ 2>/dev/null || echo "No hay logs de aplicación"
    echo ""
    
    echo "--- Procesos relacionados con Docker ---"
    ps aux | grep docker | grep -v grep || echo "No se encontraron procesos de Docker"
    echo ""
    
    echo -e "${R_GREEN}🎯 RESUMEN DEL DIAGNÓSTICO${R_NC}"
    echo "=========================================="
    
    # Verificaciones finales
    ISSUES=0
    
    if ! docker-compose -f docker-compose.hetzner.yml ps | grep -q "Up"; then
        echo -e "${R_RED}❌ Algunos contenedores no están funcionando${R_NC}"
        ((ISSUES++))
    else
        echo -e "${R_GREEN}✅ Contenedores funcionando${R_NC}"
    fi
    
    if ! docker-compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${POSTGRES_USER:-cosmo_prod_user} > /dev/null 2>&1; then
        echo -e "${R_RED}❌ PostgreSQL no responde${R_NC}"
        ((ISSUES++))
    else
        echo -e "${R_GREEN}✅ PostgreSQL funcionando${R_NC}"
    fi
    
    if ! docker-compose -f docker-compose.hetzner.yml exec -T redis redis-cli -a ${REDIS_PASSWORD:-password} ping > /dev/null 2>&1; then
        echo -e "${R_RED}❌ Redis no responde${R_NC}"
        ((ISSUES++))
    else
        echo -e "${R_GREEN}✅ Redis funcionando${R_NC}"
    fi
    
    disk_usage=$(df / | awk 'NR==2 {print $5}' | sed 's/%//')
    if [ $disk_usage -gt 80 ]; then
        echo -e "${R_RED}❌ Espacio en disco crítico: ${disk_usage}%${R_NC}"
        ((ISSUES++))
    else
        echo -e "${R_GREEN}✅ Espacio en disco OK: ${disk_usage}%${R_NC}"
    fi
    
    if [ $ISSUES -eq 0 ]; then
        echo -e "${R_GREEN}🎉 Sistema funcionando correctamente${R_NC}"
    else
        echo -e "${R_RED}⚠️ Se encontraron $ISSUES problemas${R_NC}"
    fi
    
    echo "=========================================="
    echo "Diagnóstico completado: $(date)"
    echo "=========================================="
EOF

print_success "🎉 Diagnóstico completado"
print_status "Revisa la salida anterior para identificar problemas"
print_status ""
print_status "🛠️ PRÓXIMOS PASOS RECOMENDADOS:"
print_status "1. Si hay problemas de conexión DB: Ejecuta el script cleanup-hetzner.sh"
print_status "2. Si hay problemas de espacio: El sistema limpiará automáticamente"
print_status "3. Si hay contenedores caídos: El monitoreo los reiniciará automáticamente"
print_status ""
print_status "📝 Para ver logs en tiempo real:"
print_status "   ssh -i $SSH_KEY_PATH $REMOTE_USER@$REMOTE_HOST"
print_status "   cd /app && docker-compose -f docker-compose.hetzner.yml logs -f"
