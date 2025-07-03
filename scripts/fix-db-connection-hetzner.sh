#!/bin/bash

# ========================================
# COSMO - SOLUCIONADOR DE CONEXIÓN DB
# ========================================

set -e

echo "🔧 Iniciando reparación de conexión de base de datos..."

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
echo "🔧 REPARACIÓN DE CONEXIÓN DE BASE DE DATOS"
echo "=========================================="

# Ejecutar reparación en el servidor remoto
ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no "$REMOTE_USER@$REMOTE_HOST" << 'EOF'
    # Colores para el script remoto
    R_BLUE='\033[0;34m'
    R_GREEN='\033[0;32m'
    R_YELLOW='\033[0;33m'
    R_RED='\033[0;31m'
    R_NC='\033[0m'

    echo "=========================================="
    echo -e "${R_BLUE}EJECUTANDO REPARACIÓN EN SERVIDOR${R_NC}"
    echo "=========================================="
    
    cd /app || { echo -e "${R_RED}ERROR: No se puede acceder a /app${R_NC}"; exit 1; }
    
    # Paso 1: Verificar estado actual
    echo -e "${R_BLUE}[PASO 1]${R_NC} Verificando estado actual..."
    docker-compose -f docker-compose.hetzner.yml ps
    echo ""
    
    # Paso 2: Verificar variables de entorno
    echo -e "${R_BLUE}[PASO 2]${R_NC} Verificando variables de entorno..."
    if [ -f ".env" ]; then
        echo -e "${R_GREEN}✅ Archivo .env encontrado${R_NC}"
        echo "Variables de DB detectadas:"
        grep -E "DATABASE|POSTGRES" .env | grep -v PASSWORD || echo "No se encontraron variables de DB"
    else
        echo -e "${R_RED}❌ Archivo .env no encontrado${R_NC}"
        exit 1
    fi
    echo ""
    
    # Paso 3: Reiniciar la base de datos
    echo -e "${R_BLUE}[PASO 3]${R_NC} Reiniciando servicios de base de datos..."
    docker-compose -f docker-compose.hetzner.yml stop postgres redis || true
    sleep 5
    docker-compose -f docker-compose.hetzner.yml up -d postgres redis
    
    # Paso 4: Esperar a que la DB esté lista
    echo -e "${R_BLUE}[PASO 4]${R_NC} Esperando a que PostgreSQL esté listo..."
    for i in {1..30}; do
        if docker-compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${POSTGRES_USER:-cosmo_prod_user}; then
            echo -e "${R_GREEN}✅ PostgreSQL está listo${R_NC}"
            break
        fi
        echo -e "${R_YELLOW}Esperando... ($i/30)${R_NC}"
        sleep 2
    done
    
    echo -e "${R_BLUE}[PASO 4B]${R_NC} Esperando a que Redis esté listo..."
    for i in {1..15}; do
        if docker-compose -f docker-compose.hetzner.yml exec -T redis redis-cli -a ${REDIS_PASSWORD:-password} ping 2>/dev/null | grep -q PONG; then
            echo -e "${R_GREEN}✅ Redis está listo${R_NC}"
            break
        fi
        echo -e "${R_YELLOW}Esperando Redis... ($i/15)${R_NC}"
        sleep 2
    done
    
    # Paso 5: Verificar conectividad de red Docker
    echo -e "${R_BLUE}[PASO 5]${R_NC} Verificando red Docker..."
    docker network ls | grep cosmo || echo "Red cosmo no encontrada"
    
    # Recrear la red si es necesario
    if ! docker network ls | grep -q cosmo-network; then
        echo -e "${R_YELLOW}Recreando red Docker...${R_NC}"
        docker-compose -f docker-compose.hetzner.yml down
        docker-compose -f docker-compose.hetzner.yml up -d postgres redis
        sleep 10
    fi
    
    # Paso 6: Reiniciar servicios de aplicación con variables correctas
    echo -e "${R_BLUE}[PASO 6]${R_NC} Reiniciando servicios de aplicación..."
    docker-compose -f docker-compose.hetzner.yml stop api web || true
    
    # Limpiar contenedores de aplicación y reconstruir
    docker-compose -f docker-compose.hetzner.yml rm -f api web || true
    
    # Rebuild solo si es necesario
    echo -e "${R_BLUE}[PASO 6B]${R_NC} Reconstruyendo servicios de aplicación..."
    docker-compose -f docker-compose.hetzner.yml build --no-cache api web
    
    # Levantar servicios de aplicación
    docker-compose -f docker-compose.hetzner.yml up -d api web
    
    # Paso 7: Verificar conexión desde la aplicación
    echo -e "${R_BLUE}[PASO 7]${R_NC} Verificando conexión desde la aplicación..."
    sleep 15
    
    # Verificar logs del API para errores de conexión
    echo -e "${R_BLUE}Logs del API (últimas 30 líneas):${R_NC}"
    docker-compose -f docker-compose.hetzner.yml logs --tail=30 api
    
    # Paso 8: Test de conectividad específico
    echo -e "${R_BLUE}[PASO 8]${R_NC} Realizando tests de conectividad..."
    
    echo "Test 1: API -> PostgreSQL"
    if docker-compose -f docker-compose.hetzner.yml exec -T api nc -zv postgres 5432 2>/dev/null; then
        echo -e "${R_GREEN}✅ API puede conectar a PostgreSQL${R_NC}"
    else
        echo -e "${R_RED}❌ API no puede conectar a PostgreSQL${R_NC}"
    fi
    
    echo "Test 2: API -> Redis"
    if docker-compose -f docker-compose.hetzner.yml exec -T api nc -zv redis 6379 2>/dev/null; then
        echo -e "${R_GREEN}✅ API puede conectar a Redis${R_NC}"
    else
        echo -e "${R_RED}❌ API no puede conectar a Redis${R_NC}"
    fi
    
    echo "Test 3: Verificar variables de entorno en el contenedor API"
    docker-compose -f docker-compose.hetzner.yml exec -T api printenv | grep -E "DATABASE|POSTGRES" || echo "Variables de DB no encontradas en el contenedor"
    
    # Paso 9: Test de base de datos específico
    echo -e "${R_BLUE}[PASO 9]${R_NC} Realizando test de base de datos..."
    
    echo "Test de consulta directa a PostgreSQL:"
    if docker-compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${POSTGRES_USER:-cosmo_prod_user} -d ${POSTGRES_DB:-cosmo_production} -c "SELECT version();" 2>/dev/null; then
        echo -e "${R_GREEN}✅ PostgreSQL responde a consultas${R_NC}"
    else
        echo -e "${R_RED}❌ PostgreSQL no responde a consultas${R_NC}"
    fi
    
    # Paso 10: Verificar estado final
    echo -e "${R_BLUE}[PASO 10]${R_NC} Verificando estado final..."
    echo "Estado de todos los contenedores:"
    docker-compose -f docker-compose.hetzner.yml ps
    
    echo ""
    echo "Estado de la red:"
    docker network inspect $(docker-compose -f docker-compose.hetzner.yml config | grep -A 1 networks: | tail -n 1 | tr -d ' ') 2>/dev/null | grep -A 10 Containers || echo "No se pudo inspeccionar la red"
    
    # Paso 11: Iniciar nginx si todo está bien
    echo -e "${R_BLUE}[PASO 11]${R_NC} Iniciando Nginx..."
    docker-compose -f docker-compose.hetzner.yml up -d nginx
    
    # Resultado final
    echo ""
    echo "=========================================="
    echo -e "${R_BLUE}RESULTADO DE LA REPARACIÓN${R_NC}"
    echo "=========================================="
    
    # Contar contenedores funcionando
    RUNNING_CONTAINERS=$(docker-compose -f docker-compose.hetzner.yml ps --services --filter "status=running" | wc -l)
    TOTAL_CONTAINERS=$(docker-compose -f docker-compose.hetzner.yml ps --services | wc -l)
    
    if [ $RUNNING_CONTAINERS -eq $TOTAL_CONTAINERS ]; then
        echo -e "${R_GREEN}🎉 REPARACIÓN EXITOSA${R_NC}"
        echo -e "${R_GREEN}✅ Todos los contenedores están funcionando ($RUNNING_CONTAINERS/$TOTAL_CONTAINERS)${R_NC}"
    else
        echo -e "${R_YELLOW}⚠️ REPARACIÓN PARCIAL${R_NC}"
        echo -e "${R_YELLOW}⚠️ Solo $RUNNING_CONTAINERS de $TOTAL_CONTAINERS contenedores están funcionando${R_NC}"
    fi
    
    echo ""
    echo "Para verificar el funcionamiento completo, ejecuta:"
    echo "  curl -f https://${DOMAIN_NAME:-simplycosmo.com}/health"
    echo ""
    echo "Para ver logs en tiempo real:"
    echo "  docker-compose -f docker-compose.hetzner.yml logs -f api"
    echo ""
EOF

print_success "🎉 Reparación de conexión completada"
print_status ""
print_status "🔍 PRÓXIMOS PASOS:"
print_status "1. Verifica que la aplicación responde: curl -f https://$DOMAIN_NAME/health"
print_status "2. Si aún hay problemas, ejecuta: ./scripts/diagnose-hetzner.sh"
print_status "3. Para monitoreo continuo: ssh $REMOTE_USER@$REMOTE_HOST 'cd /app && docker-compose -f docker-compose.hetzner.yml logs -f'"
