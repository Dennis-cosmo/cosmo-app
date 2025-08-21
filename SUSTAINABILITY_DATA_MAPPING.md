# 🏗️ SUSTAINABILITY DATA MAPPING & ARCHITECTURE

## 📋 EXECUTIVE SUMMARY

Esta documentación establece la **fuente única de verdad** para el manejo de datos de sostenibilidad en Cosmo, resolviendo inconsistencias entre IA → Backend → Frontend y estableciendo patrones para evitar errores futuros.

---

## 🎯 PROBLEMA RESUELTO

**❌ ANTES: Inconsistencias Críticas**
- Campo `overallSustainablePercentage` de IA → `overallSustainabilityScore` en DB
- Componentes usando fallbacks confusos entre múltiples campos
- Porcentajes globales vs específicos de actividad mezclados
- Lógica duplicada en múltiples lugares sin centralización

**✅ DESPUÉS: Arquitectura Centralizada**
- Helper único `/lib/sustainability-helpers.ts` para toda la lógica
- Mapeo consistente y documentado entre todas las capas
- Validación y conversión de tipos robusta
- Fallbacks inteligentes con prioridades claras

---

## 📊 MAPEO DE DATOS COMPLETO

### **1. RESPUESTA DE IA (Fuente Primaria)**
```json
{
  "summary": {
    "overallSustainablePercentage": 65.2,    // 🔥 CAMPO PRINCIPAL GLOBAL
    "alignmentPercentage": 78.5,             // Alineación con taxonomía
    "totalAmountAnalyzed": 634580.24,
    "totalExpensesAnalyzed": 50,
    "unassignedAmount": 123456.78
  },
  "activitiesResults": [
    {
      "activityName": "Software Development",
      "sustainablePercentage": 100.0,         // 🔥 CAMPO ESPECÍFICO ACTIVIDAD
      "taxonomyAligned": { ... },
      "taxonomyEligible": { ... },
      "nonEligible": { ... }
    }
  ]
}
```

### **2. ALMACENAMIENTO EN DATABASE**
```sql
-- Tabla: sustainability_analysis_results
CREATE TABLE sustainability_analysis_results (
  id UUID PRIMARY KEY,
  user_id VARCHAR NOT NULL,
  analysis_date TIMESTAMP DEFAULT NOW(),
  
  -- 🔥 CAMPO GLOBAL (mapea desde summary.overallSustainablePercentage)
  overall_sustainability_score DECIMAL(5,2),
  
  -- Análisis por actividades (JSONB)
  activities_analysis JSONB, -- Contiene array con sustainablePercentage por actividad
  
  -- Metadatos
  total_expenses_analyzed INTEGER,
  total_amount_analyzed DECIMAL(15,2),
  currency VARCHAR(3) DEFAULT 'EUR'
);
```

### **3. API RESPONSES (Backend → Frontend)**
```typescript
// Endpoint: GET /ai/activity-history/:activityCode
interface HistoricalAnalysisResult {
  id: string;
  analysisDate: string;
  
  // 🔥 GLOBAL: Viene de analysis.overallSustainabilityScore
  overallSustainabilityScore: number;     // ✅ CORRECTO: Score global del análisis
  
  // 🔥 ACTIVIDAD ESPECÍFICA: Viene de activityResult.sustainablePercentage  
  sustainablePercentage: number;          // ✅ CORRECTO: Score de esta actividad
  
  // Datos financieros y taxonomía
  opex: number;
  capex: number;
  turnover: number;
  taxonomyAligned: object;
  // ...
}
```

### **4. FRONTEND DISPLAY (Componentes)**
```typescript
import { extractSustainabilityScores, formatSustainabilityScore } from '@/lib/sustainability-helpers';

// ✅ PATRÓN CORRECTO
const scores = extractSustainabilityScores(analysisData);

// Para mostrar score GLOBAL (65.2%)
const globalScore = scores.globalPercentage;

// Para mostrar score ESPECÍFICO de actividad (100%)  
const activityScore = scores.activityPercentage;

// Para mostrar score de ALINEACIÓN con taxonomía (78.5%)
const alignmentScore = scores.alignmentPercentage;
```

---

## 🔧 ARQUITECTURA DE HELPERS

### **Helper Centralizado: `/lib/sustainability-helpers.ts`**

```typescript
/**
 * 🏗️ FUENTE ÚNICA DE VERDAD para manejo de datos de sostenibilidad
 */

// ✅ Extrae scores con manejo robusto de inconsistencias
export function extractSustainabilityScores(data: any): SustainabilityScores;

// ✅ Obtiene el mejor score disponible con prioridades inteligentes  
export function getBestAvailableScore(scores: SustainabilityScores): number | null;

// ✅ Formatea scores para display consistente
export function formatSustainabilityScore(score: number | null, decimals?: number): string;

// ✅ Obtiene colores CSS apropiados según score
export function getSustainabilityColor(score: number | null): string;

// ✅ Normaliza datos de análisis para uso consistente
export function normalizeAnalysisData(rawData: any): NormalizedAnalysis;
```

---

## 📍 PUNTOS DE USO EN LA APLICACIÓN

### **Dashboard Principal** (`/dashboard/page.tsx`)
```typescript
// ✅ CORRECTO: Usa helper centralizado
const scores = extractSustainabilityScores(realSustainabilityData);
return formatSustainabilityScore(scores.globalPercentage);
```

### **Página de Gastos** (`/expenses/page.tsx`) 
```typescript
// ✅ CORRECTO: Fallback inteligente con prioridades
const scores = extractSustainabilityScores(result);
const score = getBestAvailableScore(scores); // Global → Alignment → Activity
```

### **Detalle de Actividad** (`/dashboard/activity/[id]/page.tsx`)
```typescript
// ✅ CORRECTO: Diferencia clara entre global vs actividad
{Number(analysis.overallSustainabilityScore)} // 65.2% - Score global
{Number(analysis.sustainablePercentage)}      // 100% - Score de actividad
```

### **Lista de Análisis Históricos**
```typescript
// ✅ CORRECTO: Mapeo arreglado en backend
overallSustainabilityScore: analysis.overallSustainabilityScore || 0,  // Global
sustainablePercentage: activityResult.sustainablePercentage,           // Actividad
```

---

## 🚨 REGLAS DE NEGOCIO CRÍTICAS

### **1. JERARQUÍA DE PRIORIDAD PARA DISPLAY**
1. **Global Percentage** (`summary.overallSustainablePercentage`) - Score de TODO el análisis
2. **Alignment Percentage** (`summary.alignmentPercentage`) - Alineación con taxonomía
3. **Activity Percentage** (`sustainablePercentage`) - Score específico de actividad

### **2. CONTEXTOS DE USO**
- **Dashboard General**: Mostrar GLOBAL percentage (más representativo)
- **Lista de Análisis**: Mostrar GLOBAL percentage con label explicativo  
- **Detalle de Actividad**: Mostrar AMBOS (global + específico de actividad)
- **Comparativas**: Usar GLOBAL percentage para consistency

### **3. VALIDACIÓN DE DATOS**
```typescript
// ✅ SIEMPRE validar antes de mostrar
const scores = extractSustainabilityScores(data);
if (!scores.hasValidData) {
  return "No data available";
}

const displayScore = getBestAvailableScore(scores);
return formatSustainabilityScore(displayScore);
```

---

## 📋 CHECKLIST DE MIGRACIÓN

### **Backend Changes** ✅
- [x] Corregido mapeo en `sustainability-results.service.ts:667`
- [x] Campo `overallSustainabilityScore` usa valor global correcto
- [x] Validación de tipos en respuestas API

### **Frontend Changes** ✅
- [x] Creado helper centralizado `/lib/sustainability-helpers.ts`
- [x] Migrado dashboard principal a usar helpers
- [x] Migrado expenses page con fallbacks inteligentes
- [x] Corregido activity detail page con conversión Number()
- [x] Manejo robusto de null/undefined values

### **Testing & Validation** 🔄
- [ ] Probar flujo completo IA → Backend → Frontend
- [ ] Validar consistencia en todos los dashboards
- [ ] Verificar que no hay más campos `.toFixed()` sin Number()

---

## 🔮 ARQUITECTURA FUTURA

### **Próximos Pasos Recomendados**

1. **Migración Gradual de Hooks**
   ```typescript
   // Convertir hooks existentes para usar helpers centralizados
   // useActivityHistoricalAnalysis, useSustainabilityAnalysisByActivities
   ```

2. **Caching Inteligente**
   ```typescript
   // Implementar cache de scores calculados para mejor performance
   // Especialmente importante para listas largas de análisis
   ```

3. **Validación en Runtime**
   ```typescript
   // Agregar validación de esquema para respuestas de IA
   // Detectar automáticamente inconsistencias de datos
   ```

4. **Dashboard de Monitoreo**
   ```typescript
   // Panel para detectar análisis con datos inconsistentes
   // Alertas cuando AI devuelve valores inesperados
   ```

---

## ⚠️ MIGRATION WARNINGS

### **Código Legacy a Deprecar**
```typescript
// ❌ NO USAR - Patrón antiguo inconsistente
result.summary?.overallSustainablePercentage || result.summary?.overallSustainabilityScore

// ✅ USAR - Patrón nuevo con helper
const scores = extractSustainabilityScores(result);
const score = getBestAvailableScore(scores);
```

### **Campos a Estandarizar en DB**
- Considerar renombrar `overallSustainabilityScore` → `global_sustainability_percentage`
- Mantener compatibilidad hacia atrás durante migración
- Agregar índices para consultas de análisis históricos

---

**🎯 Resultado Final:** Arquitectura robusta, centralizada y libre de inconsistencias para datos de sostenibilidad, con patrones claros para development futuro.

---
*Documentación creada: 2025-01-20*  
*Última actualización: 2025-01-20*  
*Versión: 1.0 (Senior Developer Refactoring)*