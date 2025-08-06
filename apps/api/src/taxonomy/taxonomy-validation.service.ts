import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  CompanyProfile,
  OrganizationTaxonomy,
  TaxonomySource,
  TaxonomySector,
  TaxonomyActivity,
} from "@cosmo/database";

export interface TaxonomyValidationResult {
  country: string;
  source: TaxonomySource;
  alignmentPercentage: number;
  alignedActivities: number;
  totalActivities: number;
  alignedSectors: string[];
  missingRequirements: string[];
  recommendations: string[];
  lastValidated: Date;
  isValid: boolean;
}

export interface GreenFinanceMetrics {
  taxonomyAlignment: number;
  sustainableRevenueRatio: number;
  greenFinancingRatio: number;
  esgRiskScore: number;
  climateRiskScore: number;
  reportingCompliance: number;
  overallScore: number;
}

export interface ReportingFrameworkValidation {
  framework: string;
  complianceLevel: "COMPLIANT" | "PARTIAL" | "NON_COMPLIANT";
  score: number;
  requirements: string[];
  missingRequirements: string[];
  recommendations: string[];
}

@Injectable()
export class TaxonomyValidationService {
  private readonly logger = new Logger(TaxonomyValidationService.name);

  constructor(
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>,
    @InjectRepository(OrganizationTaxonomy)
    private organizationTaxonomyRepository: Repository<OrganizationTaxonomy>,
    @InjectRepository(TaxonomySector)
    private taxonomySectorRepository: Repository<TaxonomySector>,
    @InjectRepository(TaxonomyActivity)
    private taxonomyActivityRepository: Repository<TaxonomyActivity>
  ) {}

  /**
   * Validar perfil de empresa contra estándares de green finance
   */
  async validateCompanyProfile(
    companyProfileId: string,
    countries: string[] = ["EU", "CO", "CR", "PA"]
  ): Promise<TaxonomyValidationResult[]> {
    try {
      const profile = await this.companyProfileRepository.findOne({
        where: { id: companyProfileId },
      });

      if (!profile) {
        throw new Error(`Company profile not found: ${companyProfileId}`);
      }

      const validationResults: TaxonomyValidationResult[] = [];

      for (const country of countries) {
        const result = await this.validateAgainstCountry(profile, country);
        validationResults.push(result);
      }

      // Actualizar métricas de alineación en el perfil
      await this.updateProfileAlignmentMetrics(profile, validationResults);

      return validationResults;
    } catch (error: any) {
      this.logger.error(`Error validating company profile: ${error.message}`);
      throw error;
    }
  }

  /**
   * Validar perfil contra taxonomía específica de un país
   */
  private async validateAgainstCountry(
    profile: CompanyProfile,
    country: string
  ): Promise<TaxonomyValidationResult> {
    const source = this.mapCountryToSource(country);

    // Obtener taxonomía del país
    const taxonomy = await this.getCountryTaxonomy(country);

    if (!taxonomy) {
      return this.createEmptyValidationResult(country, source);
    }

    // Validar actividades y sectores
    const alignedActivities = this.validateActivities(profile, taxonomy);
    const alignedSectors = this.validateSectors(profile, taxonomy);

    // Calcular porcentaje de alineación
    const totalActivities = taxonomy.activities?.length || 0;
    const alignmentPercentage =
      totalActivities > 0
        ? (alignedActivities.length / totalActivities) * 100
        : 0;

    // Identificar requisitos faltantes
    const missingRequirements = this.identifyMissingRequirements(
      profile,
      taxonomy
    );

    // Generar recomendaciones
    const recommendations = this.generateRecommendations(
      profile,
      taxonomy,
      missingRequirements
    );

    return {
      country,
      source,
      alignmentPercentage: Math.round(alignmentPercentage * 100) / 100,
      alignedActivities: alignedActivities.length,
      totalActivities,
      alignedSectors,
      missingRequirements,
      recommendations,
      lastValidated: new Date(),
      isValid: alignmentPercentage >= 50, // Umbral mínimo de alineación
    };
  }

  /**
   * Calcular métricas de green finance
   */
  async calculateGreenFinanceMetrics(
    profile: CompanyProfile
  ): Promise<GreenFinanceMetrics> {
    const taxonomyAlignment = profile.taxonomyAlignmentPercentage || 0;
    const sustainableRevenueRatio = profile.sustainableRevenueRatio || 0;
    const greenFinancingRatio = profile.greenFinancingRatio || 0;
    const esgRiskScore = profile.esgRiskScore || 0;
    const climateRiskScore = profile.climateRiskScore || 0;

    // Calcular compliance de reporting
    const reportingCompliance = this.calculateReportingCompliance(profile);

    // Calcular score general ponderado
    const overallScore = this.calculateOverallScore({
      taxonomyAlignment,
      sustainableRevenueRatio,
      greenFinancingRatio,
      esgRiskScore,
      climateRiskScore,
      reportingCompliance,
    });

    return {
      taxonomyAlignment,
      sustainableRevenueRatio,
      greenFinancingRatio,
      esgRiskScore,
      climateRiskScore,
      reportingCompliance,
      overallScore: Math.round(overallScore * 100) / 100,
    };
  }

  /**
   * Validar frameworks de reporting (GRI, SASB, TCFD)
   */
  async validateReportingFrameworks(
    profile: CompanyProfile
  ): Promise<ReportingFrameworkValidation[]> {
    const frameworks = ["GRI", "SASB", "TCFD"];
    const validations: ReportingFrameworkValidation[] = [];

    for (const framework of frameworks) {
      const validation = await this.validateFramework(profile, framework);
      validations.push(validation);
    }

    return validations;
  }

  /**
   * Calcular score ESG automático
   */
  async calculateESGScore(profile: CompanyProfile): Promise<number> {
    const weights = {
      environmental: 0.4,
      social: 0.3,
      governance: 0.3,
    };

    // Environmental Score (40%)
    const environmentalScore = this.calculateEnvironmentalScore(profile);

    // Social Score (30%)
    const socialScore = this.calculateSocialScore(profile);

    // Governance Score (30%)
    const governanceScore = this.calculateGovernanceScore(profile);

    const totalScore =
      environmentalScore * weights.environmental +
      socialScore * weights.social +
      governanceScore * weights.governance;

    return Math.round(totalScore * 100) / 100;
  }

  // Métodos auxiliares privados

  private mapCountryToSource(country: string): TaxonomySource {
    const mapping: Record<string, TaxonomySource> = {
      EU: TaxonomySource.EU,
      CO: TaxonomySource.CO,
      CR: TaxonomySource.CR,
      PA: TaxonomySource.PA,
      CUSTOM: TaxonomySource.CUSTOM,
    };
    return mapping[country] || TaxonomySource.EU;
  }

  private async getCountryTaxonomy(country: string): Promise<any> {
    try {
      // Obtener sectores y actividades desde la base de datos
      const sectors = await this.taxonomySectorRepository.find({
        where: { country },
        order: { name: "ASC" },
      });

      const activities = await this.taxonomyActivityRepository.find({
        where: { country },
        relations: ["sector"],
        order: { name: "ASC" },
      });

      if (sectors.length === 0 && activities.length === 0) {
        // Fallback a mock data para países no soportados
        return {
          activities: [
            { id: 1, name: "Renewable Energy", sector: "Energy" },
            { id: 2, name: "Energy Efficiency", sector: "Energy" },
            { id: 3, name: "Sustainable Transport", sector: "Transport" },
          ],
          sectors: [
            { id: "E", name: "Energy" },
            { id: "T", name: "Transport" },
          ],
        };
      }

      return {
        sectors,
        activities,
        country,
        lastUpdated: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.warn(
        `Could not load taxonomy for country ${country}: ${error.message}`
      );
      return null;
    }
  }

  private validateActivities(profile: CompanyProfile, taxonomy: any): any[] {
    // Validar actividades basadas en los datos del perfil
    const alignedActivities: any[] = [];

    // Lógica de validación basada en métricas del perfil
    if (
      profile.renewableEnergyPercentage &&
      profile.renewableEnergyPercentage > 50
    ) {
      alignedActivities.push({ id: 1, name: "Renewable Energy" });
    }

    if (profile.energyConsumption && profile.energyConsumption < 1000) {
      alignedActivities.push({ id: 2, name: "Energy Efficiency" });
    }

    if (
      profile.sustainableRevenueRatio &&
      profile.sustainableRevenueRatio > 30
    ) {
      alignedActivities.push({ id: 3, name: "Sustainable Transport" });
    }

    return alignedActivities;
  }

  private validateSectors(profile: CompanyProfile, taxonomy: any): string[] {
    // Validar sectores basados en la industria de la empresa
    const alignedSectors: string[] = [];

    if (profile.industry) {
      const industry = profile.industry.toLowerCase();

      if (industry.includes("energy") || industry.includes("renewable")) {
        alignedSectors.push("Energy");
      }

      if (industry.includes("transport") || industry.includes("mobility")) {
        alignedSectors.push("Transport");
      }
    }

    return alignedSectors;
  }

  private identifyMissingRequirements(
    profile: CompanyProfile,
    taxonomy: any
  ): string[] {
    const missing: string[] = [];

    // Verificar requisitos básicos
    if (!profile.carbonFootprint) {
      missing.push("Carbon footprint measurement");
    }

    if (!profile.energyConsumption) {
      missing.push("Energy consumption data");
    }

    if (!profile.sustainableRevenueRatio) {
      missing.push("Sustainable revenue ratio");
    }

    if (
      !profile.greenFinancingInstruments ||
      profile.greenFinancingInstruments.length === 0
    ) {
      missing.push("Green financing instruments");
    }

    return missing;
  }

  private generateRecommendations(
    profile: CompanyProfile,
    taxonomy: any,
    missingRequirements: string[]
  ): string[] {
    const recommendations: string[] = [];

    if (missingRequirements.includes("Carbon footprint measurement")) {
      recommendations.push(
        "Implement carbon footprint measurement and reporting"
      );
    }

    if (missingRequirements.includes("Energy consumption data")) {
      recommendations.push("Track and report energy consumption metrics");
    }

    if (missingRequirements.includes("Sustainable revenue ratio")) {
      recommendations.push("Calculate and report sustainable revenue ratio");
    }

    if (missingRequirements.includes("Green financing instruments")) {
      recommendations.push(
        "Explore green financing options (green bonds, sustainability-linked loans)"
      );
    }

    // Recomendaciones específicas por métricas
    if (
      profile.renewableEnergyPercentage &&
      profile.renewableEnergyPercentage < 30
    ) {
      recommendations.push("Increase renewable energy usage to at least 30%");
    }

    if (
      profile.sustainableRevenueRatio &&
      profile.sustainableRevenueRatio < 50
    ) {
      recommendations.push(
        "Increase sustainable revenue ratio to at least 50%"
      );
    }

    return recommendations;
  }

  private createEmptyValidationResult(
    country: string,
    source: TaxonomySource
  ): TaxonomyValidationResult {
    return {
      country,
      source,
      alignmentPercentage: 0,
      alignedActivities: 0,
      totalActivities: 0,
      alignedSectors: [],
      missingRequirements: ["Taxonomy not available for this country"],
      recommendations: [
        "Contact support to enable taxonomy validation for this country",
      ],
      lastValidated: new Date(),
      isValid: false,
    };
  }

  private async updateProfileAlignmentMetrics(
    profile: CompanyProfile,
    validationResults: TaxonomyValidationResult[]
  ): Promise<void> {
    // Calcular alineación promedio
    const validResults = validationResults.filter((r) => r.isValid);
    const averageAlignment =
      validResults.length > 0
        ? validResults.reduce((sum, r) => sum + r.alignmentPercentage, 0) /
          validResults.length
        : 0;

    // Actualizar perfil
    profile.taxonomyAlignmentPercentage =
      Math.round(averageAlignment * 100) / 100;

    // Actualizar datos de taxonomía multi-país
    profile.taxonomyData = validationResults.map((result) => ({
      country: result.country,
      alignmentPercentage: result.alignmentPercentage,
      alignedActivities: result.alignedActivities,
      totalActivities: result.totalActivities,
      lastValidated: result.lastValidated,
      isValid: result.isValid,
    }));

    await this.companyProfileRepository.save(profile);
  }

  private calculateReportingCompliance(profile: CompanyProfile): number {
    let complianceScore = 0;
    let totalChecks = 0;

    // Verificar reportes ESG
    if (profile.hasEsgReport) {
      complianceScore += 25;
    }
    totalChecks++;

    // Verificar disclosure de carbono
    if (profile.hasCarbonDisclosure) {
      complianceScore += 25;
    }
    totalChecks++;

    // Verificar auditoría de sostenibilidad
    if (profile.hasSustainabilityAudit) {
      complianceScore += 25;
    }
    totalChecks++;

    // Verificar frameworks de reporting
    if (profile.reportingFrameworks && profile.reportingFrameworks.length > 0) {
      complianceScore += 25;
    }
    totalChecks++;

    return totalChecks > 0 ? complianceScore / totalChecks : 0;
  }

  private calculateOverallScore(
    metrics: Omit<GreenFinanceMetrics, "overallScore">
  ): number {
    const weights = {
      taxonomyAlignment: 0.25,
      sustainableRevenueRatio: 0.2,
      greenFinancingRatio: 0.2,
      esgRiskScore: 0.15,
      climateRiskScore: 0.1,
      reportingCompliance: 0.1,
    };

    // Normalizar scores (convertir a escala 0-100)
    const normalizedEsgRisk = Math.max(0, 100 - metrics.esgRiskScore);
    const normalizedClimateRisk = Math.max(0, 100 - metrics.climateRiskScore);

    return (
      metrics.taxonomyAlignment * weights.taxonomyAlignment +
      metrics.sustainableRevenueRatio * weights.sustainableRevenueRatio +
      metrics.greenFinancingRatio * weights.greenFinancingRatio +
      normalizedEsgRisk * weights.esgRiskScore +
      normalizedClimateRisk * weights.climateRiskScore +
      metrics.reportingCompliance * weights.reportingCompliance
    );
  }

  private async validateFramework(
    profile: CompanyProfile,
    framework: string
  ): Promise<ReportingFrameworkValidation> {
    const requirements = this.getFrameworkRequirements(framework);
    const missingRequirements: string[] = [];
    let complianceScore = 0;

    for (const requirement of requirements) {
      if (this.checkFrameworkRequirement(profile, requirement)) {
        complianceScore += 1;
      } else {
        missingRequirements.push(requirement);
      }
    }

    const score = (complianceScore / requirements.length) * 100;
    const complianceLevel =
      score >= 80 ? "COMPLIANT" : score >= 50 ? "PARTIAL" : "NON_COMPLIANT";

    return {
      framework,
      complianceLevel,
      score: Math.round(score * 100) / 100,
      requirements,
      missingRequirements,
      recommendations: this.generateFrameworkRecommendations(
        framework,
        missingRequirements
      ),
    };
  }

  private getFrameworkRequirements(framework: string): string[] {
    const requirements: Record<string, string[]> = {
      GRI: [
        "Environmental impact disclosure",
        "Social responsibility reporting",
        "Governance structure documentation",
        "Stakeholder engagement process",
      ],
      SASB: [
        "Industry-specific sustainability metrics",
        "Financial materiality assessment",
        "Risk and opportunity disclosure",
        "Performance tracking systems",
      ],
      TCFD: [
        "Climate-related risk assessment",
        "Scenario analysis",
        "Governance oversight",
        "Strategy integration",
        "Risk management process",
        "Metrics and targets",
      ],
    };

    return requirements[framework] || [];
  }

  private checkFrameworkRequirement(
    profile: CompanyProfile,
    requirement: string
  ): boolean {
    // Lógica simplificada para verificar requisitos
    switch (requirement) {
      case "Environmental impact disclosure":
        return !!(
          profile.carbonFootprint ||
          profile.energyConsumption ||
          profile.waterConsumption
        );
      case "Social responsibility reporting":
        return !!(profile.hasEsgReport || profile.sustainabilityNotes);
      case "Governance structure documentation":
        return !!(profile.hasEsgReport || profile.reportingFrameworks);
      case "Climate-related risk assessment":
        return !!(profile.climateRiskScore || profile.esgRiskFactors);
      case "Industry-specific sustainability metrics":
        return !!(
          profile.sustainableRevenueRatio || profile.sustainableTurnover
        );
      default:
        return false;
    }
  }

  private generateFrameworkRecommendations(
    framework: string,
    missingRequirements: string[]
  ): string[] {
    const recommendations: string[] = [];

    for (const requirement of missingRequirements) {
      switch (requirement) {
        case "Environmental impact disclosure":
          recommendations.push(
            "Implement environmental impact measurement and disclosure"
          );
          break;
        case "Climate-related risk assessment":
          recommendations.push(
            "Conduct climate-related risk assessment and scenario analysis"
          );
          break;
        case "Industry-specific sustainability metrics":
          recommendations.push(
            "Develop industry-specific sustainability metrics and KPIs"
          );
          break;
        default:
          recommendations.push(`Implement ${requirement.toLowerCase()}`);
      }
    }

    return recommendations;
  }

  private calculateEnvironmentalScore(profile: CompanyProfile): number {
    let score = 0;
    let factors = 0;

    // Carbon footprint (0-25 points)
    if (profile.carbonFootprint) {
      const carbonScore = Math.max(
        0,
        25 - (profile.carbonFootprint / 1000) * 25
      );
      score += carbonScore;
      factors++;
    }

    // Energy consumption (0-25 points)
    if (profile.energyConsumption) {
      const energyScore = Math.max(
        0,
        25 - (profile.energyConsumption / 1000) * 25
      );
      score += energyScore;
      factors++;
    }

    // Renewable energy percentage (0-25 points)
    if (profile.renewableEnergyPercentage) {
      score += (profile.renewableEnergyPercentage / 100) * 25;
      factors++;
    }

    // Sustainable revenue ratio (0-25 points)
    if (profile.sustainableRevenueRatio) {
      score += (profile.sustainableRevenueRatio / 100) * 25;
      factors++;
    }

    return factors > 0 ? score / factors : 0;
  }

  private calculateSocialScore(profile: CompanyProfile): number {
    let score = 0;
    let factors = 0;

    // ESG risk score (inverted - lower is better)
    if (profile.esgRiskScore) {
      score += Math.max(0, 100 - profile.esgRiskScore);
      factors++;
    }

    // Sustainability maturity level
    if (profile.sustainabilityMaturityLevel) {
      const maturityScores: Record<string, number> = {
        beginner: 25,
        intermediate: 50,
        advanced: 75,
        expert: 100,
      };
      score += maturityScores[profile.sustainabilityMaturityLevel] || 0;
      factors++;
    }

    // Reporting compliance
    if (profile.hasEsgReport) score += 50;
    if (profile.hasCarbonDisclosure) score += 25;
    if (profile.hasSustainabilityAudit) score += 25;
    factors += 3;

    return factors > 0 ? score / factors : 0;
  }

  private calculateGovernanceScore(profile: CompanyProfile): number {
    let score = 0;
    let factors = 0;

    // Reporting frameworks
    if (profile.reportingFrameworks && profile.reportingFrameworks.length > 0) {
      score += Math.min(100, profile.reportingFrameworks.length * 25);
      factors++;
    }

    // ESG risk factors (fewer is better)
    if (profile.esgRiskFactors) {
      const riskScore = Math.max(0, 100 - profile.esgRiskFactors.length * 10);
      score += riskScore;
      factors++;
    }

    // Audit and compliance
    if (profile.hasSustainabilityAudit) score += 50;
    if (profile.hasEsgReport) score += 50;
    factors += 2;

    return factors > 0 ? score / factors : 0;
  }
}
