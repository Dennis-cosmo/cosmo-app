#!/bin/bash

# ===========================================
# 🔐 SSL Setup Script for Hetzner Deployment
# ===========================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DOMAIN="${1:-simplycosmo.com}"
EMAIL="${2:-info@simplycosmo.com}"
SHARED_VOLUME="/mnt/volumes/shared"
CERTS_DIR="$SHARED_VOLUME/ssl"
NGINX_CONF_DIR="$SHARED_VOLUME/nginx"

echo -e "${BLUE}🔐 Setting up SSL with Let's Encrypt for $DOMAIN${NC}"
echo -e "${BLUE}📧 Admin email: $EMAIL${NC}"

# Function to print colored output
print_step() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   print_error "This script must be run as root"
   exit 1
fi

# Step 1: Install Certbot
print_step "Installing Certbot..."
apt update
apt install -y certbot python3-certbot-nginx

# Step 2: Create directories for SSL certificates
print_step "Creating SSL directories..."
mkdir -p "$CERTS_DIR"
mkdir -p "$NGINX_CONF_DIR"
mkdir -p "/var/www/certbot"

# Step 3: Stop nginx if running (from docker)
print_step "Stopping existing nginx..."
cd /app
docker compose -f docker-compose.hetzner.yml stop nginx 2>/dev/null || true

# Step 4: Get SSL certificate
print_step "Obtaining SSL certificate for $DOMAIN..."
certbot certonly \
    --standalone \
    --email "$EMAIL" \
    --agree-tos \
    --no-eff-email \
    --domains "$DOMAIN,www.$DOMAIN" \
    --non-interactive

# Step 5: Copy certificates to shared volume
print_step "Copying certificates to shared volume..."
cp -r /etc/letsencrypt "$CERTS_DIR/"
chmod -R 755 "$CERTS_DIR"

# Step 6: Copy SSL nginx config
print_step "Setting up SSL nginx configuration..."
cp /app/nginx.hetzner.ssl.conf "$NGINX_CONF_DIR/nginx.conf"

# Step 7: Update docker-compose for SSL
print_step "Updating docker-compose for SSL..."
cat > /tmp/docker-compose.ssl.patch << 'EOF'
# Add to nginx service volumes:
# - /mnt/volumes/shared/ssl/letsencrypt:/etc/letsencrypt:ro
# - /mnt/volumes/shared/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
# - /var/www/certbot:/var/www/certbot
# Add ports:
# - "443:443"
EOF

# Step 8: Create certificate renewal script
print_step "Creating certificate renewal script..."
cat > /etc/cron.d/certbot-renewal << EOF
# Renew SSL certificates twice daily
0 12 * * * root certbot renew --quiet --post-hook "cd /app && docker compose -f docker-compose.hetzner.yml restart nginx"
0 0 * * * root certbot renew --quiet --post-hook "cd /app && docker compose -f docker-compose.hetzner.yml restart nginx"
EOF

# Step 9: Update docker-compose.hetzner.yml
print_step "Updating docker-compose configuration..."
cd /app

# Backup original
cp docker-compose.hetzner.yml docker-compose.hetzner.yml.backup

# Update nginx service for SSL
cat > /tmp/nginx-ssl-update.yml << 'EOF'
  nginx:
    image: nginx:alpine
    container_name: app-nginx
    ports:
      - "80:80"
      - "443:443"  # Add HTTPS port
    volumes:
      - /mnt/volumes/shared/nginx/nginx.conf:/etc/nginx/nginx.conf:ro  # SSL config
      - /mnt/volumes/shared/ssl/letsencrypt:/etc/letsencrypt:ro        # SSL certificates
      - /var/www/certbot:/var/www/certbot                             # Certbot challenges
      - /mnt/volumes/shared/logs/nginx:/var/log/nginx                 # Logs to shared volume
    depends_on:
      - web
      - api
    networks:
      - cosmo-network
    restart: unless-stopped
EOF

print_step "SSL configuration completed!"

echo -e "${GREEN}"
echo "=========================================="
echo "🎉 SSL Setup Complete!"
echo "=========================================="
echo -e "${NC}"
echo "Next steps:"
echo "1. Update your docker-compose.hetzner.yml nginx service with SSL configuration"
echo "2. Restart your containers: docker compose -f docker-compose.hetzner.yml up -d"
echo "3. Test HTTPS: https://$DOMAIN"
echo ""
echo "SSL Certificates location: $CERTS_DIR/letsencrypt"
echo "Nginx SSL config: $NGINX_CONF_DIR/nginx.conf"
echo ""
echo "Certificate renewal: Automatic (twice daily via cron)"
echo ""
print_warning "Remember to update your domain DNS to point to this server: $(curl -s ifconfig.me)"
echo ""
