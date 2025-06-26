#!/bin/bash

# ========================================
# PREPARACIÓN DEL SERVIDOR HETZNER
# ========================================

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

echo "🚀 Preparando servidor Hetzner para Cosmo-web"
echo "=============================================="

# 1. Actualizar sistema
print_status "1. Actualizando sistema Ubuntu..."
apt update && apt upgrade -y

# 2. Instalar Docker y Docker Compose
print_status "2. Instalando Docker y Docker Compose..."
apt install -y apt-transport-https ca-certificates curl gnupg lsb-release

# Añadir repositorio oficial de Docker
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Habilitar Docker
systemctl enable docker
systemctl start docker

# 3. Crear estructura de directorios para volúmenes
print_status "3. Creando estructura de directorios..."
mkdir -p /mnt/hetzner-volume/{postgres,postgres-backup,redis,redis-logs,ssl,nginx/{logs,cache},app-logs}

# 4. Configurar permisos
print_status "4. Configurando permisos..."
chown -R 999:999 /mnt/hetzner-volume/postgres  # Usuario postgres en container
chown -R 999:999 /mnt/hetzner-volume/redis     # Usuario redis en container
chmod -R 755 /mnt/hetzner-volume/nginx
chmod -R 755 /mnt/hetzner-volume/ssl

# 5. Instalar certbot para SSL
print_status "5. Instalando Certbot para SSL..."
apt install -y certbot python3-certbot-nginx

# 6. Configurar firewall UFW
print_status "6. Configurando firewall..."
ufw --force enable
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw status

# 7. Configurar fail2ban para seguridad SSH
print_status "7. Instalando fail2ban..."
apt install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban

# 8. Crear directorio de la aplicación
print_status "8. Creando directorio de aplicación..."
mkdir -p /app
cd /app

# 9. Configurar logrotate para logs
print_status "9. Configurando rotación de logs..."
cat > /etc/logrotate.d/cosmo-web << EOF
/mnt/hetzner-volume/nginx/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 root root
    postrotate
        docker exec cosmo-hetzner-prod-nginx nginx -s reload
    endscript
}

/mnt/hetzner-volume/app-logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 root root
}
EOF

# 10. Configurar monitoreo básico
print_status "10. Configurando monitoreo básico..."
apt install -y htop iotop ncdu

# 11. Crear script de mantenimiento
print_status "11. Creando script de mantenimiento..."
cat > /root/maintenance.sh << 'EOF'
#!/bin/bash
echo "=== MANTENIMIENTO COSMO-WEB $(date) ==="

# Limpiar imágenes Docker no utilizadas
docker system prune -f

# Verificar espacio en disco
df -h | grep -E "(Filesystem|/mnt|/$)"

# Verificar contenedores
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Verificar logs grandes
find /mnt/hetzner-volume -name "*.log" -size +100M -ls

echo "=== FIN MANTENIMIENTO ==="
EOF

chmod +x /root/maintenance.sh

# 12. Configurar cron para mantenimiento
print_status "12. Configurando tareas automáticas..."
(crontab -l 2>/dev/null; echo "0 2 * * 0 /root/maintenance.sh >> /var/log/maintenance.log 2>&1") | crontab -

# 13. Verificar instalación
print_status "13. Verificando instalación..."
docker --version
docker compose version

print_success "✅ Servidor preparado correctamente!"
echo ""
print_status "📋 Siguientes pasos:"
echo "1. Copiar código de aplicación a /app"
echo "2. Configurar certificados SSL con certbot"
echo "3. Ejecutar docker-compose -f docker-compose.hetzner.yml up -d"
echo ""
print_status "🔧 Scripts útiles creados:"
echo "- /root/maintenance.sh - Mantenimiento semanal"
echo "- Logrotate configurado para logs"
echo "- Fail2ban activo para seguridad SSH"
echo ""
print_status "📁 Estructura de volúmenes:"
echo "- /mnt/hetzner-volume/postgres - Base de datos"
echo "- /mnt/hetzner-volume/redis - Cache"
echo "- /mnt/hetzner-volume/ssl - Certificados SSL"
echo "- /mnt/hetzner-volume/nginx - Logs de Nginx"
echo ""
print_warning "⚠️  IMPORTANTE: Configura tu dominio antes de generar certificados SSL"
