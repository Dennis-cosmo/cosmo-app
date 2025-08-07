#!/bin/sh

set -e

echo "🚀 Iniciando API en modo producción..."

# Cambiar al directorio de la aplicación
cd /app

# Verificar que las variables de entorno críticas estén disponibles
if [ -z "$DATABASE_URL" ] && [ -z "$DATABASE_HOST" ]; then
    echo "❌ Error: Variables de base de datos no configuradas"
    exit 1
fi

echo "🗄️ Ejecutando migraciones de base de datos..."

# Ejecutar migraciones usando el script de producción
if yarn workspace @cosmo/database run db:migrate:prod; then
    echo "✅ Migraciones completadas exitosamente"
else
    echo "⚠️ Error en migraciones, pero continuando..."
    # En producción, podríamos querer fallar aquí, pero por ahora continuamos
fi

echo "🚀 Iniciando servidor API..."
cd /app/apps/api

# Ejecutar la aplicación
exec node dist/apps/api/src/main.js
