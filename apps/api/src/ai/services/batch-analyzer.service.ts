import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalyzerService } from "./sustainability-analyzer.service";
import { SustainabilityJobRedisService } from "./sustainability-job-redis.service";

export interface BatchProgress {
  totalBatches: number;
  completedBatches: number;
  currentBatch: number;
  estimatedTimeRemaining: number;
  status: "processing" | "aggregating" | "completed" | "error";
  error?: string;
}

export interface BatchAnalysisOptions {
  batchSize?: number;
  maxRetries?: number;
  userContext: any;
  options?: any;
}

@Injectable()
export class BatchAnalyzerService {
  private readonly logger = new Logger(BatchAnalyzerService.name);

  // Tamaños de lote optimizados según análisis de tokens
  private readonly DEFAULT_BATCH_SIZE_STANDARD = 25; // Para análisis estándar
  private readonly DEFAULT_BATCH_SIZE_ACTIVITIES = 15; // Reducido para minimizar errores "aborted"
  private readonly MAX_RETRIES = 3;

  constructor(private sustainabilityAnalyzer: SustainabilityAnalyzerService) {}

  /**
   * Procesa gastos por lotes para análisis estándar de sostenibilidad
   */
  async analyzeSustainabilityInBatches(
    jobId: string,
    expenses: any[],
    analysisOptions: BatchAnalysisOptions
  ): Promise<any> {
    const batchSize =
      analysisOptions.batchSize || this.DEFAULT_BATCH_SIZE_STANDARD;
    const batches = this.createBatches(expenses, batchSize);

    this.logger.log(
      `🚀 Iniciando análisis por lotes: ${batches.length} lotes de ~${batchSize} gastos`
    );

    const batchResults: any[] = [];
    const startTime = Date.now();

    for (let i = 0; i < batches.length; i++) {
      const batchStartTime = Date.now();

      // Actualizar progreso
      await this.updateBatchProgress(jobId, {
        totalBatches: batches.length,
        completedBatches: i,
        currentBatch: i + 1,
        estimatedTimeRemaining: this.calculateEstimatedTime(
          i,
          batches.length,
          startTime
        ),
        status: "processing",
      });

      try {
        this.logger.log(
          `📦 Procesando lote ${i + 1}/${batches.length} (${batches[i].length} gastos)`
        );

        const batchResult = await this.processExpensesBatchWithRetry(
          batches[i],
          analysisOptions.userContext,
          analysisOptions.options,
          analysisOptions.maxRetries || this.MAX_RETRIES
        );

        batchResults.push(batchResult);

        const batchTime = Date.now() - batchStartTime;
        this.logger.log(`✅ Lote ${i + 1} completado en ${batchTime}ms`);
      } catch (error: any) {
        this.logger.error(`❌ Error en lote ${i + 1}: ${error.message}`);

        await this.updateBatchProgress(jobId, {
          totalBatches: batches.length,
          completedBatches: i,
          currentBatch: i + 1,
          estimatedTimeRemaining: 0,
          status: "error",
          error: `Error en lote ${i + 1}: ${error.message}`,
        });

        throw error;
      }
    }

    // Agregar resultados
    this.logger.log(
      `🔄 Agregando resultados de ${batchResults.length} lotes...`
    );

    await this.updateBatchProgress(jobId, {
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "aggregating",
    });

    const aggregatedResult = this.aggregateStandardResults(batchResults);

    await this.updateBatchProgress(jobId, {
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "completed",
    });

    const totalTime = Date.now() - startTime;
    this.logger.log(`🎉 Análisis por lotes completado en ${totalTime}ms`);

    return aggregatedResult;
  }

  /**
   * Procesa gastos por lotes para análisis por actividades económicas
   */
  async analyzeSustainabilityByActivitiesInBatches(
    jobId: string,
    expenses: any[],
    analysisOptions: BatchAnalysisOptions
  ): Promise<any> {
    const batchSize =
      analysisOptions.batchSize || this.DEFAULT_BATCH_SIZE_ACTIVITIES;
    const batches = this.createBatches(expenses, batchSize);

    this.logger.log(
      `🚀 Iniciando análisis por actividades en lotes: ${batches.length} lotes de ~${batchSize} gastos`
    );

    const batchResults: any[] = [];
    const startTime = Date.now();

    for (let i = 0; i < batches.length; i++) {
      const batchStartTime = Date.now();

      // Actualizar progreso
      await this.updateBatchProgress(jobId, {
        totalBatches: batches.length,
        completedBatches: i,
        currentBatch: i + 1,
        estimatedTimeRemaining: this.calculateEstimatedTime(
          i,
          batches.length,
          startTime
        ),
        status: "processing",
      });

      try {
        this.logger.log(
          `📦 Procesando lote ${i + 1}/${batches.length} (${batches[i].length} gastos)`
        );

        const batchResult = await this.processActivitiesBatchWithRetry(
          batches[i],
          analysisOptions.userContext,
          analysisOptions.options,
          analysisOptions.maxRetries || this.MAX_RETRIES
        );

        batchResults.push(batchResult);

        const batchTime = Date.now() - batchStartTime;
        this.logger.log(`✅ Lote ${i + 1} completado en ${batchTime}ms`);
      } catch (error: any) {
        this.logger.error(`❌ Error en lote ${i + 1}: ${error.message}`);

        await this.updateBatchProgress(jobId, {
          totalBatches: batches.length,
          completedBatches: i,
          currentBatch: i + 1,
          estimatedTimeRemaining: 0,
          status: "error",
          error: `Error en lote ${i + 1}: ${error.message}`,
        });

        throw error;
      }
    }

    // Agregar resultados por actividades
    this.logger.log(
      `🔄 Agregando resultados por actividades de ${batchResults.length} lotes...`
    );

    await this.updateBatchProgress(jobId, {
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "aggregating",
    });

    const aggregatedResult = this.aggregateActivitiesResults(batchResults);

    await this.updateBatchProgress(jobId, {
      totalBatches: batches.length,
      completedBatches: batches.length,
      currentBatch: batches.length,
      estimatedTimeRemaining: 0,
      status: "completed",
    });

    const totalTime = Date.now() - startTime;
    this.logger.log(`🎉 Análisis por actividades completado en ${totalTime}ms`);

    return aggregatedResult;
  }

  /**
   * Divide la lista de gastos en lotes manejables
   */
  private createBatches<T>(items: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Procesa un lote de gastos con reintentos automáticos
   */
  private async processExpensesBatchWithRetry(
    batch: any[],
    userContext: any,
    options: any,
    maxRetries: number
  ): Promise<any> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.sustainabilityAnalyzer.analyzeSustainability(
          batch,
          userContext,
          {
            ...options,
            // Reducir tokens para lotes
            maxTokens: Math.min(options?.maxTokens || 3000, 3000),
          }
        );
      } catch (error: any) {
        lastError = error;
        this.logger.warn(
          `❌ Intento ${attempt}/${maxRetries} falló: ${error.message}`
        );

        if (attempt < maxRetries) {
          // Esperar antes del siguiente intento (backoff exponencial)
          const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
          this.logger.log(`⏳ Esperando ${delay}ms antes del reintento...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw (
      lastError || new Error("Error desconocido en procesamiento por lotes")
    );
  }

  /**
   * Procesa un lote de gastos por actividades con reintentos automáticos
   */
  private async processActivitiesBatchWithRetry(
    batch: any[],
    userContext: any,
    options: any,
    maxRetries: number
  ): Promise<any> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
          batch,
          userContext,
          {
            ...options,
            // Configuración optimizada para lotes por actividades
            maxTokens: Math.min(options?.maxTokens || 4000, 5000),
            temperature: 0.2, // Más determinístico para consistencia entre lotes
          }
        );
      } catch (error: any) {
        lastError = error;
        this.logger.warn(
          `❌ Intento ${attempt}/${maxRetries} falló: ${error.message}`
        );

        if (attempt < maxRetries) {
          // Esperar antes del siguiente intento (backoff exponencial)
          const delay = Math.pow(2, attempt) * 1500; // 3s, 6s, 12s...
          this.logger.log(`⏳ Esperando ${delay}ms antes del reintento...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw (
      lastError ||
      new Error("Error desconocido en procesamiento por actividades")
    );
  }

  /**
   * Agrega matemáticamente los resultados de análisis estándar
   */
  private aggregateStandardResults(batchResults: any[]): any {
    const allSustainableExpenses: any[] = [];
    const allNonSustainableExpenses: any[] = [];
    const allRecommendations: string[] = [];

    let totalSustainable = 0;
    let totalNonSustainable = 0;
    let totalTokens = 0;
    let totalProcessingTime = 0;

    // Agregar datos de todos los lotes
    for (const batchResult of batchResults) {
      if (batchResult.sustainableExpenses) {
        allSustainableExpenses.push(...batchResult.sustainableExpenses);
      }
      if (batchResult.nonSustainableExpenses) {
        allNonSustainableExpenses.push(...batchResult.nonSustainableExpenses);
      }
      if (batchResult.recommendations) {
        allRecommendations.push(...batchResult.recommendations);
      }

      totalSustainable += Number(batchResult.sustainableTotal || 0);
      totalNonSustainable += Number(batchResult.nonSustainableTotal || 0);
      totalTokens += Number(batchResult.usage?.totalTokens || 0);
      totalProcessingTime += Number(batchResult.usage?.processingTime || 0);
    }

    // Calcular porcentajes agregados
    const totalAmount = totalSustainable + totalNonSustainable;
    const sustainablePercentage =
      totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;

    // Deduplicar y consolidar recomendaciones
    const uniqueRecommendations = Array.from(new Set(allRecommendations));

    return {
      sustainableExpenses: allSustainableExpenses,
      nonSustainableExpenses: allNonSustainableExpenses,
      sustainableTotal: Math.round(totalSustainable * 100) / 100,
      nonSustainableTotal: Math.round(totalNonSustainable * 100) / 100,
      sustainablePercentage: Math.round(sustainablePercentage * 100) / 100,
      recommendations: uniqueRecommendations,
      model: batchResults[0]?.model || "batch-processed",
      usage: {
        promptTokens: Math.round(totalTokens * 0.7), // Estimación
        completionTokens: Math.round(totalTokens * 0.3), // Estimación
        totalTokens: totalTokens,
        processingTime: totalProcessingTime,
        batchInfo: {
          totalBatches: batchResults.length,
          batchSizes: batchResults.map(
            (r) =>
              r.sustainableExpenses?.length +
                r.nonSustainableExpenses?.length || 0
          ),
        },
      },
    };
  }

  /**
   * Agrega matemáticamente los resultados de análisis por actividades
   */
  private aggregateActivitiesResults(batchResults: any[]): any {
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

    // Calcular score global de sostenibilidad CORREGIDO
    // El porcentaje debe ser: gastos sostenibles / TODOS los gastos (no solo asignados)
    const sustainableAmountFromActivities = finalActivitiesResults.reduce(
      (sum, activity) => sum + activity.sustainableTotal,
      0
    );

    const overallSustainablePercentage =
      totalAmountAnalyzed > 0
        ? (sustainableAmountFromActivities / totalAmountAnalyzed) * 100
        : 0;

    // Calcular porcentaje de alineación (qué % de gastos están asignados a actividades)
    const alignmentPercentage =
      totalAmountAnalyzed > 0
        ? (assignedAmount / totalAmountAnalyzed) * 100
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
        alignmentPercentage: Math.round(alignmentPercentage * 100) / 100,
        sustainableAmountFromActivities:
          Math.round(sustainableAmountFromActivities * 100) / 100,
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
      batchInfo: {
        totalBatches: batchResults.length,
        batchSizes: batchResults.map(
          (r) => r.summary?.totalExpensesAnalyzed || 0
        ),
        processingMethod: "batch-aggregation",
      },
    };
  }

  /**
   * Actualiza el progreso del job en Redis
   */
  private async updateBatchProgress(
    jobId: string,
    progress: BatchProgress
  ): Promise<void> {
    try {
      await SustainabilityJobRedisService.setBatchProgress(jobId, progress);
    } catch (error: any) {
      this.logger.warn(
        `No se pudo actualizar progreso del job ${jobId}: ${error.message}`
      );
    }
  }

  /**
   * Calcula el tiempo estimado restante basado en el progreso actual
   */
  private calculateEstimatedTime(
    completedBatches: number,
    totalBatches: number,
    startTime: number
  ): number {
    if (completedBatches === 0) return 0;

    const elapsedTime = Date.now() - startTime;
    const avgTimePerBatch = elapsedTime / completedBatches;
    const remainingBatches = totalBatches - completedBatches;

    return Math.round(avgTimePerBatch * remainingBatches);
  }
}
