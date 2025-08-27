import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { get } from "../lib/api";

export interface HistoricalAnalysisResult {
  id: string;
  analysisDate: string;
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;
  opex: number;
  capex: number;
  turnover: number;
  sustainableExpenses: any[];
  nonSustainableExpenses: any[];
  sustainableTotal: number;
  nonSustainableTotal: number;
  sustainablePercentage: number;
  dnshIndicators: {
    climateChangeMitigation: number;
    climateChangeAdaptation: number;
    water: number;
    circularEconomy: number;
    pollution: number;
    biodiversity: number;
  };
  recommendations: string[];
  totalExpensesAnalyzed: number;
  overallSustainabilityScore: number;
  overallSustainablePercentage?: number;
  metadata?: any;
}

export interface CumulativeData {
  totalCumulativePercentage: number;
  monthlyAccumulation: Array<{
    period: string;
    periodType: 'month' | 'quarter' | 'year';
    analysesCount: number;
    averageSustainabilityPercentage: number;
    totalAmountAnalyzed: number;
    totalSustainableAmount: number;
    bestScore: number;
    worstScore: number;
    firstAnalysisDate: string;
    lastAnalysisDate: string;
    improvements: {
      hasImprovement: boolean;
      improvementPercentage: number;
      trend: "improving" | "declining" | "stable";
      startScore?: number;
      endScore?: number;
    };
  }>;
  quarterlyAccumulation: Array<any>;
  yearlyAccumulation: Array<any>;
  progressSummary: {
    totalMonths: number;
    averageMonthlyImprovement: number;
    bestMonth: {
      period: string;
      score: number;
      analysesCount: number;
    } | null;
    worstMonth: {
      period: string;
      score: number;
      analysesCount: number;
    } | null;
    trendDirection: "improving" | "declining" | "stable";
    cumulativeGrowth: number;
    totalImprovementMonths: number;
    improvementRate: number;
  };
  timeSpan: {
    startDate: string;
    endDate: string;
    totalDays: number;
    totalAnalyses: number;
  };
}

export interface ActivityHistoricalData {
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;
  totalAnalyses: number;
  analyses: HistoricalAnalysisResult[];
  trends: {
    sustainabilityTrend: "improving" | "declining" | "stable";
    averageSustainabilityScore: number;
    bestScore: number;
    worstScore: number;
    totalAmountAnalyzed: number;
  };
  cumulativeData: CumulativeData;
}

export function useActivityHistoricalAnalysis() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historicalData, setHistoricalData] = useState<ActivityHistoricalData | null>(null);

  /**
   * Carga el historial de análisis para una actividad específica
   * Usa el endpoint específico /ai/activity-history/:activityCode
   */
  const loadActivityHistory = useCallback(async (
    activityId: string,
    limit: number = 10,
    offset: number = 0
  ): Promise<ActivityHistoricalData | null> => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      console.log(`🔍 Cargando historial para actividad: ${activityId} (usando endpoint específico)`);
      
      // Usar el endpoint de la API route de Next.js para compatibilidad con producción
      const response = await fetch(
        `/api/activity/${activityId}/history?limit=${limit}`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        // Si es 404, no hay análisis para esta actividad - retornar datos vacíos en lugar de error
        if (response.status === 404) {
          console.log("⚠️ No se encontraron análisis para la actividad:", activityId);
          const emptyData: ActivityHistoricalData = {
            activityId,
            activityName: `Actividad ${activityId}`,
            totalAnalyses: 0,
            analyses: [],
            trends: {
              sustainabilityTrend: "stable",
              averageSustainabilityScore: 0,
              bestScore: 0,
              worstScore: 0,
              totalAmountAnalyzed: 0,
            },
            cumulativeData: {
              totalCumulativePercentage: 0,
              monthlyAccumulation: [],
              quarterlyAccumulation: [],
              yearlyAccumulation: [],
              progressSummary: {
                totalMonths: 0,
                averageMonthlyImprovement: 0,
                bestMonth: null,
                worstMonth: null,
                trendDirection: "stable",
                cumulativeGrowth: 0,
                totalImprovementMonths: 0,
                improvementRate: 0,
              },
              timeSpan: {
                startDate: "",
                endDate: "",
                totalDays: 0,
                totalAnalyses: 0,
              },
            },
          };
          setHistoricalData(emptyData);
          return emptyData;
        }
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      console.log("🔍 DEBUG: Respuesta del endpoint de historial:", JSON.stringify(data, null, 2));

      if (!data || data.totalAnalyses === 0) {
        console.log("⚠️ No se encontraron análisis para esta actividad:", {
          hasData: !!data,
          totalAnalyses: data?.totalAnalyses || 0,
          activityName: data?.activityName
        });
        const emptyData: ActivityHistoricalData = {
          activityId,
          activityName: data?.activityName || `Actividad ${activityId}`,
          totalAnalyses: 0,
          analyses: [],
          trends: {
            sustainabilityTrend: "stable",
            averageSustainabilityScore: 0,
            bestScore: 0,
            worstScore: 0,
            totalAmountAnalyzed: 0,
          },
          cumulativeData: {
            totalCumulativePercentage: 0,
            monthlyAccumulation: [],
            quarterlyAccumulation: [],
            yearlyAccumulation: [],
            progressSummary: {
              totalMonths: 0,
              averageMonthlyImprovement: 0,
              bestMonth: null,
              worstMonth: null,
              trendDirection: "stable",
              cumulativeGrowth: 0,
              totalImprovementMonths: 0,
              improvementRate: 0,
            },
            timeSpan: {
              startDate: "",
              endDate: "",
              totalDays: 0,
              totalAnalyses: 0,
            },
          },
        };
        setHistoricalData(emptyData);
        return emptyData;
      }

      console.log("📊 Análisis encontrados:", data.totalAnalyses);
      
      // Convertir datos del backend al formato esperado por el frontend
      const processedAnalyses: HistoricalAnalysisResult[] = data.analyses.map((analysis: any) => ({
        id: analysis.id,
        analysisDate: analysis.analysisDate,
        activityId: analysis.activityCode,
        activityName: analysis.activityName,
        activityCode: analysis.activityCode,
        sectorName: analysis.sectorName,
        opex: analysis.opex || 0,
        capex: analysis.capex || 0,
        turnover: analysis.turnover || 0,
        sustainableExpenses: analysis.sustainableExpenses || [],
        nonSustainableExpenses: analysis.nonSustainableExpenses || [],
        sustainableTotal: analysis.sustainableTotal || 0,
        nonSustainableTotal: analysis.nonSustainableTotal || 0,
        sustainablePercentage: analysis.sustainablePercentage || 0,
        dnshIndicators: analysis.dnshIndicators || {
          climateChangeMitigation: 0,
          climateChangeAdaptation: 0,
          water: 0,
          circularEconomy: 0,
          pollution: 0,
          biodiversity: 0,
        },
        recommendations: analysis.recommendations || [],
        totalExpensesAnalyzed: analysis.totalExpensesAnalyzed || 0,
        overallSustainabilityScore: analysis.overallSustainabilityScore || analysis.overallSustainablePercentage || 0,
        overallSustainablePercentage: analysis.overallSustainablePercentage || analysis.overallSustainabilityScore || 0,
        metadata: analysis.metadata,
      }));

      const processedData: ActivityHistoricalData = {
        activityId,
        activityName: data.activityName,
        activityCode: data.activityCode,
        sectorName: data.sectorName,
        totalAnalyses: data.totalAnalyses,
        analyses: processedAnalyses,
        trends: {
          sustainabilityTrend: data.trends?.sustainabilityTrend || "stable",
          averageSustainabilityScore: data.trends?.averageSustainabilityScore || 0,
          bestScore: data.trends?.bestScore || 0,
          worstScore: data.trends?.worstScore || 0,
          totalAmountAnalyzed: data.trends?.totalAmountAnalyzed || 0,
        },
        cumulativeData: data.cumulativeData || {
          totalCumulativePercentage: 0,
          monthlyAccumulation: [],
          quarterlyAccumulation: [],
          yearlyAccumulation: [],
          progressSummary: {
            totalMonths: 0,
            averageMonthlyImprovement: 0,
            bestMonth: null,
            worstMonth: null,
            trendDirection: "stable",
            cumulativeGrowth: 0,
            totalImprovementMonths: 0,
            improvementRate: 0,
          },
          timeSpan: {
            startDate: "",
            endDate: "",
            totalDays: 0,
            totalAnalyses: 0,
          },
        },
      };

      setHistoricalData(processedData);
      console.log(`✅ Historial procesado: ${processedData.analyses.length} análisis para actividad ${processedData.activityName}`);
      
      return processedData;
    } catch (err: any) {
      const errorMessage = err.message || "Error al cargar historial de análisis";
      console.error("❌ Error cargando historial:", err);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  /**
   * Obtiene un análisis específico por ID
   */
  const getAnalysisById = useCallback(async (
    analysisId: string
  ): Promise<HistoricalAnalysisResult | null> => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return null;
    }

    try {
      const response = await get(`/sustainability/analysis/${analysisId}`);
      return response as HistoricalAnalysisResult;
    } catch (err: any) {
      console.error("❌ Error obteniendo análisis:", err);
      setError(err.message || "Error al obtener análisis");
      return null;
    }
  }, [session?.accessToken]);

  /**
   * Compara dos análisis para mostrar diferencias
   */
  const compareAnalyses = useCallback((
    analysis1: HistoricalAnalysisResult,
    analysis2: HistoricalAnalysisResult
  ) => {
    return {
      sustainabilityDifference: analysis1.sustainablePercentage - analysis2.sustainablePercentage,
      totalAmountDifference: 
        (analysis1.sustainableTotal + analysis1.nonSustainableTotal) - 
        (analysis2.sustainableTotal + analysis2.nonSustainableTotal),
      dnshComparison: {
        climateChangeMitigation: analysis1.dnshIndicators.climateChangeMitigation - analysis2.dnshIndicators.climateChangeMitigation,
        climateChangeAdaptation: analysis1.dnshIndicators.climateChangeAdaptation - analysis2.dnshIndicators.climateChangeAdaptation,
        water: analysis1.dnshIndicators.water - analysis2.dnshIndicators.water,
        circularEconomy: analysis1.dnshIndicators.circularEconomy - analysis2.dnshIndicators.circularEconomy,
        pollution: analysis1.dnshIndicators.pollution - analysis2.dnshIndicators.pollution,
        biodiversity: analysis1.dnshIndicators.biodiversity - analysis2.dnshIndicators.biodiversity,
      },
      daysApart: Math.abs(
        new Date(analysis1.analysisDate).getTime() - new Date(analysis2.analysisDate).getTime()
      ) / (1000 * 60 * 60 * 24),
    };
  }, []);

  /**
   * Limpia el estado
   */
  const clearData = useCallback(() => {
    setHistoricalData(null);
    setError(null);
  }, []);

  /**
   * Limpia solo el error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // Estado
    loading,
    error,
    historicalData,
    
    // Acciones
    loadActivityHistory,
    getAnalysisById,
    compareAnalyses,
    clearData,
    clearError,
    
    // Estado computado
    hasData: !!historicalData,
    analysesCount: historicalData?.analyses.length || 0,
    latestAnalysis: historicalData?.analyses[0] || null,
    trends: historicalData?.trends || null,
  };
}

/**
 * Calcula la tendencia de sostenibilidad basada en los últimos análisis
 */
function calculateTrend(analyses: any[]): "improving" | "declining" | "stable" {
  if (analyses.length < 2) return "stable";
  
  const sortedByDate = analyses
    .filter(a => a.sustainablePercentage !== undefined)
    .sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime());
  
  if (sortedByDate.length < 2) return "stable";
  
  const latest = sortedByDate[0].sustainablePercentage;
  const previous = sortedByDate[1].sustainablePercentage;
  const difference = latest - previous;
  
  if (difference > 2) return "improving";
  if (difference < -2) return "declining";
  return "stable";
}

/**
 * Calcula el score promedio de sostenibilidad
 */
function calculateAverageScore(analyses: any[]): number {
  const validAnalyses = analyses.filter(a => a.sustainablePercentage !== undefined);
  if (validAnalyses.length === 0) return 0;
  
  const total = validAnalyses.reduce((sum, a) => sum + a.sustainablePercentage, 0);
  return total / validAnalyses.length;
}