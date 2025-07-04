#!/bin/bash

# Script para limpiar específicamente contenedores e imágenes de web y api
# Preserva completamente postgres, redis y nginx

set -e

# Obtener el nombre del proyecto desde .env
if [ -f .env ]; then
    source .env
fi

# Valor por defecto solo si no está definido
COMPOSE_PROJECT_NAME=${COMPOSE_PROJECT_NAME:-cosmo-dev}

echo "🧹 Iniciando limpieza específica de web y api..."
echo "📋 Proyecto: $COMPOSE_PROJECT_NAME"

# Mostrar estado actual
echo "📊 Estado actual antes de limpiar:"
echo "=== Contenedores ==="
docker ps -a | head -1  # Header
docker ps -a | grep -E "(web|api|${COMPOSE_PROJECT_NAME})" || echo "No hay contenedores web/api"

echo "=== Imágenes ==="
docker images | head -1  # Header
docker images | grep -E "(web|api|cosmo)" || echo "No hay imágenes web/api"

# Detener solo web y api
echo "🛑 Deteniendo contenedores web y api..."
docker stop ${COMPOSE_PROJECT_NAME}-web ${COMPOSE_PROJECT_NAME}-api 2>/dev/null || echo "ℹ️ Contenedores web/api ya detenidos"

# Eliminar contenedores específicos
echo "🗑️ Eliminando contenedores web y api..."
docker rm -f ${COMPOSE_PROJECT_NAME}-web ${COMPOSE_PROJECT_NAME}-api 2>/dev/null || echo "ℹ️ Contenedores web/api ya eliminados"

# Eliminar imágenes por nombre exacto
echo "🗑️ Eliminando imágenes específicas..."
IMAGE_PATTERNS=(
    "${COMPOSE_PROJECT_NAME}_web"
    "${COMPOSE_PROJECT_NAME}_api"
    "cosmo-web_web"
    "cosmo-web_api"
    "cosmo-prod_web"
    "cosmo-prod_api"
)

for pattern in "${IMAGE_PATTERNS[@]}"; do
    docker rmi -f "$pattern" 2>/dev/null || echo "ℹ️ Imagen $pattern no encontrada"
done

# Buscar y eliminar imágenes que contengan web o api en el nombre
echo "🔍 Buscando imágenes adicionales de web/api..."
WEB_API_IMAGES=$(docker images --format "{{.Repository}}:{{.Tag}}" | grep -E "(web|api)" | grep -E "(cosmo|${COMPOSE_PROJECT_NAME})" || true)

if [ ! -z "$WEB_API_IMAGES" ]; then
    echo "🗑️ Eliminando imágenes adicionales:"
    echo "$WEB_API_IMAGES"
    echo "$WEB_API_IMAGES" | xargs -r docker rmi -f
else
    echo "ℹ️ No se encontraron imágenes adicionales de web/api"
fi

# Limpiar build cache
echo "🧹 Limpiando build cache..."
docker builder prune -f

# Limpiar contenedores huérfanos
echo "🧹 Limpiando contenedores huérfanos..."
docker container prune -f

# Mostrar estado final
echo "✅ Limpieza completada. Estado final:"
echo "=== Contenedores restantes ==="
docker ps -a | head -1  # Header
docker ps -a | grep -E "(postgres|redis|nginx|${COMPOSE_PROJECT_NAME})" || echo "No hay contenedores del proyecto"

echo "=== Imágenes restantes del proyecto ==="
docker images | head -1  # Header
docker images | grep -E "(postgres|redis|nginx|cosmo)" || echo "No hay imágenes del proyecto"

echo "🎉 Limpieza específica completada exitosamente!"
