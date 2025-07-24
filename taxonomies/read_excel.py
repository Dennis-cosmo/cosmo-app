#!/usr/bin/env python3
import pandas as pd
import sys
import os

def read_excel_file(file_path):
    """Lee un archivo Excel y muestra su estructura"""
    if not os.path.exists(file_path):
        print(f"❌ Archivo no encontrado: {file_path}")
        return
    
    try:
        print(f"\n🔍 Analizando: {os.path.basename(file_path)}")
        print("=" * 50)
        
        # Leer todas las hojas
        excel_file = pd.ExcelFile(file_path)
        print(f"📋 Hojas disponibles: {excel_file.sheet_names}")
        
        for sheet_name in excel_file.sheet_names:
            print(f"\n📊 Hoja: '{sheet_name}'")
            print("-" * 30)
            
            # Leer la hoja
            df = pd.read_excel(file_path, sheet_name=sheet_name)
            print(f"📐 Dimensiones: {df.shape} (filas x columnas)")
            print(f"🏷️  Columnas: {list(df.columns)}")
            
            # Mostrar primeras filas
            print("\n🔍 Primeras 3 filas:")
            print(df.head(3).to_string())
            
            print("\n" + "="*50)
    
    except Exception as e:
        print(f"❌ Error leyendo {file_path}: {str(e)}")

def main():
    # Archivos a analizar
    files_to_check = [
        "excel-sources/Taxonomies_LATAM.xlsx"
    ]
    
    for file_path in files_to_check:
        read_excel_file(file_path)

if __name__ == "__main__":
    main()
