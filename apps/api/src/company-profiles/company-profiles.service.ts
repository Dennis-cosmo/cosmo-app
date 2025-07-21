import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";
import { RequestVisibilityDto } from "./dto/request-visibility.dto";
import {
  CompanyProfile,
  ProfileVisibilityStatus,
} from "./entities/company-profile.entity";
import { SustainabilityAnalysisResult } from "@cosmo/database";

export interface CompanyProfileFilters {
  industry?: string;
  companySize?: string;
  country?: string;
  sustainabilityMaturityLevel?: any;
  sustainabilityScoreMin?: number;
  sustainabilityScoreMax?: number;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  certifications?: string[];
  taxonomyAlignment?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?:
    | "sustainability_score"
    | "views_count"
    | "created_at"
    | "latest_analysis_date";
  sortOrder?: "ASC" | "DESC";
}

export interface CompanyProfileListResponse {
  profiles: CompanyProfile[];
  total: number;
  hasMore: boolean;
}

@Injectable()
export class CompanyProfilesService {
  constructor(
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>,
    @InjectRepository(SustainabilityAnalysisResult)
    private sustainabilityAnalysisRepository: Repository<SustainabilityAnalysisResult>
  ) {}

  async createProfile(
    userId: string,
    createDto: CreateCompanyProfileDto
  ): Promise<CompanyProfile> {
    // Verificar si el usuario ya tiene un perfil
    const existingProfile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (existingProfile) {
      throw new BadRequestException("Ya existe un perfil para esta empresa");
    }

    const completionPercentage = this.calculateCompletionPercentage(createDto);

    const profile = new CompanyProfile();
    Object.assign(profile, {
      userId,
      ...createDto,
      visibilityStatus:
        completionPercentage >= 100
          ? ProfileVisibilityStatus.VISIBLE
          : ProfileVisibilityStatus.PRIVATE,
      profileCompletionPercentage: completionPercentage,
      lastUpdatedByUser: new Date(),
      approvedAt: completionPercentage >= 100 ? new Date() : undefined,
      // Establecer valor por defecto para sustainability score
      overallSustainabilityScore: 0,
      totalAnalysesCompleted: 0,
    });

    return await this.companyProfileRepository.save(profile);
  }

  async updateProfile(
    userId: string,
    updateDto: UpdateCompanyProfileDto
  ): Promise<CompanyProfile> {
    const profile = await this.getProfileByUserId(userId);

    // Preservar campos críticos de sostenibilidad que no deben sobrescribirse
    const sustainabilityData = {
      overallSustainabilityScore: profile.overallSustainabilityScore,
      taxonomyAlignmentPercentage: profile.taxonomyAlignmentPercentage,
      latestAnalysisId: profile.latestAnalysisId,
      latestAnalysisDate: profile.latestAnalysisDate,
      totalAnalysesCompleted: profile.totalAnalysesCompleted,
      carbonFootprint: profile.carbonFootprint,
      energyConsumption: profile.energyConsumption,
      waterConsumption: profile.waterConsumption,
      euTaxonomySectorIds: profile.euTaxonomySectorIds,
      euTaxonomySectorNames: profile.euTaxonomySectorNames,
      euTaxonomyActivities: profile.euTaxonomyActivities,
    };

    // Actualizar con los nuevos datos del formulario
    Object.assign(profile, updateDto);

    // Restaurar los datos de sostenibilidad preservados
    Object.assign(profile, sustainabilityData);

    // Si no hay score de sostenibilidad, intentar cargar del último análisis
    if (
      profile.overallSustainabilityScore === null ||
      profile.overallSustainabilityScore === undefined
    ) {
      try {
        await this.loadLatestAnalysisData(userId, profile);
      } catch (error) {
        // Si no hay análisis o falla la carga, establecer 0 por defecto
        profile.overallSustainabilityScore = 0;
        profile.totalAnalysesCompleted = 0;
      }
    }

    profile.profileCompletionPercentage =
      this.calculateCompletionPercentage(profile);
    profile.lastUpdatedByUser = new Date();

    // Si el perfil está completo al 100%, automáticamente hacerlo visible
    if (
      profile.profileCompletionPercentage >= 100 &&
      profile.visibilityStatus === ProfileVisibilityStatus.PRIVATE
    ) {
      profile.visibilityStatus = ProfileVisibilityStatus.VISIBLE;
      profile.approvedAt = new Date();
    }

    return await this.companyProfileRepository.save(profile);
  }

  async getProfileByUserId(userId: string): Promise<CompanyProfile> {
    const profile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException("Perfil de empresa no encontrado");
    }

    return profile;
  }

  async getProfileById(id: string): Promise<CompanyProfile> {
    const profile = await this.companyProfileRepository.findOne({
      where: { id },
    });

    if (!profile) {
      throw new NotFoundException("Perfil de empresa no encontrado");
    }

    return profile;
  }

  async getCompanyAnalyses(companyId: string): Promise<any[]> {
    // Primero obtener el perfil para validar que existe y obtener el userId
    const profile = await this.getProfileByUserId(companyId);

    // Obtener los análisis de sostenibilidad para este usuario
    const analyses = await this.sustainabilityAnalysisRepository.find({
      where: { userId: profile.userId },
      order: { analysisDate: "DESC" },
      take: 10, // Limitar a los últimos 10 análisis
      select: [
        "id",
        "analysisDate",
        "totalExpensesAnalyzed",
        "totalAmountAnalyzed",
        "overallSustainabilityScore",
        "activitiesAnalysis",
      ],
    });

    // Transformar datos para la respuesta (solo información resumida)
    return analyses.map((analysis) => {
      // Calcular alineación con taxonomía EU si tenemos actividades
      let euTaxonomyAlignment = 0;
      if (
        analysis.activitiesAnalysis &&
        Array.isArray(analysis.activitiesAnalysis)
      ) {
        const avgAlignment =
          analysis.activitiesAnalysis.reduce(
            (sum: number, activity: any) =>
              sum + (activity.sustainablePercentage || 0),
            0
          ) / Math.max(analysis.activitiesAnalysis.length, 1);
        euTaxonomyAlignment = Math.round(avgAlignment * 100) / 100;
      }

      // Generar un resumen breve del análisis
      const totalActivities = analysis.activitiesAnalysis?.length || 0;
      const summary = `Análisis de ${analysis.totalExpensesAnalyzed} gastos distribuidos en ${totalActivities} actividades de sostenibilidad. Score global de ${((analysis as any).overallSustainabilityScore || 0).toFixed(1)}% con alineación EU Taxonomy del ${euTaxonomyAlignment.toFixed(1)}%.`;

      return {
        id: analysis.id,
        summary,
        overallSustainabilityScore:
          (analysis as any).overallSustainabilityScore || 0,
        euTaxonomyAlignment,
        createdAt: analysis.analysisDate.toISOString(),
        totalExpensesAnalyzed: analysis.totalExpensesAnalyzed,
        totalAmountAnalyzed: Number(analysis.totalAmountAnalyzed),
      };
    });
  }

  async toggleVisibility(userId: string): Promise<CompanyProfile> {
    const profile = await this.getProfileByUserId(userId);

    // Verificar que el perfil esté completo al 100%
    const completionPercentage = this.calculateCompletionPercentage(profile);
    if (completionPercentage < 100) {
      throw new BadRequestException(
        "El perfil debe estar completo al 100% para ser visible a inversionistas"
      );
    }

    // Toggle de visibilidad
    if (profile.visibilityStatus === ProfileVisibilityStatus.PRIVATE) {
      profile.visibilityStatus = ProfileVisibilityStatus.VISIBLE;
      profile.approvedAt = new Date();
    } else {
      profile.visibilityStatus = ProfileVisibilityStatus.PRIVATE;
      profile.approvedAt = undefined;
    }

    return await this.companyProfileRepository.save(profile);
  }

  async approveVisibility(profileId: string): Promise<CompanyProfile> {
    const profile = await this.getProfileByUserId(profileId);

    if (profile.visibilityStatus !== ProfileVisibilityStatus.PENDING_APPROVAL) {
      throw new BadRequestException(
        "El perfil no está pendiente de aprobación"
      );
    }

    profile.visibilityStatus = ProfileVisibilityStatus.VISIBLE;
    profile.approvedAt = new Date();

    return await this.companyProfileRepository.save(profile);
  }

  async getVisibleProfiles(
    filters: CompanyProfileFilters
  ): Promise<CompanyProfileListResponse> {
    const queryBuilder = this.createFilteredQuery(filters);

    // Solo perfiles visibles para búsquedas públicas
    queryBuilder.andWhere("profile.visibilityStatus = :status", {
      status: ProfileVisibilityStatus.VISIBLE,
    });

    const limit = filters.limit || 20;
    const offset = filters.offset || 0;

    queryBuilder
      .limit(limit + 1) // Pedimos uno más para saber si hay más
      .offset(offset);

    const [profiles, total] = await Promise.all([
      queryBuilder.getMany(),
      queryBuilder.getCount(),
    ]);

    const hasMore = profiles.length > limit;
    if (hasMore) {
      profiles.pop(); // Remover el elemento extra
    }

    return {
      profiles,
      total,
      hasMore,
    };
  }

  async trackView(profileId: string): Promise<void> {
    await this.companyProfileRepository.increment(
      { id: profileId },
      "viewsCount",
      1
    );
  }

  async trackInquiry(profileId: string): Promise<void> {
    await this.companyProfileRepository.increment(
      { id: profileId },
      "inquiriesCount",
      1
    );
  }

  async updateSustainabilityMetrics(
    userId: string,
    metrics: {
      overallSustainabilityScore?: number;
      taxonomyAlignmentPercentage?: number;
      latestAnalysisId?: string;
      totalAnalysesCompleted?: number;
      carbonFootprint?: number;
      energyConsumption?: number;
      waterConsumption?: number;
      euTaxonomySectorIds?: number[];
      euTaxonomySectorNames?: string[];
      euTaxonomyActivities?: any[];
    }
  ): Promise<CompanyProfile | null> {
    try {
      const profile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      if (!profile) {
        console.log(
          `⚠️ No se encontró perfil para usuario ${userId}, se debe crear primero`
        );
        return null; // No hay perfil creado aún
      }

      // Log del estado actual del perfil
      console.log(`🔍 Perfil actual para usuario ${userId}:`, {
        currentScore: profile.overallSustainabilityScore,
        currentAnalysesCount: profile.totalAnalysesCompleted,
        currentLatestAnalysisId: profile.latestAnalysisId,
      });

      // Incrementar el contador de análisis completados si no se especifica
      if (metrics.totalAnalysesCompleted === undefined) {
        metrics.totalAnalysesCompleted =
          (profile.totalAnalysesCompleted || 0) + 1;
      }

      // Actualizar todas las métricas
      Object.assign(profile, metrics);
      profile.latestAnalysisDate = new Date();

      // Si tenemos un score válido, asegurarnos de que se guarde correctamente
      if (metrics.overallSustainabilityScore !== undefined) {
        profile.overallSustainabilityScore = Number(
          metrics.overallSustainabilityScore
        );
        console.log(
          `📊 Actualizando score de sostenibilidad: ${profile.overallSustainabilityScore}%`
        );
      }

      const savedProfile = await this.companyProfileRepository.save(profile);

      console.log(
        `✅ Métricas de sostenibilidad actualizadas para usuario ${userId}:`,
        {
          newScore: savedProfile.overallSustainabilityScore,
          newAnalysesCount: savedProfile.totalAnalysesCompleted,
          newLatestAnalysisDate: savedProfile.latestAnalysisDate,
          profileCompletionPercentage: savedProfile.profileCompletionPercentage,
        }
      );

      return savedProfile;
    } catch (error: any) {
      console.error(
        `❌ Error actualizando métricas de sostenibilidad para usuario ${userId}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Sincroniza el score de sostenibilidad del perfil con el último análisis guardado
   * Útil para corregir desincronizaciones entre perfil y análisis
   */
  async syncSustainabilityScoreFromLatestAnalysis(
    userId: string
  ): Promise<void> {
    try {
      const profile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      if (!profile) {
        console.log(`⚠️ No se encontró perfil para usuario ${userId}`);
        return;
      }

      // Si el perfil ya tiene un score válido, no hacer nada
      if (
        profile.overallSustainabilityScore &&
        profile.overallSustainabilityScore > 0
      ) {
        console.log(
          `✅ Perfil ya tiene score válido: ${profile.overallSustainabilityScore}%`
        );
        return;
      }

      // TODO: Implementar método de sincronización sin dependencias circulares
      console.log(
        `⚠️ Método de sincronización deshabilitado temporalmente para evitar dependencias circulares`
      );
      return;

      // Método deshabilitado - requiere refactoring para evitar dependencias circulares

      /* TODO: Implementar lógica de sincronización
      const latestAnalysis = null; // Placeholder para análisis
      
      if (!latestAnalysis) {
        console.log(`⚠️ No se encontró análisis de sostenibilidad para usuario ${userId}`);
        return;
      }

      const analysisScore = (latestAnalysis as any).overallSustainabilityScore;

      if (analysisScore !== undefined && analysisScore !== null) {
        profile.overallSustainabilityScore = Number(analysisScore);
        profile.latestAnalysisId = latestAnalysis.id;
        profile.latestAnalysisDate = latestAnalysis.analysisDate;

        await this.companyProfileRepository.save(profile);

        console.log(`🔄 Score sincronizado desde análisis ${latestAnalysis.id}: ${analysisScore}% para usuario ${userId}`);
      } else {
        console.log(`⚠️ El análisis ${latestAnalysis.id} no tiene score de sostenibilidad`);
      }
      */
    } catch (error: any) {
      console.error(
        `❌ Error sincronizando score desde análisis para usuario ${userId}:`,
        error
      );
    }
  }

  /**
   * Carga datos del último análisis de sostenibilidad para un perfil
   * @param userId ID del usuario
   * @param profile Perfil a actualizar con los datos del análisis
   */
  private async loadLatestAnalysisData(
    userId: string,
    profile: CompanyProfile
  ): Promise<void> {
    // Importar dinámicamente para evitar dependencias circulares
    const { SustainabilityResultsService } = await import(
      "../ai/services/sustainability-results.service"
    );

    // Crear una instancia temporal del servicio
    // Nota: Esto no es ideal, pero evita dependencias circulares
    // En una implementación más robusta, se debería usar eventos o un servicio compartido
    const sustainabilityService = new SustainabilityResultsService(
      this.companyProfileRepository.manager.connection.getRepository(
        "SustainabilityAnalysisResult"
      )
    );

    // Obtener el último análisis
    const latestAnalysis =
      await sustainabilityService.getLatestAnalysisForUser(userId);

    if (!latestAnalysis) {
      throw new Error("No hay análisis previos disponibles");
    }

    // Calcular métricas del análisis
    const activitiesResults = latestAnalysis.activitiesAnalysis || [];

    // Calcular puntuación general de sostenibilidad
    const totalAmount = activitiesResults.reduce(
      (sum: number, activity: any) =>
        sum +
        (activity.sustainableTotal || 0) +
        (activity.nonSustainableTotal || 0),
      0
    );

    const sustainableAmount = activitiesResults.reduce(
      (sum: number, activity: any) => sum + (activity.sustainableTotal || 0),
      0
    );

    const overallSustainabilityScore =
      totalAmount > 0 ? (sustainableAmount / totalAmount) * 100 : 0;

    // Calcular alineación con taxonomía EU
    const taxonomyAlignmentPercentage =
      activitiesResults.reduce(
        (sum: number, activity: any) =>
          sum + (activity.sustainablePercentage || 0),
        0
      ) / Math.max(activitiesResults.length, 1);

    // Actualizar el perfil con los datos calculados
    profile.overallSustainabilityScore =
      Math.round(overallSustainabilityScore * 100) / 100;
    profile.taxonomyAlignmentPercentage =
      Math.round(taxonomyAlignmentPercentage * 100) / 100;
    profile.latestAnalysisId = latestAnalysis.id;
    profile.latestAnalysisDate = latestAnalysis.analysisDate;
    profile.totalAnalysesCompleted = 1; // Al menos 1 si encontramos este análisis

    // Extraer IDs y nombres de sectores/actividades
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
      )
    );

    profile.euTaxonomySectorIds = euTaxonomySectorIds;
    profile.euTaxonomySectorNames = euTaxonomySectorNames;
    profile.euTaxonomyActivities = activitiesResults.map((activity: any) => ({
      activityName: activity.activityName,
      sustainablePercentage: activity.sustainablePercentage,
      sustainableTotal: activity.sustainableTotal,
      nonSustainableTotal: activity.nonSustainableTotal,
    }));
  }

  private createFilteredQuery(
    filters: CompanyProfileFilters
  ): SelectQueryBuilder<CompanyProfile> {
    const queryBuilder =
      this.companyProfileRepository.createQueryBuilder("profile");

    if (filters.industry) {
      queryBuilder.andWhere("profile.industry = :industry", {
        industry: filters.industry,
      });
    }

    if (filters.companySize) {
      queryBuilder.andWhere("profile.companySize = :companySize", {
        companySize: filters.companySize,
      });
    }

    if (filters.country) {
      queryBuilder.andWhere("profile.country = :country", {
        country: filters.country,
      });
    }

    if (filters.sustainabilityMaturityLevel) {
      queryBuilder.andWhere("profile.sustainabilityMaturityLevel = :level", {
        level: filters.sustainabilityMaturityLevel,
      });
    }

    if (
      filters.sustainabilityScoreMin !== undefined &&
      filters.sustainabilityScoreMin !== null &&
      !isNaN(filters.sustainabilityScoreMin)
    ) {
      queryBuilder.andWhere("profile.overallSustainabilityScore >= :minScore", {
        minScore: filters.sustainabilityScoreMin,
      });
    }

    if (
      filters.sustainabilityScoreMax !== undefined &&
      filters.sustainabilityScoreMax !== null &&
      !isNaN(filters.sustainabilityScoreMax)
    ) {
      queryBuilder.andWhere("profile.overallSustainabilityScore <= :maxScore", {
        maxScore: filters.sustainabilityScoreMax,
      });
    }

    if (filters.revenueRange) {
      queryBuilder.andWhere("profile.revenueRange = :revenueRange", {
        revenueRange: filters.revenueRange,
      });
    }

    if (filters.fundingStage) {
      queryBuilder.andWhere("profile.fundingStage = :fundingStage", {
        fundingStage: filters.fundingStage,
      });
    }

    if (filters.investmentNeed) {
      queryBuilder.andWhere("profile.investmentNeed = :investmentNeed", {
        investmentNeed: filters.investmentNeed,
      });
    }

    if (filters.taxonomyAlignment) {
      queryBuilder.andWhere(
        "profile.taxonomyAlignmentPercentage > :minAlignment",
        {
          minAlignment: 50,
        }
      );
    }

    if (filters.search) {
      queryBuilder.andWhere(
        "(LOWER(profile.companyName) LIKE LOWER(:search) OR LOWER(profile.description) LIKE LOWER(:search) OR LOWER(profile.industry) LIKE LOWER(:search))",
        { search: `%${filters.search}%` }
      );
    }

    // Ordenamiento
    const sortBy = filters.sortBy || "created_at";
    const sortOrder = filters.sortOrder || "DESC";

    switch (sortBy) {
      case "sustainability_score":
        queryBuilder.orderBy("profile.overallSustainabilityScore", sortOrder);
        break;
      case "views_count":
        queryBuilder.orderBy("profile.viewsCount", sortOrder);
        break;
      case "latest_analysis_date":
        // Para fechas NULL, usar una fecha muy antigua para que aparezcan al final en DESC
        queryBuilder.orderBy(
          `COALESCE(profile.latestAnalysisDate, '1900-01-01')`,
          sortOrder
        );
        break;
      default:
        queryBuilder.orderBy("profile.createdAt", sortOrder);
    }

    return queryBuilder;
  }

  private calculateCompletionPercentage(
    profile: Partial<CompanyProfile>
  ): number {
    const requiredFields = [
      "companyName",
      "industry",
      "companySize",
      "country",
      "description",
      "contactEmail",
      "contactPerson",
      "sustainabilityMaturityLevel",
      "revenueRange",
      "fundingStage",
    ];

    const optionalFields = [
      "companyLegalName",
      "website",
      "address",
      "contactPhone",
      "contactPosition",
      "sustainabilityBudgetRange",
      "sustainabilityNotes",
      "investmentNeed",
      "investmentPurpose",
    ];

    let completedRequiredFields = 0;
    let completedOptionalFields = 0;

    // Contar campos requeridos completados
    requiredFields.forEach((field) => {
      if (profile[field as keyof CompanyProfile]) {
        completedRequiredFields += 1;
      }
    });

    // Contar campos opcionales completados
    optionalFields.forEach((field) => {
      if (profile[field as keyof CompanyProfile]) {
        completedOptionalFields += 1;
      }
    });

    // Si no todos los campos requeridos están completos, max 95%
    if (completedRequiredFields < requiredFields.length) {
      const requiredPercentage =
        (completedRequiredFields / requiredFields.length) * 95;
      const optionalBonus =
        (completedOptionalFields / optionalFields.length) * 5;
      return Math.round(requiredPercentage + optionalBonus);
    }

    // Si todos los campos requeridos están completos, calcular hasta 100%
    const basePercentage = 90; // 90% por campos requeridos
    const optionalBonus =
      (completedOptionalFields / optionalFields.length) * 10; // 10% por opcionales

    return Math.round(basePercentage + optionalBonus);
  }
}
