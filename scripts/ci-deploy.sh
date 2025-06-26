#!/bin/bash

# Script de deployment específico para CI/CD
# Optimizado para ejecutarse desde GitHub Actions u otros CI/CD

set -e  # Salir en cualquier error

# Variables de entorno
DEPLOY_ENV=${DEPLOY_ENV:-production}
SERVER_IP=${SERVER_IP:-116.203.234.222}
SERVER_USER=${SERVER_USER:-root}
APP_PATH=${APP_PATH:-/app}

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función de logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Función para verificar prerrequisitos
check_prerequisites() {
    log "🔍 Checking prerequisites..."
    
    # Verificar que tenemos las herramientas necesarias
    if ! command -v rsync &> /dev/null; then
        error "rsync is required but not installed"
        exit 1
    fi
    
    if ! command -v ssh &> /dev/null; then
        error "ssh is required but not installed"
        exit 1
    fi
    
    # Verificar que el archivo de configuración existe
    if [ ! -f ".env.hetzner.production" ]; then
        error ".env.hetzner.production file not found"
        exit 1
    fi
    
    # Verificar que docker-compose.hetzner.yml existe
    if [ ! -f "docker-compose.hetzner.yml" ]; then
        error "docker-compose.hetzner.yml file not found"
        exit 1
    fi
    
    success "Prerequisites check passed"
}

# Función para verificar conectividad SSH
check_ssh_connectivity() {
    log "🔑 Testing SSH connectivity..."
    
    if ssh -o ConnectTimeout=10 -o BatchMode=yes ${SERVER_USER}@${SERVER_IP} exit; then
        success "SSH connectivity verified"
    else
        error "Cannot connect to server via SSH"
        exit 1
    fi
}

# Función para hacer backup antes del deployment
create_backup() {
    log "💾 Creating pre-deployment backup..."
    
    ssh ${SERVER_USER}@${SERVER_IP} << EOF
        cd ${APP_PATH}
        
        # Crear backup de la base de datos si está corriendo
        if docker compose -f docker-compose.hetzner.yml ps postgres | grep -q "Up"; then
            echo "Creating database backup..."
            docker compose -f docker-compose.hetzner.yml exec -T postgres pg_dump -U cosmo_prod_user cosmo_production > backup_pre_deploy_\$(date +%Y%m%d_%H%M%S).sql 2>/dev/null || echo "Database backup failed (might be normal if DB is not ready)"
        else
            echo "PostgreSQL not running, skipping database backup"
        fi
        
        # Crear backup de archivos importantes
        mkdir -p /backups
        tar -czf /backups/app_backup_\$(date +%Y%m%d_%H%M%S).tar.gz -C ${APP_PATH} . --exclude='node_modules' --exclude='.git' 2>/dev/null || true
EOF
    
    success "Backup completed"
}

# Función principal de deployment
deploy_application() {
    log "🚀 Starting application deployment..."
    
    # Copiar archivos de aplicación
    log "📁 Copying application files..."
    rsync -avz --delete \
        --exclude 'node_modules' \
        --exclude '.git' \
        --exclude '.next' \
        --exclude '*.log' \
        --exclude '.DS_Store' \
        ./ ${SERVER_USER}@${SERVER_IP}:${APP_PATH}/
    
    # Copiar configuración de producción
    log "⚙️ Copying production configuration..."
    scp .env.hetzner.production ${SERVER_USER}@${SERVER_IP}:${APP_PATH}/.env
    
    success "Files copied successfully"
}

# Función para ejecutar deployment en el servidor
execute_deployment() {
    log "🔧 Executing deployment on server..."
    
    ssh ${SERVER_USER}@${SERVER_IP} << 'EOF'
        cd /app
        
        echo "🐳 Verifying Docker installation..."
        docker --version
        docker compose version
        
        echo "🛑 Stopping current services..."
        docker compose -f docker-compose.hetzner.yml down || true
        
        echo "🧹 Cleaning up resources..."
        docker system prune -f
        
        echo "🏗️ Building and starting services..."
        docker compose -f docker-compose.hetzner.yml up -d --build
        
        echo "⏳ Waiting for services to stabilize..."
        sleep 45
        
        echo "📊 Checking services status..."
        docker compose -f docker-compose.hetzner.yml ps
        
        echo "📋 Showing recent logs..."
        docker compose -f docker-compose.hetzner.yml logs --tail=10
EOF
    
    success "Deployment executed on server"
}

# Función de health check
perform_health_check() {
    log "🏥 Performing health check..."
    
    local max_attempts=5
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        log "Health check attempt $attempt/$max_attempts..."
        
        if curl -f -s --max-time 30 "http://${SERVER_IP}" > /dev/null; then
            success "Health check passed - Application is responding"
            return 0
        else
            warning "Health check failed, attempt $attempt/$max_attempts"
            
            if [ $attempt -eq $max_attempts ]; then
                error "Health check failed after $max_attempts attempts"
                
                # Obtener logs para debugging
                log "🔍 Getting logs for debugging..."
                ssh ${SERVER_USER}@${SERVER_IP} "cd ${APP_PATH} && docker compose -f docker-compose.hetzner.yml logs --tail=50"
                
                return 1
            fi
            
            sleep 15
        fi
        
        ((attempt++))
    done
}

# Función para obtener información del deployment
deployment_summary() {
    log "📊 Deployment Summary:"
    echo "  ✅ Environment: ${DEPLOY_ENV}"
    echo "  🌐 URL: http://${SERVER_IP}"
    echo "  📅 Deployment time: $(date)"
    echo "  🖥️  Server: ${SERVER_USER}@${SERVER_IP}"
    
    if [ -n "${GITHUB_SHA}" ]; then
        echo "  🔗 Commit: ${GITHUB_SHA}"
    fi
    
    if [ -n "${GITHUB_ACTOR}" ]; then
        echo "  👤 Triggered by: ${GITHUB_ACTOR}"
    fi
}

# Función principal
main() {
    log "🚀 Starting CI/CD deployment to Hetzner..."
    
    check_prerequisites
    check_ssh_connectivity
    create_backup
    deploy_application
    execute_deployment
    
    if perform_health_check; then
        success "🎉 Deployment completed successfully!"
        deployment_summary
        exit 0
    else
        error "❌ Deployment failed health check"
        exit 1
    fi
}

# Manejo de errores
trap 'error "Deployment failed due to error on line $LINENO"' ERR

# Ejecutar función principal si el script se ejecuta directamente
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
