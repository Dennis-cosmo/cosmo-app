import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";

// Interfaces para el análisis por actividades
export interface ActivityAnalysisResult {
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;
  opex: number;
  capex: number;
  turnover: number;
  dnshIndicators: {
    climateChangeMitigation: number;
    climateChangeAdaptation: number;
    circularEconomy: number;
    water: number;
    pollution: number;
    biodiversity: number;
  };
  sustainableExpenses: any[];
  nonSustainableExpenses: any[];
  sustainableTotal: number;
  nonSustainableTotal: number;
  sustainablePercentage: number;
  recommendations: string[];
  processingTimeMs?: number;
}

export interface UnassignedExpense {
  id: string;
  description: string;
  amount: number;
  currency: string;
  reason: string;
  suggestedActivity?: string;
}

export interface GeneralRecommendations {
  forActivities?: string[];
  forUnassignedExpenses?: string[];
  suggestedNewActivities?: string[];
}

export interface ActivitiesAnalysisResult {
  activitiesResults: ActivityAnalysisResult[];
  unassignedExpenses?: UnassignedExpense[];
  summary: {
    totalActivities: number;
    totalExpensesAnalyzed: number;
    assignedExpenses?: number;
    unassignedExpenses?: number;
    totalAmountAnalyzed: number;
    assignedAmount?: number;
    unassignedAmount?: number;
    overallSustainablePercentage: number;
  };
  recommendations?: GeneralRecommendations;
  processingTimeMs?: number;
}

export interface SavedAnalysisResult {
  id: string;
  userId: string;
  analysisDate: string;
  totalExpensesAnalyzed: number;
  totalAmountAnalyzed: number;
  currency: string;
  activitiesAnalysis: ActivityAnalysisResult[];
  aiModel?: string;
  processingTimeMs?: number;
  tokensUsed?: number;
  createdAt: string;
  updatedAt: string;
}

export const useSustainabilityAnalysisByActivities = () => {
  const { data: session } = useSession();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<ActivitiesAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysisResult[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);

  /**
   * Inicia el análisis de sostenibilidad por actividades económicas
   */
  const analyzeByActivities = async (expenses: any[], userContext: any) => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    const startTime = Date.now(); // Registrar tiempo de inicio

    try {
      console.log("🚀 Iniciando análisis por actividades...", {
        expensesCount: expenses.length,
        activitiesCount: userContext.euTaxonomyActivities?.length || 0,
      });

      // Iniciar análisis asíncrono
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ai/analyze-sustainability-by-activities`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({
            expenses,
            userContext,
            options: {
              maxTokens: 4000,
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al iniciar análisis por actividades"
        );
      }

      const { jobId } = await response.json();
      console.log("📋 Job creado:", jobId);

      // Polling para obtener resultado
      const pollResult = async (): Promise<void> => {
        const resultResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/analyze-sustainability-result?jobId=${jobId}`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!resultResponse.ok) {
          throw new Error("Error al obtener resultado del análisis");
        }

        const resultData = await resultResponse.json();
        console.log("📊 Estado del job:", resultData.status);

        if (resultData.status === "done") {
          const endTime = Date.now();
          const processingTimeMs = endTime - startTime; // Calcular tiempo real de procesamiento

          console.log("✅ Análisis completado:", resultData.result);
          console.log(`⏱️ Tiempo de procesamiento: ${processingTimeMs}ms`);

          // Agregar el tiempo de procesamiento al resultado
          resultData.result.processingTimeMs = processingTimeMs;

          setAnalysisResult(resultData.result);
          setIsAnalyzing(false);
        } else if (resultData.status === "error") {
          throw new Error(resultData.error || "Error en el análisis");
        } else {
          // Continuar polling cada 2 segundos
          setTimeout(pollResult, 2000);
        }
      };

      await pollResult();
    } catch (err: any) {
      console.error("❌ Error en análisis por actividades:", err);
      setError(err.message);
      setIsAnalyzing(false);
    }
  };

  /**
   * Guarda el análisis actual en la base de datos
   */
  const saveAnalysis = async (
    analysisData: ActivitiesAnalysisResult,
    metadata?: any
  ) => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return null;
    }

    if (!analysisData) {
      setError("No hay datos de análisis para guardar");
      return null;
    }

    setIsSaving(true);
    setError(null);

    try {
      console.log("💾 Guardando análisis...", {
        activitiesCount: analysisData.activitiesResults.length,
        totalExpenses: analysisData.summary.totalExpensesAnalyzed,
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ai/save-sustainability-analysis`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({
            analysisResult: analysisData,
            metadata: {
              aiModel: "gpt-4o",
              processingTimeMs: analysisData.processingTimeMs || 5000, // Usar tiempo real o 5 segundos por defecto
              ...metadata,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al guardar análisis");
      }

      const result = await response.json();
      console.log("✅ Análisis guardado:", result.analysisId);

      setIsSaving(false);

      // Refrescar la lista de análisis guardados
      await loadSavedAnalyses();

      return result.analysisId;
    } catch (err: any) {
      console.error("❌ Error al guardar análisis:", err);
      setError(err.message);
      setIsSaving(false);
      return null;
    }
  };

  /**
   * Carga todos los análisis guardados del usuario
   */
  const loadSavedAnalyses = useCallback(
    async (limit: number = 10) => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return;
      }

      setIsLoadingSaved(true);
      setError(null);

      try {
        console.log("📚 Cargando análisis guardados...");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/sustainability-analyses?limit=${limit}`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || "Error al cargar análisis guardados"
          );
        }

        const analyses = await response.json();
        console.log("📊 Análisis cargados:", analyses.length);

        setSavedAnalyses(analyses);
        setIsLoadingSaved(false);
      } catch (err: any) {
        console.error("❌ Error al cargar análisis guardados:", err);
        setError(err.message);
        setIsLoadingSaved(false);
      }
    },
    [session?.accessToken]
  );

  /**
   * Obtiene el análisis más reciente del usuario
   */
  const loadLatestAnalysis = useCallback(async () => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return null;
    }

    try {
      console.log("🔄 Cargando análisis más reciente...");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ai/latest-sustainability-analysis`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al cargar análisis más reciente"
        );
      }

      const latestAnalysis = await response.json();

      if (latestAnalysis) {
        console.log("📈 Análisis más reciente cargado:", latestAnalysis.id);

        // Asegurar que los valores numéricos sean números
        const safeToNumber = (value: any): number => {
          if (value === null || value === undefined) return 0;
          const num = Number(value);
          return isNaN(num) ? 0 : num;
        };

        // Convertir actividades asegurando tipos numéricos
        const convertedActivities = (
          latestAnalysis.activitiesAnalysis || []
        ).map((activity: any) => ({
          ...activity,
          opex: safeToNumber(activity.opex),
          capex: safeToNumber(activity.capex),
          turnover: safeToNumber(activity.turnover),
          sustainableTotal: safeToNumber(activity.sustainableTotal),
          nonSustainableTotal: safeToNumber(activity.nonSustainableTotal),
          sustainablePercentage: safeToNumber(activity.sustainablePercentage),
          dnshIndicators: activity.dnshIndicators
            ? {
                climateChangeMitigation: safeToNumber(
                  activity.dnshIndicators.climateChangeMitigation
                ),
                climateChangeAdaptation: safeToNumber(
                  activity.dnshIndicators.climateChangeAdaptation
                ),
                circularEconomy: safeToNumber(
                  activity.dnshIndicators.circularEconomy
                ),
                water: safeToNumber(activity.dnshIndicators.water),
                pollution: safeToNumber(activity.dnshIndicators.pollution),
                biodiversity: safeToNumber(
                  activity.dnshIndicators.biodiversity
                ),
              }
            : {
                climateChangeMitigation: 0,
                climateChangeAdaptation: 0,
                circularEconomy: 0,
                water: 0,
                pollution: 0,
                biodiversity: 0,
              },
        }));

        // Convertir el análisis guardado al formato esperado
        const formattedResult: ActivitiesAnalysisResult = {
          activitiesResults: convertedActivities,
          summary: {
            totalActivities: convertedActivities.length,
            totalExpensesAnalyzed: safeToNumber(
              latestAnalysis.totalExpensesAnalyzed
            ),
            totalAmountAnalyzed: safeToNumber(
              latestAnalysis.totalAmountAnalyzed
            ),
            overallSustainablePercentage:
              calculateOverallSustainablePercentage(convertedActivities),
          },
        };

        // Agregar fecha del análisis para el dashboard (como propiedad adicional)
        (formattedResult.summary as any).analysisDate =
          latestAnalysis.analysisDate;

        console.log("✅ Análisis formateado correctamente:", {
          totalAmountAnalyzed: formattedResult.summary.totalAmountAnalyzed,
          type: typeof formattedResult.summary.totalAmountAnalyzed,
        });

        setAnalysisResult(formattedResult);
        return formattedResult;
      } else {
        console.log("📭 No hay análisis previos");
        return null;
      }
    } catch (err: any) {
      console.error("❌ Error al cargar análisis más reciente:", err);
      setError(err.message);
      return null;
    }
  }, [session?.accessToken]);

  /**
   * Obtiene estadísticas de análisis del usuario
   */
  const loadAnalysisStats = useCallback(async () => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return null;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ai/sustainability-analysis-stats`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al cargar estadísticas");
      }

      const stats = await response.json();
      console.log("📊 Estadísticas cargadas:", stats);

      return stats;
    } catch (err: any) {
      console.error("❌ Error al cargar estadísticas:", err);
      setError(err.message);
      return null;
    }
  }, [session?.accessToken]);

  /**
   * Calcula el porcentaje de sostenibilidad general
   */
  const calculateOverallSustainablePercentage = (
    activities: ActivityAnalysisResult[]
  ): number => {
    if (!activities.length) return 0;

    const totalSustainable = activities.reduce(
      (sum, activity) => sum + activity.sustainableTotal,
      0
    );
    const totalAmount = activities.reduce(
      (sum, activity) =>
        sum + activity.sustainableTotal + activity.nonSustainableTotal,
      0
    );

    return totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
  };

  /**
   * Limpia el estado del hook
   */
  const clearState = () => {
    setAnalysisResult(null);
    setError(null);
    setSavedAnalyses([]);
  };

  return {
    // Estado
    isAnalyzing,
    analysisResult,
    error,
    isSaving,
    savedAnalyses,
    isLoadingSaved,

    // Acciones
    analyzeByActivities,
    saveAnalysis,
    loadSavedAnalyses,
    loadLatestAnalysis,
    loadAnalysisStats,
    clearState,

    // Utilidades
    clearError: () => setError(null),
    clearResult: () => setAnalysisResult(null),
  };
};
