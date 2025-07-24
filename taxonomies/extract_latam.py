#!/usr/bin/env python3
import pandas as pd
import json

def extract_panama_data():
    """Extrae y estructura los datos reales de Panamá"""
    
    # Leer datos de Panamá
    pan_sectors = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='PAN_Sector')
    pan_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='PAN_Activity')
    
    print("=== PANAMÁ SECTORES ===")
    print(pan_sectors.to_string())
    
    print("\n=== PANAMÁ ACTIVIDADES (primeras 15) ===")
    print(pan_activities.head(15).to_string())
    
    # Crear estructura JSON
    sectors = []
    for idx, row in pan_sectors.iterrows():
        sector_data = {
            "id": row["Sector_CINU"],
            "name": row["Name_CINU"],
            "description": row["Sector_Taxonomy"]
        }
        sectors.append(sector_data)
    
    activities = []
    for idx, row in pan_activities.iterrows():
        activity_data = {
            "id": row["Activity_ID"],
            "name": row["Name"],
            "description": row["Description"] if pd.notna(row["Description"]) else row["Name"],
            "sectorId": row["Sector_CINU"],
            "cinu": str(row["CINU_code"]) if pd.notna(row["CINU_code"]) else ""
        }
        activities.append(activity_data)
    
    taxonomy_data = {
        "country": "PA",
        "name": "Taxonomía Verde Panamá",
        "version": "2023",
        "sectors": sectors,
        "activities": activities
    }
    
    # Guardar JSON
    with open('taxonomy-pa-real.json', 'w', encoding='utf-8') as f:
        json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Creado taxonomy-pa-real.json con {len(sectors)} sectores y {len(activities)} actividades")

def extract_costa_rica_data():
    """Extrae y estructura los datos reales de Costa Rica"""
    
    # Leer datos de Costa Rica
    cr_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='CR_Activity')
    
    print("\n=== COSTA RICA ACTIVIDADES (primeras 15) ===")
    print(cr_activities.head(15).to_string())
    
    # Para CR no hay sectores definidos en el archivo, usaremos los sectores CIIU únicos
    unique_sectors = cr_activities['Sector_CIIU'].unique()
    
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
        if pd.notna(sector_id):
            sector_data = {
                "id": sector_id,
                "name": sector_names.get(sector_id, f"Sector {sector_id}"),
                "description": f"Actividades del sector {sector_id}"
            }
            sectors.append(sector_data)
    
    activities = []
    for idx, row in cr_activities.iterrows():
        if pd.notna(row["Activity_ID"]):
            activity_data = {
                "id": row["Activity_ID"],
                "name": row["Name"],
                "description": row["Name"],
                "sectorId": row["Sector_CIIU"],
                "ciiu": str(row["CIIU_code"]) if pd.notna(row["CIIU_code"]) else ""
            }
            activities.append(activity_data)
    
    taxonomy_data = {
        "country": "CR",
        "name": "Taxonomía Verde Costa Rica",
        "version": "2023",
        "sectors": sectors,
        "activities": activities
    }
    
    # Guardar JSON
    with open('taxonomy-cr-real.json', 'w', encoding='utf-8') as f:
        json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Creado taxonomy-cr-real.json con {len(sectors)} sectores y {len(activities)} actividades")

if __name__ == "__main__":
    extract_panama_data()
    extract_costa_rica_data()
