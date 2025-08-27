import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useOrganizationTaxonomies } from "./useOrganizationTaxonomies";

// Interfaces para el análisis por actividades
export interface ActivityAnalysisResult {
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;
  
  // Métricas financieras básicas
  opex: number;
  capex: number;
  turnover: number;

  // EU TAXONOMY: Taxonomy-aligned (cumple con technical screening criteria)
  taxonomyAligned: {
    opex: number;
    capex: number;
    turnover: number;
    enablingActivities: number; // Suma de gastos en actividades enabling
    transitionalActivities: number; // Suma de gastos en actividades transitional
    substantialContribution: number; // Suma por substantial contribution
  };

  // EU TAXONOMY: Taxonomy-eligible (incluida en taxonomía pero no alineada)
  taxonomyEligible: {
    opex: number;
    capex: number;
    turnover: number;
    substantialContribution: number;
  };

  // EU TAXONOMY: Non-eligible (no incluida en taxonomía)
  nonEligible: {
    opex: number;
    capex: number;
    turnover: number;
  };

  // Clasificación de tipo de actividad EU Taxonomy
  activityType?: 'enabling' | 'transitional' | 'standard';

  dnshIndicators: {
    climateChangeMitigation: number;
    climateChangeAdaptation: number;
    circularEconomy: number;
    water: number;
    pollution: number;
    biodiversity: number;
  };

  // EU TAXONOMY: DNSH Compliance (% de gastos que cumplen cada criterio DNSH)
  dnshCompliance: {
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
    alignmentPercentage?: number; // Nuevo: % de gastos alineados a actividades
    sustainableAmountFromActivities?: number; // Nuevo: monto sostenible solo de actividades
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

export interface BatchProgress {
  totalBatches: number;
  completedBatches: number;
  currentBatch: number;
  estimatedTimeRemaining: number;
  status: "processing" | "aggregating" | "completed" | "error";
  progressPercentage?: number;
  error?: string;
}

export interface AnalysisJobInfo {
  jobId: string;
  processingMethod: "batch" | "standard";
  estimatedBatches?: number;
  batchSize?: number;
}

export const useSustainabilityAnalysisByActivities = () => {
  const { data: session } = useSession();
  const { getAllActivities, hasTaxonomies } = useOrganizationTaxonomies();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<ActivitiesAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysisResult[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState(false);
  const [isNewAnalysis, setIsNewAnalysis] = useState(false); // Flag para distinguir análisis nuevos vs cargados

  // Estados para procesamiento por lotes
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(
    null
  );
  const [jobInfo, setJobInfo] = useState<AnalysisJobInfo | null>(null);

  /**
   * Procesa gastos por lotes desde el frontend para evitar límites de payload
   */
  const processBatchesFromFrontend = async (
    expenses: any[],
    userContext: any,
    batchSize: number = 15
  ): Promise<any> => {
    if (!session?.accessToken) {
      throw new Error("No hay sesión activa para procesamiento por lotes");
    }

    const batches = createBatches(expenses, batchSize);
    const batchResults: any[] = [];
    const sessionId =
      Date.now().toString(36) + Math.random().toString(36).substring(2, 10);

    console.log(
      `🔄 Iniciando procesamiento por lotes desde frontend: ${batches.length} lotes de ~${batchSize} gastos`
    );

    // Actualizar progreso inicial
    setBatchProgress({
      totalBatches: batches.length,
      completedBatches: 0,
      currentBatch: 1,
      estimatedTimeRemaining: 0,
      status: "processing",
      progressPercentage: 0,
    });

    const startTime = Date.now();

    for (let i = 0; i < batches.length; i++) {
      const batchStartTime = Date.now();
      const batchNumber = i + 1;

      try {
        console.log(
          `📦 Enviando lote ${batchNumber}/${batches.length} (${batches[i].length} gastos)`
        );

        // Calcular tiempo estimado restante
        const elapsedTime = Date.now() - startTime;
        const avgTimePerBatch = i > 0 ? elapsedTime / i : 0;
        const remainingBatches = batches.length - i;
        const estimatedTimeRemaining = avgTimePerBatch * remainingBatches;

        // Actualizar progreso
        setBatchProgress({
          totalBatches: batches.length,
          completedBatches: i,
          currentBatch: batchNumber,
          estimatedTimeRemaining,
          status: "processing",
          progressPercentage: Math.round((i / batches.length) * 100),
        });

        // Enviar lote individual
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/analyze-sustainability-batch`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
            body: JSON.stringify({
              batchId: `${sessionId}-batch-${batchNumber}`,
              expenses: batches[i],
              userContext,
              batchInfo: {
                batchNumber,
                totalBatches: batches.length,
                batchSize: batches[i].length,
              },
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
            errorData.message ||
              `Error en lote ${batchNumber}: ${response.statusText}`
          );
        }

        const batchResponse = await response.json();

        if (batchResponse.status === "error") {
          throw new Error(
            batchResponse.error || `Error procesando lote ${batchNumber}`
          );
        }

        batchResults.push(batchResponse.result);

        const batchTime = Date.now() - batchStartTime;
        console.log(`✅ Lote ${batchNumber} completado en ${batchTime}ms`);
      } catch (error: any) {
        console.error(`❌ Error en lote ${batchNumber}:`, error);
        setBatchProgress({
          totalBatches: batches.length,
          completedBatches: i,
          currentBatch: batchNumber,
          estimatedTimeRemaining: 0,
          status: "error",
          progressPercentage: Math.round((i / batches.length) * 100),
          error: `Error en lote ${batchNumber}: ${error.message}`,
        });
        throw error;
      }
    }

    // Actualizar progreso a agregación
    setBatchProgress({
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "aggregating",
      progressPercentage: 100,
    });

    console.log(`🔄 Agregando resultados de ${batchResults.length} lotes...`);

    // Agregar resultados usando la lógica existente del BatchAnalyzerService
    const aggregatedResult = aggregateActivitiesResultsInFrontend(batchResults);

    // Finalizar progreso
    setBatchProgress({
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "completed",
      progressPercentage: 100,
    });

    const totalTime = Date.now() - startTime;
    console.log(`🎉 Procesamiento por lotes completado en ${totalTime}ms`);

    return {
      ...aggregatedResult,
      batchInfo: {
        totalBatches: batches.length,
        batchSize,
        processingMethod: "frontend-batch",
        totalProcessingTime: totalTime,
      },
    };
  };

  /**
   * Divide una lista en lotes de tamaño específico
   */
  const createBatches = <T>(items: T[], batchSize: number): T[][] => {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  };

  /**
   * Agrega matemáticamente los resultados de múltiples lotes en el frontend
   */
  const aggregateActivitiesResultsInFrontend = (batchResults: any[]): any => {
    const activitiesMap = new Map<string, any>();
    const allUnassignedExpenses: any[] = [];
    const allRecommendations = {
      forActivities: new Set<string>(),
      forUnassignedExpenses: new Set<string>(),
      suggestedNewActivities: new Set<string>(),
    };

    let totalExpensesAnalyzed = 0;
    let totalAmountAnalyzed = 0;
    let assignedExpenses = 0;
    let assignedAmount = 0;
    let unassignedExpenses = 0;
    let unassignedAmount = 0;

    // Procesar todos los lotes
    for (const batchResult of batchResults) {
      // Agregar datos de summary
      if (batchResult.summary) {
        totalExpensesAnalyzed += batchResult.summary.totalExpensesAnalyzed || 0;
        totalAmountAnalyzed += batchResult.summary.totalAmountAnalyzed || 0;
        assignedExpenses += batchResult.summary.assignedExpenses || 0;
        assignedAmount += batchResult.summary.assignedAmount || 0;
        unassignedExpenses += batchResult.summary.unassignedExpenses || 0;
        unassignedAmount += batchResult.summary.unassignedAmount || 0;
      }

      // Agregar gastos no asignados
      if (batchResult.unassignedExpenses) {
        allUnassignedExpenses.push(...batchResult.unassignedExpenses);
      }

      // Agregar recomendaciones
      if (batchResult.recommendations) {
        if (batchResult.recommendations.forActivities) {
          batchResult.recommendations.forActivities.forEach((r: string) =>
            allRecommendations.forActivities.add(r)
          );
        }
        if (batchResult.recommendations.forUnassignedExpenses) {
          batchResult.recommendations.forUnassignedExpenses.forEach(
            (r: string) => allRecommendations.forUnassignedExpenses.add(r)
          );
        }
        if (batchResult.recommendations.suggestedNewActivities) {
          batchResult.recommendations.suggestedNewActivities.forEach(
            (r: string) => allRecommendations.suggestedNewActivities.add(r)
          );
        }
      }

      // Agregar resultados por actividad
      if (batchResult.activitiesResults) {
        for (const activityResult of batchResult.activitiesResults) {
          const activityId = activityResult.activityId;

          if (!activitiesMap.has(activityId)) {
            // Primera vez que vemos esta actividad
            activitiesMap.set(activityId, {
              activityId: activityResult.activityId,
              activityName: activityResult.activityName,
              activityCode: activityResult.activityCode,
              sectorName: activityResult.sectorName,
              opex: 0,
              capex: 0,
              turnover: 0,
              dnshIndicators: {
                climateChangeMitigation: 0,
                climateChangeAdaptation: 0,
                circularEconomy: 0,
                water: 0,
                pollution: 0,
                biodiversity: 0,
              },
              sustainableExpenses: [],
              nonSustainableExpenses: [],
              sustainableTotal: 0,
              nonSustainableTotal: 0,
              sustainablePercentage: 0,
              recommendations: new Set<string>(),
              _batchCount: 0, // Para promediar DNSH
            });
          }

          const aggregatedActivity = activitiesMap.get(activityId);

          // Sumar valores numéricos
          aggregatedActivity.opex += Number(activityResult.opex || 0);
          aggregatedActivity.capex += Number(activityResult.capex || 0);
          aggregatedActivity.turnover += Number(activityResult.turnover || 0);
          aggregatedActivity.sustainableTotal += Number(
            activityResult.sustainableTotal || 0
          );
          aggregatedActivity.nonSustainableTotal += Number(
            activityResult.nonSustainableTotal || 0
          );

          // Agregar gastos
          if (activityResult.sustainableExpenses) {
            aggregatedActivity.sustainableExpenses.push(
              ...activityResult.sustainableExpenses
            );
          }
          if (activityResult.nonSustainableExpenses) {
            aggregatedActivity.nonSustainableExpenses.push(
              ...activityResult.nonSustainableExpenses
            );
          }

          // Agregar recomendaciones
          if (activityResult.recommendations) {
            activityResult.recommendations.forEach((r: string) =>
              aggregatedActivity.recommendations.add(r)
            );
          }

          // Acumular indicadores DNSH para promediar
          if (activityResult.dnshIndicators) {
            Object.keys(aggregatedActivity.dnshIndicators).forEach((key) => {
              aggregatedActivity.dnshIndicators[key] += Number(
                activityResult.dnshIndicators[key] || 0
              );
            });
          }

          aggregatedActivity._batchCount += 1;
        }
      }
    }

    // Finalizar agregación de actividades
    const finalActivitiesResults = Array.from(activitiesMap.values()).map(
      (activity) => {
        // Calcular porcentaje de sostenibilidad
        const totalActivityAmount =
          activity.sustainableTotal + activity.nonSustainableTotal;
        activity.sustainablePercentage =
          totalActivityAmount > 0
            ? (activity.sustainableTotal / totalActivityAmount) * 100
            : 0;

        // Promediar indicadores DNSH
        if (activity._batchCount > 0) {
          Object.keys(activity.dnshIndicators).forEach((key) => {
            activity.dnshIndicators[key] =
              Math.round(
                (activity.dnshIndicators[key] / activity._batchCount) * 100
              ) / 100;
          });
        }

        // Convertir recomendaciones de Set a Array
        activity.recommendations = Array.from(activity.recommendations);

        // Remover campo temporal
        delete activity._batchCount;

        // Redondear valores
        activity.opex = Math.round(activity.opex * 100) / 100;
        activity.capex = Math.round(activity.capex * 100) / 100;
        activity.turnover = Math.round(activity.turnover * 100) / 100;
        activity.sustainableTotal =
          Math.round(activity.sustainableTotal * 100) / 100;
        activity.nonSustainableTotal =
          Math.round(activity.nonSustainableTotal * 100) / 100;
        activity.sustainablePercentage =
          Math.round(activity.sustainablePercentage * 100) / 100;

        return activity;
      }
    );

    // Calcular score global de sostenibilidad
    const overallSustainablePercentage =
      assignedAmount > 0
        ? (finalActivitiesResults.reduce(
            (sum, activity) => sum + activity.sustainableTotal,
            0
          ) /
            assignedAmount) *
          100
        : 0;

    return {
      activitiesResults: finalActivitiesResults,
      unassignedExpenses: allUnassignedExpenses,
      summary: {
        totalActivities: finalActivitiesResults.length,
        totalExpensesAnalyzed: totalExpensesAnalyzed,
        assignedExpenses: assignedExpenses,
        unassignedExpenses: unassignedExpenses,
        totalAmountAnalyzed: Math.round(totalAmountAnalyzed * 100) / 100,
        assignedAmount: Math.round(assignedAmount * 100) / 100,
        unassignedAmount: Math.round(unassignedAmount * 100) / 100,
        overallSustainablePercentage:
          Math.round(overallSustainablePercentage * 100) / 100,
      },
      recommendations: {
        forActivities: Array.from(allRecommendations.forActivities),
        forUnassignedExpenses: Array.from(
          allRecommendations.forUnassignedExpenses
        ),
        suggestedNewActivities: Array.from(
          allRecommendations.suggestedNewActivities
        ),
      },
    };
  };

  /**
   * Inicia el análisis de sostenibilidad por actividades económicas con soporte para procesamiento por lotes
   */
  const analyzeByActivities = async (expenses: any[], userContext: any) => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return;
    }

    // Verificar si hay taxonomías configuradas
    if (!hasTaxonomies()) {
      setError(
        "No hay taxonomías configuradas para la organización. Configure las taxonomías en su perfil primero."
      );
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setBatchProgress(null);
    setJobInfo(null);

    const startTime = Date.now(); // Registrar tiempo de inicio
    const FRONTEND_BATCH_THRESHOLD = 15; // Umbral para usar procesamiento por lotes desde frontend (reducido para mejor rendimiento)

    // Obtener actividades de las taxonomías de organización
    const organizationActivities = getAllActivities();

    // Actualizar el contexto del usuario con las actividades de la organización
    const updatedUserContext = {
      ...userContext,
      euTaxonomyActivities: organizationActivities,
    };

    try {
      console.log("🚀 Iniciando análisis por actividades...", {
        expensesCount: expenses.length,
        activitiesCount: organizationActivities.length,
        activitiesFromOrganization: true,
      });

      // Determinar si usar procesamiento por lotes desde frontend
      if (expenses.length > FRONTEND_BATCH_THRESHOLD) {
        console.log(
          `📊 Usando procesamiento por lotes desde frontend (${expenses.length} > ${FRONTEND_BATCH_THRESHOLD})`
        );

        // Configurar info del job para la UI
        const batchSize = 15;
        const estimatedBatches = Math.ceil(expenses.length / batchSize);
        setJobInfo({
          jobId: `frontend-${Date.now()}`,
          processingMethod: "batch",
          estimatedBatches,
          batchSize,
        });

        // Procesar por lotes desde frontend
        const result = await processBatchesFromFrontend(
          expenses,
          updatedUserContext,
          batchSize
        );

        // Agregar tiempo de procesamiento
        result.processingTimeMs = Date.now() - startTime;

        setAnalysisResult(result);
        setIsNewAnalysis(true); // Marcar como análisis nuevo
        setIsAnalyzing(false);
        setBatchProgress(null);

        console.log("✅ Análisis por lotes desde frontend completado");
        return;
      }

      // Procesamiento estándar para volúmenes pequeños
      console.log("⚡ Usando procesamiento estándar (backend)");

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
            userContext: updatedUserContext,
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

      const jobResponse = await response.json();
      console.log("📋 Job creado:", jobResponse);

      // Guardar información del job
      const currentJobInfo: AnalysisJobInfo = {
        jobId: jobResponse.jobId,
        processingMethod: jobResponse.processingMethod,
        estimatedBatches: jobResponse.estimatedBatches,
        batchSize: jobResponse.batchSize,
      };
      setJobInfo(currentJobInfo);

      // Mostrar información del método de procesamiento
      if (jobResponse.processingMethod === "batch") {
        console.log(
          `🔄 Procesamiento por lotes activado: ${jobResponse.estimatedBatches} lotes de ~${jobResponse.batchSize} gastos`
        );
      } else {
        console.log("⚡ Procesamiento estándar activado");
      }

      // Polling para obtener resultado con soporte para progreso
      const pollResult = async (): Promise<void> => {
        const resultResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ai/analyze-sustainability-result?jobId=${jobResponse.jobId}`,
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

        // Actualizar progreso si está disponible
        if (
          resultData.progress &&
          currentJobInfo.processingMethod === "batch"
        ) {
          setBatchProgress({
            ...resultData.progress,
            progressPercentage: resultData.progressPercentage || 0,
          });

          console.log(
            `📊 Progreso: ${resultData.progress.completedBatches}/${resultData.progress.totalBatches} lotes (${resultData.progressPercentage || 0}%)`
          );
        }

        if (resultData.status === "done") {
          const endTime = Date.now();
          const processingTimeMs = endTime - startTime; // Calcular tiempo real de procesamiento

          console.log("✅ Análisis completado:", resultData.result);
          console.log(`⏱️ Tiempo de procesamiento: ${processingTimeMs}ms`);

          // Agregar el tiempo de procesamiento al resultado
          resultData.result.processingTimeMs = processingTimeMs;

          // Si es procesamiento por lotes, agregar información adicional
          if (currentJobInfo.processingMethod === "batch") {
            resultData.result.batchInfo = {
              totalBatches:
                batchProgress?.totalBatches || currentJobInfo.estimatedBatches,
              batchSize: currentJobInfo.batchSize,
              processingMethod: "batch",
            };
          }

          setAnalysisResult(resultData.result);
          setIsNewAnalysis(true); // Marcar como análisis nuevo
          setIsAnalyzing(false);
          setBatchProgress(null); // Limpiar progreso al terminar
        } else if (resultData.status === "error") {
          setBatchProgress(null);
          throw new Error(resultData.error || "Error en el análisis");
        } else {
          // Continuar polling cada 2 segundos para procesamiento estándar
          // o cada 1 segundo para procesamiento por lotes (más actualizaciones)
          const pollInterval =
            currentJobInfo.processingMethod === "batch" ? 1500 : 2000;
          setTimeout(pollResult, pollInterval);
        }
      };

      await pollResult();
    } catch (err: any) {
      console.error("❌ Error en análisis por actividades:", err);
      setError(err.message);
      setIsAnalyzing(false);
      setBatchProgress(null);
      setJobInfo(null);
    }
  };

  /**
   * Optimiza el payload del análisis para guardado eliminando arrays grandes de gastos detallados
   */
  const optimizeAnalysisForSaving = (
    analysisData: ActivitiesAnalysisResult
  ): any => {
    // Crear versión optimizada de actividades sin arrays grandes de gastos
    const optimizedActivities = analysisData.activitiesResults.map(
      (activity) => ({
        // Mantener información esencial
        activityId: activity.activityId,
        activityName: activity.activityName,
        activityCode: activity.activityCode,
        sectorName: activity.sectorName,
        opex: activity.opex,
        capex: activity.capex,
        turnover: activity.turnover,
        dnshIndicators: activity.dnshIndicators,
        sustainableTotal: activity.sustainableTotal,
        nonSustainableTotal: activity.nonSustainableTotal,
        sustainablePercentage: activity.sustainablePercentage,
        recommendations: activity.recommendations,
        // Mantener arrays vacíos para compatibilidad con backend
        sustainableExpenses: [],
        nonSustainableExpenses: [],
        // Agregar metadatos de contadores
        sustainableExpensesCount: activity.sustainableExpenses?.length || 0,
        nonSustainableExpensesCount:
          activity.nonSustainableExpenses?.length || 0,
      })
    );

    // Crear payload optimizado
    const optimizedPayload = {
      activitiesResults: optimizedActivities,
      summary: {
        ...analysisData.summary,
        // Asegurar que el summary tenga todos los campos necesarios
        totalActivities: analysisData.activitiesResults.length,
        totalExpensesAnalyzed: analysisData.summary.totalExpensesAnalyzed || 0,
        assignedExpenses: analysisData.summary.assignedExpenses || 0,
        unassignedExpenses: analysisData.summary.unassignedExpenses || 0,
        totalAmountAnalyzed: analysisData.summary.totalAmountAnalyzed || 0,
        assignedAmount: analysisData.summary.assignedAmount || 0,
        unassignedAmount: analysisData.summary.unassignedAmount || 0,
        overallSustainablePercentage:
          analysisData.summary.overallSustainablePercentage || 0,
      },
      recommendations: analysisData.recommendations,
      processingTimeMs: analysisData.processingTimeMs,
      batchInfo: (analysisData as any).batchInfo,
      // Mantener array vacío para compatibilidad con backend
      unassignedExpenses: [],
      // Agregar metadatos de contadores
      unassignedExpensesCount: analysisData.unassignedExpenses?.length || 0,
      unassignedExpensesTotal:
        analysisData.unassignedExpenses?.reduce(
          (sum, expense) => sum + (expense.amount || 0),
          0
        ) || 0,
    };

    return optimizedPayload;
  };

  /**
   * Guarda el análisis actual en la base de datos con payload optimizado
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

      // Optimizar el payload eliminando arrays grandes de gastos
      const optimizedAnalysis = optimizeAnalysisForSaving(analysisData);

      console.log("🔄 Payload optimizado:", {
        originalSize: JSON.stringify(analysisData).length,
        optimizedSize: JSON.stringify(optimizedAnalysis).length,
        reduction: `${(
          (1 -
            JSON.stringify(optimizedAnalysis).length /
              JSON.stringify(analysisData).length) *
          100
        ).toFixed(1)}%`,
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
            analysisResult: optimizedAnalysis,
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
        `/api/sustainability/latest-analysis`,
        {
          credentials: 'include',
        }
      );

      if (!response.ok) {
        // Verificar si la respuesta es HTML en lugar de JSON
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
          throw new Error(
            "Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API."
          );
        }

        try {
          const errorData = await response.json();
          throw new Error(
            errorData.message || "Error al cargar análisis más reciente"
          );
        } catch (jsonError) {
          // Si no se puede parsear como JSON, usar el texto de la respuesta
          const errorText = await response.text();
          throw new Error(
            `Error al cargar análisis más reciente: ${response.status} ${response.statusText}`
          );
        }
      }

      const latestAnalysisResponse = await response.json();

      // Manejar nueva estructura de respuesta que puede ser { message: "No analysis found", data: null } o el análisis directamente
      const latestAnalysis = latestAnalysisResponse?.data !== undefined 
        ? latestAnalysisResponse.data 
        : latestAnalysisResponse;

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
            // CORREGIDO: Usar el valor del backend, no recalcular incorrectamente en frontend
            overallSustainablePercentage: safeToNumber(
              latestAnalysis.overallSustainabilityScore || 0
            ),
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
        setIsNewAnalysis(false); // Marcar como análisis cargado (no nuevo)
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
   * ❌ FUNCIÓN ELIMINADA: calculateOverallSustainablePercentage
   *
   * Esta función calculaba incorrectamente el porcentaje global usando solo gastos asignados a actividades,
   * ignorando los gastos no asignados. Esto causaba porcentajes inflados (ej: 100% cuando debería ser 30%).
   *
   * CORRECCIÓN: Ahora usamos directamente el valor del backend que incluye TODOS los gastos en el cálculo.
   */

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
    isNewAnalysis, // Nuevo estado para distinguir análisis nuevos vs cargados

    // Estados de procesamiento por lotes
    batchProgress,
    jobInfo,

    // Acciones
    analyzeByActivities,
    saveAnalysis,
    loadSavedAnalyses,
    loadLatestAnalysis,
    loadAnalysisStats,
    clearState,

    // Utilidades
    clearError: () => setError(null),
    clearResult: () => {
      setAnalysisResult(null);
      setIsNewAnalysis(false); // Resetear flag cuando se limpia
    },
    clearBatchProgress: () => setBatchProgress(null),
    resetNewAnalysisFlag: () => setIsNewAnalysis(false), // Función para resetear solo el flag
  };
};
