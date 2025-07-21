#!/bin/bash

# =============================================================================
# 🗄️ SCRIPT DE MIGRACIONES PARA DOCKER
# =============================================================================
# Este script ejecuta migraciones desde dentro del contenedor Docker
# en el servidor de producción.

set -e

echo "🗄️ Iniciando migraciones desde contenedor Docker..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json"
    exit 1
fi

# Mostrar variables de entorno disponibles (sin valores sensibles)
echo "🔍 Variables de entorno disponibles:"
env | grep -E "(DATABASE|DB_|NODE_ENV)" | sed 's/=.*/=***/' || echo "No se encontraron variables de base de datos"

# Verificar variables críticas
echo "🔍 Verificando variables críticas..."
if [ -z "$DATABASE_URL" ] && [ -z "$DATABASE_HOST" ]; then
    echo "❌ Error: DATABASE_URL o DATABASE_HOST no está configurada"
    exit 1
fi

# Construir DATABASE_URL si no existe
if [ -z "$DATABASE_URL" ] && [ -n "$DATABASE_HOST" ]; then
    export DATABASE_URL="postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT:-5432}/${DATABASE_DB}"
    echo "🔗 DATABASE_URL construida desde variables individuales"
fi

echo "✅ Variables críticas verificadas"

# Método 1: Usar el script personalizado de migraciones
echo "🔧 Método 1: Usando script personalizado..."
if cd packages/database && node migrate-script.js; then
    echo "✅ Migraciones ejecutadas exitosamente con script personalizado"
    exit 0
fi

echo "⚠️ Script personalizado falló, intentando método 2..."

# Método 2: Usar ts-node con el script de migración
echo "🔧 Método 2: Usando ts-node..."
if cd packages/database && npx ts-node --project tsconfig.migration.json src/scripts/migrate.ts; then
    echo "✅ Migraciones ejecutadas exitosamente con ts-node"
    exit 0
fi

echo "⚠️ ts-node falló, intentando método 3..."

# Método 3: Usar TypeORM CLI directamente
echo "🔧 Método 3: Usando TypeORM CLI..."
if cd packages/database && npx typeorm migration:run -d src/config/typeorm.ts; then
    echo "✅ Migraciones ejecutadas exitosamente con TypeORM CLI"
    exit 0
fi

echo "⚠️ TypeORM CLI falló, intentando método 4..."

# Método 4: Usar yarn workspace
echo "🔧 Método 4: Usando yarn workspace..."
if yarn workspace @cosmo/database run db:migrate; then
    echo "✅ Migraciones ejecutadas exitosamente con yarn workspace"
    exit 0
fi

echo "❌ Todos los métodos de migración fallaron"
echo "🔍 Información de debugging:"
echo "Directorio actual: $(pwd)"
echo "Contenido del directorio:"
ls -la
echo "Contenido de packages/database:"
ls -la packages/database/ || echo "No se puede acceder a packages/database"
echo "Variables de entorno:"
env | grep -E "(DATABASE|NODE_ENV)" | sed 's/=.*/=***/'

exit 1 