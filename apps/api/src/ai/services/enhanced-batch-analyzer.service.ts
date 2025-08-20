import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalyzerService } from "./sustainability-analyzer.service";
import { PersistentJobService } from "./persistent-job.service";

export interface BatchAnalysisOptions {
  userContext: any;
  options?: any;
  batchSize?: number;
  maxRetries?: number;
  delayBetweenBatches?: number;
}

@Injectable()
export class EnhancedBatchAnalyzerService {
  private readonly logger = new Logger(EnhancedBatchAnalyzerService.name);

  constructor(
    private readonly sustainabilityAnalyzer: SustainabilityAnalyzerService,
    private readonly persistentJobService: PersistentJobService
  ) {}

  /**
   * Analiza sostenibilidad en lotes con persistencia total en DB
   */
  async analyzeSustainabilityInBatches(
    jobId: string,
    expenses: any[],
    options: BatchAnalysisOptions
  ): Promise<any> {
    const {
      userContext,
      batchSize = 25,
      maxRetries = 3,
      delayBetweenBatches = 2000,
    } = options;

    this.logger.log(`🔄 Iniciando análisis por lotes para job ${jobId}: ${expenses.length} gastos en lotes de ${batchSize}`);

    // Obtener job de la base de datos
    const job = await this.persistentJobService.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    // Iniciar job
    await this.persistentJobService.startJob(jobId);

    // Dividir en lotes
    const batches = this.createBatches(expenses, batchSize);
    const totalBatches = batches.length;

    // Actualizar total de lotes en el job
    await this.persistentJobService.updateProgress(jobId, {
      metadata: { ...job.metadata, totalBatches },
    });

    const batchResults: any[] = [];
    let processedExpenses = 0;

    try {
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        const batchNumber = i + 1;

        this.logger.log(`📦 Procesando lote ${batchNumber}/${totalBatches} (${batch.length} gastos) para job ${jobId}`);

        // Actualizar heartbeat y progreso
        await this.persistentJobService.updateHeartbeat(jobId);
        await this.persistentJobService.updateProgress(jobId, {
          currentBatch: batchNumber,
          progressPercentage: (processedExpenses / expenses.length) * 100,
        });

        let batchResult = null;
        let retryCount = 0;

        // Reintentos para este lote
        while (retryCount < maxRetries && !batchResult) {
          try {
            batchResult = await this.sustainabilityAnalyzer.analyzeSustainability(
              batch,
              userContext,
              {
                ...options.options,
                // Optimizaciones para lotes
                maxTokens: Math.min(options.options?.maxTokens || 4000, 5000),
                temperature: 0.2, // Más determinístico
              }
            );

            if (batchResult) {
              batchResults.push(batchResult);
              processedExpenses += batch.length;
              
              this.logger.log(`✅ Lote ${batchNumber}/${totalBatches} completado para job ${jobId}`);
              break;
            }
          } catch (error: any) {
            retryCount++;
            this.logger.warn(`⚠️ Error en lote ${batchNumber}, intento ${retryCount}/${maxRetries}: ${error.message}`);
            
            if (retryCount < maxRetries) {
              // Esperar antes del siguiente intento (exponential backoff)
              const retryDelay = Math.min(delayBetweenBatches * Math.pow(2, retryCount - 1), 30000);
              await this.delay(retryDelay);
            } else {
              // Fallar el job si se agotan los reintentos
              await this.persistentJobService.failJob(jobId, `Error en lote ${batchNumber} después de ${maxRetries} intentos: ${error.message}`);
              throw error;
            }
          }
        }

        // Esperar entre lotes para evitar rate limiting
        if (i < batches.length - 1 && delayBetweenBatches > 0) {
          await this.delay(delayBetweenBatches);
        }

        // Verificar si el job fue cancelado
        const updatedJob = await this.persistentJobService.getJob(jobId);
        if (updatedJob?.status === "cancelled") {
          this.logger.log(`🛑 Job ${jobId} cancelado durante procesamiento`);
          throw new Error("Job cancelado por el usuario");
        }
      }

      // Combinar resultados finales
      const finalResult = this.combineResults(batchResults, expenses.length);

      // Completar job
      await this.persistentJobService.completeJob(jobId, finalResult);

      this.logger.log(`✅ Análisis por lotes completado para job ${jobId}: ${expenses.length} gastos procesados en ${totalBatches} lotes`);

      return finalResult;

    } catch (error: any) {
      this.logger.error(`❌ Error en análisis por lotes para job ${jobId}: ${error.message}`);
      
      // Solo fallar si no fue ya manejado
      const currentJob = await this.persistentJobService.getJob(jobId);
      if (currentJob?.status === "processing") {
        await this.persistentJobService.failJob(jobId, error.message);
      }
      
      throw error;
    }
  }

  /**
   * Analiza sostenibilidad por actividades en lotes con persistencia
   */
  async analyzeSustainabilityByActivitiesInBatches(
    jobId: string,
    expenses: any[],
    options: BatchAnalysisOptions
  ): Promise<any> {
    const {
      userContext,
      batchSize = 20, // Lotes más pequeños para análisis por actividades
      maxRetries = 3,
      delayBetweenBatches = 3000, // Más delay para análisis complejos
    } = options;

    this.logger.log(`🔄 Iniciando análisis por actividades en lotes para job ${jobId}: ${expenses.length} gastos en lotes de ${batchSize}`);

    // Similar al análisis estándar pero usando el método de actividades
    const job = await this.persistentJobService.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    await this.persistentJobService.startJob(jobId);

    const batches = this.createBatches(expenses, batchSize);
    const totalBatches = batches.length;

    await this.persistentJobService.updateProgress(jobId, {
      metadata: { ...job.metadata, totalBatches },
    });

    const batchResults: any[] = [];
    let processedExpenses = 0;

    try {
      for (let i = 0; i < batches.length; i++) {
        const batch = batches[i];
        const batchNumber = i + 1;

        this.logger.log(`📦 Procesando lote por actividades ${batchNumber}/${totalBatches} (${batch.length} gastos) para job ${jobId}`);

        await this.persistentJobService.updateHeartbeat(jobId);
        await this.persistentJobService.updateProgress(jobId, {
          currentBatch: batchNumber,
          progressPercentage: (processedExpenses / expenses.length) * 100,
        });

        let batchResult = null;
        let retryCount = 0;

        while (retryCount < maxRetries && !batchResult) {
          try {
            // Usar el método de análisis por actividades
            batchResult = await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
              batch,
              userContext,
              {
                ...options.options,
                maxTokens: Math.min(options.options?.maxTokens || 4000, 6000), // Más tokens para actividades
                temperature: 0.1, // Muy determinístico para consistencia
              }
            );

            if (batchResult) {
              batchResults.push(batchResult);
              processedExpenses += batch.length;
              
              this.logger.log(`✅ Lote por actividades ${batchNumber}/${totalBatches} completado para job ${jobId}`);
              break;
            }
          } catch (error: any) {
            retryCount++;
            this.logger.warn(`⚠️ Error en lote por actividades ${batchNumber}, intento ${retryCount}/${maxRetries}: ${error.message}`);
            
            if (retryCount < maxRetries) {
              const retryDelay = Math.min(delayBetweenBatches * Math.pow(2, retryCount - 1), 60000);
              await this.delay(retryDelay);
            } else {
              await this.persistentJobService.failJob(jobId, `Error en lote por actividades ${batchNumber} después de ${maxRetries} intentos: ${error.message}`);
              throw error;
            }
          }
        }

        if (i < batches.length - 1 && delayBetweenBatches > 0) {
          await this.delay(delayBetweenBatches);
        }

        const updatedJob = await this.persistentJobService.getJob(jobId);
        if (updatedJob?.status === "cancelled") {
          this.logger.log(`🛑 Job ${jobId} cancelado durante procesamiento por actividades`);
          throw new Error("Job cancelado por el usuario");
        }
      }

      const finalResult = this.combineActivitiesResults(batchResults, expenses.length);

      await this.persistentJobService.completeJob(jobId, finalResult);

      this.logger.log(`✅ Análisis por actividades en lotes completado para job ${jobId}: ${expenses.length} gastos procesados en ${totalBatches} lotes`);

      return finalResult;

    } catch (error: any) {
      this.logger.error(`❌ Error en análisis por actividades en lotes para job ${jobId}: ${error.message}`);
      
      const currentJob = await this.persistentJobService.getJob(jobId);
      if (currentJob?.status === "processing") {
        await this.persistentJobService.failJob(jobId, error.message);
      }
      
      throw error;
    }
  }

  /**
   * Divide los gastos en lotes
   */
  private createBatches<T>(items: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < items.length; i += batchSize) {
      batches.push(items.slice(i, i + batchSize));
    }
    return batches;
  }

  /**
   * Combina resultados de lotes estándar
   */
  private combineResults(batchResults: any[], totalExpenses: number): any {
    if (!batchResults || batchResults.length === 0) {
      throw new Error("No hay resultados de lotes para combinar");
    }

    // Combinar estadísticas globales
    let totalGreenExpenses = 0;
    let totalGreenAmount = 0;
    let totalAmount = 0;
    const combinedExpenses: any[] = [];

    batchResults.forEach(result => {
      if (result.classifiedExpenses && Array.isArray(result.classifiedExpenses)) {
        combinedExpenses.push(...result.classifiedExpenses);
      }
      
      // Usar los campos correctos que devuelve la IA
      totalGreenExpenses += result.summary?.sustainableExpensesCount || 0;
      totalGreenAmount += result.summary?.sustainableTotal || 0;
      totalAmount += result.summary?.totalAmount || 0;
    });

    const overallSustainabilityScore = totalAmount > 0 ? (totalGreenAmount / totalAmount) * 100 : 0;

    return {
      classifiedExpenses: combinedExpenses,
      summary: {
        totalExpensesAnalyzed: totalExpenses,
        totalGreenExpenses,
        totalNonGreenExpenses: totalExpenses - totalGreenExpenses,
        totalAmount,
        totalGreenAmount,
        totalNonGreenAmount: totalAmount - totalGreenAmount,
        overallSustainabilityScore: Math.round(overallSustainabilityScore * 100) / 100,
        sustainabilityPercentage: Math.round((totalGreenExpenses / totalExpenses) * 100 * 100) / 100,
      },
      metadata: {
        processingMethod: "batch",
        totalBatches: batchResults.length,
        analysisType: "standard",
        processedAt: new Date().toISOString(),
      }
    };
  }

  /**
   * Combina resultados de lotes por actividades
   */
  private combineActivitiesResults(batchResults: any[], totalExpenses: number): any {
    if (!batchResults || batchResults.length === 0) {
      throw new Error("No hay resultados de lotes por actividades para combinar");
    }

    const activitiesMap = new Map();
    const combinedExpenses: any[] = [];
    let totalGreenExpenses = 0;
    let totalGreenAmount = 0;
    let totalAmount = 0;
    let aiOverallSustainablePercentages: number[] = [];
    let totalExpensesFromBatches = 0;

    batchResults.forEach(result => {
      if (result.classifiedExpenses && Array.isArray(result.classifiedExpenses)) {
        combinedExpenses.push(...result.classifiedExpenses);
      }

      // Combinar actividades - MANEJO ROBUSTO PARA CASOS DE UNA O MÚLTIPLES ACTIVIDADES
      if (result.activitiesResults && Array.isArray(result.activitiesResults)) {
        this.logger.log(`🔍 Procesando ${result.activitiesResults.length} actividades del lote`);
        
        result.activitiesResults.forEach((activity: any, activityIndex: number) => {
          // Validar que la actividad tenga la estructura mínima requerida
          const sectorName = activity.sectorName || activity.sector;
          const activityCode = activity.activityCode;
          const activityId = activity.activityId;
          
          if (!sectorName || !activityCode) {
            this.logger.warn(`⚠️ Actividad ${activityIndex} tiene estructura incompleta:`, {
              hasSector: !!activity.sector,
              hasSectorName: !!activity.sectorName,
              hasActivityCode: !!activity.activityCode,
              hasActivityId: !!activity.activityId,
              keys: Object.keys(activity)
            });
            return; // Saltar esta actividad
          }

          // Usar activityId como clave principal si está disponible, sino usar sector_código
          const key = activityId ? activityId : `${sectorName}_${activityCode}`;
          
          if (activitiesMap.has(key)) {
            // CASO: Actividad ya existe - combinar datos
            const existing = activitiesMap.get(key);
            this.logger.log(`🔄 Combinando datos para actividad existente: ${key}`);
            
            // Sumar valores numéricos - NUNCA usar || 0 para enmascarar datos reales de la IA
            // Solo usar valores por defecto si el campo está explícitamente undefined o null
            existing.totalExpenses = (existing.totalExpenses ?? 0) + (activity.totalExpenses ?? 0);
            existing.totalAmount = (existing.totalAmount ?? 0) + (activity.totalAmount ?? 0);
            
            // Sumar valores de actividad económica (opex, capex, turnover)
            existing.opex = (existing.opex ?? 0) + (activity.opex ?? 0);
            existing.capex = (existing.capex ?? 0) + (activity.capex ?? 0);
            existing.turnover = (existing.turnover ?? 0) + (activity.turnover ?? 0);
            
            // Sumar valores de sostenibilidad dentro de cada actividad
            existing.sustainableTotal = (existing.sustainableTotal ?? 0) + (activity.sustainableTotal ?? 0);
            existing.nonSustainableTotal = (existing.nonSustainableTotal ?? 0) + (activity.nonSustainableTotal ?? 0);
            
            // Contar gastos sostenibles y no sostenibles
            existing.sustainableExpensesCount = (existing.sustainableExpensesCount ?? 0) + (activity.sustainableExpensesCount ?? 0);
            existing.nonSustainableExpensesCount = (existing.nonSustainableExpensesCount ?? 0) + (activity.nonSustainableExpensesCount ?? 0);
            
            // Combinar arrays de gastos sostenibles y no sostenibles
            if (activity.sustainableExpenses && Array.isArray(activity.sustainableExpenses)) {
              if (!existing.sustainableExpenses || !Array.isArray(existing.sustainableExpenses)) {
                existing.sustainableExpenses = [];
              }
              existing.sustainableExpenses.push(...activity.sustainableExpenses);
            }
            
            if (activity.nonSustainableExpenses && Array.isArray(activity.nonSustainableExpenses)) {
              if (!existing.nonSustainableExpenses || !Array.isArray(existing.nonSustainableExpenses)) {
                existing.nonSustainableExpenses = [];
              }
              existing.nonSustainableExpenses.push(...activity.nonSustainableExpenses);
            }
            
            // Combinar array general de gastos si existe
            if (activity.expenses && Array.isArray(activity.expenses)) {
              if (!existing.expenses || !Array.isArray(existing.expenses)) {
                existing.expenses = [];
              }
              existing.expenses.push(...activity.expenses);
            }
            
            this.logger.log(`✅ Actividad ${key} combinada:`, {
              totalExpenses: existing.totalExpenses,
              totalAmount: existing.totalAmount,
              sustainableTotal: existing.sustainableTotal,
              nonSustainableTotal: existing.nonSustainableTotal,
              sustainableExpensesCount: existing.sustainableExpensesCount,
              nonSustainableExpensesCount: existing.nonSustainableExpensesCount
            });
            
          } else {
            // CASO: Primera vez que vemos esta actividad - almacenar datos originales
            this.logger.log(`➕ Nueva actividad encontrada: ${key}`);
            
            // Crear una copia profunda para evitar referencias compartidas
            const newActivity = {
              ...activity,
              // Asegurar que los arrays están bien inicializados
              sustainableExpenses: activity.sustainableExpenses && Array.isArray(activity.sustainableExpenses) 
                ? [...activity.sustainableExpenses] 
                : [],
              nonSustainableExpenses: activity.nonSustainableExpenses && Array.isArray(activity.nonSustainableExpenses) 
                ? [...activity.nonSustainableExpenses] 
                : [],
              expenses: activity.expenses && Array.isArray(activity.expenses) 
                ? [...activity.expenses] 
                : []
            };
            
            activitiesMap.set(key, newActivity);
            
            this.logger.log(`✅ Actividad ${key} almacenada:`, {
              totalExpenses: newActivity.totalExpenses,
              totalAmount: newActivity.totalAmount,
              sustainableTotal: newActivity.sustainableTotal,
              nonSustainableTotal: newActivity.nonSustainableTotal,
              sustainableExpensesCount: newActivity.sustainableExpensesCount,
              nonSustainableExpensesCount: newActivity.nonSustainableExpensesCount,
              hasRealData: newActivity.sustainableTotal !== undefined || newActivity.nonSustainableTotal !== undefined
            });
          }
        });
      } else {
        this.logger.warn(`⚠️ result.activitiesResults no es un array válido:`, {
          hasActivitiesResults: !!result.activitiesResults,
          type: typeof result.activitiesResults,
          isArray: Array.isArray(result.activitiesResults)
        });
      }

      // Usar los campos correctos que devuelve la IA para análisis por actividades
      if (result.summary) {
        totalGreenExpenses += result.summary.assignedExpenses || 0;
        totalGreenAmount += result.summary.assignedAmount || 0;
        totalAmount += result.summary.totalAmountAnalyzed || 0;
        
        // Capturar el porcentaje calculado por la IA para promediarlo posteriormente
        if (result.summary.overallSustainablePercentage !== undefined && result.summary.totalExpensesAnalyzed > 0) {
          aiOverallSustainablePercentages.push(result.summary.overallSustainablePercentage);
          totalExpensesFromBatches += result.summary.totalExpensesAnalyzed;
        }
        
        this.logger.log(`📊 Acumulando del lote:`, {
          assignedExpenses: result.summary.assignedExpenses || 0,
          assignedAmount: result.summary.assignedAmount || 0,
          totalAmountAnalyzed: result.summary.totalAmountAnalyzed || 0,
          overallSustainablePercentage: result.summary.overallSustainablePercentage || 0
        });
      }
    });

    const activitiesResults = Array.from(activitiesMap.values()).map(activity => {
      // Calcular score basado en opex + capex como en el original
      const totalActivityAmount = (activity.opex ?? 0) + (activity.capex ?? 0);
      const sustainabilityScore = totalActivityAmount > 0 
        ? (activity.sustainableTotal ?? 0) / totalActivityAmount * 100 
        : 0;
      
      return {
        ...activity,
        sustainabilityScore: Math.round(sustainabilityScore * 100) / 100,
        // Mantener campos originales para compatibilidad
        totalAmount: totalActivityAmount,
      };
    });

    const overallSustainabilityScore = totalAmount > 0 ? (totalGreenAmount / totalAmount) * 100 : 0;
    const alignmentPercentage = totalExpenses > 0 ? (totalGreenExpenses / totalExpenses) * 100 : 0;
    
    // CORREGIDO: Usar el valor calculado por la IA en lugar de recalcular
    let finalOverallSustainablePercentage = 0;
    if (aiOverallSustainablePercentages.length > 0) {
      // Promedio ponderado de los porcentajes de la IA
      const totalWeightedPercentage = aiOverallSustainablePercentages.reduce((sum, percentage) => {
        // En este caso simple, todos los lotes tienen el mismo peso
        return sum + percentage;
      }, 0);
      finalOverallSustainablePercentage = totalWeightedPercentage / aiOverallSustainablePercentages.length;
      
      this.logger.log(`📊 Usando porcentaje de la IA:`, {
        aiPercentages: aiOverallSustainablePercentages,
        finalPercentage: finalOverallSustainablePercentage,
        backendCalculated: overallSustainabilityScore
      });
    } else {
      // Fallback al cálculo del backend si la IA no devolvió porcentajes
      finalOverallSustainablePercentage = overallSustainabilityScore;
      this.logger.warn(`⚠️ La IA no devolvió overallSustainablePercentage, usando cálculo del backend: ${overallSustainabilityScore}%`);
    }

    return {
      classifiedExpenses: combinedExpenses,
      activitiesResults,
      summary: {
        totalExpensesAnalyzed: totalExpenses,
        totalActivities: activitiesResults.length,
        assignedExpenses: totalGreenExpenses,
        unassignedExpenses: totalExpenses - totalGreenExpenses,
        totalAmountAnalyzed: totalAmount,
        assignedAmount: totalGreenAmount,
        unassignedAmount: totalAmount - totalGreenAmount,
        overallSustainablePercentage: Math.round(finalOverallSustainablePercentage * 100) / 100,
        alignmentPercentage: Math.round(alignmentPercentage * 100) / 100,
        // Legacy fields for backwards compatibility
        totalGreenExpenses,
        totalNonGreenExpenses: totalExpenses - totalGreenExpenses,
        totalGreenAmount,
        totalNonGreenAmount: totalAmount - totalGreenAmount,
        overallSustainabilityScore: Math.round(overallSustainabilityScore * 100) / 100,
        sustainabilityPercentage: Math.round(alignmentPercentage * 100) / 100,
      },
      metadata: {
        processingMethod: "batch",
        totalBatches: batchResults.length,
        analysisType: "activities",
        processedAt: new Date().toISOString(),
      }
    };
  }

  /**
   * Función helper para delays
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}