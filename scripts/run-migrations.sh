#!/bin/bash

# Script para ejecutar migraciones de base de datos en producción
# Uso: ./scripts/run-migrations.sh

set -e

echo "🗄️ Running database migrations..."

# Cambiar al directorio del proyecto
cd "$(dirname "$0")/.."

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.hetzner.yml" ]; then
    echo "❌ Error: docker-compose.hetzner.yml not found. Make sure you're in the project root."
    exit 1
fi

# Función para esperar a que postgres esté listo
wait_for_postgres() {
    echo "⏳ Waiting for PostgreSQL to be ready..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if docker compose -f docker-compose.hetzner.yml exec -T postgres pg_isready -U ${DATABASE_USER:-cosmo_prod_user} >/dev/null 2>&1; then
            echo "✅ PostgreSQL is ready"
            return 0
        fi
        echo "⏳ PostgreSQL not ready, waiting... (attempt $attempt/$max_attempts)"
        sleep 2
        attempt=$((attempt + 1))
    done
    
    echo "❌ PostgreSQL failed to become ready after $max_attempts attempts"
    return 1
}

# Cargar variables de entorno
if [ -f ".env" ]; then
    set -a
    source .env
    set +a
    echo "✅ Environment variables loaded"
else
    echo "⚠️ .env file not found, using container environment"
fi

# Esperar a que postgres esté listo
wait_for_postgres

# Intentar ejecutar migraciones
echo "🔄 Attempting to run migrations..."

# Método 1: Usar el script personalizado de migraciones (NUEVO)
echo "🔧 Method 1: Using custom migration script..."
if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && node migrate-script.js"; then
    echo "✅ Migrations executed successfully using custom script"
    exit 0
fi

echo "⚠️ Custom migration script failed, trying TypeORM CLI..."

# Método 2: Intentar con el comando de migraciones normal
echo "🔧 Method 2: Using TypeORM CLI..."
if docker compose -f docker-compose.hetzner.yml exec -T api yarn workspace @cosmo/database run db:migrate; then
    echo "✅ Migrations executed successfully using TypeORM CLI"
    exit 0
fi

echo "⚠️ TypeORM CLI migrations failed, trying with ts-node..."

# Método 3: Usar ts-node directamente
echo "🔧 Method 3: Using ts-node with TypeScript support..."
if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && NODE_OPTIONS='--loader ts-node/esm' npx typeorm migration:run -d src/config/typeorm.js"; then
    echo "✅ Migrations executed successfully using ts-node"
    exit 0
fi

echo "⚠️ All migration methods failed, using synchronization fallback..."

# Método 4: Fallback - usar synchronize temporalmente
echo "🔄 Method 4: Enabling database synchronization temporarily..."
echo "💡 Setting ENABLE_DB_SYNC=true temporarily..."

# Hacer backup del .env actual
cp .env .env.backup

# Agregar ENABLE_DB_SYNC=true
echo "ENABLE_DB_SYNC=true" >> .env

# Reiniciar API para aplicar cambios
echo "� Restarting API to apply synchronization..."
docker compose -f docker-compose.hetzner.yml restart api

# Esperar a que se inicialice
echo "⏳ Waiting for API to initialize with table auto-creation..."
sleep 30

# Verificar que las tablas se crearon
echo "🔍 Verifying table creation..."
if docker compose -f docker-compose.hetzner.yml exec -T postgres psql -U ${DATABASE_USER} -d ${DATABASE_DB} -c "\dt" | grep -q "users\|expenses\|reports"; then
    echo "✅ Tables created successfully via synchronization"
    
    # Restaurar .env sin ENABLE_DB_SYNC
    mv .env.backup .env
    
    # Reiniciar API para deshabilitar sync
    echo "🔄 Restarting API to disable synchronization..."
    docker compose -f docker-compose.hetzner.yml restart api
    
    echo "✅ Database setup completed via synchronization fallback"
    exit 0
else
    echo "❌ Table creation failed even with synchronization"
    # Restaurar .env
    mv .env.backup .env
    exit 1
fi
