#!/usr/bin/env python3
import pandas as pd
import json
import numpy as np

def clean_value(value):
    """Limpia valores NaN, None, y otros valores inválidos"""
    if pd.isna(value) or value is None:
        return None
    if isinstance(value, (int, float)) and np.isnan(value):
        return None
    
    # Convertir a string y limpiar
    cleaned = str(value).strip()
    
    # Remover caracteres de nueva línea y tabulaciones que pueden romper JSON
    cleaned = cleaned.replace('\n', ' ').replace('\r', ' ').replace('\t', ' ')
    
    # Remover múltiples espacios consecutivos
    import re
    cleaned = re.sub(r'\s+', ' ', cleaned)
    
    return cleaned

def safe_get_value(row, column, default=""):
    """Obtiene un valor de forma segura, manejando NaN"""
    try:
        value = row[column]
        cleaned_value = clean_value(value)
        return cleaned_value if cleaned_value is not None else default
    except (KeyError, IndexError):
        return default

def extract_colombia_data():
    """Extrae y estructura los datos reales de Colombia"""
    print("Procesando datos de Colombia...")
    
    try:
        # Leer datos de Colombia
        col_sectors = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='COL_Sector')
        col_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='COL_Activity')
        
        # Crear estructura JSON - Sectores con manejo de duplicados
        sectors_dict = {}
        for idx, row in col_sectors.iterrows():
            sector_id = safe_get_value(row, "Sector_CIIU")
            if sector_id and sector_id != "":
                sector_name = safe_get_value(row, "Name_CIIU", f"Sector {sector_id}")
                sector_taxonomy = safe_get_value(row, "Sector_Taxonomy", f"Actividades del sector {sector_id}")
                
                if sector_id in sectors_dict:
                    # Si ya existe el sector, combinar las descripciones
                    existing_desc = sectors_dict[sector_id]["description"]
                    if sector_taxonomy not in existing_desc:
                        sectors_dict[sector_id]["description"] = f"{existing_desc} / {sector_taxonomy}"
                    print(f"⚠️  Sector duplicado encontrado en CO: {sector_id} - Combinando descripciones")
                else:
                    sectors_dict[sector_id] = {
                        "id": sector_id,
                        "name": sector_name,
                        "description": sector_taxonomy
                    }
        
        # Convertir diccionario a lista
        sectors = list(sectors_dict.values())
        
        # Crear estructura JSON - Actividades con manejo de duplicados
        activities_dict = {}
        for idx, row in col_activities.iterrows():
            activity_id = safe_get_value(row, "Activity_ID")
            sector_id = safe_get_value(row, "Sector_CIIU")
            
            if activity_id and activity_id != "" and sector_id and sector_id != "":
                activity_name = safe_get_value(row, "Name", f"Actividad {activity_id}")
                activity_desc = safe_get_value(row, "Description", activity_name)
                
                if activity_id in activities_dict:
                    # Si ya existe la actividad, combinar las descripciones
                    existing_desc = activities_dict[activity_id]["description"]
                    if activity_desc not in existing_desc:
                        activities_dict[activity_id]["description"] = f"{existing_desc} / {activity_desc}"
                    print(f"⚠️  Actividad duplicada encontrada en CO: {activity_id} - Combinando descripciones")
                else:
                    activity_data = {
                        "id": activity_id,
                        "name": activity_name,
                        "description": activity_desc,
                        "sectorId": sector_id,
                        "ciiu": safe_get_value(row, "CIIU_code", "")
                    }
                    activities_dict[activity_id] = activity_data
        
        # Convertir diccionario a lista
        activities = list(activities_dict.values())
        
        taxonomy_data = {
            "country": "CO",
            "name": "Taxonomía Verde Colombia",
            "version": "2022",
            "sectors": sectors,
            "activities": activities
        }
        
        # Guardar JSON
        output_path = '../packages/shared/src/data/taxonomy-co.json'
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Colombia: {len(sectors)} sectores, {len(activities)} actividades -> {output_path}")
        
    except Exception as e:
        print(f"❌ Error procesando Colombia: {e}")

def extract_panama_data():
    """Extrae y estructura los datos reales de Panamá"""
    print("Procesando datos de Panamá...")
    
    try:
        # Leer datos de Panamá
        pan_sectors = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='PAN_Sector')
        pan_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='PAN_Activity')
        
        # Crear estructura JSON - Sectores con manejo de duplicados
        sectors_dict = {}
        for idx, row in pan_sectors.iterrows():
            sector_id = safe_get_value(row, "Sector_CINU")
            if sector_id and sector_id != "":
                sector_name = safe_get_value(row, "Name_CINU", f"Sector {sector_id}")
                sector_taxonomy = safe_get_value(row, "Sector_Taxonomy", f"Actividades del sector {sector_id}")
                
                if sector_id in sectors_dict:
                    # Si ya existe el sector, combinar las descripciones
                    existing_desc = sectors_dict[sector_id]["description"]
                    if sector_taxonomy not in existing_desc:
                        sectors_dict[sector_id]["description"] = f"{existing_desc} / {sector_taxonomy}"
                    print(f"⚠️  Sector duplicado encontrado en PA: {sector_id} - Combinando descripciones")
                else:
                    sectors_dict[sector_id] = {
                        "id": sector_id,
                        "name": sector_name,
                        "description": sector_taxonomy
                    }
        
        # Convertir diccionario a lista
        sectors = list(sectors_dict.values())
        
        # Crear estructura JSON - Actividades con manejo de duplicados
        activities_dict = {}
        for idx, row in pan_activities.iterrows():
            activity_id = safe_get_value(row, "Activity_ID")
            sector_id = safe_get_value(row, "Sector_CINU")
            
            if activity_id and activity_id != "" and sector_id and sector_id != "":
                activity_name = safe_get_value(row, "Name", f"Actividad {activity_id}")
                activity_desc = safe_get_value(row, "Description", activity_name)
                
                if activity_id in activities_dict:
                    # Si ya existe la actividad, combinar las descripciones
                    existing_desc = activities_dict[activity_id]["description"]
                    if activity_desc not in existing_desc:
                        activities_dict[activity_id]["description"] = f"{existing_desc} / {activity_desc}"
                    print(f"⚠️  Actividad duplicada encontrada en PA: {activity_id} - Combinando descripciones")
                else:
                    activity_data = {
                        "id": activity_id,
                        "name": activity_name,
                        "description": activity_desc,
                        "sectorId": sector_id,
                        "cinu": safe_get_value(row, "CINU_code", "")
                    }
                    activities_dict[activity_id] = activity_data
        
        # Convertir diccionario a lista
        activities = list(activities_dict.values())
        
        taxonomy_data = {
            "country": "PA",
            "name": "Taxonomía Verde Panamá",
            "version": "2023",
            "sectors": sectors,
            "activities": activities
        }
        
        # Guardar JSON
        output_path = '../packages/shared/src/data/taxonomy-pa.json'
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Panamá: {len(sectors)} sectores, {len(activities)} actividades -> {output_path}")
        
    except Exception as e:
        print(f"❌ Error procesando Panamá: {e}")

def extract_costa_rica_data():
    """Extrae y estructura los datos reales de Costa Rica"""
    print("Procesando datos de Costa Rica...")
    
    try:
        # Leer datos de Costa Rica
        cr_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='CR_Activity')
        
        # Para CR no hay sectores definidos en el archivo, usaremos los sectores CIIU únicos
        unique_sectors = cr_activities['Sector_CIIU'].dropna().unique()
        
        # Mapeo de sectores CIIU a nombres
        sector_names = {
            'D': 'Suministro de electricidad, gas, vapor y aire acondicionado',
            'F': 'Construcción',
            'E': 'Distribución de agua; evacuación y tratamiento de aguas residuales, gestión de desechos y actividades de saneamiento ambiental',
            'H': 'Transporte y almacenamiento',
            'J': 'Información y comunicaciones',
            'C': 'Industrias manufactureras',
            'A': 'Agricultura, ganadería, caza, silvicultura y pesca'
        }
        
        sectors = []
        for sector_id in unique_sectors:
            sector_id_clean = safe_get_value(pd.Series([sector_id]), 0)
            if sector_id_clean and sector_id_clean != "":
                sector_data = {
                    "id": sector_id_clean,
                    "name": sector_names.get(sector_id_clean, f"Sector {sector_id_clean}"),
                    "description": f"Actividades del sector {sector_id_clean}"
                }
                sectors.append(sector_data)
        
        # Crear estructura JSON - Actividades con manejo de duplicados
        activities_dict = {}
        for idx, row in cr_activities.iterrows():
            activity_id = safe_get_value(row, "Activity_ID")
            sector_id = safe_get_value(row, "Sector_CIIU")
            
            if activity_id and activity_id != "" and sector_id and sector_id != "":
                activity_name = safe_get_value(row, "Name", f"Actividad {activity_id}")
                activity_desc = safe_get_value(row, "Description", activity_name)
                
                if activity_id in activities_dict:
                    # Si ya existe la actividad, combinar las descripciones
                    existing_desc = activities_dict[activity_id]["description"]
                    if activity_desc not in existing_desc:
                        activities_dict[activity_id]["description"] = f"{existing_desc} / {activity_desc}"
                    print(f"⚠️  Actividad duplicada encontrada en CR: {activity_id} - Combinando descripciones")
                else:
                    activity_data = {
                        "id": activity_id,
                        "name": activity_name,
                        "description": activity_desc,
                        "sectorId": sector_id,
                        "ciiu": safe_get_value(row, "CIIU_code", "")
                    }
                    activities_dict[activity_id] = activity_data
        
        # Convertir diccionario a lista
        activities = list(activities_dict.values())
        
        taxonomy_data = {
            "country": "CR",
            "name": "Taxonomía Verde Costa Rica",
            "version": "2023",
            "sectors": sectors,
            "activities": activities
        }
        
        # Guardar JSON
        output_path = '../packages/shared/src/data/taxonomy-cr.json'
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Costa Rica: {len(sectors)} sectores, {len(activities)} actividades -> {output_path}")
        
    except Exception as e:
        print(f"❌ Error procesando Costa Rica: {e}")

def main():
    """Función principal que ejecuta toda la extracción"""
    print("🚀 Iniciando generación de taxonomías limpias...")
    print("=" * 50)
    
    # Verificar que el archivo Excel existe
    import os
    if not os.path.exists('excel-sources/Taxonomies_LATAM.xlsx'):
        print("❌ No se encuentra el archivo 'excel-sources/Taxonomies_LATAM.xlsx'")
        print("   Asegúrate de que el archivo Excel esté en la carpeta 'Taxonomia/'")
        return
    
    # Crear directorio de salida si no existe
    os.makedirs('../packages/shared/src/data', exist_ok=True)
    
    # Extraer datos de cada país
    extract_colombia_data()
    extract_panama_data()
    extract_costa_rica_data()
    
    print("=" * 50)
    print("✅ Generación completada!")
    print("📁 Archivos generados en: ../packages/shared/src/data/")

if __name__ == "__main__":
    main()
