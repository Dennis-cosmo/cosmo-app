#!/usr/bin/env python3
import pandas as pd
import json

def extract_colombia_data():
    """Extrae y estructura los datos reales de Colombia"""
    
    # Leer datos de Colombia
    col_sectors = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='COL_Sector')
    col_activities = pd.read_excel('excel-sources/Taxonomies_LATAM.xlsx', sheet_name='COL_Activity')
    
    print("=== COLOMBIA SECTORES ===")
    print(col_sectors.to_string())
    
    print("\n=== COLOMBIA ACTIVIDADES (primeras 15) ===")
    print(col_activities.head(15).to_string())
    
    # Crear estructura JSON con manejo de sectores duplicados
    sectors_dict = {}
    for idx, row in col_sectors.iterrows():
        sector_id = row["Sector_CIIU"]
        sector_name = row["Name_CIIU"]
        sector_taxonomy = row["Sector_Taxonomy"]
        
        if sector_id in sectors_dict:
            # Si ya existe el sector, combinar las descripciones
            existing_desc = sectors_dict[sector_id]["description"]
            if sector_taxonomy not in existing_desc:
                sectors_dict[sector_id]["description"] = f"{existing_desc} / {sector_taxonomy}"
            print(f"⚠️  Sector duplicado encontrado: {sector_id} - Combinando descripciones")
        else:
            sectors_dict[sector_id] = {
                "id": sector_id,
                "name": sector_name,
                "description": sector_taxonomy
            }
    
    # Convertir diccionario a lista
    sectors = list(sectors_dict.values())
    
    activities = []
    for idx, row in col_activities.iterrows():
        activity_data = {
            "id": row["Activity_ID"],
            "name": row["Name"],
            "description": row["Name"],  # Usamos el nombre como descripción por ahora
            "sectorId": row["Sector_CIIU"],
            "ciiu": str(row["CIIU_code"]) if pd.notna(row["CIIU_code"]) else ""
        }
        activities.append(activity_data)
    
    taxonomy_data = {
        "country": "CO",
        "name": "Taxonomía Verde Colombia",
        "version": "2022",
        "sectors": sectors,
        "activities": activities
    }
    
    # Guardar JSON
    with open('taxonomy-co-real.json', 'w', encoding='utf-8') as f:
        json.dump(taxonomy_data, f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Creado taxonomy-co-real.json con {len(sectors)} sectores y {len(activities)} actividades")

if __name__ == "__main__":
    extract_colombia_data()
