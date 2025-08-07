#!/usr/bin/env python3
"""
Script para limpiar HTML de los datos de taxonomía EU en la base de datos
Usa las credenciales del archivo .env para conectarse a la base de datos
"""

import os
import sys
import psycopg2
import re
from datetime import datetime

def load_env_file(env_file):
    """Carga variables de entorno desde un archivo .env"""
    if not os.path.exists(env_file):
        print(f"❌ Archivo {env_file} no encontrado")
        return False
    
    print(f"📁 Cargando variables de entorno desde {env_file}")
    
    with open(env_file, 'r') as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                key, value = line.split('=', 1)
                os.environ[key] = value
    
    return True

def get_database_connection():
    """Obtiene conexión a la base de datos usando variables de entorno"""
    try:
        # Intentar usar DATABASE_URL primero
        database_url = os.getenv('DATABASE_URL')
        if database_url:
            print("🔗 Conectando usando DATABASE_URL")
            return psycopg2.connect(database_url)
        
        # Fallback a variables individuales
        host = os.getenv('DATABASE_HOST', 'localhost')
        port = os.getenv('DATABASE_PORT', '5432')
        database = os.getenv('DATABASE_DB', os.getenv('POSTGRES_DB'))
        user = os.getenv('DATABASE_USER', os.getenv('POSTGRES_USER'))
        password = os.getenv('POSTGRES_PASSWORD')
        
        if not all([host, database, user, password]):
            print("❌ Faltan variables de entorno para la conexión a la base de datos")
            print("   Necesitas: DATABASE_HOST, DATABASE_DB, DATABASE_USER, POSTGRES_PASSWORD")
            return None
        
        print(f"🔗 Conectando a {host}:{port}/{database} como {user}")
        return psycopg2.connect(
            host=host,
            port=port,
            database=database,
            user=user,
            password=password
        )
        
    except Exception as e:
        print(f"❌ Error conectando a la base de datos: {e}")
        return None

def clean_html(text):
    """Limpia HTML de un texto"""
    if not text:
        return ""
    
    # Remover tags HTML
    cleaned = re.sub(r'<[^>]*>', '', text)
    
    # Reemplazar entidades HTML comunes
    html_entities = {
        '&nbsp;': ' ',
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&apos;': "'"
    }
    
    for entity, replacement in html_entities.items():
        cleaned = cleaned.replace(entity, replacement)
    
    # Limpiar espacios extra
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    
    return cleaned

def clean_eu_taxonomy_data(conn):
    """Limpia HTML de los datos de taxonomía EU"""
    print("🧹 Iniciando limpieza de datos de taxonomía EU...")
    
    cursor = conn.cursor()
    cleaned_count = 0
    
    try:
        # Obtener actividades de EU
        cursor.execute("SELECT id, description FROM taxonomy_activity WHERE country = 'EU'")
        activities = cursor.fetchall()
        
        print(f"📋 Encontradas {len(activities)} actividades de EU")
        
        # Limpiar actividades
        for activity_id, description in activities:
            if description and '<' in description and '>' in description:
                original_desc = description
                cleaned_desc = clean_html(description)
                
                if cleaned_desc != original_desc:
                    cursor.execute(
                        "UPDATE taxonomy_activity SET description = %s WHERE id = %s",
                        (cleaned_desc, activity_id)
                    )
                    cleaned_count += 1
                    print(f"   ✅ Actividad {activity_id}: HTML limpiado")
        
        # Obtener sectores de EU (verificar estructura de la tabla)
        cursor.execute("SELECT column_name FROM information_schema.columns WHERE table_name = 'taxonomy_sector'")
        sector_columns = [col[0] for col in cursor.fetchall()]
        
        if 'description' in sector_columns:
            cursor.execute("SELECT id, description FROM taxonomy_sector WHERE country = 'EU'")
            sectors = cursor.fetchall()
            
            print(f"📊 Encontrados {len(sectors)} sectores de EU")
            
            # Limpiar sectores
            for sector_id, description in sectors:
                if description and '<' in description and '>' in description:
                    original_desc = description
                    cleaned_desc = clean_html(description)
                    
                    if cleaned_desc != original_desc:
                        cursor.execute(
                            "UPDATE taxonomy_sector SET description = %s WHERE id = %s",
                            (cleaned_desc, sector_id)
                        )
                        cleaned_count += 1
                        print(f"   ✅ Sector {sector_id}: HTML limpiado")
        else:
            print("📊 No se encontró columna 'description' en taxonomy_sector")
        
        # Commit cambios
        conn.commit()
        
        print(f"✅ Limpieza completada: {cleaned_count} elementos limpiados")
        return cleaned_count
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Error durante la limpieza: {e}")
        return 0
    finally:
        cursor.close()

def main():
    """Función principal"""
    print("🚀 Script de limpieza de taxonomía EU")
    print("=" * 50)
    
    # Determinar archivo .env a usar
    env_file = ".env"
    if len(sys.argv) > 1:
        if sys.argv[1] == "prod":
            env_file = ".env.hetzner.production"
        elif sys.argv[1] == "dev":
            env_file = ".env.dev"
    
    print(f"🔧 Usando archivo de entorno: {env_file}")
    
    # Cargar variables de entorno
    if not load_env_file(env_file):
        sys.exit(1)
    
    # Conectar a la base de datos
    conn = get_database_connection()
    if not conn:
        sys.exit(1)
    
    try:
        # Limpiar datos
        cleaned_count = clean_eu_taxonomy_data(conn)
        
        if cleaned_count > 0:
            print(f"🎉 ¡Éxito! Se limpiaron {cleaned_count} elementos de HTML")
        else:
            print("ℹ️  No se encontraron elementos con HTML para limpiar")
            
    finally:
        conn.close()
    
    print("=" * 50)
    print("✅ Script completado")

if __name__ == "__main__":
    main()
