#!/bin/bash

# =============================================================================
# 🔍 SCRIPT DE VERIFICACIÓN DE BASE DE DATOS
# =============================================================================
# Este script verifica el estado de la base de datos después del deployment

set -e

echo "🔍 Verificando estado de la base de datos..."

# Cargar variables de entorno
if [ -f ".env" ]; then
    source .env
    echo "✅ Variables de entorno cargadas"
else
    echo "❌ Error: No se encontró archivo .env"
    exit 1
fi

# Verificar conexión a la base de datos
echo "🔗 Verificando conexión a la base de datos..."
cd packages/database

# Crear .env temporal para verificación
cat > .env << EOF
DATABASE_URL=${DATABASE_URL}
NODE_ENV=production
EOF

# Verificar estado de migraciones
echo "📊 Estado de migraciones:"
if yarn db:show; then
    echo "✅ Verificación de migraciones completada"
else
    echo "❌ Error al verificar migraciones"
    exit 1
fi

# Verificar tablas principales
echo "📋 Verificando tablas principales..."
if [ -f "dist/config/typeorm.js" ]; then
    echo "✅ Configuración TypeORM disponible"
else
    echo "❌ Configuración TypeORM no encontrada"
    exit 1
fi

cd /app

echo "✅ Verificación de base de datos completada" 