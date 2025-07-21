#!/bin/bash

# =============================================================================
# 🗄️ SCRIPT DE MIGRACIONES PARA HETZNER
# =============================================================================
# Este script configura y ejecuta las migraciones de base de datos
# en el servidor de producción de Hetzner.

set -e  # Salir en caso de error

echo "🗄️ Iniciando proceso de migraciones..."

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: No se encontró package.json. Ejecutar desde la raíz del proyecto."
    exit 1
fi

# Cargar variables de entorno
echo "📋 Cargando variables de entorno..."
if [ -f ".env" ]; then
    set -a  # Export all variables
    source .env
    set +a  # Stop exporting
    echo "✅ Variables de entorno cargadas"
else
    echo "❌ Error: No se encontró archivo .env"
    exit 1
fi

# Verificar variables críticas
echo "🔍 Verificando variables críticas..."
if [ -z "$DATABASE_URL" ] && [ -z "$DATABASE_HOST" ]; then
    echo "❌ Error: DATABASE_URL o DATABASE_HOST no está configurada"
    echo "Variables disponibles:"
    env | grep -E "(DATABASE|DB_)" || echo "No se encontraron variables de base de datos"
    exit 1
fi

echo "✅ Variables críticas verificadas"

# Configurar variables de entorno para migraciones
echo "🗄️ Configurando variables para migraciones..."

# Si no hay DATABASE_URL, construirla desde variables individuales
if [ -z "$DATABASE_URL" ] && [ -n "$DATABASE_HOST" ]; then
    export DATABASE_URL="postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT:-5432}/${DATABASE_DB}"
    echo "🔗 DATABASE_URL construida: postgresql://${DATABASE_USER}:***@${DATABASE_HOST}:${DATABASE_PORT:-5432}/${DATABASE_DB}"
fi

# Configurar .env para el paquete database
echo "🗄️ Configurando .env del paquete database..."
cd packages/database

# Crear .env específico para el paquete database con todas las variables necesarias
cat > .env << EOF
DATABASE_URL=${DATABASE_URL}
DATABASE_HOST=${DATABASE_HOST}
DATABASE_PORT=${DATABASE_PORT:-5432}
DATABASE_USER=${DATABASE_USER}
DATABASE_PASSWORD=${DATABASE_PASSWORD}
DATABASE_DB=${DATABASE_DB}
NODE_ENV=production
EOF

echo "✅ .env del paquete database configurado"

# Construir el paquete (TypeScript a JavaScript)
echo "🛠️ Construyendo paquete database..."
yarn build

# Verificar que la configuración se compiló
if [ ! -f "dist/config/typeorm.js" ]; then
    echo "❌ Error: La configuración TypeORM no se compiló correctamente"
    echo "Intentando método alternativo..."
    
    # Método alternativo: usar ts-node directamente
    echo "🔄 Intentando con ts-node..."
    if npx ts-node --project tsconfig.migration.json src/scripts/migrate.ts; then
        echo "✅ Migraciones ejecutadas con ts-node"
        cd /app
        echo "✅ Proceso de migraciones completado exitosamente"
        exit 0
    else
        echo "❌ Método alternativo también falló"
        exit 1
    fi
fi

echo "✅ Paquete database construido correctamente"

# Mostrar estado actual de migraciones
echo "📊 Estado actual de migraciones:"
yarn db:show || echo "⚠️ No se pudo mostrar estado de migraciones"

# Ejecutar migraciones
echo "🗄️ Ejecutando migraciones..."
if yarn db:migrate; then
    echo "✅ Migraciones ejecutadas exitosamente"
else
    echo "❌ Error al ejecutar migraciones con yarn db:migrate"
    echo "🔄 Intentando método alternativo..."
    
    # Método alternativo: usar npx directamente
    if npx typeorm migration:run -d dist/config/typeorm.js; then
        echo "✅ Migraciones ejecutadas con npx typeorm"
    else
        echo "❌ Todos los métodos fallaron"
        echo "📊 Estado final de migraciones:"
        yarn db:show || echo "No se pudo mostrar estado"
        exit 1
    fi
fi

# Verificar estado final
echo "🔍 Verificando estado final de migraciones:"
yarn db:show || echo "No se pudo mostrar estado final"

cd /app

echo "✅ Proceso de migraciones completado exitosamente" 