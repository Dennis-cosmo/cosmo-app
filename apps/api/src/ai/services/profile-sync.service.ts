import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SustainabilityAnalysisResult } from "@cosmo/database";
import { CompanyProfile } from "../../company-profiles/entities/company-profile.entity";
import {
  ProfileVisibilityStatus,
  SustainabilityMaturityLevel,
} from "../../company-profiles/entities/company-profile.entity";
import {
  ProfileSyncEventsService,
  ProfileSyncEvent,
  ProfileMetricsChangedEvent,
} from "./profile-sync-events.service";

export interface SyncResult {
  success: boolean;
  profileId?: string;
  analysisId?: string;
  action: "created" | "updated" | "already_synced" | "failed";
  message: string;
  metrics?: {
    overallSustainabilityScore: number;
    totalAnalysesCompleted: number;
    latestAnalysisId: string;
  };
}

@Injectable()
export class ProfileSyncService {
  private readonly logger = new Logger(ProfileSyncService.name);

  constructor(
    @InjectRepository(SustainabilityAnalysisResult)
    private sustainabilityResultsRepository: Repository<SustainabilityAnalysisResult>,
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>,
    private readonly eventsService: ProfileSyncEventsService // Nuevo servicio de eventos
  ) {}

  /**
   * Sincroniza automáticamente el perfil de empresa con el análisis más reciente
   * Garantiza que los inversionistas siempre vean data actualizada
   */
  async syncProfileWithLatestAnalysis(
    userId: string,
    analysisId?: string
  ): Promise<SyncResult> {
    try {
      this.logger.log(
        `🔄 Iniciando sincronización para usuario ${userId}${analysisId ? ` con análisis ${analysisId}` : ""}`
      );

      // 1. Obtener o crear perfil de empresa
      let profile = await this.getOrCreateCompanyProfile(userId);

      // Guardar métricas anteriores para comparar cambios
      const oldMetrics = {
        overallSustainabilityScore: profile.overallSustainabilityScore,
        totalAnalysesCompleted: profile.totalAnalysesCompleted,
      };

      // 2. Obtener el análisis más reciente (específico o último)
      const analysis = analysisId
        ? await this.getAnalysisById(analysisId, userId)
        : await this.getLatestAnalysisForUser(userId);

      if (!analysis) {
        return {
          success: false,
          action: "failed",
          message: "No se encontró análisis de sostenibilidad para sincronizar",
        };
      }

      // 3. Verificar si ya está sincronizado
      const isAlreadySynced = this.isProfileSyncedWithAnalysis(
        profile,
        analysis
      );
      if (isAlreadySynced && !analysisId) {
        return {
          success: true,
          profileId: profile.id,
          analysisId: analysis.id,
          action: "already_synced",
          message: "El perfil ya está sincronizado con el último análisis",
          metrics: {
            overallSustainabilityScore: profile.overallSustainabilityScore || 0,
            totalAnalysesCompleted: profile.totalAnalysesCompleted || 0,
            latestAnalysisId: profile.latestAnalysisId || "",
          },
        };
      }

      // 4. Extraer y calcular métricas del análisis
      const metrics = this.extractMetricsFromAnalysis(analysis, userId);

      // 5. Actualizar perfil con las nuevas métricas
      const updatedProfile = await this.updateProfileWithMetrics(
        profile,
        metrics,
        analysis
      );

      // 6. Emitir eventos de sincronización
      const syncEvent: ProfileSyncEvent = {
        userId,
        profileId: updatedProfile.id,
        analysisId: analysis.id,
        action: profile.latestAnalysisId ? "updated" : "created",
        timestamp: new Date(),
        metrics: {
          overallSustainabilityScore:
            updatedProfile.overallSustainabilityScore || 0,
          totalAnalysesCompleted: updatedProfile.totalAnalysesCompleted || 0,
          taxonomyAlignmentPercentage:
            updatedProfile.taxonomyAlignmentPercentage,
        },
      };

      this.eventsService.emitProfileSynced(syncEvent);

      // 7. Emitir evento de cambio de métricas si es significativo
      const metricsChangedEvent: ProfileMetricsChangedEvent = {
        userId,
        profileId: updatedProfile.id,
        oldMetrics,
        newMetrics: {
          overallSustainabilityScore:
            updatedProfile.overallSustainabilityScore || 0,
          totalAnalysesCompleted: updatedProfile.totalAnalysesCompleted || 0,
          taxonomyAlignmentPercentage:
            updatedProfile.taxonomyAlignmentPercentage,
        },
        timestamp: new Date(),
      };

      this.eventsService.emitMetricsChanged(metricsChangedEvent);

      // 8. Verificar si el perfil se volvió visible
      if (
        updatedProfile.visibilityStatus === ProfileVisibilityStatus.VISIBLE &&
        profile.visibilityStatus !== ProfileVisibilityStatus.VISIBLE
      ) {
        this.eventsService.emitProfileBecameVisible(userId, updatedProfile.id);
      }

      this.logger.log(
        `✅ Perfil sincronizado exitosamente para usuario ${userId}`,
        {
          profileId: updatedProfile.id,
          analysisId: analysis.id,
          newScore: updatedProfile.overallSustainabilityScore,
          totalAnalyses: updatedProfile.totalAnalysesCompleted,
        }
      );

      return {
        success: true,
        profileId: updatedProfile.id,
        analysisId: analysis.id,
        action: profile.latestAnalysisId ? "updated" : "created",
        message: `Perfil ${profile.latestAnalysisId ? "actualizado" : "sincronizado por primera vez"} con análisis ${analysis.id}`,
        metrics: {
          overallSustainabilityScore:
            updatedProfile.overallSustainabilityScore || 0,
          totalAnalysesCompleted: updatedProfile.totalAnalysesCompleted || 0,
          latestAnalysisId: updatedProfile.latestAnalysisId || "",
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error sincronizando perfil para usuario ${userId}: ${error.message}`,
        error.stack
      );
      return {
        success: false,
        action: "failed",
        message: `Error en sincronización: ${error.message}`,
      };
    }
  }

  /**
   * Sincroniza masivamente todos los perfiles que estén desactualizados
   * Útil para corregir problemas de sincronización existentes
   */
  async syncAllOutdatedProfiles(): Promise<{
    success: number;
    failed: number;
    total: number;
  }> {
    this.logger.log(
      "🔄 Iniciando sincronización masiva de perfiles desactualizados..."
    );

    const outdatedProfiles = await this.findOutdatedProfiles();
    let success = 0;
    let failed = 0;

    for (const profile of outdatedProfiles) {
      try {
        const result = await this.syncProfileWithLatestAnalysis(profile.userId);
        if (result.success) {
          success++;
        } else {
          failed++;
          this.logger.warn(
            `⚠️ Falló sincronización para perfil ${profile.id}: ${result.message}`
          );
        }
      } catch (error: any) {
        failed++;
        this.logger.error(
          `❌ Error sincronizando perfil ${profile.id}: ${error.message}`
        );
      }

      // Pausa pequeña para no sobrecargar la base de datos
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    this.logger.log(
      `✅ Sincronización masiva completada: ${success} éxitos, ${failed} fallos de ${outdatedProfiles.length} perfiles`
    );

    return {
      success,
      failed,
      total: outdatedProfiles.length,
    };
  }

  /**
   * Verifica si un perfil está sincronizado con un análisis específico
   */
  private isProfileSyncedWithAnalysis(
    profile: CompanyProfile,
    analysis: SustainabilityAnalysisResult
  ): boolean {
    return (
      profile.latestAnalysisId === analysis.id &&
      profile.latestAnalysisDate !== null &&
      profile.latestAnalysisDate !== undefined &&
      profile.latestAnalysisDate >= analysis.analysisDate
    );
  }

  /**
   * Obtiene o crea un perfil de empresa básico para el usuario
   */
  private async getOrCreateCompanyProfile(
    userId: string
  ): Promise<CompanyProfile> {
    let profile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      this.logger.log(
        `📝 Creando perfil de empresa básico para usuario ${userId}`
      );

      // Crear perfil básico con valores por defecto
      profile = this.companyProfileRepository.create({
        userId,
        companyName: `Empresa ${userId.substring(0, 8)}`, // Nombre temporal
        visibilityStatus: ProfileVisibilityStatus.PRIVATE,
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.BEGINNER,
        totalAnalysesCompleted: 0,
        viewsCount: 0,
        inquiriesCount: 0,
        profileCompletionPercentage: 10, // Muy básico inicialmente
      });

      profile = await this.companyProfileRepository.save(profile);
      this.logger.log(
        `✅ Perfil básico creado con ID ${profile.id} para usuario ${userId}`
      );
    }

    return profile;
  }

  /**
   * Extrae métricas de sostenibilidad de un análisis
   */
  private extractMetricsFromAnalysis(
    analysis: SustainabilityAnalysisResult,
    userId: string
  ): any {
    const activitiesResults = analysis.activitiesAnalysis || [];

    // 1. Score global de sostenibilidad
    let overallSustainabilityScore = 0;
    if ((analysis as any).overallSustainabilityScore !== undefined) {
      overallSustainabilityScore = Number(
        (analysis as any).overallSustainabilityScore
      );
    } else {
      // Calcular manualmente si no está disponible
      const totalSustainable = activitiesResults.reduce(
        (sum: number, activity: any) =>
          sum + (Number(activity.sustainableTotal) || 0),
        0
      );
      const totalAmount = activitiesResults.reduce(
        (sum: number, activity: any) =>
          sum +
          (Number(activity.sustainableTotal) || 0) +
          (Number(activity.nonSustainableTotal) || 0),
        0
      );

      overallSustainabilityScore =
        totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
    }

    // 2. Alineación con taxonomía EU
    const totalActivities = activitiesResults.length;
    const activitiesWithGastos = activitiesResults.filter(
      (activity: any) => (activity.opex || 0) + (activity.capex || 0) > 0
    ).length;

    const taxonomyAlignmentPercentage =
      totalActivities > 0 ? (activitiesWithGastos / totalActivities) * 100 : 0;

    // 3. Métricas ambientales estimadas
    const carbonFootprint =
      activitiesResults.reduce((sum: number, activity: any) => {
        const dnsh = activity.dnshIndicators || {};
        return sum + (Number(dnsh.climateChangeMitigation) || 0);
      }, 0) / Math.max(activitiesResults.length, 1);

    const energyConsumption =
      activitiesResults.reduce(
        (sum: number, activity: any) => sum + (activity.opex || 0),
        0
      ) * 0.0001; // Estimación

    const waterConsumption =
      activitiesResults.reduce(
        (sum: number, activity: any) => sum + (activity.capex || 0),
        0
      ) * 0.00001; // Estimación

    // 4. Sectores y actividades EU
    const euTaxonomySectorIds: number[] = Array.from(
      new Set(
        activitiesResults
          .map((activity: any) => activity.sectorId)
          .filter(Boolean)
          .map(Number)
          .filter((id: number) => !isNaN(id))
      )
    );

    const euTaxonomySectorNames: string[] = Array.from(
      new Set(
        activitiesResults
          .map((activity: any) => activity.sectorName)
          .filter(Boolean)
          .filter((name: any) => typeof name === "string")
      )
    );

    const euTaxonomyActivities = activitiesResults.map((activity: any) => ({
      activityName: activity.activityName,
      sustainablePercentage: Number(activity.sustainablePercentage) || 0,
      sustainableTotal: Number(activity.sustainableTotal) || 0,
      nonSustainableTotal: Number(activity.nonSustainableTotal) || 0,
    }));

    this.logger.debug(`📊 Métricas extraídas del análisis ${analysis.id}:`, {
      overallSustainabilityScore:
        Math.round(overallSustainabilityScore * 100) / 100,
      taxonomyAlignmentPercentage:
        Math.round(taxonomyAlignmentPercentage * 100) / 100,
      activitiesCount: activitiesResults.length,
      sectorsCount: euTaxonomySectorIds.length,
    });

    return {
      overallSustainabilityScore:
        Math.round(overallSustainabilityScore * 100) / 100,
      taxonomyAlignmentPercentage:
        Math.round(taxonomyAlignmentPercentage * 100) / 100,
      carbonFootprint: Math.round(carbonFootprint),
      energyConsumption: Math.round(energyConsumption),
      waterConsumption: Math.round(waterConsumption),
      euTaxonomySectorIds,
      euTaxonomySectorNames,
      euTaxonomyActivities,
    };
  }

  /**
   * Actualiza un perfil con métricas específicas y referencia al análisis
   */
  private async updateProfileWithMetrics(
    profile: CompanyProfile,
    metrics: any,
    analysis: SustainabilityAnalysisResult
  ): Promise<CompanyProfile> {
    // Incrementar contador de análisis si es un nuevo análisis
    const isNewAnalysis = profile.latestAnalysisId !== analysis.id;
    if (isNewAnalysis) {
      profile.totalAnalysesCompleted =
        (profile.totalAnalysesCompleted || 0) + 1;
    }

    // Actualizar métricas del último análisis
    Object.assign(profile, metrics);

    // Calcular y actualizar promedio global de sostenibilidad
    const globalAverageScore = await this.calculateGlobalAverageScore(
      profile.userId
    );
    profile.globalAverageSustainabilityScore = globalAverageScore;

    this.logger.log(
      `📊 Métricas actualizadas para usuario ${profile.userId}:`,
      {
        lastAnalysisScore: profile.overallSustainabilityScore,
        globalAverageScore: profile.globalAverageSustainabilityScore,
        totalAnalyses: profile.totalAnalysesCompleted,
      }
    );

    // Actualizar referencias al análisis
    profile.latestAnalysisId = analysis.id;
    profile.latestAnalysisDate = new Date();

    // Recalcular porcentaje de completitud del perfil
    profile.profileCompletionPercentage =
      this.calculateCompletionPercentage(profile);

    return await this.companyProfileRepository.save(profile);
  }

  /**
   * Calcula el porcentaje de completitud del perfil
   */
  private calculateCompletionPercentage(profile: CompanyProfile): number {
    let completed = 0;
    const total = 20; // Total de campos importantes

    // Campos básicos (8 puntos)
    if (profile.companyName) completed++;
    if (profile.industry) completed++;
    if (profile.country) completed++;
    if (profile.description) completed++;
    if (profile.contactEmail) completed++;
    if (profile.contactPerson) completed++;
    if (profile.revenueRange) completed++;
    if (profile.fundingStage) completed++;

    // Campos de sostenibilidad (8 puntos)
    if (
      profile.overallSustainabilityScore !== null &&
      profile.overallSustainabilityScore !== undefined
    )
      completed++;
    if (profile.sustainabilityMaturityLevel) completed++;
    if (
      profile.taxonomyAlignmentPercentage !== null &&
      profile.taxonomyAlignmentPercentage !== undefined
    )
      completed++;
    if (profile.euTaxonomySectorIds && profile.euTaxonomySectorIds.length > 0)
      completed++;
    if (profile.euTaxonomyActivities && profile.euTaxonomyActivities.length > 0)
      completed++;
    if (profile.totalAnalysesCompleted && profile.totalAnalysesCompleted > 0)
      completed++;
    if (profile.latestAnalysisId) completed++;
    if (profile.sustainabilityBudgetRange) completed++;

    // Campos opcionales (4 puntos)
    if (profile.website) completed++;
    if (profile.companySize) completed++;
    if (profile.investmentNeed) completed++;
    if (profile.certifications && profile.certifications.length > 0)
      completed++;

    return Math.round((completed / total) * 100);
  }

  /**
   * Encuentra perfiles que necesitan sincronización
   */
  private async findOutdatedProfiles(): Promise<CompanyProfile[]> {
    // Buscar perfiles donde:
    // 1. No tienen latestAnalysisId pero el usuario tiene análisis
    // 2. La fecha del último análisis es más reciente que latestAnalysisDate del perfil
    // 3. Tienen score = 0 pero el usuario tiene análisis con score > 0

    const query = this.companyProfileRepository
      .createQueryBuilder("profile")
      .leftJoin(
        "sustainability_analysis_results",
        "analysis",
        "analysis.user_id = profile.user_id"
      )
      .where(
        "(profile.latest_analysis_id IS NULL AND analysis.id IS NOT NULL) OR " +
          "(analysis.analysis_date > profile.latest_analysis_date) OR " +
          "(profile.overall_sustainability_score = 0 AND analysis.overall_sustainability_score > 0)"
      )
      .groupBy("profile.id")
      .limit(100); // Procesar en lotes

    return await query.getMany();
  }

  /**
   * Obtiene un análisis específico por ID y usuario
   */
  private async getAnalysisById(
    analysisId: string,
    userId: string
  ): Promise<SustainabilityAnalysisResult | null> {
    return await this.sustainabilityResultsRepository.findOne({
      where: { id: analysisId, userId },
      order: { analysisDate: "DESC" },
    });
  }

  /**
   * Obtiene el análisis más reciente de un usuario
   */
  private async getLatestAnalysisForUser(
    userId: string
  ): Promise<SustainabilityAnalysisResult | null> {
    return await this.sustainabilityResultsRepository.findOne({
      where: { userId },
      order: { analysisDate: "DESC" },
    });
  }

  /**
   * Calcula el promedio global de sostenibilidad basándose en todos los análisis del usuario
   * CORREGIDO: Promedia los porcentajes individuales de cada análisis
   */
  private async calculateGlobalAverageScore(userId: string): Promise<number> {
    try {
      const allAnalyses = await this.sustainabilityResultsRepository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
      });

      if (allAnalyses.length === 0) {
        return 0;
      }

      // ✅ MÉTODO CORREGIDO: Usar los overallSustainabilityScore guardados
      const validScores: number[] = [];

      allAnalyses.forEach((analysis) => {
        const analysisScore = (analysis as any).overallSustainabilityScore;
        if (analysisScore !== null && analysisScore !== undefined) {
          const score = Number(analysisScore);
          if (!isNaN(score)) {
            validScores.push(score);
          }
        }
      });

      if (validScores.length === 0) {
        return 0;
      }

      // Promedio real: suma de porcentajes / número de análisis
      const globalAverageScore =
        validScores.reduce((sum, score) => sum + score, 0) / validScores.length;

      this.logger.debug(
        `📊 Promedio global CORREGIDO calculado para usuario ${userId}: ${globalAverageScore.toFixed(2)}% (${allAnalyses.length} análisis)`,
        {
          validScoresCount: validScores.length,
          individualScores: validScores.map((s) => `${s.toFixed(1)}%`),
          average: `${globalAverageScore.toFixed(2)}%`,
        }
      );

      return Math.round(globalAverageScore * 100) / 100; // Redondear a 2 decimales
    } catch (error: any) {
      this.logger.error(
        `Error calculando promedio global para usuario ${userId}: ${error.message}`
      );
      return 0;
    }
  }
}
