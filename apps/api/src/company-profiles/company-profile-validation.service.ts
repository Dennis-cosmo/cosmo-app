import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CompanyProfile } from "@cosmo/database";
import { Organization } from "@cosmo/database";
import { User } from "@cosmo/database";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";

export interface ValidationResult {
  isValid: boolean;
  missingFields: string[];
  recommendations: string[];
  calculatedFields: Record<string, any>;
  completionPercentage: number;
  profileCompleteness: number;
  hasPortfolioData: boolean;
  portfolioBuilderStatus: {
    hasBasicInfo: boolean;
    hasFinancialData: boolean;
    hasESGData: boolean;
    isVisible: boolean;
  };
}

export interface FinancialMetrics {
  totalAssets?: number;
  totalLiabilities?: number;
  equity?: number;
  ebitda?: number;
  operatingCashFlow?: number;
  freeCashFlow?: number;
  sustainableRevenueRatio?: number;
  sustainableTurnover?: number;
  sustainableCapex?: number;
  sustainableOpex?: number;
  greenFinancingInstruments?: string[];
  totalGreenFinancing?: number;
  greenFinancingRatio?: number;
  investorTypes?: string[];
  totalFundingRaised?: number;
  lastFundingRound?: string;
  lastFundingAmount?: number;
  esgRiskScore?: number;
  esgRiskFactors?: string[];
  climateRiskScore?: number;
  reportingFrameworks?: string[];
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  hasSustainabilityAudit?: boolean;
}

@Injectable()
export class CompanyProfileValidationService {
  private readonly logger = new Logger(CompanyProfileValidationService.name);

  constructor(
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  /**
   * Valida y sincroniza la información del registro con el company profile
   */
  async validateAndSyncProfile(
    userId: string,
    profileData: CreateCompanyProfileDto | UpdateCompanyProfileDto
  ): Promise<ValidationResult> {
    try {
      console.log(`🔍 Iniciando validateAndSyncProfile para userId: ${userId}`);
      console.log(
        `📝 ProfileData recibido:`,
        JSON.stringify(profileData, null, 2)
      );

      // Obtener información del usuario y organización
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ["organization"],
      });

      if (!user || !user.organization) {
        console.log(
          `❌ Usuario u organización no encontrada para userId: ${userId}`
        );
        throw new Error("Usuario u organización no encontrada");
      }

      console.log(`✅ Usuario y organización encontrados:`, {
        userId: user.id,
        organizationId: user.organization.id,
        organizationName: user.organization.name,
      });

      const organization = user.organization;
      const existingProfile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      if (existingProfile) {
        console.log(`⚠️ Ya existe un perfil para el usuario: ${userId}`);
      } else {
        console.log(`✅ No existe perfil previo para el usuario: ${userId}`);
      }

      // Validar campos requeridos
      console.log(`🔧 Validando campos requeridos...`);
      const missingFields = this.validateRequiredFields(profileData);
      console.log(`📋 Campos faltantes:`, missingFields);

      // Sincronizar datos del registro
      console.log(`🔄 Sincronizando datos del registro...`);
      const syncedData = this.syncRegistrationData(profileData, organization);
      console.log(
        `✅ Datos sincronizados:`,
        JSON.stringify(syncedData, null, 2)
      );

      // Calcular campos derivados
      console.log(`🧮 Calculando campos derivados...`);
      const calculatedFields = this.calculateFinancialFields(syncedData);
      console.log(
        `📊 Campos calculados:`,
        JSON.stringify(calculatedFields, null, 2)
      );

      // Generar recomendaciones
      console.log(`💡 Generando recomendaciones...`);
      const recommendations = this.generateRecommendations(
        syncedData,
        calculatedFields,
        missingFields
      );
      console.log(`💭 Recomendaciones:`, recommendations);

      // Calcular porcentaje de completitud
      console.log(`📈 Calculando porcentaje de completitud...`);
      const completionPercentage =
        this.calculateCompletionPercentage(syncedData);
      console.log(`📊 Porcentaje de completitud: ${completionPercentage}%`);

      // Calcular métricas específicas para Portfolio Builder
      console.log(`🎯 Calculando métricas para Portfolio Builder...`);
      const profileCompleteness = this.calculateProfileCompleteness(syncedData);
      const hasPortfolioData = this.hasPortfolioBuilderData(syncedData);
      const portfolioBuilderStatus = this.getPortfolioBuilderStatus(syncedData);

      const result = {
        isValid: missingFields.length === 0,
        missingFields,
        recommendations,
        calculatedFields,
        completionPercentage,
        profileCompleteness,
        hasPortfolioData,
        portfolioBuilderStatus,
      };

      console.log(`✅ Validación completada:`, {
        isValid: result.isValid,
        completionPercentage: result.completionPercentage,
        profileCompleteness: result.profileCompleteness,
        hasPortfolioData: result.hasPortfolioData,
        missingFieldsCount: result.missingFields.length,
      });

      return result;
    } catch (error) {
      console.log(`❌ Error en validateAndSyncProfile:`, error);
      this.logger.error(
        `Error validating profile: ${error instanceof Error ? error.message : String(error)}`
      );
      throw error;
    }
  }

  /**
   * Valida campos requeridos según el tipo de empresa
   */
  private validateRequiredFields(profileData: any): string[] {
    // Campos críticos que siempre deben estar presentes
    const criticalFields = [
      "companyName",
      "industry",
      "country",
      "description",
      "contactEmail",
      "contactPerson",
    ];

    // Campos importantes para Portfolio Builder
    const portfolioBuilderFields = [
      "sustainableTurnover",
      "sustainableCapex",
      "sustainableOpex",
      "overallESGScore",
      "taxonomyAlignmentPercentage",
    ];

    // Campos de sostenibilidad importantes
    const sustainabilityFields = [
      "overallSustainabilityScore",
      "totalGreenInvestment",
      "annualRevenue",
      "carbonFootprint",
    ];

    const missingFields: string[] = [];

    // Verificar campos críticos
    criticalFields.forEach((field) => {
      if (!profileData[field] || profileData[field] === "") {
        missingFields.push(field);
      }
    });

    // Verificar campos de Portfolio Builder (solo para empresas que quieren ser visibles)
    if (profileData.visibilityStatus === "visible") {
      portfolioBuilderFields.forEach((field) => {
        if (!profileData[field] || profileData[field] === "") {
          if (!missingFields.includes(field)) {
            missingFields.push(field);
          }
        }
      });
    }

    // Verificar campos de sostenibilidad importantes
    sustainabilityFields.forEach((field) => {
      if (!profileData[field] || profileData[field] === "") {
        if (!missingFields.includes(field)) {
          missingFields.push(field);
        }
      }
    });

    return missingFields;
  }

  /**
   * Sincroniza datos del registro con el perfil
   */
  private syncRegistrationData(
    profileData: any,
    organization: Organization
  ): any {
    const syncedData = { ...profileData };

    // Sincronizar nombre de la organización
    if (organization.name && !syncedData.companyName) {
      syncedData.companyName = organization.name;
    }

    // Sincronizar países de operación
    if (
      organization.operatingCountries &&
      organization.operatingCountries.length > 0
    ) {
      if (!syncedData.country) {
        syncedData.country = organization.operatingCountries[0];
      }
    }

    // Sincronizar información de representante
    if (organization.representativeName && !syncedData.contactPerson) {
      syncedData.contactPerson = organization.representativeName;
    }

    if (organization.representativePosition && !syncedData.contactPosition) {
      syncedData.contactPosition = organization.representativePosition;
    }

    return syncedData;
  }

  /**
   * Calcula campos financieros derivados
   */
  private calculateFinancialFields(profileData: any): FinancialMetrics {
    const calculated: FinancialMetrics = {};

    // Calcular equity si tenemos assets y liabilities
    if (profileData.totalAssets && profileData.totalLiabilities) {
      calculated.equity =
        profileData.totalAssets - profileData.totalLiabilities;
    }

    // Calcular green financing ratio
    if (profileData.totalGreenFinancing && profileData.totalAssets) {
      calculated.greenFinancingRatio =
        (profileData.totalGreenFinancing / profileData.totalAssets) * 100;
    }

    // Calcular sustainable revenue ratio si no está proporcionado
    if (
      !profileData.sustainableRevenueRatio &&
      profileData.sustainableTurnover &&
      profileData.annualRevenue
    ) {
      calculated.sustainableRevenueRatio =
        (profileData.sustainableTurnover / profileData.annualRevenue) * 100;
    }

    // Calcular free cash flow si tenemos operating cash flow y capex
    if (profileData.operatingCashFlow && profileData.sustainableCapex) {
      calculated.freeCashFlow =
        profileData.operatingCashFlow - profileData.sustainableCapex;
    }

    // Calcular EBITDA si no está proporcionado pero tenemos otros indicadores
    if (!profileData.ebitda && profileData.operatingCashFlow) {
      // Estimación básica: EBITDA ≈ Operating Cash Flow + Depreciation + Amortization
      // Asumimos que D&A es aproximadamente 10% de los activos totales
      const depreciation = profileData.totalAssets
        ? profileData.totalAssets * 0.1
        : 0;
      calculated.ebitda = profileData.operatingCashFlow + depreciation;
    }

    // Calcular scores de riesgo basados en métricas disponibles
    calculated.esgRiskScore = this.calculateESGRiskScore(profileData);
    calculated.climateRiskScore = this.calculateClimateRiskScore(profileData);

    return calculated;
  }

  /**
   * Calcula score de riesgo ESG
   */
  private calculateESGRiskScore(profileData: any): number {
    let score = 50; // Score base

    // Factores positivos
    if (
      profileData.sustainableRevenueRatio &&
      profileData.sustainableRevenueRatio > 20
    ) {
      score -= 10;
    }
    if (
      profileData.greenFinancingRatio &&
      profileData.greenFinancingRatio > 10
    ) {
      score -= 10;
    }
    if (
      profileData.reportingFrameworks &&
      profileData.reportingFrameworks.length > 2
    ) {
      score -= 10;
    }
    if (profileData.hasEsgReport) {
      score -= 5;
    }
    if (profileData.hasCarbonDisclosure) {
      score -= 5;
    }

    // Factores negativos
    if (profileData.esgRiskFactors && profileData.esgRiskFactors.length > 3) {
      score += 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calcula score de riesgo climático
   */
  private calculateClimateRiskScore(profileData: any): number {
    let score = 50; // Score base

    // Factores positivos
    if (profileData.sustainableCapex && profileData.sustainableCapex > 0) {
      score -= 15;
    }
    if (profileData.hasCarbonDisclosure) {
      score -= 10;
    }
    if (profileData.climateRiskScore !== undefined) {
      return profileData.climateRiskScore;
    }

    // Factores negativos basados en industria
    const highRiskIndustries = ["energy", "manufacturing", "transportation"];
    if (
      profileData.industry &&
      highRiskIndustries.includes(profileData.industry)
    ) {
      score += 20;
    }

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Genera recomendaciones para completar el perfil
   */
  private generateRecommendations(
    profileData: any,
    calculatedFields: FinancialMetrics,
    missingFields: string[]
  ): string[] {
    const recommendations: string[] = [];

    // Recomendaciones para campos críticos faltantes
    if (missingFields.includes("companyName")) {
      recommendations.push("Completa el nombre de la empresa");
    }
    if (missingFields.includes("industry")) {
      recommendations.push("Selecciona la industria de la empresa");
    }
    if (missingFields.includes("country")) {
      recommendations.push("Especifica el país de operación");
    }
    if (missingFields.includes("description")) {
      recommendations.push("Agrega una descripción de la empresa");
    }
    if (missingFields.includes("contactEmail")) {
      recommendations.push("Proporciona un email de contacto");
    }
    if (missingFields.includes("contactPerson")) {
      recommendations.push("Especifica la persona de contacto");
    }

    // Recomendaciones para Portfolio Builder
    if (profileData.visibilityStatus === "visible") {
      if (missingFields.includes("sustainableTurnover")) {
        recommendations.push(
          "Agrega información sobre facturación sostenible para aparecer en Portfolio Builder"
        );
      }
      if (missingFields.includes("sustainableCapex")) {
        recommendations.push(
          "Incluye gastos de capital sostenibles para Portfolio Builder"
        );
      }
      if (missingFields.includes("sustainableOpex")) {
        recommendations.push(
          "Proporciona gastos operativos sostenibles para Portfolio Builder"
        );
      }
      if (missingFields.includes("overallESGScore")) {
        recommendations.push(
          "Completa el score ESG general para Portfolio Builder"
        );
      }
      if (missingFields.includes("taxonomyAlignmentPercentage")) {
        recommendations.push(
          "Agrega el porcentaje de alineación con taxonomías para Portfolio Builder"
        );
      }
    }

    // Recomendaciones para métricas de sostenibilidad
    if (missingFields.includes("overallSustainabilityScore")) {
      recommendations.push("Completa el score de sostenibilidad general");
    }
    if (missingFields.includes("totalGreenInvestment")) {
      recommendations.push(
        "Incluye información sobre inversiones verdes totales"
      );
    }
    if (missingFields.includes("annualRevenue")) {
      recommendations.push("Proporciona información sobre ingresos anuales");
    }
    if (missingFields.includes("carbonFootprint")) {
      recommendations.push("Agrega información sobre la huella de carbono");
    }

    // Recomendaciones basadas en métricas calculadas
    if (calculatedFields.esgRiskScore && calculatedFields.esgRiskScore > 70) {
      recommendations.push(
        "Considera implementar más prácticas ESG para reducir el riesgo"
      );
    }
    if (
      calculatedFields.climateRiskScore &&
      calculatedFields.climateRiskScore > 70
    ) {
      recommendations.push(
        "Implementa medidas para reducir el riesgo climático"
      );
    }

    // Recomendaciones específicas por industria
    if (
      profileData.industry === "energy" ||
      profileData.industry === "manufacturing"
    ) {
      recommendations.push(
        "Considera obtener certificaciones ESG específicas de tu industria"
      );
    }

    // Recomendación general si el perfil está muy incompleto
    const completionPercentage =
      this.calculateCompletionPercentage(profileData);
    if (completionPercentage < 50) {
      recommendations.push(
        "Tu perfil está muy incompleto. Completa al menos el 75% para ser visible para inversionistas"
      );
    } else if (completionPercentage < 75) {
      recommendations.push(
        "Tu perfil está incompleto. Completa más campos para mejorar la visibilidad"
      );
    }

    return recommendations;
  }

  /**
   * Calcula el porcentaje de completitud del perfil
   */
  private calculateCompletionPercentage(profileData: any): number {
    // Usar los mismos campos críticos que calculateProfileCompleteness para consistencia
    const criticalFields = [
      // Información básica (obligatoria)
      "companyName",
      "industry",
      "country",
      "description",

      // Información de contacto
      "contactEmail",
      "contactPerson",

      // Métricas de sostenibilidad básicas
      "overallSustainabilityScore",
      "totalGreenInvestment",
      "annualRevenue",

      // Métricas ESG
      "overallESGScore",
      "taxonomyAlignmentPercentage",
      "carbonFootprint",

      // Información financiera (si está disponible)
      "sustainableTurnover",
      "sustainableCapex",
      "sustainableOpex",
      "ebitda",
    ];

    const completedFields = criticalFields.filter((field) => {
      const value = profileData[field];
      if (typeof value === "number") {
        return value !== null && value !== undefined && value > 0;
      }
      if (typeof value === "string") {
        return value !== null && value !== undefined && value.trim() !== "";
      }
      if (typeof value === "boolean") {
        return value !== null && value !== undefined;
      }
      return value !== null && value !== undefined;
    });

    return Math.round((completedFields.length / criticalFields.length) * 100);
  }

  private hasESGData(esgProfile: any): boolean {
    if (!esgProfile) return false;

    // Verificar si hay datos en alguna categoría ESG
    const hasEnvironmental =
      esgProfile.environmental &&
      (esgProfile.environmental.biodiversity?.biodiversitySensitiveAreas ||
        esgProfile.environmental.pollution?.emissionsToWater ||
        esgProfile.environmental.pollution?.hazardousWasteRatio ||
        esgProfile.environmental.pollution?.emissionsOfAirPollutants ||
        esgProfile.environmental.circularEconomy?.proportionRecycledMaterials);

    const hasSocial =
      esgProfile.social &&
      (esgProfile.social.occupationalHealthSafety?.workRelatedAccidents ||
        esgProfile.social.occupationalHealthSafety?.daysLostToInjuries ||
        esgProfile.social.diversityEquityInclusion?.diverseSupplierSpending ||
        esgProfile.social.diversityEquityInclusion?.incidentsOfDiscrimination ||
        esgProfile.social.diversityEquityInclusion?.genderPayGap ||
        esgProfile.social.diversityEquityInclusion?.womenInExecutiveLevel ||
        esgProfile.social.justTransition?.employeesInReskilling ||
        esgProfile.social.justTransition?.investmentsInRepurposing);

    const hasGovernance =
      esgProfile.governance &&
      (esgProfile.governance.businessEthics
        ?.earningsInNonCooperativeTaxJurisdictions ||
        esgProfile.governance.businessEthics?.collectiveBargainingAgreements ||
        esgProfile.governance.businessEthics?.grievanceHandlingMechanism ||
        esgProfile.governance.businessEthics?.whistleblowerProtection ||
        esgProfile.governance.valueChain?.supplierCodeOfConduct ||
        esgProfile.governance.valueChain?.investmentsViolatingOECDGuidelines ||
        esgProfile.governance.valueChain?.investmentsWithoutAccidentPrevention);

    return hasEnvironmental || hasSocial || hasGovernance;
  }

  /**
   * Obtiene métricas financieras calculadas para un perfil
   */
  async getFinancialMetrics(userId: string): Promise<FinancialMetrics> {
    const profile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new Error("Perfil no encontrado");
    }

    return this.calculateFinancialFields(profile);
  }

  /**
   * Actualiza campos calculados en el perfil
   */
  async updateCalculatedFields(userId: string): Promise<CompanyProfile> {
    const profile = await this.companyProfileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new Error("Perfil no encontrado");
    }

    const calculatedFields = this.calculateFinancialFields(profile);

    // Actualizar solo los campos calculados que no estén ya definidos
    const updateData: Partial<CompanyProfile> = {};

    if (!profile.equity && calculatedFields.equity) {
      updateData.equity = calculatedFields.equity;
    }
    if (!profile.greenFinancingRatio && calculatedFields.greenFinancingRatio) {
      updateData.greenFinancingRatio = calculatedFields.greenFinancingRatio;
    }
    if (
      !profile.sustainableRevenueRatio &&
      calculatedFields.sustainableRevenueRatio
    ) {
      updateData.sustainableRevenueRatio =
        calculatedFields.sustainableRevenueRatio;
    }
    if (!profile.freeCashFlow && calculatedFields.freeCashFlow) {
      updateData.freeCashFlow = calculatedFields.freeCashFlow;
    }
    if (!profile.ebitda && calculatedFields.ebitda) {
      updateData.ebitda = calculatedFields.ebitda;
    }
    if (!profile.esgRiskScore && calculatedFields.esgRiskScore) {
      updateData.esgRiskScore = calculatedFields.esgRiskScore;
    }
    if (!profile.climateRiskScore && calculatedFields.climateRiskScore) {
      updateData.climateRiskScore = calculatedFields.climateRiskScore;
    }

    if (Object.keys(updateData).length > 0) {
      Object.assign(profile, updateData);
      return await this.companyProfileRepository.save(profile);
    }

    return profile;
  }

  /**
   * Calcula la completitud del perfil usando el mismo método que la entidad
   */
  private calculateProfileCompleteness(profileData: any): number {
    const criticalFields = [
      // Información básica (obligatoria)
      "companyName",
      "industry",
      "country",
      "description",

      // Información de contacto
      "contactEmail",
      "contactPerson",

      // Métricas de sostenibilidad básicas
      "overallSustainabilityScore",
      "totalGreenInvestment",
      "annualRevenue",

      // Métricas ESG
      "overallESGScore",
      "taxonomyAlignmentPercentage",
      "carbonFootprint",

      // Información financiera (si está disponible)
      "sustainableTurnover",
      "sustainableCapex",
      "sustainableOpex",
      "ebitda",
    ];

    const completedFields = criticalFields.filter((field) => {
      const value = profileData[field];
      if (typeof value === "number") {
        return value !== null && value !== undefined && value > 0;
      }
      if (typeof value === "string") {
        return value !== null && value !== undefined && value.trim() !== "";
      }
      if (typeof value === "boolean") {
        return value !== null && value !== undefined;
      }
      return value !== null && value !== undefined;
    });

    return Math.round((completedFields.length / criticalFields.length) * 100);
  }

  /**
   * Verifica si el perfil tiene los datos mínimos para Portfolio Builder
   */
  public hasPortfolioBuilderData(profileData: any): boolean {
    const hasBasicInfo = !!(
      profileData.companyName &&
      profileData.industry &&
      profileData.country
    );
    const hasFinancialData = !!(
      profileData.sustainableTurnover &&
      profileData.sustainableCapex &&
      profileData.sustainableOpex
    );
    const hasESGData = !!(
      profileData.overallESGScore && profileData.taxonomyAlignmentPercentage
    );
    const isVisible = profileData.visibilityStatus === "visible";

    return hasBasicInfo && hasFinancialData && hasESGData && isVisible;
  }

  /**
   * Obtiene el estado detallado para Portfolio Builder
   */
  private getPortfolioBuilderStatus(profileData: any): {
    hasBasicInfo: boolean;
    hasFinancialData: boolean;
    hasESGData: boolean;
    isVisible: boolean;
  } {
    return {
      hasBasicInfo: !!(
        profileData.companyName &&
        profileData.industry &&
        profileData.country
      ),
      hasFinancialData: !!(
        profileData.sustainableTurnover &&
        profileData.sustainableCapex &&
        profileData.sustainableOpex
      ),
      hasESGData: !!(
        profileData.overallESGScore && profileData.taxonomyAlignmentPercentage
      ),
      isVisible: profileData.visibilityStatus === "visible",
    };
  }
}
