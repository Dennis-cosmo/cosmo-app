import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";
import {
  CompanyProfile,
  ProfileVisibilityStatus,
  SustainabilityMaturityLevel,
  SustainabilityAnalysisResult,
  Report,
} from "@cosmo/database";
import { S3Service } from "../common/services/s3.service";
import { CompanyProfileValidationService } from "./company-profile-validation.service";

export interface CompanyProfileFilters {
  industry?: string;
  companySize?: string;
  companyType?: string;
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
  private readonly logger = new Logger(CompanyProfilesService.name);

  constructor(
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>,
    @InjectRepository(SustainabilityAnalysisResult)
    private sustainabilityAnalysisRepository: Repository<SustainabilityAnalysisResult>,
    @InjectRepository(Report)
    private reportRepository: Repository<Report>,
    private s3Service: S3Service,
    private validationService: CompanyProfileValidationService
  ) {}

  async createProfile(
    userId: string,
    createDto: CreateCompanyProfileDto
  ): Promise<CompanyProfile> {
    console.log(`🔍 Iniciando createProfile para userId: ${userId}`);
    console.log(`📝 DTO recibido:`, JSON.stringify(createDto, null, 2));

    // Verificar si ya existe un perfil
    const existingProfile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (existingProfile) {
      console.log(`⚠️ Ya existe un perfil para el usuario: ${userId}`);
      throw new Error("Ya existe un perfil para este usuario");
    }

    console.log(`✅ No existe perfil previo, procediendo con la creación`);

    // Validar y sincronizar datos del registro
    console.log(`🔧 Iniciando validación y sincronización...`);
    const validationResult =
      await this.validationService.validateAndSyncProfile(userId, createDto);

    console.log(`✅ Validación completada:`, {
      isValid: validationResult.isValid,
      completionPercentage: validationResult.completionPercentage,
      missingFields: validationResult.missingFields,
    });

    // Aplicar campos calculados
    const enrichedDto = {
      ...createDto,
      ...validationResult.calculatedFields,
    };

    console.log(`📊 DTO enriquecido:`, JSON.stringify(enrichedDto, null, 2));

    const profile = new CompanyProfile();
    Object.assign(profile, {
      userId,
      ...enrichedDto,
      profileCompletionPercentage: validationResult.completionPercentage,
    });

    console.log(`💾 Guardando perfil en la base de datos...`);
    const savedProfile = await this.companyProfileRepository.save(profile);
    console.log(`✅ Perfil guardado exitosamente con ID: ${savedProfile.id}`);

    return savedProfile;
  }

  async updateProfile(
    userId: string,
    updateDto: UpdateCompanyProfileDto
  ): Promise<CompanyProfile> {
    const profile = await this.getProfileByUserId(userId);
    return this.updateProfileById(profile.id, updateDto);
  }

  async updateProfileById(
    profileId: string,
    updateDto: UpdateCompanyProfileDto
  ): Promise<CompanyProfile> {
    console.log(`🔍 Iniciando updateProfileById para profileId: ${profileId}`);
    console.log(`📝 DTO recibido:`, JSON.stringify(updateDto, null, 2));

    const profile = await this.getProfileById(profileId);
    if (!profile) {
      throw new NotFoundException("Perfil no encontrado");
    }

    // Para actualizaciones específicas de ESG, sostenibilidad general y financieras, no necesitamos validación completa
    if (
      updateDto.overallESGScore !== undefined ||
      updateDto.lastESGAssessment ||
      updateDto.overallSustainabilityScore !== undefined ||
      updateDto.totalGreenInvestment !== undefined ||
      updateDto.annualRevenue !== undefined ||
      updateDto.carbonFootprint !== undefined ||
      updateDto.energyConsumption !== undefined ||
      updateDto.waterConsumption !== undefined ||
      updateDto.wasteReductionPercentage !== undefined ||
      updateDto.renewableEnergyPercentage !== undefined ||
      updateDto.taxonomyAlignmentPercentage !== undefined ||
      updateDto.greenFinancingRatio !== undefined ||
      updateDto.biodiversitySensitiveAreas !== undefined ||
      updateDto.emissionsToWater !== undefined ||
      updateDto.hazardousWasteRatio !== undefined ||
      updateDto.emissionsOfAirPollutants !== undefined ||
      updateDto.proportionRecycledMaterials !== undefined ||
      updateDto.workRelatedAccidents !== undefined ||
      updateDto.daysLostToInjuries !== undefined ||
      updateDto.diverseSupplierSpending !== undefined ||
      updateDto.incidentsOfDiscrimination !== undefined ||
      updateDto.genderPayGap !== undefined ||
      updateDto.womenInExecutiveLevel !== undefined ||
      updateDto.employeesInReskilling !== undefined ||
      updateDto.investmentsInRepurposing !== undefined ||
      updateDto.earningsInNonCooperativeTaxJurisdictions !== undefined ||
      updateDto.collectiveBargainingAgreements !== undefined ||
      updateDto.grievanceHandlingMechanism !== undefined ||
      updateDto.whistleblowerProtection !== undefined ||
      updateDto.supplierCodeOfConduct !== undefined ||
      updateDto.investmentsViolatingOecdGuidelines !== undefined ||
      updateDto.investmentsWithoutAccidentPrevention !== undefined
    ) {
      console.log(`📊 Actualizando datos ESG específicos`);

      // Actualizar solo los campos ESG individuales
      if (updateDto.overallESGScore !== undefined) {
        profile.overallESGScore = updateDto.overallESGScore;
      }
      if (updateDto.lastESGAssessment) {
        profile.lastESGAssessment = new Date(updateDto.lastESGAssessment);
      }
      if (updateDto.biodiversitySensitiveAreas !== undefined) {
        profile.biodiversitySensitiveAreas =
          updateDto.biodiversitySensitiveAreas;
      }
      if (updateDto.emissionsToWater !== undefined) {
        profile.emissionsToWater = updateDto.emissionsToWater;
      }
      if (updateDto.hazardousWasteRatio !== undefined) {
        profile.hazardousWasteRatio = updateDto.hazardousWasteRatio;
      }
      if (updateDto.emissionsOfAirPollutants !== undefined) {
        profile.emissionsOfAirPollutants = updateDto.emissionsOfAirPollutants;
      }
      if (updateDto.proportionRecycledMaterials !== undefined) {
        profile.proportionRecycledMaterials =
          updateDto.proportionRecycledMaterials;
      }
      if (updateDto.workRelatedAccidents !== undefined) {
        profile.workRelatedAccidents = updateDto.workRelatedAccidents;
      }
      if (updateDto.daysLostToInjuries !== undefined) {
        profile.daysLostToInjuries = updateDto.daysLostToInjuries;
      }
      if (updateDto.diverseSupplierSpending !== undefined) {
        profile.diverseSupplierSpending = updateDto.diverseSupplierSpending;
      }
      if (updateDto.incidentsOfDiscrimination !== undefined) {
        profile.incidentsOfDiscrimination = updateDto.incidentsOfDiscrimination;
      }
      if (updateDto.genderPayGap !== undefined) {
        profile.genderPayGap = updateDto.genderPayGap;
      }
      if (updateDto.womenInExecutiveLevel !== undefined) {
        profile.womenInExecutiveLevel = updateDto.womenInExecutiveLevel;
      }
      if (updateDto.employeesInReskilling !== undefined) {
        profile.employeesInReskilling = updateDto.employeesInReskilling;
      }
      if (updateDto.investmentsInRepurposing !== undefined) {
        profile.investmentsInRepurposing = updateDto.investmentsInRepurposing;
      }
      if (updateDto.earningsInNonCooperativeTaxJurisdictions !== undefined) {
        profile.earningsInNonCooperativeTaxJurisdictions =
          updateDto.earningsInNonCooperativeTaxJurisdictions;
      }
      if (updateDto.collectiveBargainingAgreements !== undefined) {
        profile.collectiveBargainingAgreements =
          updateDto.collectiveBargainingAgreements;
      }
      if (updateDto.grievanceHandlingMechanism !== undefined) {
        profile.grievanceHandlingMechanism =
          updateDto.grievanceHandlingMechanism;
      }
      if (updateDto.whistleblowerProtection !== undefined) {
        profile.whistleblowerProtection = updateDto.whistleblowerProtection;
      }
      if (updateDto.supplierCodeOfConduct !== undefined) {
        profile.supplierCodeOfConduct = updateDto.supplierCodeOfConduct;
      }
      if (updateDto.investmentsViolatingOecdGuidelines !== undefined) {
        profile.investmentsViolatingOecdGuidelines =
          updateDto.investmentsViolatingOecdGuidelines;
      }
      if (updateDto.investmentsWithoutAccidentPrevention !== undefined) {
        profile.investmentsWithoutAccidentPrevention =
          updateDto.investmentsWithoutAccidentPrevention;
      }

      // Actualizar campos de sostenibilidad general
      if (updateDto.overallSustainabilityScore !== undefined) {
        profile.overallSustainabilityScore =
          updateDto.overallSustainabilityScore;
      }
      if (updateDto.totalGreenInvestment !== undefined) {
        profile.totalGreenInvestment = updateDto.totalGreenInvestment;
      }
      if (updateDto.annualRevenue !== undefined) {
        profile.annualRevenue = updateDto.annualRevenue;
      }
      if (updateDto.carbonFootprint !== undefined) {
        profile.carbonFootprint = updateDto.carbonFootprint;
      }
      if (updateDto.energyConsumption !== undefined) {
        profile.energyConsumption = updateDto.energyConsumption;
      }
      if (updateDto.waterConsumption !== undefined) {
        profile.waterConsumption = updateDto.waterConsumption;
      }
      if (updateDto.wasteReductionPercentage !== undefined) {
        profile.wasteReductionPercentage = updateDto.wasteReductionPercentage;
      }
      if (updateDto.renewableEnergyPercentage !== undefined) {
        profile.renewableEnergyPercentage = updateDto.renewableEnergyPercentage;
      }
      if (updateDto.taxonomyAlignmentPercentage !== undefined) {
        profile.taxonomyAlignmentPercentage =
          updateDto.taxonomyAlignmentPercentage;
      }
      if (updateDto.greenFinancingRatio !== undefined) {
        profile.greenFinancingRatio = updateDto.greenFinancingRatio;
      }

      profile.lastUpdatedByUser = new Date();

      // Recalcular el porcentaje de completitud después de actualizar los campos ESG
      const newCompletionPercentage = profile.calculateProfileCompleteness();
      profile.profileCompletionPercentage = newCompletionPercentage;

      const savedProfile = await this.companyProfileRepository.save(profile);

      // Recargar el perfil para asegurar que todos los campos estén actualizados
      const reloadedProfile = await this.companyProfileRepository.findOne({
        where: { id: savedProfile.id },
      });

      console.log(`🔄 Perfil recargado:`, {
        id: reloadedProfile?.id,
        profileCompletionPercentage:
          reloadedProfile?.profileCompletionPercentage,
      });

      return reloadedProfile || savedProfile;
    }

    // Para otras actualizaciones, usar la lógica completa de validación
    console.log(`🔧 Usando lógica completa de validación`);
    const validationResult =
      await this.validationService.validateAndSyncProfile(profile.userId, {
        ...updateDto,
        // Solo incluir campos básicos del perfil existente que sean compatibles con el DTO
        companyName: profile.companyName,
        companyLegalName: profile.companyLegalName,
        taxId: profile.taxId,
        industry: profile.industry,
        companySize: profile.companySize,
        website: profile.website,
        country: profile.country,
        address: profile.address,
        description: profile.description,
        contactEmail: profile.contactEmail,
        contactPhone: profile.contactPhone,
        contactPerson: profile.contactPerson,
        contactPosition: profile.contactPosition,
        sustainabilityMaturityLevel: profile.sustainabilityMaturityLevel,
        sustainabilityBudgetRange: profile.sustainabilityBudgetRange,
        sustainabilityNotes: profile.sustainabilityNotes,
        revenueRange: profile.revenueRange,
        fundingStage: profile.fundingStage,
        investmentNeed: profile.investmentNeed,
        investmentPurpose: profile.investmentPurpose,
      });

    // Aplicar campos calculados
    const enrichedUpdateDto = {
      ...updateDto,
      ...validationResult.calculatedFields,
    };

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
    Object.assign(profile, enrichedUpdateDto);

    // Restaurar los datos de sostenibilidad preservados
    Object.assign(profile, sustainabilityData);

    // Si no hay score de sostenibilidad, intentar cargar del último análisis
    if (
      profile.overallSustainabilityScore === null ||
      profile.overallSustainabilityScore === undefined
    ) {
      try {
        await this.loadLatestAnalysisData(profile.userId, profile);
      } catch (error) {
        // Si no hay análisis o falla la carga, establecer 0 por defecto
        profile.overallSustainabilityScore = 0;
        profile.totalAnalysesCompleted = 0;
      }
    }

    profile.profileCompletionPercentage = validationResult.completionPercentage;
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

  /**
   * Obtiene el perfil por userId, creando uno básico si no existe
   * Evita errores de "perfil no encontrado" en el flujo de análisis
   */
  async getProfileByUserId(
    userId: string,
    autoCreate: boolean = false
  ): Promise<CompanyProfile> {
    let profile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (!profile && autoCreate) {
      console.log(
        `📝 Creando perfil de empresa automáticamente para usuario ${userId}`
      );

      // Crear perfil básico automáticamente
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
      console.log(
        `✅ Perfil básico creado automáticamente con ID ${profile.id} para usuario ${userId}`
      );
    }

    if (!profile) {
      throw new NotFoundException("Perfil de empresa no encontrado");
    }

    return profile;
  }

  /**
   * Método mejorado que puede crear automáticamente el perfil
   */
  async getOrCreateProfile(userId: string): Promise<CompanyProfile> {
    return await this.getProfileByUserId(userId, true);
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

      // Convertir safely overallSustainabilityScore a número
      const sustainabilityScore =
        Number((analysis as any).overallSustainabilityScore) || 0;

      const summary = `Análisis de ${analysis.totalExpensesAnalyzed} gastos distribuidos en ${totalActivities} actividades de sostenibilidad. Score global de ${sustainabilityScore.toFixed(1)}% con alineación EU Taxonomy del ${euTaxonomyAlignment.toFixed(1)}%.`;

      return {
        id: analysis.id,
        summary,
        overallSustainabilityScore: sustainabilityScore,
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
      globalAverageSustainabilityScore?: number;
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
      // Intentar obtener el perfil, creándolo si no existe
      let profile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      if (!profile) {
        console.log(
          `📝 Creando perfil automáticamente para usuario ${userId} durante actualización de métricas`
        );

        // Crear perfil básico si no existe
        profile = this.companyProfileRepository.create({
          userId,
          companyName: `Empresa ${userId.substring(0, 8)}`,
          visibilityStatus: ProfileVisibilityStatus.PRIVATE,
          sustainabilityMaturityLevel: SustainabilityMaturityLevel.BEGINNER,
          totalAnalysesCompleted: 0,
          viewsCount: 0,
          inquiriesCount: 0,
          profileCompletionPercentage: 10,
        });

        profile = await this.companyProfileRepository.save(profile);
        console.log(
          `✅ Perfil básico creado con ID ${profile.id} para usuario ${userId}`
        );
      }

      // Log del estado actual del perfil
      console.log(`🔍 Perfil actual para usuario ${userId}:`, {
        currentScore: profile.overallSustainabilityScore,
        globalAverageScore: profile.globalAverageSustainabilityScore,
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

      // Recalcular porcentaje de completitud
      profile.profileCompletionPercentage =
        this.calculateCompletionPercentage(profile);

      const savedProfile = await this.companyProfileRepository.save(profile);

      console.log(`✅ Métricas actualizadas para usuario ${userId}:`, {
        newScore: savedProfile.overallSustainabilityScore,
        globalAverageScore: savedProfile.globalAverageSustainabilityScore,
        profileId: savedProfile.id,
        analysisId: savedProfile.latestAnalysisId,
        completionPercentage: savedProfile.profileCompletionPercentage,
      });

      return savedProfile;
    } catch (error: any) {
      console.error(
        `❌ Error actualizando métricas para usuario ${userId}:`,
        error
      );
      throw new Error(
        `No se pudieron actualizar las métricas: ${error.message}`
      );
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
      ),
      null as any // TokenUsageService no es necesario para esta operación específica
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

    if (filters.companyType) {
      queryBuilder.andWhere("profile.companyType = :companyType", {
        companyType: filters.companyType,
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
    // Usar el método unificado de la entidad
    const tempProfile = new CompanyProfile();
    Object.assign(tempProfile, profile);
    return tempProfile.calculateProfileCompleteness();
  }

  /**
   * Obtiene URL de descarga del último reporte ESG para inversionistas
   * Solo permite acceso a empresas con perfil visible
   */
  async getLatestReportDownloadUrl(
    companyId: string,
    investorUserId: string
  ): Promise<{
    downloadUrl: string;
    reportInfo: any;
    expiresIn: number;
  }> {
    try {
      // 1. Validar que el perfil de empresa sea visible
      const profile = await this.validateVisibleProfile(companyId);

      // 2. Obtener el último reporte de la empresa
      const latestReport = await this.getLatestReportForCompany(profile.userId);

      if (!latestReport) {
        throw new NotFoundException(
          "Esta empresa no tiene reportes ESG disponibles"
        );
      }

      // 3. Generar URL firmada desde S3
      const signedUrl = await this.generateSignedReportUrl(
        latestReport,
        profile.userId
      );

      // 4. Incrementar contador de views (opcional)
      await this.trackView(companyId);

      // 5. Preparar información del reporte
      const reportInfo = {
        reportId: latestReport.id,
        reportName: latestReport.name,
        createdAt: latestReport.createdAt,
        sustainabilityScore: latestReport.sustainabilityScore,
        analysisDate: latestReport.endDate,
      };

      console.log(
        `📊 URL de descarga generada para empresa ${profile.companyName}, reporte ${latestReport.id}`
      );

      return {
        downloadUrl: signedUrl,
        reportInfo,
        expiresIn: 3600, // 1 hora
      };
    } catch (error: any) {
      console.error(
        `❌ Error generando URL de descarga para empresa ${companyId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtiene información del último reporte ESG sin generar URL de descarga
   */
  async getLatestReportInfo(
    companyId: string,
    investorUserId: string
  ): Promise<{
    hasReport: boolean;
    reportInfo?: any;
  }> {
    try {
      // 1. Validar que el perfil de empresa sea visible
      const profile = await this.validateVisibleProfile(companyId);

      // 2. Obtener el último reporte de la empresa
      const latestReport = await this.getLatestReportForCompany(profile.userId);

      if (!latestReport) {
        return {
          hasReport: false,
        };
      }

      // 3. Preparar información detallada del reporte
      const reportInfo = {
        reportId: latestReport.id,
        reportName: latestReport.name,
        createdAt: latestReport.createdAt,
        sustainabilityScore: latestReport.sustainabilityScore,
        totalGreenExpenses: latestReport.totalGreenExpenses,
        totalNonGreenExpenses: latestReport.totalNonGreenExpenses,
        analysisDate: latestReport.endDate,
        totalActivities: latestReport.metadata?.totalActivities || 0,
        carbonFootprint: latestReport.carbonFootprint,
      };

      return {
        hasReport: true,
        reportInfo,
      };
    } catch (error: any) {
      console.error(
        `❌ Error obteniendo info de reporte para empresa ${companyId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Registra que un inversionista descargó un reporte (para estadísticas)
   */
  async trackReportDownload(
    companyId: string,
    reportId: string,
    investorUserId: string
  ): Promise<void> {
    try {
      // Validar que el perfil sea visible y el reporte exista
      const profile = await this.validateVisibleProfile(companyId);

      // TODO: Implementar tabla de tracking de descargas si se necesita
      // Por ahora, solo incrementamos el contador de views del perfil
      await this.trackView(companyId);

      console.log(
        `📥 Descarga registrada: Reporte ${reportId} de empresa ${profile.companyName} por inversionista ${investorUserId}`
      );
    } catch (error: any) {
      console.error(`❌ Error en tracking de descarga: ${error.message}`);
      // No propagar el error para no afectar la experiencia del usuario
    }
  }

  /**
   * Valida que un perfil de empresa sea visible para inversionistas
   */
  private async validateVisibleProfile(
    companyId: string
  ): Promise<CompanyProfile> {
    const profile = await this.getProfileById(companyId);

    if (profile.visibilityStatus !== ProfileVisibilityStatus.VISIBLE) {
      throw new ForbiddenException(
        "Esta empresa no ha hecho público su perfil de sostenibilidad"
      );
    }

    return profile;
  }

  /**
   * Obtiene el último reporte generado para una empresa
   */
  private async getLatestReportForCompany(userId: string): Promise<any> {
    // Importar dinámicamente para evitar dependencias circulares
    const { Report } = await import("@cosmo/database");

    const reportRepository =
      this.companyProfileRepository.manager.getRepository(Report);

    const latestReport = await reportRepository.findOne({
      where: {
        userId,
        status: "generated",
        reportType: "sustainability",
      },
      order: { createdAt: "DESC" },
    });

    return latestReport;
  }

  /**
   * Genera URL firmada para descarga desde S3
   */
  private async generateSignedReportUrl(
    report: any,
    userId: string
  ): Promise<string> {
    // Importar dinámicamente para evitar dependencias circulares
    const { S3Service } = await import("../common/services/s3.service");
    const { ConfigService } = await import("@nestjs/config");

    try {
      // Crear instancia temporal del S3Service
      const configService = new ConfigService();
      const s3Service = new S3Service(configService);

      if (!s3Service.isConfigured()) {
        throw new Error("S3 no está configurado - contactar administrador");
      }

      // Verificar si el reporte está en S3
      if (!report.metadata?.uploadedToS3) {
        throw new Error("Reporte no disponible en almacenamiento en la nube");
      }

      const fileName = `sustainability_report_${report.id}.pdf`;
      const signedUrl = await s3Service.getSignedDownloadUrl(
        userId,
        report.id,
        fileName,
        3600 // 1 hora
      );

      return signedUrl;
    } catch (error: any) {
      console.error(`❌ Error generando URL firmada: ${error.message}`);

      // Fallback: generar URL para descarga directa (menos seguro pero funcional)
      const fallbackUrl = `${process.env.API_BASE_URL || "http://localhost:3000"}/company-profiles/${report.userId}/reports/${report.id}/download-public`;

      console.warn(
        `⚠️ Usando URL de fallback para reporte ${report.id}: ${fallbackUrl}`
      );
      return fallbackUrl;
    }
  }

  /**
   * Actualiza automáticamente los campos financieros del CompanyProfile
   * basado en los resultados del análisis de sostenibilidad
   */
  async updateFinancialFieldsFromAnalysis(
    userId: string,
    analysisResult: any
  ): Promise<CompanyProfile> {
    try {
      const profile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      if (!profile) {
        throw new NotFoundException(
          `Company profile not found for user ${userId}`
        );
      }

      // Extraer métricas financieras del análisis
      const financialMetrics =
        this.extractFinancialMetricsFromAnalysis(analysisResult);

      // Actualizar campos financieros
      profile.sustainableTurnover = financialMetrics.sustainableTurnover;
      profile.sustainableCapex = financialMetrics.sustainableCapex;
      profile.sustainableOpex = financialMetrics.sustainableOpex;
      profile.sustainableRevenueRatio =
        financialMetrics.sustainableRevenueRatio;
      profile.taxonomyAlignmentPercentage =
        financialMetrics.taxonomyAlignmentPercentage;
      // No sobrescribir overallESGScore si ya fue establecido manualmente
      // profile.overallESGScore = financialMetrics.overallESGScore;

      // Actualizar fecha del último análisis
      profile.latestAnalysisDate = new Date();
      profile.totalAnalysesCompleted =
        (profile.totalAnalysesCompleted || 0) + 1;

      // Recalcular completitud del perfil usando el servicio de validación
      const validationResult =
        await this.validationService.validateAndSyncProfile(userId, profile);
      profile.profileCompletionPercentage =
        validationResult.profileCompleteness;

      // Guardar cambios
      const updatedProfile = await this.companyProfileRepository.save(profile);

      this.logger.log(`✅ Updated financial fields for user ${userId}:`, {
        sustainableTurnover: financialMetrics.sustainableTurnover,
        sustainableCapex: financialMetrics.sustainableCapex,
        sustainableOpex: financialMetrics.sustainableOpex,
        profileCompleteness: profile.profileCompletionPercentage,
      });

      return updatedProfile;
    } catch (error) {
      this.logger.error(
        `Error updating financial fields for user ${userId}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Extrae métricas financieras del resultado del análisis de sostenibilidad
   */
  private extractFinancialMetricsFromAnalysis(analysisResult: any): {
    sustainableTurnover: number;
    sustainableCapex: number;
    sustainableOpex: number;
    sustainableRevenueRatio: number;
    taxonomyAlignmentPercentage: number;
    overallESGScore: number;
  } {
    let totalSustainableTurnover = 0;
    let totalSustainableCapex = 0;
    let totalSustainableOpex = 0;
    let totalAmount = 0;
    let totalSustainableAmount = 0;

    // Procesar resultados por actividades
    if (
      analysisResult.activitiesResults &&
      Array.isArray(analysisResult.activitiesResults)
    ) {
      analysisResult.activitiesResults.forEach((activity: any) => {
        // Sumar métricas de taxonomía alineada
        if (activity.taxonomyAligned) {
          totalSustainableTurnover += activity.taxonomyAligned.turnover || 0;
          totalSustainableCapex += activity.taxonomyAligned.capex || 0;
          totalSustainableOpex += activity.taxonomyAligned.opex || 0;
        }

        // Calcular totales para ratios
        totalAmount += activity.turnover || 0;
        totalSustainableAmount += activity.sustainableTotal || 0;
      });
    }

    // Calcular ratios
    const sustainableRevenueRatio =
      totalAmount > 0 ? (totalSustainableAmount / totalAmount) * 100 : 0;

    // Calcular alineación con taxonomía basada en gastos alineados vs totales
    const taxonomyAlignmentPercentage =
      totalAmount > 0 ? (totalSustainableAmount / totalAmount) * 100 : 0;

    // Calcular score ESG basado en porcentaje de sostenibilidad
    const overallESGScore =
      totalAmount > 0 ? (totalSustainableAmount / totalAmount) * 100 : 0;

    return {
      sustainableTurnover: Math.round(totalSustainableTurnover * 100) / 100,
      sustainableCapex: Math.round(totalSustainableCapex * 100) / 100,
      sustainableOpex: Math.round(totalSustainableOpex * 100) / 100,
      sustainableRevenueRatio: Math.round(sustainableRevenueRatio * 100) / 100,
      taxonomyAlignmentPercentage:
        Math.round(taxonomyAlignmentPercentage * 100) / 100,
      overallESGScore: Math.round(overallESGScore * 100) / 100,
    };
  }

  /**
   * Obtiene empresas con datos suficientes para el Portfolio Builder
   */
  async getPortfolioBuilderReadyCompanies(): Promise<CompanyProfile[]> {
    try {
      const companies = await this.companyProfileRepository
        .createQueryBuilder("profile")
        .where("profile.visibilityStatus = :status", {
          status: ProfileVisibilityStatus.VISIBLE,
        })
        .andWhere(
          `
            (profile.sustainableTurnover IS NOT NULL AND profile.sustainableTurnover > 0) AND
            (profile.sustainableCapex IS NOT NULL AND profile.sustainableCapex > 0) AND
            (profile.sustainableOpex IS NOT NULL AND profile.sustainableOpex > 0) AND
            (profile.overallESGScore IS NOT NULL AND profile.overallESGScore > 0) AND
            (profile.taxonomyAlignmentPercentage IS NOT NULL AND profile.taxonomyAlignmentPercentage > 0)
          `
        )
        .orderBy("profile.overallESGScore", "DESC")
        .getMany();

      // Filtrar usando el servicio de validación para mayor precisión
      const readyCompanies = companies.filter((company) => {
        const validationResult =
          this.validationService.hasPortfolioBuilderData(company);
        return validationResult;
      });

      this.logger.log(
        `Found ${readyCompanies.length} companies with Portfolio Builder data`
      );
      return readyCompanies;
    } catch (error) {
      this.logger.error(
        "Error getting Portfolio Builder ready companies:",
        error
      );
      return [];
    }
  }
}
