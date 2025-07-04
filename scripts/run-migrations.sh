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

# Método 1: Intentar con el comando de migraciones normal
if docker compose -f docker-compose.hetzner.yml exec -T api yarn workspace @cosmo/database run db:migrate; then
    echo "✅ Migrations executed successfully using TypeORM CLI"
    exit 0
fi

echo "⚠️ TypeORM CLI migrations failed, trying alternative method..."

# Método 2: Intentar compilar y ejecutar migraciones manualmente
echo "🔧 Compiling TypeScript migrations..."
if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && npx tsc src/migrations/*.ts --outDir dist/migrations --target es2020 --module commonjs"; then
    echo "✅ Migrations compiled successfully"
    
    # Intentar ejecutar las migraciones compiladas
    if docker compose -f docker-compose.hetzner.yml exec -T api sh -c "cd packages/database && npx typeorm migration:run -d src/config/typeorm.js"; then
        echo "✅ Compiled migrations executed successfully"
        exit 0
    fi
fi

echo "⚠️ Compiled migrations also failed, using synchronization fallback..."

# Método 3: Fallback - usar synchronize temporalmente
echo "🔄 Enabling database synchronization temporarily..."
# Esto requiere que el código tenga una bandera para habilitar synchronize
echo "💡 To enable synchronization, set ENABLE_DB_SYNC=true in your environment variables"
echo "   and restart the API container"

echo "🔧 Manual steps required:"
echo "   1. Add ENABLE_DB_SYNC=true to your .env file"
echo "   2. Restart the API: docker compose -f docker-compose.hetzner.yml restart api"
echo "   3. Remove ENABLE_DB_SYNC=true after tables are created"

exit 1
