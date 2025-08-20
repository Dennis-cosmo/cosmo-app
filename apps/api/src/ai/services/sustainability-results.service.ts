import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { SustainabilityAnalysisResult } from "@cosmo/database";
import { TokenUsageService } from "./token-usage.service";

@Injectable()
export class SustainabilityResultsService {
  private readonly logger = new Logger(SustainabilityResultsService.name);

  constructor(
    @InjectRepository(SustainabilityAnalysisResult)
    private readonly sustainabilityResultsRepository: Repository<SustainabilityAnalysisResult>,
    private readonly tokenUsageService: TokenUsageService
  ) {}

  /**
   * Guarda un nuevo análisis de sostenibilidad en la base de datos
   * @param userId ID del usuario que realizó el análisis
   * @param analysisData Datos del análisis por actividades
   * @param metadata Metadatos del procesamiento (modelo IA, tiempo, tokens)
   * @returns El análisis guardado
   */
  async saveAnalysisResult(
    userId: string,
    analysisData: any,
    metadata: {
      aiModel?: string;
      processingTimeMs?: number;
      tokensUsed?: number;
      promptTokens?: number;
      completionTokens?: number;
      aiProvider?: 'openai' | 'deepseek';
    }
  ): Promise<SustainabilityAnalysisResult> {
    try {
      // Calcular el score global de sostenibilidad a partir del summary
      let overallSustainabilityScore: number | undefined;

      if (analysisData.summary?.overallSustainablePercentage !== undefined && analysisData.summary.overallSustainablePercentage !== null) {
        overallSustainabilityScore = Number(
          analysisData.summary.overallSustainablePercentage
        );
        this.logger.log(
          `📊 Score de sostenibilidad detectado en summary: ${overallSustainabilityScore}% (incluye 0%)`
        );
      } else {
        // Calcular manualmente si no viene en el summary
        if (
          analysisData.activitiesResults &&
          Array.isArray(analysisData.activitiesResults)
        ) {
          const totalSustainable = analysisData.activitiesResults.reduce(
            (sum: number, activity: any) =>
              sum + (Number(activity.sustainableTotal) || 0),
            0
          );
          const totalAmount = analysisData.activitiesResults.reduce(
            (sum: number, activity: any) =>
              sum +
              (Number(activity.sustainableTotal) || 0) +
              (Number(activity.nonSustainableTotal) || 0),
            0
          );

          if (totalAmount > 0) {
            overallSustainabilityScore =
              Math.round((totalSustainable / totalAmount) * 100 * 100) / 100;
            this.logger.log(
              `🧮 Score calculado manualmente: ${overallSustainabilityScore}% (${totalSustainable}/${totalAmount})`
            );
          }
        }
      }

      // 🔍 DEBUG: Información detallada antes de guardar
      this.logger.log(`💾 DEBUG: Guardando análisis:`, {
        userId,
        activitiesCount: analysisData.activitiesResults?.length || 0,
        summaryExpenses: analysisData.summary?.totalExpensesAnalyzed || 0,
        summaryAmount: analysisData.summary?.totalAmountAnalyzed || 0,
        activitiesWithData: analysisData.activitiesResults?.filter((a: any) => 
          (a.opex > 0 || a.capex > 0 || a.turnover > 0 || (a.sustainableExpenses && a.sustainableExpenses.length > 0))
        ).length || 0,
        firstActivitySample: analysisData.activitiesResults?.[0] ? {
          name: analysisData.activitiesResults[0].activityName,
          opex: analysisData.activitiesResults[0].opex,
          capex: analysisData.activitiesResults[0].capex,
          hasExpenses: !!(analysisData.activitiesResults[0].sustainableExpenses?.length || analysisData.activitiesResults[0].nonSustainableExpenses?.length)
        } : 'NO_ACTIVITIES'
      });

      const analysisResult = this.sustainabilityResultsRepository.create({
        userId,
        analysisDate: new Date(),
        totalExpensesAnalyzed: analysisData.summary?.totalExpensesAnalyzed || 0,
        totalAmountAnalyzed: analysisData.activitiesResults.reduce(
          (sum: number, activity: any) =>
            sum + (Number(activity.opex) || 0) + (Number(activity.capex) || 0),
          0
        ),
        currency: "EUR",
        activitiesAnalysis: analysisData.activitiesResults,
        aiModel: metadata.aiModel,
        processingTimeMs: metadata.processingTimeMs,
        tokensUsed: metadata.tokensUsed,
      } as any);

      // Asignar el score después de crear la instancia (incluyendo 0%)
      if (overallSustainabilityScore !== undefined && overallSustainabilityScore !== null) {
        (analysisResult as any).overallSustainabilityScore =
          overallSustainabilityScore;
        this.logger.log(`💾 Guardando overallSustainabilityScore: ${overallSustainabilityScore}% (incluyendo 0%)`);
      } else {
        this.logger.warn(`⚠️ No se pudo calcular overallSustainabilityScore - se guardará sin este campo`);
      }

      const savedResult =
        await this.sustainabilityResultsRepository.save(analysisResult);

      // Asegurar que savedResult sea un objeto individual
      const result = Array.isArray(savedResult) ? savedResult[0] : savedResult;

      this.logger.log(
        `✅ Guardado análisis de sostenibilidad ID ${result.id} para usuario ${userId} con ${analysisData.activitiesResults.length} actividades y score ${(result as any).overallSustainabilityScore}%`
      );

      // Registrar uso de tokens si tenemos la información necesaria
      if (metadata.tokensUsed && metadata.aiModel && metadata.aiProvider) {
        try {
          await this.tokenUsageService.recordTokenUsage({
            userId,
            analysisResultId: result.id,
            aiProvider: metadata.aiProvider,
            aiModel: metadata.aiModel,
            promptTokens: metadata.promptTokens || 0,
            completionTokens: metadata.completionTokens || 0,
            totalTokens: metadata.tokensUsed,
            processingTimeMs: metadata.processingTimeMs || 0,
            operationType: 'sustainability_analysis',
            metadata: {
              analysisType: 'by_activities',
              expenseCount: analysisData.summary?.totalExpensesAnalyzed || 0,
              activitiesCount: analysisData.activitiesResults?.length || 0,
            },
          });

          this.logger.debug(
            `🔢 Token usage recorded for analysis ${result.id}: ${metadata.tokensUsed} tokens`
          );
        } catch (tokenError: any) {
          this.logger.warn(
            `Failed to record token usage for analysis ${result.id}: ${tokenError.message}`
          );
          // No lanzamos error aquí para no fallar el análisis principal
        }
      }

      return result;
    } catch (error: any) {
      this.logger.error(
        `Error al guardar análisis: ${error.message}`,
        error.stack
      );
      throw new Error(`No se pudo guardar el análisis: ${error.message}`);
    }
  }

  /**
   * Obtiene el análisis más reciente de un usuario
   * @param userId ID del usuario
   * @returns El análisis más reciente o null si no existe
   */
  async getLatestAnalysisForUser(
    userId: string
  ): Promise<SustainabilityAnalysisResult | null> {
    try {
      const latestAnalysis = await this.sustainabilityResultsRepository.findOne(
        {
          where: { userId },
          order: { analysisDate: "DESC" },
        }
      );

      this.logger.debug(
        `Obteniendo análisis más reciente para usuario ${userId}: ${latestAnalysis ? `encontrado ID ${latestAnalysis.id}` : "no encontrado"}`
      );

      return latestAnalysis;
    } catch (error: any) {
      this.logger.error(
        `Error al obtener análisis más reciente: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtiene todos los análisis de un usuario ordenados por fecha (más reciente primero)
   * @param userId ID del usuario
   * @param limit Número máximo de resultados (por defecto 10)
   * @returns Lista de análisis del usuario
   */
  async getAllAnalysesForUser(
    userId: string,
    limit: number = 10
  ): Promise<SustainabilityAnalysisResult[]> {
    try {
      const analyses = await this.sustainabilityResultsRepository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
        take: limit,
      });

      this.logger.debug(
        `Obteniendo análisis para usuario ${userId} (límite: ${limit}): encontrados ${analyses.length} análisis`
      );

      return analyses;
    } catch (error: any) {
      this.logger.error(
        `Error al obtener análisis del usuario: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtiene un análisis específico por ID, verificando que pertenezca al usuario
   * @param analysisId ID del análisis
   * @param userId ID del usuario (para verificación de pertenencia)
   * @returns El análisis solicitado o null si no existe/no pertenece al usuario
   */
  async getAnalysisById(
    analysisId: string,
    userId: string
  ): Promise<SustainabilityAnalysisResult | null> {
    try {
      const analysis = await this.sustainabilityResultsRepository.findOne({
        where: { id: analysisId, userId },
      });

      this.logger.debug(
        `Obteniendo análisis ${analysisId} para usuario ${userId}: ${analysis ? "encontrado" : "no encontrado o no pertenece al usuario"}`
      );

      return analysis;
    } catch (error: any) {
      this.logger.error(`Error al obtener análisis por ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Elimina un análisis específico (solo si pertenece al usuario)
   * @param analysisId ID del análisis a eliminar
   * @param userId ID del usuario (para verificación de pertenencia)
   * @returns true si se eliminó exitosamente, false si no se encontró
   */
  async deleteAnalysis(analysisId: string, userId: string): Promise<boolean> {
    try {
      const result = await this.sustainabilityResultsRepository.delete({
        id: analysisId,
        userId,
      });

      const deleted = Boolean(result.affected && result.affected > 0);

      this.logger.log(
        `Eliminando análisis ${analysisId} del usuario ${userId}: ${deleted ? "eliminado exitosamente" : "no encontrado o no pertenece al usuario"}`
      );

      return deleted;
    } catch (error: any) {
      this.logger.error(`Error al eliminar análisis: ${error.message}`);
      throw error;
    }
  }

  /**
   * Obtiene estadísticas de análisis para un usuario
   * @param userId ID del usuario
   * @returns Estadísticas básicas de los análisis del usuario
   */
  async getAnalysisStats(userId: string): Promise<{
    totalAnalyses: number;
    latestAnalysisDate: Date | null;
    totalExpensesAnalyzed: number;
    totalAmountAnalyzed: number;
    averageSustainabilityScore: number;
    bestScore: number; // Agregar bestScore
    topSustainableActivity: string | null;
  }> {
    try {
      const analyses = await this.sustainabilityResultsRepository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
      });

      // Si no hay análisis, devolver estadísticas vacías
      if (analyses.length === 0) {
        return {
          totalAnalyses: 0,
          latestAnalysisDate: null,
          totalExpensesAnalyzed: 0,
          totalAmountAnalyzed: 0,
          averageSustainabilityScore: 0,
          bestScore: 0,
          topSustainableActivity: null,
        };
      }

      // Calcular estadísticas básicas
      const totalExpensesAnalyzed = analyses.reduce(
        (sum, analysis) => sum + analysis.totalExpensesAnalyzed,
        0
      );
      const totalAmountAnalyzed = analyses.reduce(
        (sum, analysis) => sum + Number(analysis.totalAmountAnalyzed),
        0
      );

      // ✅ CALCULAR PROMEDIO REAL: promedio de porcentajes individuales de cada análisis
      let allActivities: any[] = [];
      let bestSustainabilityScore = 0;
      let validScores: number[] = [];

      analyses.forEach((analysis) => {
        // 1. Recolectar todas las actividades para encontrar la más sostenible
        if (
          analysis.activitiesAnalysis &&
          Array.isArray(analysis.activitiesAnalysis)
        ) {
          allActivities.push(...analysis.activitiesAnalysis);
        }

        // 2. Usar el overallSustainabilityScore ya guardado en cada análisis
        const analysisScore = (analysis as any).overallSustainabilityScore;
        this.logger.debug(`🔍 Revisando análisis ${analysis.id}: overallSustainabilityScore = ${analysisScore} (tipo: ${typeof analysisScore})`);
        
        if (analysisScore !== null && analysisScore !== undefined) {
          const score = Number(analysisScore);
          if (!isNaN(score)) {
            validScores.push(score);
            bestSustainabilityScore = Math.max(bestSustainabilityScore, score);
            this.logger.debug(`✅ Score válido agregado: ${score}% (análisis ${analysis.id})`);
          } else {
            this.logger.warn(`⚠️ Score NaN para análisis ${analysis.id}: ${analysisScore}`);
          }
        } else {
          this.logger.warn(`⚠️ Score null/undefined para análisis ${analysis.id}: ${analysisScore}`);
        }
      });

      // PROMEDIO REAL: suma de porcentajes individuales / número de análisis
      const averageSustainabilityScore =
        validScores.length > 0
          ? validScores.reduce((sum, score) => sum + score, 0) /
            validScores.length
          : 0;

      // Encontrar la actividad más sostenible
      let topSustainableActivity: string | null = null;
      if (allActivities.length > 0) {
        const activityWithHighestPercentage = allActivities.reduce(
          (prev, current) => {
            const prevPercentage = prev.sustainablePercentage || 0;
            const currentPercentage = current.sustainablePercentage || 0;
            return currentPercentage > prevPercentage ? current : prev;
          }
        );
        topSustainableActivity =
          activityWithHighestPercentage.activityName || null;
      }

      const stats = {
        totalAnalyses: analyses.length,
        latestAnalysisDate: analyses[0].analysisDate,
        totalExpensesAnalyzed,
        totalAmountAnalyzed,
        averageSustainabilityScore,
        bestScore: bestSustainabilityScore,
        topSustainableActivity,
      };

      this.logger.debug(`📊 Scores encontrados: [${validScores.join(', ')}] - Total: ${validScores.length} análisis válidos de ${analyses.length} totales`);
      this.logger.debug(`✅ Estadísticas CORREGIDAS para usuario ${userId}:`, {
        totalAnalyses: stats.totalAnalyses,
        validScoresCount: validScores.length,
        individualScores: validScores.map((s) => `${s.toFixed(1)}%`),
        averageSustainabilityScore: `${stats.averageSustainabilityScore.toFixed(1)}%`,
        bestScore: `${stats.bestScore.toFixed(1)}%`,
        latestAnalysisDate: stats.latestAnalysisDate?.toISOString(),
      });

      return stats;
    } catch (error: any) {
      this.logger.error(`Error al calcular estadísticas: ${error.message}`);
      throw error;
    }
  }

  /**
   * Limpia análisis antiguos según una política de retención
   * @param retentionDays Número de días a mantener (por defecto 90)
   * @returns Número de análisis eliminados
   */
  async cleanupOldAnalyses(retentionDays: number = 90): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const result = await this.sustainabilityResultsRepository.delete({
        analysisDate: LessThan(cutoffDate),
      });

      const deletedCount = result.affected || 0;

      this.logger.log(
        `Limpieza de análisis anteriores a ${retentionDays} días (${cutoffDate.toISOString()}): eliminados ${deletedCount} análisis`
      );

      return deletedCount;
    } catch (error: any) {
      this.logger.error(
        `Error en limpieza de análisis antiguos: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtiene el historial de análisis para una actividad específica
   * @param userId ID del usuario
   * @param activityCode Código de la actividad económica
   * @param limit Número máximo de análisis a devolver
   * @returns Historial de análisis para la actividad
   */
  async getActivityAnalysisHistory(
    userId: string,
    activityCode: string,
    limit: number = 10
  ): Promise<any> {
    try {
      this.logger.log(
        `📋 Obteniendo historial para actividad ${activityCode} del usuario ${userId} (límite: ${limit})`
      );

      // Obtener todos los análisis del usuario
      const analyses = await this.sustainabilityResultsRepository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
        take: 50, // Obtener más análisis para buscar la actividad
      });

      if (!analyses || analyses.length === 0) {
        this.logger.log(`⚠️ No se encontraron análisis para usuario ${userId}`);
        return {
          activityCode,
          activityName: `Actividad ${activityCode}`,
          totalAnalyses: 0,
          analyses: [],
          trends: {
            sustainabilityTrend: "stable",
            averageSustainabilityScore: 0,
            bestScore: 0,
            worstScore: 0,
            totalAmountAnalyzed: 0,
          },
        };
      }

      // Filtrar análisis que contienen la actividad específica
      const activityAnalyses: any[] = [];
      let activityName = `Actividad ${activityCode}`;
      let sectorName: string | undefined;

      analyses.forEach((analysis, analysisIndex) => {
        this.logger.log(`🔍 Revisando análisis ${analysisIndex + 1}:`, {
          id: analysis.id,
          date: analysis.analysisDate,
          hasActivities: !!analysis.activitiesAnalysis,
          activitiesCount: analysis.activitiesAnalysis?.length || 0,
        });

        if (analysis.activitiesAnalysis && Array.isArray(analysis.activitiesAnalysis)) {
          // Buscar la actividad específica en este análisis
          let activityResult: any = null;
          
          // Buscar por código de actividad o por índice
          const searchIndex = parseInt(activityCode);
          
          if (!isNaN(searchIndex) && searchIndex >= 0 && searchIndex < analysis.activitiesAnalysis.length) {
            // Búsqueda por índice
            activityResult = analysis.activitiesAnalysis[searchIndex] as any;
            this.logger.log(`✅ Actividad encontrada por índice ${searchIndex}:`, {
              name: activityResult.activityName || activityResult.name,
              code: activityResult.activityCode || activityResult.code,
            });
          } else {
            // Búsqueda por código/ID de actividad
            activityResult = analysis.activitiesAnalysis.find((activity: any) =>
              activity.activityCode === activityCode ||
              activity.code === activityCode ||
              activity.activityId === activityCode ||
              activity.id === activityCode
            );
            
            if (activityResult) {
              this.logger.log(`✅ Actividad encontrada por código:`, {
                name: activityResult.activityName || activityResult.name,
                searchedCode: activityCode,
              });
            }
          }

          if (activityResult) {
            // Actualizar información de la actividad
            activityName = activityResult.activityName || activityResult.name || activityName;
            sectorName = activityResult.sectorName || sectorName;

            // 🔍 DEBUGGING: Log completo de la estructura que devuelve la IA
            this.logger.log(`🔍 DEBUG: Estructura completa de activityResult:`, {
              keys: Object.keys(activityResult),
              hasTaxonomyAligned: !!activityResult.taxonomyAligned,
              hasNonEligible: !!activityResult.nonEligible,
              hasSustainableTotal: !!activityResult.sustainableTotal,
              hasNonSustainableTotal: !!activityResult.nonSustainableTotal,
              hasSustainablePercentage: !!activityResult.sustainablePercentage,
              taxonomyAlignedStructure: activityResult.taxonomyAligned ? Object.keys(activityResult.taxonomyAligned) : 'NO_TAXONOMY_ALIGNED',
              nonEligibleStructure: activityResult.nonEligible ? Object.keys(activityResult.nonEligible) : 'NO_NON_ELIGIBLE',
              directValues: {
                sustainableTotal: activityResult.sustainableTotal,
                nonSustainableTotal: activityResult.nonSustainableTotal,
                sustainablePercentage: activityResult.sustainablePercentage,
                sustainabilityScore: activityResult.sustainabilityScore,
                opex: activityResult.opex,
                capex: activityResult.capex,
                turnover: activityResult.turnover
              }
            });

            // 🔥 PROCESAMIENTO CORRECTO: Usar estructura completa de EU Taxonomy de la IA
            let sustainableTotal = 0;
            let nonSustainableTotal = 0;
            let sustainablePercentage = 0;

            // 1. PROCESAR ESTRUCTURA COMPLETA taxonomyAligned, taxonomyEligible, nonEligible
            if (activityResult.taxonomyAligned) {
              const alignedTotal = (activityResult.taxonomyAligned.opex || 0) + 
                                 (activityResult.taxonomyAligned.capex || 0) + 
                                 (activityResult.taxonomyAligned.turnover || 0);
              sustainableTotal += alignedTotal;
              this.logger.log(`📊 DEBUG: TaxonomyAligned total: ${alignedTotal}`, activityResult.taxonomyAligned);
            }

            if (activityResult.taxonomyEligible) {
              const eligibleTotal = (activityResult.taxonomyEligible.opex || 0) + 
                                   (activityResult.taxonomyEligible.capex || 0) + 
                                   (activityResult.taxonomyEligible.turnover || 0);
              // taxonomyEligible se considera como sostenible pero no totalmente alineado
              sustainableTotal += eligibleTotal;
              this.logger.log(`📊 DEBUG: TaxonomyEligible total: ${eligibleTotal}`, activityResult.taxonomyEligible);
            }

            if (activityResult.nonEligible) {
              nonSustainableTotal = (activityResult.nonEligible.opex || 0) + 
                                  (activityResult.nonEligible.capex || 0) + 
                                  (activityResult.nonEligible.turnover || 0);
              this.logger.log(`📊 DEBUG: NonEligible total: ${nonSustainableTotal}`, activityResult.nonEligible);
            }

            // 2. CALCULAR PORCENTAJE de sostenibilidad
            const totalAmount = sustainableTotal + nonSustainableTotal;
            if (totalAmount > 0) {
              sustainablePercentage = (sustainableTotal / totalAmount) * 100;
              this.logger.log(`🧮 DEBUG: Porcentaje calculado: ${sustainablePercentage.toFixed(2)}% (${sustainableTotal}/${totalAmount})`);
            }

            // 3. FALLBACK: Si la IA devuelve campos legacy directos (para compatibilidad)
            if (sustainableTotal === 0 && activityResult.sustainableTotal) {
              sustainableTotal = Number(activityResult.sustainableTotal) || 0;
              this.logger.log(`🔄 DEBUG: Usando sustainableTotal legacy: ${sustainableTotal}`);
            }
            if (nonSustainableTotal === 0 && activityResult.nonSustainableTotal) {
              nonSustainableTotal = Number(activityResult.nonSustainableTotal) || 0;
              this.logger.log(`🔄 DEBUG: Usando nonSustainableTotal legacy: ${nonSustainableTotal}`);
            }
            if (sustainablePercentage === 0 && activityResult.sustainablePercentage) {
              sustainablePercentage = Number(activityResult.sustainablePercentage) || 0;
              this.logger.log(`🔄 DEBUG: Usando sustainablePercentage legacy: ${sustainablePercentage}`);
            }

            // 🔍 DEBUG: Valores finales calculados
            this.logger.log(`📊 DEBUG: Valores finales para ${activityName}:`, {
              sustainableTotal,
              nonSustainableTotal,
              sustainablePercentage,
              totalAmount: sustainableTotal + nonSustainableTotal,
              calculationMethod: sustainableTotal > 0 || nonSustainableTotal > 0 ? 'taxonomy_structure' : 'legacy_fields'
            });

            // Agregar este análisis al historial CON ESTRUCTURA COMPLETA
            activityAnalyses.push({
              id: `${analysis.id}-${activityCode}`,
              analysisId: analysis.id,
              analysisDate: analysis.analysisDate,
              activityCode,
              activityName,
              activityId: activityResult.activityId || activityResult.id,
              sectorName,
              // Datos financieros principales
              opex: activityResult.opex || 0,
              capex: activityResult.capex || 0,
              turnover: activityResult.turnover || 0,
              
              // 🏗️ ESTRUCTURA COMPLETA EU TAXONOMY de la IA
              taxonomyAligned: activityResult.taxonomyAligned || {
                opex: 0,
                capex: 0,
                turnover: 0,
                enablingActivities: 0,
                transitionalActivities: 0,
                substantialContribution: 0
              },
              taxonomyEligible: activityResult.taxonomyEligible || {
                opex: 0,
                capex: 0,
                turnover: 0,
                substantialContribution: 0
              },
              nonEligible: activityResult.nonEligible || {
                opex: 0,
                capex: 0,
                turnover: 0
              },
              activityType: activityResult.activityType || "standard",
              
              // Indicadores DNSH completos
              dnshIndicators: activityResult.dnshIndicators || {
                climateChangeMitigation: 0,
                climateChangeAdaptation: 0,
                water: 0,
                circularEconomy: 0,
                pollution: 0,
                biodiversity: 0,
              },
              dnshCompliance: activityResult.dnshCompliance || {
                climateChangeMitigation: 0,
                climateChangeAdaptation: 0,
                circularEconomy: 0,
                water: 0,
                pollution: 0,
                biodiversity: 0,
              },
              
              // Datos de sostenibilidad calculados (para compatibilidad con frontend)
              sustainableExpenses: activityResult.sustainableExpenses || [],
              nonSustainableExpenses: activityResult.nonSustainableExpenses || [],
              sustainableTotal,
              nonSustainableTotal,
              sustainablePercentage,
              
              // Metadatos y recomendaciones
              recommendations: activityResult.recommendations || [],
              totalExpensesAnalyzed: (activityResult.sustainableExpenses?.length || 0) + (activityResult.nonSustainableExpenses?.length || 0),
              overallSustainabilityScore: analysis.overallSustainabilityScore || 0,
              metadata: activityResult.metadata || {},
              
              // 🔍 DEBUG: Info de debugging
              _debugInfo: {
                hasCompleteStructure: !!(activityResult.taxonomyAligned || activityResult.taxonomyEligible || activityResult.nonEligible),
                calculationMethod: sustainableTotal > 0 || nonSustainableTotal > 0 ? 'taxonomy_structure' : 'legacy_fields',
                rawData: {
                  hasTaxonomyAligned: !!activityResult.taxonomyAligned,
                  hasTaxonomyEligible: !!activityResult.taxonomyEligible,
                  hasNonEligible: !!activityResult.nonEligible,
                  hasDnshIndicators: !!activityResult.dnshIndicators,
                  hasDnshCompliance: !!activityResult.dnshCompliance
                }
              }
            });
          } else {
            this.logger.log(`⚠️ Actividad ${activityCode} no encontrada en análisis ${analysis.id}`);
          }
        }
      });

      // Ordenar por fecha más reciente primero
      activityAnalyses.sort((a, b) => new Date(b.analysisDate).getTime() - new Date(a.analysisDate).getTime());

      // Limitar resultados
      const limitedAnalyses = activityAnalyses.slice(0, limit);

      // Calcular tendencias
      const trends = this.calculateActivityTrends(activityAnalyses);

      // Calcular acumulado histórico de sostenibilidad
      const cumulativeData = this.calculateCumulativeData(activityAnalyses);

      const result = {
        activityCode,
        activityName,
        sectorName,
        totalAnalyses: activityAnalyses.length,
        analyses: limitedAnalyses,
        trends,
        cumulativeData,
      };

      this.logger.log(
        `✅ Historial obtenido para actividad ${activityCode}: ${activityAnalyses.length} análisis encontrados, devolviendo ${limitedAnalyses.length}`
      );

      return result;
    } catch (error: any) {
      this.logger.error(
        `❌ Error obteniendo historial de actividad ${activityCode}: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Calcula tendencias para una actividad específica
   */
  private calculateActivityTrends(analyses: any[]): any {
    if (analyses.length === 0) {
      return {
        sustainabilityTrend: "stable",
        averageSustainabilityScore: 0,
        bestScore: 0,
        worstScore: 0,
        totalAmountAnalyzed: 0,
      };
    }

    const scores = analyses.map(a => a.sustainablePercentage || 0);
    const amounts = analyses.map(a => a.sustainableTotal + a.nonSustainableTotal);

    // Calcular tendencia
    let trend = "stable";
    if (analyses.length >= 2) {
      const latest = scores[0];
      const previous = scores[1];
      const difference = latest - previous;
      
      if (difference > 2) trend = "improving";
      else if (difference < -2) trend = "declining";
    }

    return {
      sustainabilityTrend: trend,
      averageSustainabilityScore: scores.reduce((sum, score) => sum + score, 0) / scores.length,
      bestScore: Math.max(...scores),
      worstScore: Math.min(...scores),
      totalAmountAnalyzed: amounts.reduce((sum, amount) => sum + amount, 0),
    };
  }

  /**
   * Calcula datos acumulativos históricos para mostrar progreso temporal
   */
  private calculateCumulativeData(analyses: any[]): any {
    if (analyses.length === 0) {
      return {
        totalCumulativePercentage: 0,
        monthlyAccumulation: [],
        yearlyAccumulation: [],
        quarterlyAccumulation: [],
        progressSummary: {
          totalMonths: 0,
          averageMonthlyImprovement: 0,
          bestMonth: null,
          worstMonth: null,
          trendDirection: "stable",
          cumulativeGrowth: 0,
        },
      };
    }

    // Ordenar análisis por fecha (más antiguo primero)
    const sortedAnalyses = [...analyses].sort((a, b) => 
      new Date(a.analysisDate).getTime() - new Date(b.analysisDate).getTime()
    );

    // Calcular acumulación mensual
    const monthlyData = this.groupAnalysesByPeriod(sortedAnalyses, 'month');
    const quarterlyData = this.groupAnalysesByPeriod(sortedAnalyses, 'quarter');
    const yearlyData = this.groupAnalysesByPeriod(sortedAnalyses, 'year');

    // Calcular porcentaje acumulativo total (promedio ponderado por tiempo)
    const totalDays = sortedAnalyses.length > 1 
      ? (new Date(sortedAnalyses[sortedAnalyses.length - 1].analysisDate).getTime() - 
         new Date(sortedAnalyses[0].analysisDate).getTime()) / (1000 * 60 * 60 * 24)
      : 1;

    const totalCumulativePercentage = sortedAnalyses.reduce((sum, analysis) => 
      sum + (analysis.sustainablePercentage || 0), 0) / sortedAnalyses.length;

    // Calcular métricas de progreso
    const progressSummary = this.calculateProgressSummary(monthlyData, sortedAnalyses);

    this.logger.debug(`📊 Datos acumulativos calculados: ${monthlyData.length} meses, acumulado total: ${totalCumulativePercentage.toFixed(1)}%`);

    return {
      totalCumulativePercentage: Math.round(totalCumulativePercentage * 100) / 100,
      monthlyAccumulation: monthlyData,
      quarterlyAccumulation: quarterlyData,
      yearlyAccumulation: yearlyData,
      progressSummary,
      timeSpan: {
        startDate: sortedAnalyses[0]?.analysisDate,
        endDate: sortedAnalyses[sortedAnalyses.length - 1]?.analysisDate,
        totalDays: Math.round(totalDays),
        totalAnalyses: sortedAnalyses.length,
      },
    };
  }

  /**
   * Agrupa análisis por período (mes, trimestre, año)
   */
  private groupAnalysesByPeriod(analyses: any[], period: 'month' | 'quarter' | 'year'): any[] {
    const groups: { [key: string]: any[] } = {};

    analyses.forEach(analysis => {
      const date = new Date(analysis.analysisDate);
      let groupKey: string;

      switch (period) {
        case 'month':
          groupKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'quarter':
          const quarter = Math.floor(date.getMonth() / 3) + 1;
          groupKey = `${date.getFullYear()}-Q${quarter}`;
          break;
        case 'year':
          groupKey = String(date.getFullYear());
          break;
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(analysis);
    });

    // Convertir a array ordenado con estadísticas
    return Object.keys(groups)
      .sort()
      .map(periodKey => {
        const periodAnalyses = groups[periodKey];
        const avgPercentage = periodAnalyses.reduce((sum, a) => sum + (a.sustainablePercentage || 0), 0) / periodAnalyses.length;
        const totalAmount = periodAnalyses.reduce((sum, a) => sum + a.sustainableTotal + a.nonSustainableTotal, 0);
        const totalSustainable = periodAnalyses.reduce((sum, a) => sum + a.sustainableTotal, 0);

        return {
          period: periodKey,
          periodType: period,
          analysesCount: periodAnalyses.length,
          averageSustainabilityPercentage: Math.round(avgPercentage * 100) / 100,
          totalAmountAnalyzed: totalAmount,
          totalSustainableAmount: totalSustainable,
          bestScore: Math.max(...periodAnalyses.map(a => a.sustainablePercentage || 0)),
          worstScore: Math.min(...periodAnalyses.map(a => a.sustainablePercentage || 0)),
          firstAnalysisDate: periodAnalyses[0].analysisDate,
          lastAnalysisDate: periodAnalyses[periodAnalyses.length - 1].analysisDate,
          improvements: this.calculatePeriodImprovements(periodAnalyses),
        };
      });
  }

  /**
   * Calcula mejoras dentro de un período específico
   */
  private calculatePeriodImprovements(analyses: any[]): any {
    if (analyses.length < 2) {
      return {
        hasImprovement: false,
        improvementPercentage: 0,
        trend: "stable",
      };
    }

    const first = analyses[0].sustainablePercentage || 0;
    const last = analyses[analyses.length - 1].sustainablePercentage || 0;
    const improvement = last - first;

    return {
      hasImprovement: improvement > 0,
      improvementPercentage: Math.round(improvement * 100) / 100,
      trend: improvement > 2 ? "improving" : improvement < -2 ? "declining" : "stable",
      startScore: first,
      endScore: last,
    };
  }

  /**
   * Calcula resumen de progreso histórico
   */
  private calculateProgressSummary(monthlyData: any[], allAnalyses: any[]): any {
    if (monthlyData.length === 0) {
      return {
        totalMonths: 0,
        averageMonthlyImprovement: 0,
        bestMonth: null,
        worstMonth: null,
        trendDirection: "stable",
        cumulativeGrowth: 0,
      };
    }

    // Calcular mejora mensual promedio
    const monthlyImprovements = monthlyData
      .filter(month => month.improvements.hasImprovement)
      .map(month => month.improvements.improvementPercentage);

    const averageMonthlyImprovement = monthlyImprovements.length > 0
      ? monthlyImprovements.reduce((sum, imp) => sum + imp, 0) / monthlyImprovements.length
      : 0;

    // Encontrar mejor y peor mes
    const bestMonth = monthlyData.reduce((best, current) => 
      current.averageSustainabilityPercentage > (best?.averageSustainabilityPercentage || 0) ? current : best
    );

    const worstMonth = monthlyData.reduce((worst, current) => 
      current.averageSustainabilityPercentage < (worst?.averageSustainabilityPercentage || 100) ? current : worst
    );

    // Calcular crecimiento acumulativo total
    const firstScore = allAnalyses[0]?.sustainablePercentage || 0;
    const lastScore = allAnalyses[allAnalyses.length - 1]?.sustainablePercentage || 0;
    const cumulativeGrowth = lastScore - firstScore;

    // Determinar dirección de tendencia general
    let trendDirection = "stable";
    if (cumulativeGrowth > 5) trendDirection = "improving";
    else if (cumulativeGrowth < -5) trendDirection = "declining";

    return {
      totalMonths: monthlyData.length,
      averageMonthlyImprovement: Math.round(averageMonthlyImprovement * 100) / 100,
      bestMonth: {
        period: bestMonth.period,
        score: bestMonth.averageSustainabilityPercentage,
        analysesCount: bestMonth.analysesCount,
      },
      worstMonth: {
        period: worstMonth.period,
        score: worstMonth.averageSustainabilityPercentage,
        analysesCount: worstMonth.analysesCount,
      },
      trendDirection,
      cumulativeGrowth: Math.round(cumulativeGrowth * 100) / 100,
      totalImprovementMonths: monthlyImprovements.length,
      improvementRate: monthlyData.length > 0 ? (monthlyImprovements.length / monthlyData.length) * 100 : 0,
    };
  }
}
