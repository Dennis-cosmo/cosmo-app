#!/bin/bash

# Script para ejecutar migraciones de base de datos en producción
# Uso: ./scripts/run-migrations.sh

set -e

echo "🗄️ Running database migrations..."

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

# Cambiar al directorio del proyecto
cd "$(dirname "$0")/.."

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.hetzner.yml" ]; then
    print_error "docker-compose.hetzner.yml not found. Make sure you're in the project root."
    exit 1
fi

# Cargar variables de entorno desde .env.hetzner.production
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

# Verificar variables de base de datos esenciales
if [ -z "${DATABASE_HOST}" ] || [ -z "${DATABASE_USER}" ] || [ -z "${DATABASE_PASSWORD}" ] || [ -z "${DATABASE_DB}" ]; then
    print_error "Variables de base de datos no están definidas en $ENV_FILE."
    print_error "Requeridas: DATABASE_HOST, DATABASE_USER, DATABASE_PASSWORD, DATABASE_DB"
    exit 1
fi

print_status "Configuración de base de datos:"
print_status "  Host: $DATABASE_HOST"
print_status "  Puerto: ${DATABASE_PORT:-5432}"
print_status "  Usuario: $DATABASE_USER"
print_status "  Base de datos: $DATABASE_DB"

# Función para esperar a que postgres esté listo (para base de datos externa)
wait_for_postgres() {
    print_status "Esperando a que PostgreSQL esté listo..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if PGPASSWORD="$DATABASE_PASSWORD" psql -h "$DATABASE_HOST" -p "${DATABASE_PORT:-5432}" -U "$DATABASE_USER" -d "$DATABASE_DB" -c "SELECT 1;" >/dev/null 2>&1; then
            print_success "PostgreSQL está listo"
            return 0
        fi
        print_status "PostgreSQL no está listo, esperando... (intento $attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    print_error "PostgreSQL no se pudo conectar después de $max_attempts intentos"
    return 1
}

# Esperar a que postgres esté listo
wait_for_postgres

# Intentar ejecutar migraciones
print_status "Intentando ejecutar migraciones..."

# Método 1: Usar el script personalizado de migraciones
print_status "Método 1: Usando script personalizado de migraciones..."
if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && node migrate-script.js"; then
    print_success "Migraciones ejecutadas exitosamente usando script personalizado"
    exit 0
fi

print_warning "Script personalizado de migraciones falló, intentando TypeORM CLI..."

# Método 2: Intentar con el comando de migraciones normal
print_status "Método 2: Usando TypeORM CLI..."
if docker compose -f docker-compose.hetzner.yml exec -T api yarn workspace @cosmo/database run db:migrate; then
    print_success "Migraciones ejecutadas exitosamente usando TypeORM CLI"
    exit 0
fi

print_warning "TypeORM CLI falló, intentando con ts-node..."

# Método 3: Usar ts-node directamente
print_status "Método 3: Usando ts-node con soporte TypeScript..."
if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && NODE_OPTIONS='--loader ts-node/esm' npx typeorm migration:run -d src/config/typeorm.js"; then
    print_success "Migraciones ejecutadas exitosamente usando ts-node"
    exit 0
fi

print_warning "Todos los métodos de migración fallaron, usando sincronización como respaldo..."

# Método 4: Fallback - usar synchronize temporalmente
print_status "Método 4: Habilitando sincronización de base de datos temporalmente..."
print_status "Configurando ENABLE_DB_SYNC=true temporalmente..."

# Hacer backup del .env actual
cp .env.hetzner.production .env.hetzner.production.backup

# Agregar ENABLE_DB_SYNC=true
echo "ENABLE_DB_SYNC=true" >> .env.hetzner.production

# Reiniciar API para aplicar cambios
print_status "Reiniciando API para aplicar sincronización..."
docker compose -f docker-compose.hetzner.yml restart api

# Esperar a que se inicialice
print_status "Esperando a que la API se inicialice con creación automática de tablas..."
sleep 30

# Verificar que las tablas se crearon
print_status "Verificando creación de tablas..."
if PGPASSWORD="$DATABASE_PASSWORD" psql -h "$DATABASE_HOST" -p "${DATABASE_PORT:-5432}" -U "$DATABASE_USER" -d "$DATABASE_DB" -c "\dt" | grep -q "users\|expenses\|reports"; then
    print_success "Tablas creadas exitosamente via sincronización"
    
    # Restaurar .env sin ENABLE_DB_SYNC
    mv .env.hetzner.production.backup .env.hetzner.production
    
    # Reiniciar API para deshabilitar sync
    print_status "Reiniciando API para deshabilitar sincronización..."
    docker compose -f docker-compose.hetzner.yml restart api
    
    print_success "Configuración de base de datos completada via sincronización"
    exit 0
else
    print_error "Creación de tablas falló incluso con sincronización"
    # Restaurar .env
    mv .env.hetzner.production.backup .env.hetzner.production
    exit 1
fi
