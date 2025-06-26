#!/bin/bash

# Script para extraer la versión de Node.js desde package.json
# Usado por GitHub Actions y otros scripts de CI/CD

set -e

# Función para extraer versión de Node.js
get_node_version() {
    local package_json="package.json"
    
    if [ ! -f "$package_json" ]; then
        echo "❌ package.json not found"
        echo "22" # fallback version
        return 1
    fi
    
    # Extraer versión usando node (más confiable que jq)
    local raw_version=$(node -p "
        try {
            const pkg = require('./package.json');
            pkg.engines && pkg.engines.node ? pkg.engines.node : '22.0.0';
        } catch(e) {
            '22.0.0';
        }
    " 2>/dev/null || echo "22.0.0")
    
    echo "🔍 Raw version from engines: $raw_version" >&2
    
    # Limpiar la versión (remover símbolos como >=, ^, ~, etc.)
    local clean_version=$(echo "$raw_version" | sed 's/[><=^~]//g' | sed 's/\.0\.0$//g' | sed 's/\.0$//g')
    
    echo "🧹 Cleaned version: $clean_version" >&2
    
    # Validar que es una versión válida
    if [[ $clean_version =~ ^[0-9]+(\.[0-9]+)?(\.[0-9]+)?$ ]]; then
        # Si es una versión completa como 22.1.0, usar solo major.minor
        local major_minor=$(echo "$clean_version" | cut -d. -f1-2)
        echo "✅ Using Node.js version: $major_minor" >&2
        echo "$major_minor"
    else
        echo "⚠️ Invalid version format, using fallback: 22" >&2
        echo "22"
    fi
}

# Usar función si el script se ejecuta directamente
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    get_node_version
fi
