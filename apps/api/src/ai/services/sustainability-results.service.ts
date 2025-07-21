import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { SustainabilityAnalysisResult } from "@cosmo/database";

@Injectable()
export class SustainabilityResultsService {
  private readonly logger = new Logger(SustainabilityResultsService.name);

  constructor(
    @InjectRepository(SustainabilityAnalysisResult)
    private readonly sustainabilityResultsRepository: Repository<SustainabilityAnalysisResult>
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
    }
  ): Promise<SustainabilityAnalysisResult> {
    try {
      // Calcular el score global de sostenibilidad a partir del summary
      let overallSustainabilityScore: number | undefined;

      if (analysisData.summary?.overallSustainablePercentage !== undefined) {
        overallSustainabilityScore = Number(
          analysisData.summary.overallSustainablePercentage
        );
        this.logger.log(
          `📊 Score de sostenibilidad detectado en summary: ${overallSustainabilityScore}%`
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

      const analysisResult = this.sustainabilityResultsRepository.create({
        userId,
        analysisDate: new Date(),
        totalExpensesAnalyzed: analysisData.summary?.totalExpensesAnalyzed || 0,
        totalAmountAnalyzed: analysisData.activitiesResults.reduce(
          (sum: number, activity: any) =>
            sum + (activity.opex + activity.capex),
          0
        ),
        currency: "EUR",
        activitiesAnalysis: analysisData.activitiesResults,
        aiModel: metadata.aiModel,
        processingTimeMs: metadata.processingTimeMs,
        tokensUsed: metadata.tokensUsed,
      } as any);

      // Asignar el score después de crear la instancia
      if (overallSustainabilityScore !== undefined) {
        (analysisResult as any).overallSustainabilityScore =
          overallSustainabilityScore;
      }

      const savedResult =
        await this.sustainabilityResultsRepository.save(analysisResult);

      // Asegurar que savedResult sea un objeto individual
      const result = Array.isArray(savedResult) ? savedResult[0] : savedResult;

      this.logger.log(
        `✅ Guardado análisis de sostenibilidad ID ${result.id} para usuario ${userId} con ${analysisData.activitiesResults.length} actividades y score ${(result as any).overallSustainabilityScore}%`
      );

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

      // Calcular promedio de sostenibilidad y mejor score
      let totalSustainableAmount = 0;
      let totalAmount = 0;
      let allActivities: any[] = [];
      let bestSustainabilityScore = 0;

      analyses.forEach((analysis) => {
        if (
          analysis.activitiesAnalysis &&
          Array.isArray(analysis.activitiesAnalysis)
        ) {
          let analysisSustainableAmount = 0;
          let analysisTotalAmount = 0;

          analysis.activitiesAnalysis.forEach((activity: any) => {
            if (
              activity.sustainableTotal !== undefined &&
              activity.nonSustainableTotal !== undefined
            ) {
              const sustainable = Number(activity.sustainableTotal || 0);
              const nonSustainable = Number(activity.nonSustainableTotal || 0);
              const activityTotal = sustainable + nonSustainable;

              analysisSustainableAmount += sustainable;
              analysisTotalAmount += activityTotal;

              totalSustainableAmount += sustainable;
              totalAmount += activityTotal;
              allActivities.push(activity);
            }
          });

          // Calcular el score de sostenibilidad para este análisis específico
          if (analysisTotalAmount > 0) {
            const analysisScore =
              (analysisSustainableAmount / analysisTotalAmount) * 100;
            bestSustainabilityScore = Math.max(
              bestSustainabilityScore,
              analysisScore
            );
          }
        }
      });

      const averageSustainabilityScore =
        totalAmount > 0 ? (totalSustainableAmount / totalAmount) * 100 : 0;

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

      this.logger.debug(
        `Calculadas estadísticas para usuario ${userId}: ${JSON.stringify({
          ...stats,
          latestAnalysisDate: stats.latestAnalysisDate?.toISOString(),
        })}`
      );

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
}
