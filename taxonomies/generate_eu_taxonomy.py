#!/usr/bin/env python3
import requests
import json
import re
from bs4 import BeautifulSoup
import time

def clean_html(text):
    """Limpia HTML de un texto"""
    if not text:
        return ""
    
    # Usar BeautifulSoup para limpiar HTML
    soup = BeautifulSoup(text, 'html.parser')
    cleaned = soup.get_text()
    
    # Limpiar espacios extra
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    
    return cleaned

def safe_get_value(data, key, default=""):
    """Obtiene un valor de forma segura"""
    try:
        value = data.get(key, default)
        if value is None:
            return default
        return str(value).strip()
    except:
        return default

def fetch_eu_taxonomy():
    """Obtiene la taxonomía EU desde la API externa"""
    print("🔄 Obteniendo taxonomía EU desde la API externa...")
    
    base_url = "https://webgate.ec.europa.eu/sft/api/v1/en"
    
    try:
        # Obtener sectores
        print("📊 Obteniendo sectores...")
        sectors_response = requests.get(f"{base_url}/sectors/objective/41", timeout=30)
        sectors_response.raise_for_status()
        sectors_data = sectors_response.json()
        
        # Obtener actividades
        print("📋 Obteniendo actividades...")
        activities_response = requests.get(f"{base_url}/activities/objective/41", timeout=30)
        activities_response.raise_for_status()
        activities_data = activities_response.json()
        
        return sectors_data, activities_data
        
    except Exception as e:
        print(f"❌ Error obteniendo datos de la API EU: {e}")
        return None, None

def process_eu_data(sectors_data, activities_data):
    """Procesa los datos de EU y los limpia"""
    print("🧹 Procesando y limpiando datos...")
    
    # Procesar sectores
    sectors = []
    sectors_dict = {}
    
    for sector in sectors_data:
        sector_id = safe_get_value(sector, "id")
        if sector_id:
            sector_name = clean_html(safe_get_value(sector, "name"))
            sector_description = clean_html(safe_get_value(sector, "description"))
            
            sectors_dict[sector_id] = {
                "id": sector_id,
                "name": sector_name,
                "description": sector_description
            }
    
    sectors = list(sectors_dict.values())
    
    # Procesar actividades
    activities = []
    activities_dict = {}
    
    for activity in activities_data:
        activity_id = safe_get_value(activity, "id")
        if activity_id:
            activity_name = clean_html(safe_get_value(activity, "name"))
            activity_description = clean_html(safe_get_value(activity, "description"))
            sector_id = safe_get_value(activity, "sectorId")
            nace_codes = safe_get_value(activity, "naceCodes", "")
            
            # Limpiar códigos NACE
            if nace_codes:
                nace_codes = re.sub(r'[^\w\s,.-]', '', nace_codes)
            
            activities_dict[activity_id] = {
                "id": activity_id,
                "name": activity_name,
                "description": activity_description,
                "sectorId": sector_id,
                "naceCodes": nace_codes
            }
    
    activities = list(activities_dict.values())
    
    return sectors, activities

def save_eu_taxonomy(sectors, activities):
    """Guarda la taxonomía EU en formato JSON"""
    print("💾 Guardando taxonomía EU...")
    
    taxonomy_data = {
        "country": "EU",
        "name": "EU Taxonomy for Sustainable Activities",
        "version": "2023",
        "sectors": sectors,
        "activities": activities
    }
    
    # Guardar JSON
    output_path = '../packages/shared/src/data/taxonomy-eu.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ EU: {len(sectors)} sectores, {len(activities)} actividades -> {output_path}")
    
    return output_path

def main():
    """Función principal"""
    print("🚀 Generando taxonomía EU limpia...")
    print("=" * 50)
    
    # Obtener datos de la API
    sectors_data, activities_data = fetch_eu_taxonomy()
    
    if sectors_data is None or activities_data is None:
        print("❌ No se pudieron obtener los datos de la API EU")
        return
    
    # Procesar datos
    sectors, activities = process_eu_data(sectors_data, activities_data)
    
    # Guardar JSON
    output_path = save_eu_taxonomy(sectors, activities)
    
    print("=" * 50)
    print("✅ Taxonomía EU generada exitosamente!")
    print(f"📁 Archivo: {output_path}")
    print("💡 Ahora puedes usar este archivo JSON en lugar de la API externa")

if __name__ == "__main__":
    main()
