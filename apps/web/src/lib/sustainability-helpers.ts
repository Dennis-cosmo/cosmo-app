/**
 * 🏗️ SUSTAINABILITY DATA HELPERS
 * 
 * Centraliza toda la lógica de manejo de datos de sostenibilidad
 * para evitar inconsistencias entre IA → Backend → Frontend
 * 
 * @author Senior Developer Refactoring
 * @date 2025-01-20
 */

// 📋 STANDARD FIELD MAPPING
// IA Response → Database → Frontend consistency

/**
 * Mapa de campos estándar para sostenibilidad
 * Define la fuente única de verdad para cada tipo de dato
 */
export const SUSTAINABILITY_FIELD_MAP = {
  // Porcentaje global de sostenibilidad (para todo el análisis)
  GLOBAL_PERCENTAGE: {
    ai_response: 'summary.overallSustainablePercentage',
    database: 'overallSustainabilityScore', 
    frontend_display: 'Global Sustainability Score'
  },
  
  // Porcentaje específico de actividad (para cada actividad individual)
  ACTIVITY_PERCENTAGE: {
    ai_response: 'sustainablePercentage',
    database: 'sustainablePercentage',
    frontend_display: 'Activity Sustainability Score'
  },

  // Porcentaje de alineación con taxonomía
  ALIGNMENT_PERCENTAGE: {
    ai_response: 'summary.alignmentPercentage', 
    database: 'alignmentPercentage',
    frontend_display: 'Taxonomy Alignment Score'
  }
} as const;

/**
 * Interfaz estándar para scores de sostenibilidad
 */
export interface SustainabilityScores {
  globalPercentage: number | null;       // Porcentaje global del análisis completo
  activityPercentage: number | null;     // Porcentaje específico de la actividad
  alignmentPercentage: number | null;    // Porcentaje de alineación con taxonomía
  hasValidData: boolean;                 // Indica si los datos son válidos
}

/**
 * 🔧 HELPER PRINCIPAL: Extrae scores de sostenibilidad de cualquier objeto de datos
 * 
 * Maneja las inconsistencias de nombres entre diferentes fuentes de datos
 * y proporciona un formato consistente para el frontend
 */
export function extractSustainabilityScores(data: any): SustainabilityScores {
  if (!data) {
    return {
      globalPercentage: null,
      activityPercentage: null,
      alignmentPercentage: null,
      hasValidData: false
    };
  }

  // Helper para convertir valores de forma segura
  const safeNumber = (value: any): number | null => {
    if (value === null || value === undefined) return null;
    const num = Number(value);
    return !isNaN(num) ? num : null;
  };

  // Extraer porcentaje global (prioridad: summary.overallSustainablePercentage → overallSustainabilityScore)
  let globalPercentage = null;
  if (data.summary?.overallSustainablePercentage !== undefined) {
    globalPercentage = safeNumber(data.summary.overallSustainablePercentage);
  } else if (data.overallSustainabilityScore !== undefined) {
    globalPercentage = safeNumber(data.overallSustainabilityScore);
  } else if (data.overallSustainablePercentage !== undefined) {
    globalPercentage = safeNumber(data.overallSustainablePercentage);
  }

  // Extraer porcentaje de actividad específica
  const activityPercentage = safeNumber(data.sustainablePercentage);

  // Extraer porcentaje de alineación
  let alignmentPercentage = null;
  if (data.summary?.alignmentPercentage !== undefined) {
    alignmentPercentage = safeNumber(data.summary.alignmentPercentage);
  } else if (data.alignmentPercentage !== undefined) {
    alignmentPercentage = safeNumber(data.alignmentPercentage);
  }

  return {
    globalPercentage,
    activityPercentage,
    alignmentPercentage,
    hasValidData: globalPercentage !== null || activityPercentage !== null || alignmentPercentage !== null
  };
}

/**
 * 🎨 HELPER: Obtiene el color CSS apropiado según el score de sostenibilidad
 */
export function getSustainabilityColor(score: number | null): string {
  if (score === null || score === undefined) return "text-gray-400";
  
  if (score >= 70) return "text-green-400";
  if (score >= 50) return "text-yellow-400";
  if (score >= 30) return "text-orange-400";
  return "text-red-400";
}

/**
 * 📊 HELPER: Formatea un score de sostenibilidad para mostrar
 */
export function formatSustainabilityScore(score: number | null, decimals: number = 1): string {
  if (score === null || score === undefined) return "N/A";
  return `${score.toFixed(decimals)}%`;
}

/**
 * 🔍 HELPER: Obtiene el mejor score disponible con fallback inteligente
 * 
 * Prioridad: globalPercentage → alignmentPercentage → activityPercentage
 */
export function getBestAvailableScore(scores: SustainabilityScores): number | null {
  if (scores.globalPercentage !== null) return scores.globalPercentage;
  if (scores.alignmentPercentage !== null) return scores.alignmentPercentage;
  if (scores.activityPercentage !== null) return scores.activityPercentage;
  return null;
}

/**
 * 🏷️ HELPER: Obtiene una etiqueta descriptiva para el tipo de score mostrado
 */
export function getScoreLabel(scores: SustainabilityScores): string {
  if (scores.globalPercentage !== null) return "Global";
  if (scores.alignmentPercentage !== null) return "Alignment";
  if (scores.activityPercentage !== null) return "Activity";
  return "Unknown";
}

/**
 * 📈 HELPER: Valida si un análisis tiene datos suficientes para mostrar
 */
export function hasValidAnalysisData(data: any): boolean {
  const scores = extractSustainabilityScores(data);
  return scores.hasValidData && getBestAvailableScore(scores) !== null;
}

/**
 * 🔄 HELPER: Normaliza objeto de análisis para uso consistente en frontend
 * 
 * Convierte diferentes formatos de datos a un formato estándar
 */
export function normalizeAnalysisData(rawData: any): {
  scores: SustainabilityScores;
  metadata: {
    analysisDate?: string;
    totalExpensesAnalyzed?: number;
    totalAmountAnalyzed?: number;
    analysisId?: string;
  };
  bestScore: number | null;
  bestScoreLabel: string;
} {
  const scores = extractSustainabilityScores(rawData);
  const bestScore = getBestAvailableScore(scores);
  const bestScoreLabel = getScoreLabel(scores);

  return {
    scores,
    metadata: {
      analysisDate: rawData.analysisDate || rawData.createdAt,
      totalExpensesAnalyzed: rawData.totalExpensesAnalyzed,
      totalAmountAnalyzed: rawData.totalAmountAnalyzed,
      analysisId: rawData.id || rawData.analysisId
    },
    bestScore,
    bestScoreLabel
  };
}

/**
 * ⚠️ MIGRATION HELPER: Para migrar código existente gradualmente
 * 
 * @deprecated Usar extractSustainabilityScores() en su lugar
 */
export function legacyGetGlobalScore(data: any): number {
  const scores = extractSustainabilityScores(data);
  return scores.globalPercentage || 0;
}

/**
 * ⚠️ MIGRATION HELPER: Para migrar código existente gradualmente
 * 
 * @deprecated Usar extractSustainabilityScores() en su lugar  
 */
export function legacyGetActivityScore(data: any): number {
  const scores = extractSustainabilityScores(data);
  return scores.activityPercentage || 0;
}