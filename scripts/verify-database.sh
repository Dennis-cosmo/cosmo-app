#!/bin/bash

# =============================================================================
# 🔍 SCRIPT DE VERIFICACIÓN DE BASE DE DATOS
# =============================================================================
# Este script verifica el estado de la base de datos antes de ejecutar migraciones

set -e

echo "🔍 Verificando estado de la base de datos..."

# Cargar variables de entorno
if [ -f ".env" ]; then
    set -a
    source .env
    set +a
    echo "✅ Variables de entorno cargadas"
fi

# Verificar que PostgreSQL esté corriendo
echo "🔍 Verificando que PostgreSQL esté corriendo..."
if docker compose -f docker-compose.hetzner.yml ps postgres | grep -q "running"; then
    echo "✅ PostgreSQL está corriendo"
else
    echo "❌ PostgreSQL no está corriendo"
    echo "🔄 Intentando iniciar PostgreSQL..."
    docker compose -f docker-compose.hetzner.yml up -d postgres
    sleep 10
fi

# Verificar conectividad a la base de datos
echo "🔍 Verificando conectividad a la base de datos..."
if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${DATABASE_USER:-cosmo_prod_user}; then
    echo "✅ Conectividad a PostgreSQL verificada"
else
    echo "❌ No se puede conectar a PostgreSQL"
    exit 1
fi

# Verificar que la base de datos existe
echo "🔍 Verificando que la base de datos existe..."
if docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${DATABASE_USER:-cosmo_prod_user} -lqt | cut -d \| -f 1 | grep -qw ${DATABASE_DB:-cosmo_prod}; then
    echo "✅ Base de datos ${DATABASE_DB:-cosmo_prod} existe"
else
    echo "❌ Base de datos ${DATABASE_DB:-cosmo_prod} no existe"
    echo "🔄 Creando base de datos..."
    docker compose -f docker-compose.hetzner.yml exec -T postgres createdb -U ${DATABASE_USER:-cosmo_prod_user} ${DATABASE_DB:-cosmo_prod}
    echo "✅ Base de datos creada"
fi

# Verificar tablas existentes
echo "🔍 Verificando tablas existentes..."
TABLES=$(docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${DATABASE_USER:-cosmo_prod_user} -d ${DATABASE_DB:-cosmo_prod} -t -c "\dt" | wc -l)

if [ "$TABLES" -gt 0 ]; then
    echo "✅ Se encontraron $TABLES tablas en la base de datos"
    echo "📋 Tablas existentes:"
    docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${DATABASE_USER:-cosmo_prod_user} -d ${DATABASE_DB:-cosmo_prod} -c "\dt"
else
    echo "ℹ️ No se encontraron tablas (base de datos vacía)"
fi

# Verificar variables de entorno críticas
echo "🔍 Verificando variables de entorno críticas..."
CRITICAL_VARS=("DATABASE_HOST" "DATABASE_USER" "DATABASE_PASSWORD" "DATABASE_DB")
MISSING_VARS=()

for var in "${CRITICAL_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        MISSING_VARS+=("$var")
    fi
done

if [ ${#MISSING_VARS[@]} -eq 0 ]; then
    echo "✅ Todas las variables críticas están configuradas"
else
    echo "❌ Variables faltantes: ${MISSING_VARS[*]}"
    echo "⚠️ Las migraciones pueden fallar"
fi

echo "✅ Verificación de base de datos completada" 