# Taxonomy Data Processing

This folder contains the tools and data sources for processing LATAM green taxonomy data from Excel files into structured JSON format for the Cosmo application.

## 📁 Structure

```
taxonomies/
├── excel-sources/           # Source Excel files with taxonomy data
│   └── Taxonomies_LATAM.xlsx  # Main Excel file with all LATAM taxonomies
├── extract_colombia.py      # Script to extract and explore Colombia data
├── extract_latam.py        # Script to extract and explore Panama & Costa Rica data
├── generate_clean_taxonomies.py  # Main script to generate clean JSON files
├── read_excel.py           # Utility to read and explore Excel file structure
└── README.md              # This file
```

## 🎯 Purpose

The taxonomy system supports multiple countries with different data sources:

- **EU Taxonomy**: Loaded from European Commission API (handled by backend services)
- **LATAM Taxonomies**: Generated from Excel files into JSON format
  - **Colombia (CO)**: Green taxonomy with CIIU codes
  - **Panama (PA)**: Green taxonomy with CINU codes
  - **Costa Rica (CR)**: Activities with CIIU sector mapping

## 🚀 Usage

### Prerequisites

Install Python dependencies:

```bash
pip install pandas openpyxl
```

### Main Script - Generate Clean JSONs

Run the main script to generate clean JSON files for all LATAM countries:

```bash
cd taxonomies
python generate_clean_taxonomies.py
```

This will:

1. Read data from `excel-sources/Taxonomies_LATAM.xlsx`
2. Process and clean the data for each country
3. Generate JSON files in `../packages/shared/src/data/`:
   - `taxonomy-co.json` (Colombia)
   - `taxonomy-pa.json` (Panama)
   - `taxonomy-cr.json` (Costa Rica)

### Exploration Scripts

Use these scripts to explore and understand the source data:

**Explore Colombia data:**

```bash
python extract_colombia.py
```

**Explore Panama and Costa Rica data:**

```bash
python extract_latam.py
```

**Explore Excel file structure:**

```bash
python read_excel.py
```

## 📊 Data Structure

### Output JSON Format

Each generated JSON file follows this structure:

```json
{
  "country": "CO|PA|CR",
  "name": "Taxonomía Verde [Country]",
  "version": "2022|2023",
  "sectors": [
    {
      "id": "D",
      "name": "Sector name",
      "description": "Sector description"
    }
  ],
  "activities": [
    {
      "id": "ACTIVITY_ID",
      "name": "Activity name",
      "description": "Activity description",
      "sectorId": "D",
      "ciiu": "CIIU codes (for CO/CR)",
      "cinu": "CINU codes (for PA)"
    }
  ]
}
```

### Excel Source Structure

The `Taxonomies_LATAM.xlsx` file contains these sheets:

- `COL_Sector`: Colombia sectors
- `COL_Activity`: Colombia activities
- `PAN_Sector`: Panama sectors
- `PAN_Activity`: Panama activities
- `CR_Activity`: Costa Rica activities (no separate sectors sheet)

## 🔧 Data Processing Features

- **Handles missing values**: Safely processes NaN/null values from Excel
- **Validates data**: Ensures required fields are present
- **Clean formatting**: Removes invalid characters and formats text properly
- **Sector mapping**: For Costa Rica, automatically generates sectors from activity data
- **Code normalization**: Properly formats CIIU/CINU classification codes

## 🎯 Integration

The generated JSON files are consumed by:

1. **Backend Service**: `LatamTaxonomyService` loads JSON files on application startup
2. **Database**: Data is loaded into PostgreSQL tables with country classification
3. **API Endpoints**: Provides country-specific taxonomy data via REST API

## 📝 Notes

- EU taxonomy data is fetched directly from the European Commission API, not processed here
- JSON files are generated relative to the monorepo structure (`../packages/shared/src/data/`)
- The Excel source file contains the authoritative data for all LATAM taxonomies
- Scripts are designed to be run from the `taxonomies/` directory

## 🔄 Maintenance

To update taxonomy data:

1. Replace `excel-sources/Taxonomies_LATAM.xlsx` with new version
2. Run `python generate_clean_taxonomies.py`
3. Commit the updated JSON files to version control
4. Restart the application to load new data

## 🐛 Troubleshooting

**Excel file not found:**

- Ensure `excel-sources/Taxonomies_LATAM.xlsx` exists
- Check file permissions

**Missing pandas/openpyxl:**

```bash
pip install pandas openpyxl
```

**JSON validation errors:**

- Check for NaN values in Excel source data
- Verify all required columns are present in sheets
- Run exploration scripts to debug data issues
