#!/bin/bash

# =============================================================================
# 🔍 SCRIPT DE VERIFICACIÓN DE BASE DE DATOS
# =============================================================================
# Este script verifica el estado de la base de datos antes de ejecutar migraciones

set -e

echo "🔍 Verificando estado de la base de datos..."

# Cargar variables de entorno
if [ -f ".env" ]; then
    set -a
    source .env
    set +a
    echo "✅ Variables de entorno cargadas"
fi

# Verificar variables críticas
echo "🔍 Verificando variables críticas..."
if [ -z "$DATABASE_HOST" ] || [ -z "$DATABASE_USER" ] || [ -z "$DATABASE_PASSWORD" ] || [ -z "$DATABASE_DB" ]; then
    echo "❌ Variables de base de datos faltantes"
    exit 1
fi

echo "✅ Variables críticas verificadas"

# Verificar conectividad a AWS RDS
echo "🔍 Verificando conectividad a AWS RDS..."
if docker run --rm postgres:15-alpine psql "postgresql://${DATABASE_USER}:${DATABASE_PASSWORD}@${DATABASE_HOST}:${DATABASE_PORT:-5432}/${DATABASE_DB}" -c "SELECT 1;" >/dev/null 2>&1; then
    echo "✅ Conectividad a AWS RDS verificada"
else
    echo "❌ No se puede conectar a AWS RDS"
    exit 1
fi

echo "✅ Verificación de base de datos completada" 