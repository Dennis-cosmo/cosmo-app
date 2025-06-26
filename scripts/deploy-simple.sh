#!/bin/bash

# Script de deployment de Cosmo-web en Hetzner
set -e

echo "Iniciando deployment de Cosmo-web..."

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.hetzner.yml" ]; then
    echo "Error: docker-compose.hetzner.yml no encontrado"
    echo "Ejecutar desde el directorio raíz del proyecto"
    exit 1
fi

# Verificar que el archivo .env existe
if [ ! -f ".env.hetzner.production" ]; then
    echo "Error: .env.hetzner.production no encontrado"
    exit 1
fi

# Copiar archivos de la aplicación
echo "Copiando archivos de aplicación al servidor..."
rsync -avz --exclude 'node_modules' --exclude '.git' --exclude '.next' \
    -e "ssh -i ~/.ssh/id_rsa_hetzner" \
    ./ root@116.203.234.222:/app/

# Copiar archivo de configuración
echo "Copiando configuración de producción..."
scp -i ~/.ssh/id_rsa_hetzner .env.hetzner.production root@116.203.234.222:/app/.env

# Ejecutar deployment en el servidor
echo "Ejecutando deployment en servidor..."
ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222 << 'EOF'
cd /app

# Verificar Docker
docker --version
docker compose version

# Detener contenedores existentes si los hay
docker compose -f docker-compose.hetzner.yml down 2>/dev/null || true

# Limpiar imágenes antiguas
docker system prune -f

# Construir e iniciar servicios
echo "Construyendo e iniciando servicios..."
docker compose -f docker-compose.hetzner.yml up -d --build

# Verificar estado
sleep 10
echo ""
echo "Estado de los servicios:"
docker compose -f docker-compose.hetzner.yml ps

# Verificar logs
echo ""
echo "Logs de los servicios:"
docker compose -f docker-compose.hetzner.yml logs --tail=20
EOF

echo ""
echo "Deployment completado!"
echo "Verificar en: http://116.203.234.222"
echo ""
echo "Para monitorear:"
echo "  ssh -i ~/.ssh/id_rsa_hetzner root@116.203.234.222"
echo "  cd /app && docker compose -f docker-compose.hetzner.yml logs -f"
