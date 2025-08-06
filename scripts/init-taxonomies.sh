#!/bin/bash

# Script para sincronizar taxonomías automáticamente
# Se ejecuta después de las migraciones durante la inicialización

set -e

echo "🔄 Iniciando sincronización automática de taxonomías..."

# Esperar a que la API esté lista
echo "⏳ Esperando a que la API esté disponible..."
until curl -f http://localhost:4000/health > /dev/null 2>&1; do
    echo "   Esperando API..."
    sleep 5
done

echo "✅ API disponible"

# Función para sincronizar taxonomías con reintentos
sync_taxonomies() {
    local endpoint=$1
    local description=$2
    local max_retries=3
    local retry_count=0
    
    while [ $retry_count -lt $max_retries ]; do
        echo "🔄 Intentando sincronizar $description (intento $((retry_count + 1))/$max_retries)..."
        
        if curl -X POST "http://localhost:4000$endpoint" > /dev/null 2>&1; then
            echo "✅ $description sincronizada correctamente"
            return 0
        else
            echo "❌ Error sincronizando $description"
            retry_count=$((retry_count + 1))
            if [ $retry_count -lt $max_retries ]; then
                echo "⏳ Reintentando en 10 segundos..."
                sleep 10
            fi
        fi
    done
    
    echo "❌ Falló la sincronización de $description después de $max_retries intentos"
    return 1
}

# Verificar si las taxonomías necesitan actualización usando el nuevo sistema
check_taxonomy_status() {
    echo "🔍 Verificando estado actual de taxonomías..."
    
    # Usar el nuevo endpoint de verificación
    if curl -f http://localhost:4000/taxonomy/check-updates > /dev/null 2>&1; then
        local update_check=$(curl -s http://localhost:4000/taxonomy/check-updates)
        local needs_update=$(echo "$update_check" | jq -r '.needsUpdate' 2>/dev/null || echo "true")
        
        if [ "$needs_update" = "false" ]; then
            echo "✅ Las taxonomías están actualizadas"
            return 0
        else
            local reason=$(echo "$update_check" | jq -r '.reason' 2>/dev/null || echo "Razón desconocida")
            echo "⚠️  Las taxonomías necesitan actualización: $reason"
            return 1
        fi
    fi
    
    echo "⚠️  No se pudo verificar el estado, procediendo con sincronización..."
    return 1
}

# Sincronizar taxonomías solo si es necesario
if check_taxonomy_status; then
    echo "✅ Las taxonomías ya están actualizadas, no es necesario sincronizar"
else
    echo "🔄 Iniciando sincronización de taxonomías..."
    
    # Obtener información detallada del estado
    echo "📊 Estado detallado de taxonomías:"
    if curl -f http://localhost:4000/taxonomy/status > /dev/null 2>&1; then
        curl -s http://localhost:4000/taxonomy/status | jq '.' 2>/dev/null || echo "No se pudo obtener estado detallado"
    fi
    
    # Sincronizar taxonomías LATAM
    if sync_taxonomies "/taxonomy/sync/latam" "taxonomías LATAM"; then
        echo "✅ Sincronización de taxonomías LATAM completada"
    else
        echo "⚠️  La sincronización de taxonomías LATAM falló"
    fi
    
    # Sincronizar taxonomía EU (opcional, puede fallar si no hay conexión externa)
    if sync_taxonomies "/taxonomy/sync" "taxonomía EU"; then
        echo "✅ Sincronización de taxonomía EU completada"
    else
        echo "⚠️  La sincronización de taxonomía EU falló (puede ser normal si no hay conexión externa)"
    fi
    
    # Verificar estado después de la sincronización
    echo "🔍 Verificando estado después de la sincronización..."
    sleep 5
    if check_taxonomy_status; then
        echo "✅ Sincronización completada exitosamente"
    else
        echo "⚠️  Algunas taxonomías aún pueden necesitar actualización"
    fi
fi

echo "🚀 Inicialización de taxonomías completada"
echo "💡 Para verificar el estado: make taxonomy-status"
echo "💡 Para verificar actualizaciones: make taxonomy-check-updates"
echo "💡 Para sincronizar manualmente: make taxonomy-sync-latam" 