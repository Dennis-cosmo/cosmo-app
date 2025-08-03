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
      // Obtener información del usuario y organización
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ["organization"],
      });

      if (!user || !user.organization) {
        throw new Error("Usuario u organización no encontrada");
      }

      const organization = user.organization;
      const existingProfile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      // Validar campos requeridos
      const missingFields = this.validateRequiredFields(profileData);

      // Sincronizar datos del registro
      const syncedData = this.syncRegistrationData(profileData, organization);

      // Calcular campos derivados
      const calculatedFields = this.calculateFinancialFields(syncedData);

      // Generar recomendaciones
      const recommendations = this.generateRecommendations(
        syncedData,
        calculatedFields,
        missingFields
      );

      // Calcular porcentaje de completitud
      const completionPercentage =
        this.calculateCompletionPercentage(syncedData);

      return {
        isValid: missingFields.length === 0,
        missingFields,
        recommendations,
        calculatedFields,
        completionPercentage,
      };
    } catch (error) {
      this.logger.error(`Error validating profile: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
    }
  }

  /**
   * Valida campos requeridos según el tipo de empresa
   */
  private validateRequiredFields(profileData: any): string[] {
    const requiredFields = [
      "companyName",
      "industry",
      "companySize",
      "country",
      "description",
      "contactEmail",
      "contactPerson",
      "sustainabilityMaturityLevel",
    ];

    // Campos financieros requeridos según el tamaño de la empresa
    const companySize = profileData.companySize;
    if (companySize === "201-1000" || companySize === "1000+") {
      requiredFields.push(
        "annualRevenue",
        "totalAssets",
        "ebitda",
        "sustainableRevenueRatio"
      );
    }

    const missingFields: string[] = [];
    requiredFields.forEach((field) => {
      if (!profileData[field] || profileData[field] === "") {
        missingFields.push(field);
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

    // Recomendaciones para campos faltantes
    if (missingFields.includes("annualRevenue")) {
      recommendations.push(
        "Proporciona información sobre los ingresos anuales para mejorar la visibilidad"
      );
    }
    if (missingFields.includes("totalAssets")) {
      recommendations.push(
        "Incluye información sobre activos totales para análisis financiero completo"
      );
    }
    if (missingFields.includes("sustainableRevenueRatio")) {
      recommendations.push(
        "Calcula y proporciona el porcentaje de ingresos sostenibles"
      );
    }

    // Recomendaciones basadas en métricas calculadas
    if (calculatedFields.esgRiskScore && calculatedFields.esgRiskScore > 70) {
      recommendations.push(
        "Considera implementar más prácticas ESG para reducir el riesgo"
      );
    }
    if (
      calculatedFields.greenFinancingRatio &&
      calculatedFields.greenFinancingRatio < 5
    ) {
      recommendations.push(
        "Explora opciones de financiamiento verde para mejorar tu perfil sostenible"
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

    return recommendations;
  }

  /**
   * Calcula el porcentaje de completitud del perfil
   */
  private calculateCompletionPercentage(profileData: any): number {
    const requiredFields = [
      "companyName",
      "industry",
      "companySize",
      "country",
      "description",
      "contactEmail",
      "contactPerson",
      "sustainabilityMaturityLevel",
    ];

    const financialFields = [
      "annualRevenue",
      "totalAssets",
      "ebitda",
      "sustainableRevenueRatio",
      "greenFinancingInstruments",
      "totalGreenFinancing",
      "investorTypes",
      "totalFundingRaised",
      "esgRiskScore",
      "reportingFrameworks",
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

    let completedRequired = 0;
    let completedFinancial = 0;
    let completedOptional = 0;

    // Contar campos requeridos
    requiredFields.forEach((field) => {
      if (profileData[field] && profileData[field] !== "") {
        completedRequired++;
      }
    });

    // Contar campos financieros
    financialFields.forEach((field) => {
      if (
        profileData[field] &&
        profileData[field] !== "" &&
        profileData[field] !== 0
      ) {
        completedFinancial++;
      }
    });

    // Contar campos opcionales
    optionalFields.forEach((field) => {
      if (profileData[field] && profileData[field] !== "") {
        completedOptional++;
      }
    });

    // Cálculo ponderado: 60% requeridos, 30% financieros, 10% opcionales
    const requiredPercentage = (completedRequired / requiredFields.length) * 60;
    const financialPercentage =
      (completedFinancial / financialFields.length) * 30;
    const optionalPercentage = (completedOptional / optionalFields.length) * 10;

    return Math.round(
      requiredPercentage + financialPercentage + optionalPercentage
    );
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
}
