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
    source .env
    echo "✅ Variables de entorno cargadas"
else
    echo "❌ Error: No se encontró archivo .env"
    exit 1
fi

# Verificar variables críticas
echo "🔍 Verificando variables críticas..."
if [ -z "$DATABASE_URL" ]; then
    echo "❌ Error: DATABASE_URL no está configurada"
    exit 1
fi

echo "✅ Variables críticas verificadas"

# Configurar .env para el paquete database
echo "🗄️ Configurando .env del paquete database..."
cd packages/database

# Crear .env específico para el paquete database
cat > .env << EOF
DATABASE_URL=${DATABASE_URL}
NODE_ENV=production
EOF

echo "✅ .env del paquete database configurado"

# Construir el paquete (TypeScript a JavaScript)
echo "🛠️ Construyendo paquete database..."
yarn build

# Verificar que la configuración se compiló
if [ ! -f "dist/config/typeorm.js" ]; then
    echo "❌ Error: La configuración TypeORM no se compiló correctamente"
    exit 1
fi

echo "✅ Paquete database construido correctamente"

# Mostrar estado actual de migraciones
echo "📊 Estado actual de migraciones:"
yarn db:show

# Ejecutar migraciones
echo "🗄️ Ejecutando migraciones..."
if yarn db:migrate; then
    echo "✅ Migraciones ejecutadas exitosamente"
else
    echo "❌ Error al ejecutar migraciones"
    echo "📊 Estado final de migraciones:"
    yarn db:show
    exit 1
fi

# Verificar estado final
echo "🔍 Verificando estado final de migraciones:"
yarn db:show

cd /app

echo "✅ Proceso de migraciones completado exitosamente" 