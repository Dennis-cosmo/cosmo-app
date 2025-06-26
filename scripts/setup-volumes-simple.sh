#!/bin/bash

# Configuración de volúmenes externos Hetzner para Cosmo-web
set -e

echo "Configurando volúmenes externos de Hetzner..."

# Verificar que los volúmenes estén disponibles
echo "Volúmenes detectados:"
lsblk | grep -E "sd[b-z]"

echo ""
echo "Configuración automática:"
echo "- /dev/sdb (20GB) -> PostgreSQL"
echo "- /dev/sdc (10GB) -> Datos compartidos (SSL, logs, Redis)"

# Formatear volúmenes si no están formateados
if ! blkid /dev/sdb > /dev/null 2>&1; then
    echo "Formateando /dev/sdb..."
    mkfs.ext4 -F -L "cosmo-postgres" /dev/sdb
fi

if ! blkid /dev/sdc > /dev/null 2>&1; then
    echo "Formateando /dev/sdc..."
    mkfs.ext4 -F -L "cosmo-shared" /dev/sdc
fi

# Crear puntos de montaje
mkdir -p /mnt/volumes/{postgres,shared}

# Configurar montaje automático
echo "Configurando montaje automático..."
POSTGRES_UUID=$(blkid -s UUID -o value /dev/sdb)
SHARED_UUID=$(blkid -s UUID -o value /dev/sdc)

# Backup del fstab
cp /etc/fstab /etc/fstab.backup.$(date +%Y%m%d_%H%M%S)

# Añadir entradas al fstab
cat >> /etc/fstab << EOF

# Volúmenes Hetzner para Cosmo-web
UUID=$POSTGRES_UUID /mnt/volumes/postgres ext4 defaults,nofail,noatime 0 2
UUID=$SHARED_UUID /mnt/volumes/shared ext4 defaults,nofail,noatime 0 2
EOF

# Montar volúmenes
echo "Montando volúmenes..."
mount -a

# Crear estructura de directorios
echo "Creando estructura de directorios..."
mkdir -p /mnt/volumes/postgres/data
mkdir -p /mnt/volumes/shared/{ssl,logs/nginx,logs/app,redis,backups}

# Migrar datos existentes si existen
if [ -d "/mnt/hetzner-volume/postgres" ] && [ -n "$(ls -A /mnt/hetzner-volume/postgres 2>/dev/null)" ]; then
    echo "Migrando datos de PostgreSQL..."
    cp -a /mnt/hetzner-volume/postgres/* /mnt/volumes/postgres/data/ 2>/dev/null || true
fi

if [ -d "/mnt/hetzner-volume/ssl" ] && [ -n "$(ls -A /mnt/hetzner-volume/ssl 2>/dev/null)" ]; then
    echo "Migrando certificados SSL..."
    cp -a /mnt/hetzner-volume/ssl/* /mnt/volumes/shared/ssl/ 2>/dev/null || true
fi

# Configurar permisos
echo "Configurando permisos..."
chown -R 999:999 /mnt/volumes/postgres
chown -R 999:999 /mnt/volumes/shared/redis
chown -R root:root /mnt/volumes/shared/ssl
chown -R root:root /mnt/volumes/shared/logs
chown -R root:root /mnt/volumes/shared/backups

chmod -R 700 /mnt/volumes/postgres
chmod -R 755 /mnt/volumes/shared/ssl
chmod -R 755 /mnt/volumes/shared/logs
chmod -R 755 /mnt/volumes/shared/redis
chmod -R 755 /mnt/volumes/shared/backups

# Crear symlinks para compatibilidad
echo "Creando enlaces simbólicos..."
rm -rf /mnt/hetzner-volume/postgres /mnt/hetzner-volume/ssl /mnt/hetzner-volume/nginx /mnt/hetzner-volume/app-logs /mnt/hetzner-volume/redis 2>/dev/null || true

ln -sf /mnt/volumes/postgres/data /mnt/hetzner-volume/postgres
ln -sf /mnt/volumes/shared/ssl /mnt/hetzner-volume/ssl
ln -sf /mnt/volumes/shared/logs/nginx /mnt/hetzner-volume/nginx
ln -sf /mnt/volumes/shared/logs/app /mnt/hetzner-volume/app-logs
ln -sf /mnt/volumes/shared/redis /mnt/hetzner-volume/redis

# Verificar configuración
echo ""
echo "Verificación:"
df -h | grep volumes
echo ""
echo "Configuración completada:"
echo "- PostgreSQL: /dev/sdb -> /mnt/volumes/postgres (20GB)"
echo "- Datos compartidos: /dev/sdc -> /mnt/volumes/shared (10GB)"
echo "- Costo total: $1.50/mes"
echo ""
echo "Los datos ahora persisten independientemente del servidor."
