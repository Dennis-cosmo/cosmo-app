#!/bin/bash
# ---------------------------------------------
# Cosmo - Hetzner Full Cleanup Script
# ---------------------------------------------
# Elimina contenedores, imágenes, y (opcional) volúmenes y el código en /app
# Uso:
#   bash scripts/full-cleanup.sh [--with-volumes]

set -e

WITH_VOLUMES=false
if [[ "$1" == "--with-volumes" ]]; then
  WITH_VOLUMES=true
fi

echo "🛑 Deteniendo y eliminando todos los contenedores..."
docker stop $(docker ps -aq) || true
docker rm -f $(docker ps -aq) || true

echo "🧹 Eliminando todas las imágenes..."
docker rmi -f $(docker images -aq) || true

if $WITH_VOLUMES; then
  echo "⚠️  Eliminando TODOS los volúmenes de Docker (incluye datos de BD y Redis)..."
  docker volume rm $(docker volume ls -q) || true
  echo "⚠️  Eliminando /mnt/hetzner-volume (datos persistentes)..."
  rm -rf /mnt/hetzner-volume/*
fi

echo "🗑️  Eliminando código en /app..."
rm -rf /app/*

# Limpieza de redes y caché

echo "🧹 Limpiando redes y caché de Docker..."
docker network prune -f || true
docker system prune -af --volumes || true

echo "✅ Limpieza completa finalizada."
if $WITH_VOLUMES; then
  echo "⚠️  Recuerda que los datos de la base y Redis también se han eliminado."
fi
