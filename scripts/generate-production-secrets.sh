#!/bin/bash

echo "🔐 Generando TODOS los secrets para producción..."
echo ""
echo "# ========================================="
echo "# NUEVOS SECRETS PARA PRODUCCIÓN"
echo "# ========================================="
echo ""

# Database & Redis
DB_PASSWORD=$(openssl rand -base64 32 | tr -d '=+/' | cut -c1-32)
REDIS_PASSWORD=$(openssl rand -base64 32 | tr -d '=+/' | cut -c1-32)

echo "# Database & Redis"
echo "POSTGRES_PASSWORD=$DB_PASSWORD"
echo "REDIS_PASSWORD=$REDIS_PASSWORD"
echo ""

# JWT Secrets
JWT_SECRET=$(openssl rand -base64 64)
NEXTAUTH_SECRET=$(openssl rand -base64 64)

echo "# JWT & Authentication"
echo "JWT_SECRET=$JWT_SECRET"
echo "NEXTAUTH_SECRET=$NEXTAUTH_SECRET"
echo ""

# URLs with new passwords
echo "# Connection URLs"
echo "DATABASE_URL=postgresql://cosmo_prod_user:$DB_PASSWORD@postgres:5432/cosmo_production"
echo "REDIS_URL=redis://:$REDIS_PASSWORD@redis:6379"
echo ""

echo "# ========================================="
echo "# SECRETS EXTERNOS A RENOVAR MANUALMENTE:"
echo "# ========================================="
echo "• DEEPSEEK_API_KEY - Renovar en: https://platform.deepseek.com/api_keys"
echo "• QUICKBOOKS_CLIENT_ID - Renovar en: QuickBooks Developer Console"
echo "• QUICKBOOKS_CLIENT_SECRET - Renovar en: QuickBooks Developer Console"
echo ""
echo "✅ Copia estos valores al archivo .env.hetzner.production"
echo "⚠️  IMPORTANTE: Guarda estos valores de forma segura"
echo ""
echo "📋 Para actualizar GitHub Secrets después:"
echo "   1. Edita .env.hetzner.production con los nuevos valores"
echo "   2. Copia el contenido a GitHub → Settings → Secrets → HETZNER_ENV_CONTENT"
