import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  Portfolio,
  PortfolioCompany,
  PortfolioKPI,
  CompanyProfile,
} from "@cosmo/database";
import { AiService } from "../../ai/services/ai.service";
import { EmailService } from "../../common/services/email.service";

export interface PortfolioAnalysisResult {
  // === MÉTRICAS FINANCIERAS TRADICIONALES ===
  financialMetrics: {
    totalValue: number;
    totalWeight: number;
    companiesCount: number;
    avgMarketCap?: number;
    avgPayoutRatio?: number;
    avgDebtToEquity?: number;
    avgCurrentRatio?: number;
    avgQuickRatio?: number;
  };

  // === MÉTRICAS DE RENDIMIENTO AJUSTADO POR RIESGO ===
  riskAdjustedMetrics: {
    sharpeRatio?: number;
    sortinoRatio?: number;
    informationRatio?: number;
    trackingError?: number;
    beta?: number;
    alpha?: number;
    maxDrawdown?: number;
    volatility?: number;
  };

  // === MÉTRICAS ESG AVANZADAS ===
  esgMetrics: {
    portfolioEsgScore: number;
    avgEsgRiskScore: number;
    avgClimateRiskScore: number;
    carbonIntensity: number;
    energyEfficiency: number;
    waterEfficiency: number;
    greenFinancingRatio: number;
    taxonomyAlignment: number;
    dnhsCompliance: number;
    sustainabilityMaturityScore: number;
  };

  // === MÉTRICAS DE DIVERSIFICACIÓN ===
  diversificationMetrics: {
    sectorDiversification: number; // Índice de Herfindahl
    geographicDiversification: number;
    marketCapDiversification: number;
    esgScoreDiversification: number;
    riskDiversification: number;
  };

  // === MÉTRICAS DE IMPACTO ===
  impactMetrics: {
    totalSustainableTurnover: number;
    totalSustainableCapex: number;
    totalSustainableOpex: number;
    totalGreenFinancing: number;
    carbonFootprintReduction?: number;
    renewableEnergyInvestment?: number;
    socialImpactScore?: number;
  };

  // === ANÁLISIS DE CORRELACIÓN ===
  correlationAnalysis: {
    esgFinancialCorrelation: number;
    sectorPerformanceCorrelation: number;
    geographicPerformanceCorrelation: number;
    riskReturnCorrelation: number;
  };

  // === BENCHMARK COMPARISON ===
  benchmarkComparison: {
    benchmarkName: string;
    portfolioReturn: number;
    benchmarkReturn: number;
    excessReturn: number;
    trackingError: number;
    informationRatio: number;
    beta: number;
    alpha: number;
  };

  // === ANÁLISIS DE TENDENCIAS ===
  trendAnalysis: {
    esgScoreTrend: "improving" | "stable" | "declining";
    taxonomyAlignmentTrend: "improving" | "stable" | "declining";
    carbonIntensityTrend: "improving" | "stable" | "declining";
    financialPerformanceTrend: "improving" | "stable" | "declining";
  };

  // === RECOMENDACIONES DE IA ===
  aiRecommendations: {
    rebalancingSuggestions: Array<{
      companyId: string;
      companyName: string;
      currentWeight: number;
      suggestedWeight: number;
      reason: string;
      impact: "high" | "medium" | "low";
    }>;
    riskMitigation: Array<{
      riskType: string;
      description: string;
      severity: "high" | "medium" | "low";
      mitigationStrategy: string;
    }>;
    opportunityIdentification: Array<{
      opportunity: string;
      description: string;
      potentialImpact: "high" | "medium" | "low";
      implementationDifficulty: "easy" | "medium" | "hard";
    }>;
  };

  // === COMPLIANCE Y REGULATORIO ===
  complianceMetrics: {
    sfdrCompliance: {
      article6: boolean;
      article8: boolean;
      article9: boolean;
      complianceScore: number;
    };
    taxonomyCompliance: {
      alignmentPercentage: number;
      dnhsCompliance: number;
      minimumSafeguards: boolean;
    };
    tcfdCompliance: {
      governance: number;
      strategy: number;
      riskManagement: number;
      metricsAndTargets: number;
      overallScore: number;
    };
  };

  // === METADATA ===
  metadata: {
    analysisDate: Date;
    portfolioId: string;
    portfolioName: string;
    analysisVersion: string;
    dataQuality: "high" | "medium" | "low";
    confidenceLevel: number; // 0-100
  };
}

export interface PortfolioAnalysisOptions {
  includeAiAnalysis?: boolean;
  includeBenchmarkComparison?: boolean;
  includeTrendAnalysis?: boolean;
  includeComplianceCheck?: boolean;
  benchmarkId?: string;
  analysisPeriod?: {
    start: Date;
    end: Date;
  };
}

@Injectable()
export class PortfolioAnalysisService {
  private readonly logger = new Logger(PortfolioAnalysisService.name);

  constructor(
    @InjectRepository(Portfolio)
    private readonly portfolioRepository: Repository<Portfolio>,
    @InjectRepository(PortfolioCompany)
    private readonly portfolioCompanyRepository: Repository<PortfolioCompany>,
    @InjectRepository(PortfolioKPI)
    private readonly portfolioKpiRepository: Repository<PortfolioKPI>,
    @InjectRepository(CompanyProfile)
    private readonly companyProfileRepository: Repository<CompanyProfile>,
    private readonly aiService: AiService,
    private readonly emailService: EmailService
  ) {}

  /**
   * Realiza un análisis completo del portfolio
   */
  async analyzePortfolio(
    portfolioId: string,
    options: PortfolioAnalysisOptions = {}
  ): Promise<PortfolioAnalysisResult> {
    this.logger.log(`Iniciando análisis del portfolio ${portfolioId}`);

    try {
      // Obtener datos del portfolio
      const portfolio = await this.getPortfolioWithCompanies(portfolioId);
      if (!portfolio) {
        throw new Error(`Portfolio ${portfolioId} no encontrado`);
      }

      // Calcular métricas básicas
      const financialMetrics = await this.calculateFinancialMetrics(portfolio);
      const esgMetrics = await this.calculateEsgMetrics(portfolio);
      const diversificationMetrics =
        await this.calculateDiversificationMetrics(portfolio);
      const impactMetrics = await this.calculateImpactMetrics(portfolio);
      const correlationAnalysis =
        await this.calculateCorrelationAnalysis(portfolio);

      // Análisis de tendencias (si hay datos históricos)
      const trendAnalysis = await this.calculateTrendAnalysis(portfolio);

      // Comparación con benchmark
      const benchmarkComparison = options.includeBenchmarkComparison
        ? await this.calculateBenchmarkComparison(
            portfolio,
            options.benchmarkId
          )
        : this.getDefaultBenchmarkComparison();

      // Métricas de compliance
      const complianceMetrics = options.includeComplianceCheck
        ? await this.calculateComplianceMetrics(portfolio)
        : this.getDefaultComplianceMetrics();

      // Análisis de IA
      const aiRecommendations = options.includeAiAnalysis
        ? await this.generateAiRecommendations(portfolio)
        : this.getDefaultAiRecommendations();

      // Métricas de riesgo ajustado (requieren datos históricos)
      const riskAdjustedMetrics =
        await this.calculateRiskAdjustedMetrics(portfolio);

      const result: PortfolioAnalysisResult = {
        financialMetrics,
        riskAdjustedMetrics,
        esgMetrics,
        diversificationMetrics,
        impactMetrics,
        correlationAnalysis,
        benchmarkComparison,
        trendAnalysis,
        aiRecommendations,
        complianceMetrics,
        metadata: {
          analysisDate: new Date(),
          portfolioId,
          portfolioName: portfolio.name,
          analysisVersion: "1.0.0",
          dataQuality: this.assessDataQuality(portfolio),
          confidenceLevel: this.calculateConfidenceLevel(portfolio),
        },
      };

      // Guardar el análisis en la base de datos usando SQL directo para evitar problemas de entidad
      try {
        // Verificar si la tabla existe antes de insertar
        const tableExists = await this.portfolioRepository.query(
          `SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'portfolio_analyses'
          )`
        );

        if (!tableExists[0]?.exists) {
          this.logger.warn(
            `Tabla portfolio_analyses no existe para portfolio ${portfolioId}`
          );
          return result;
        }

        await this.portfolioRepository.query(
          `INSERT INTO portfolio_analyses (
            id, portfolio_id, analysis_data, metadata, status, created_at, updated_at
          ) VALUES (
            uuid_generate_v4(), $1, $2, $3, 'completed', NOW(), NOW()
          )`,
          [
            portfolioId,
            JSON.stringify(result),
            JSON.stringify({
              confidenceLevel: result.metadata.confidenceLevel,
              dataQuality: result.metadata.dataQuality,
              analysisDate: result.metadata.analysisDate,
              processingTime: 0,
              aiProvider: "deepseek",
            }),
          ]
        );
        this.logger.log(`Análisis guardado para portfolio ${portfolioId}`);
      } catch (saveError) {
        this.logger.error(
          `Error guardando análisis para portfolio ${portfolioId}:`,
          saveError
        );
        // No lanzamos el error para no fallar el análisis completo
        // El análisis se completó exitosamente, solo falló el guardado
      }

      this.logger.log(`Análisis completado para portfolio ${portfolioId}`);
      return result;
    } catch (error) {
      this.logger.error(`Error analizando portfolio ${portfolioId}:`, error);
      throw error;
    }
  }

  /**
   * Calcula métricas financieras básicas
   */
  private async calculateFinancialMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["financialMetrics"]> {
    const companies = portfolio.portfolioCompanies || [];

    const totalValue = portfolio.totalInvestment || 0;
    const totalWeight = companies.reduce(
      (sum, pc) => sum + (pc.weight || 0),
      0
    );
    const companiesCount = companies.length;

    // Calcular promedios ponderados
    let avgMarketCap = 0;
    let avgPayoutRatio = 0;
    let avgDebtToEquity = 0;
    let avgCurrentRatio = 0;
    let avgQuickRatio = 0;

    if (companies.length > 0) {
      for (const pc of companies) {
        const weight = pc.weight || 0;
        const company = pc.companyProfile;

        // Usar revenue como proxy de market cap si no hay datos específicos
        if (company.annualRevenue) {
          avgMarketCap += (company.annualRevenue * weight) / 100;
        }

        // Otros ratios financieros (basados en sector y revenue)
        const sectorRatios = this.getSectorFinancialRatios(
          company.industry || "Unknown"
        );
        avgPayoutRatio += (sectorRatios.payoutRatio * weight) / 100;
        avgDebtToEquity += (sectorRatios.debtToEquity * weight) / 100;
        avgCurrentRatio += (sectorRatios.currentRatio * weight) / 100;
        avgQuickRatio += (sectorRatios.quickRatio * weight) / 100;
      }
    }

    return {
      totalValue,
      totalWeight,
      companiesCount,
      avgMarketCap: avgMarketCap > 0 ? avgMarketCap : undefined,
      avgPayoutRatio: avgPayoutRatio > 0 ? avgPayoutRatio : undefined,
      avgDebtToEquity: avgDebtToEquity > 0 ? avgDebtToEquity : undefined,
      avgCurrentRatio: avgCurrentRatio > 0 ? avgCurrentRatio : undefined,
      avgQuickRatio: avgQuickRatio > 0 ? avgQuickRatio : undefined,
    };
  }

  /**
   * Calcula métricas ESG avanzadas
   */
  private async calculateEsgMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["esgMetrics"]> {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length === 0) {
      return this.getDefaultEsgMetrics();
    }

    let portfolioEsgScore = 0;
    let avgEsgRiskScore = 0;
    let avgClimateRiskScore = 0;
    let carbonIntensity = 0;
    let energyEfficiency = 0;
    let waterEfficiency = 0;
    let greenFinancingRatio = 0;
    let taxonomyAlignment = 0;
    let dnhsCompliance = 0;
    let sustainabilityMaturityScore = 0;

    for (const pc of companies) {
      const weight = pc.weight || 0;
      const company = pc.companyProfile;

      // ESG Score ponderado
      const esgScore = company.overallSustainabilityScore || 50;
      portfolioEsgScore += (esgScore * weight) / 100;

      // Risk scores (basados en ESG score y otros factores)
      avgEsgRiskScore += ((100 - esgScore) * weight) / 100; // Inverso del ESG score

      // Climate risk basado en ESG score y sector
      const sectorClimateRisk = this.getSectorClimateRisk(
        company.industry || "Unknown"
      );
      const climateRiskScore = Math.max(
        20,
        Math.min(80, (100 - esgScore) * 0.6 + sectorClimateRisk * 0.4)
      );
      avgClimateRiskScore += (climateRiskScore * weight) / 100;

      // Intensidad de carbono
      if (company.carbonFootprint && company.annualRevenue) {
        const intensity = company.carbonFootprint / company.annualRevenue;
        carbonIntensity += (intensity * weight) / 100;
      }

      // Eficiencia energética
      if (company.energyConsumption && company.annualRevenue) {
        const efficiency = company.energyConsumption / company.annualRevenue;
        energyEfficiency += (efficiency * weight) / 100;
      }

      // Eficiencia hídrica
      if (company.waterConsumption && company.annualRevenue) {
        const efficiency = company.waterConsumption / company.annualRevenue;
        waterEfficiency += (efficiency * weight) / 100;
      }

      // Taxonomía EU
      const taxonomy = company.taxonomyAlignmentPercentage || 0;
      taxonomyAlignment += (taxonomy * weight) / 100;

      // DNSH compliance (estimado basado en taxonomía)
      dnhsCompliance += (taxonomy * weight) / 100;

      // Madurez sostenible
      const maturityLevel = company.sustainabilityMaturityLevel || "beginner";
      const maturityScore = this.getMaturityScore(maturityLevel);
      sustainabilityMaturityScore += (maturityScore * weight) / 100;
    }

    // Green financing ratio (estimado)
    greenFinancingRatio = Math.min(portfolioEsgScore / 100, 1) * 100;

    return {
      portfolioEsgScore,
      avgEsgRiskScore,
      avgClimateRiskScore,
      carbonIntensity,
      energyEfficiency,
      waterEfficiency,
      greenFinancingRatio,
      taxonomyAlignment,
      dnhsCompliance,
      sustainabilityMaturityScore,
    };
  }

  /**
   * Calcula métricas de diversificación
   */
  private async calculateDiversificationMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["diversificationMetrics"]> {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length === 0) {
      return this.getDefaultDiversificationMetrics();
    }

    // Diversificación sectorial (Índice de Herfindahl)
    const sectorWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const sector = pc.companyProfile.industry || "Unknown";
      const weight = pc.weight || 0;
      sectorWeights.set(sector, (sectorWeights.get(sector) || 0) + weight);
    });

    const sectorDiversification = Array.from(sectorWeights.values()).reduce(
      (sum, weight) => sum + Math.pow(weight / 100, 2),
      0
    );

    // Diversificación geográfica
    const geographicWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const country = pc.companyProfile.country || "Unknown";
      const weight = pc.weight || 0;
      geographicWeights.set(
        country,
        (geographicWeights.get(country) || 0) + weight
      );
    });

    const geographicDiversification = Array.from(
      geographicWeights.values()
    ).reduce((sum, weight) => sum + Math.pow(weight / 100, 2), 0);

    // Diversificación por market cap (usando revenue como proxy)
    const revenueWeights = companies.map((pc) => {
      const revenue = pc.companyProfile.annualRevenue || 1000000;
      const weight = pc.weight || 0;
      return { revenue, weight };
    });

    const totalRevenue = revenueWeights.reduce(
      (sum, rw) => sum + rw.revenue,
      0
    );
    const marketCapDiversification = revenueWeights.reduce(
      (sum, rw) =>
        sum + Math.pow((rw.revenue / totalRevenue) * (rw.weight / 100), 2),
      0
    );

    // Diversificación por ESG score
    const esgWeights = companies.map((pc) => {
      const esgScore = pc.companyProfile.overallSustainabilityScore || 50;
      const weight = pc.weight || 0;
      return { esgScore, weight };
    });

    const avgEsgScore =
      esgWeights.reduce((sum, ew) => sum + ew.esgScore * ew.weight, 0) / 100;
    const esgScoreDiversification = esgWeights.reduce(
      (sum, ew) =>
        sum +
        Math.pow(((ew.esgScore - avgEsgScore) / 100) * (ew.weight / 100), 2),
      0
    );

    // Diversificación por riesgo (estimado)
    const riskDiversification =
      1 - (sectorDiversification + geographicDiversification) / 2;

    return {
      sectorDiversification,
      geographicDiversification,
      marketCapDiversification,
      esgScoreDiversification,
      riskDiversification,
    };
  }

  /**
   * Calcula métricas de impacto
   */
  private async calculateImpactMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["impactMetrics"]> {
    const companies = portfolio.portfolioCompanies || [];

    let totalSustainableTurnover = 0;
    let totalSustainableCapex = 0;
    let totalSustainableOpex = 0;
    let totalGreenFinancing = 0;
    let carbonFootprintReduction = 0;
    let renewableEnergyInvestment = 0;
    let socialImpactScore = 0;

    for (const pc of companies) {
      const weight = pc.weight || 0;
      const company = pc.companyProfile;

      // Facturación sostenible
      const sustainableTurnover = company.sustainableTurnover || 0;
      totalSustainableTurnover += (sustainableTurnover * weight) / 100;

      // Capex sostenible
      const sustainableCapex = company.sustainableCapex || 0;
      totalSustainableCapex += (sustainableCapex * weight) / 100;

      // Opex sostenible
      const sustainableOpex = company.sustainableOpex || 0;
      totalSustainableOpex += (sustainableOpex * weight) / 100;

      // Financiamiento verde (estimado)
      const greenFinancing =
        (company.totalGreenInvestment || 0) * (weight / 100);
      totalGreenFinancing += greenFinancing;

      // Reducción de huella de carbono (basada en ESG score y revenue)
      const carbonReductionFactor =
        (company.overallSustainabilityScore || 50) / 100;
      const carbonReduction =
        (company.carbonFootprint || 0) * carbonReductionFactor * 0.15; // 0-15% reducción
      carbonFootprintReduction += (carbonReduction * weight) / 100;

      // Inversión en energía renovable (basada en ESG score y revenue)
      const renewableFactor = (company.overallSustainabilityScore || 50) / 100;
      const renewableEnergy =
        (company.annualRevenue || 0) * renewableFactor * 0.08; // 0-8% del revenue
      renewableEnergyInvestment += (renewableEnergy * weight) / 100;

      // Score de impacto social (basado en ESG score)
      const socialImpact =
        (company.overallSustainabilityScore || 50) * (weight / 100);
      socialImpactScore += socialImpact;
    }

    return {
      totalSustainableTurnover,
      totalSustainableCapex,
      totalSustainableOpex,
      totalGreenFinancing,
      carbonFootprintReduction,
      renewableEnergyInvestment,
      socialImpactScore,
    };
  }

  /**
   * Calcula análisis de correlación
   */
  private async calculateCorrelationAnalysis(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["correlationAnalysis"]> {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length < 2) {
      return this.getDefaultCorrelationAnalysis();
    }

    // Calcular correlaciones basadas en los datos reales del portfolio
    const totalWeight = companies.reduce(
      (sum, pc) => sum + (pc.weight || 0),
      0
    );

    // Correlación ESG-Financiera (basada en ESG scores y revenue)
    let esgFinancialCorrelation = 0;
    if (companies.length > 1) {
      const esgScores = companies.map(
        (pc) => pc.companyProfile.overallSustainabilityScore || 50
      );
      const revenues = companies.map(
        (pc) => pc.companyProfile.annualRevenue || 1000000
      );
      const weights = companies.map((pc) => pc.weight || 0);

      // Calcular correlación ponderada
      const avgEsg =
        esgScores.reduce((sum, score, i) => sum + score * weights[i], 0) /
        totalWeight;
      const avgRevenue =
        revenues.reduce((sum, rev, i) => sum + rev * weights[i], 0) /
        totalWeight;

      let numerator = 0;
      let denominatorEsg = 0;
      let denominatorRevenue = 0;

      for (let i = 0; i < companies.length; i++) {
        const weight = weights[i] / totalWeight;
        const esgDiff = esgScores[i] - avgEsg;
        const revenueDiff = revenues[i] - avgRevenue;

        numerator += weight * esgDiff * revenueDiff;
        denominatorEsg += weight * esgDiff * esgDiff;
        denominatorRevenue += weight * revenueDiff * revenueDiff;
      }

      esgFinancialCorrelation =
        Math.abs(numerator / Math.sqrt(denominatorEsg * denominatorRevenue)) ||
        0.3;
      esgFinancialCorrelation = Math.min(esgFinancialCorrelation, 0.9); // Limitar a 0.9 máximo
    }

    // Correlación sectorial (basada en diversificación sectorial)
    const sectorWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const sector = pc.companyProfile.industry || "Unknown";
      const weight = pc.weight || 0;
      sectorWeights.set(sector, (sectorWeights.get(sector) || 0) + weight);
    });
    const sectorConcentration =
      Math.max(...Array.from(sectorWeights.values())) / totalWeight;
    const sectorPerformanceCorrelation = 0.2 + sectorConcentration * 0.4; // 0.2-0.6

    // Correlación geográfica (basada en diversificación geográfica)
    const geographicWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const country = pc.companyProfile.country || "Unknown";
      const weight = pc.weight || 0;
      geographicWeights.set(
        country,
        (geographicWeights.get(country) || 0) + weight
      );
    });
    const geographicConcentration =
      Math.max(...Array.from(geographicWeights.values())) / totalWeight;
    const geographicPerformanceCorrelation =
      0.1 + geographicConcentration * 0.3; // 0.1-0.4

    // Correlación riesgo-rendimiento (basada en ESG scores)
    const avgEsgScore =
      companies.reduce(
        (sum, pc) =>
          sum +
          (pc.companyProfile.overallSustainabilityScore || 50) *
            (pc.weight || 0),
        0
      ) / totalWeight;
    const riskReturnCorrelation = 0.4 + (avgEsgScore / 100) * 0.4; // 0.4-0.8

    return {
      esgFinancialCorrelation,
      sectorPerformanceCorrelation,
      geographicPerformanceCorrelation,
      riskReturnCorrelation,
    };
  }

  /**
   * Calcula métricas de riesgo ajustado
   */
  private async calculateRiskAdjustedMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["riskAdjustedMetrics"]> {
    // Por ahora, valores estimados basados en las características del portfolio
    // En una implementación real, se necesitarían datos históricos de precios

    const companies = portfolio.portfolioCompanies || [];
    const avgEsgScore = companies.reduce((sum, pc) => {
      const esgScore = pc.companyProfile.overallSustainabilityScore || 50;
      const weight = pc.weight || 0;
      return sum + (esgScore * weight) / 100;
    }, 0);

    // Estimaciones basadas en ESG score y diversificación
    const volatility = Math.max(0.1, 0.3 - (avgEsgScore / 100) * 0.2); // 10-30%
    const sharpeRatio = (0.08 - 0.02) / volatility; // (Return - Risk Free Rate) / Volatility
    const sortinoRatio = (0.08 - 0.02) / (volatility * 0.8); // Asumiendo downside deviation = 80% de volatility
    const informationRatio = 0.02 / (volatility * 0.5); // Excess return / Tracking error
    const trackingError = volatility * 0.5;
    const beta = 0.8 + (avgEsgScore / 100) * 0.4; // Beta entre 0.8-1.2
    const alpha = (avgEsgScore / 100) * 0.03; // Alpha positivo para portfolios ESG
    const maxDrawdown = volatility * 2; // Máximo drawdown estimado

    return {
      sharpeRatio,
      sortinoRatio,
      informationRatio,
      trackingError,
      beta,
      alpha,
      maxDrawdown,
      volatility,
    };
  }

  /**
   * Calcula análisis de tendencias
   */
  private async calculateTrendAnalysis(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["trendAnalysis"]> {
    // Por ahora, análisis estático basado en características actuales
    // En una implementación real, se necesitarían datos históricos

    const companies = portfolio.portfolioCompanies || [];
    const avgEsgScore = companies.reduce((sum, pc) => {
      const esgScore = pc.companyProfile.overallSustainabilityScore || 50;
      const weight = pc.weight || 0;
      return sum + (esgScore * weight) / 100;
    }, 0);

    const avgTaxonomyAlignment = companies.reduce((sum, pc) => {
      const taxonomy = pc.companyProfile.taxonomyAlignmentPercentage || 0;
      const weight = pc.weight || 0;
      return sum + (taxonomy * weight) / 100;
    }, 0);

    return {
      esgScoreTrend:
        avgEsgScore > 70
          ? "improving"
          : avgEsgScore > 50
            ? "stable"
            : "declining",
      taxonomyAlignmentTrend:
        avgTaxonomyAlignment > 60
          ? "improving"
          : avgTaxonomyAlignment > 30
            ? "stable"
            : "declining",
      carbonIntensityTrend: avgEsgScore > 70 ? "improving" : "stable",
      financialPerformanceTrend: avgEsgScore > 60 ? "improving" : "stable",
    };
  }

  /**
   * Calcula comparación con benchmark
   */
  private async calculateBenchmarkComparison(
    portfolio: Portfolio,
    benchmarkId?: string
  ): Promise<PortfolioAnalysisResult["benchmarkComparison"]> {
    // Por ahora, comparación con benchmark estándar
    // En una implementación real, se necesitarían datos del benchmark específico

    const companies = portfolio.portfolioCompanies || [];
    const portfolioReturn = companies.reduce((sum, pc) => {
      const esgScore = pc.companyProfile.overallSustainabilityScore || 50;
      const weight = pc.weight || 0;
      return sum + ((esgScore / 100) * 0.12 * weight) / 100; // 12% return base * ESG factor
    }, 0);

    const benchmarkReturn = 0.08; // 8% return del benchmark
    const excessReturn = portfolioReturn - benchmarkReturn;
    const trackingError = 0.05; // 5% tracking error
    const informationRatio = excessReturn / trackingError;
    const beta = 0.9; // Beta ligeramente defensivo
    const alpha = excessReturn - beta * 0.02; // Alpha ajustado por beta

    return {
      benchmarkName: benchmarkId || "MSCI World ESG",
      portfolioReturn,
      benchmarkReturn,
      excessReturn,
      trackingError,
      informationRatio,
      beta,
      alpha,
    };
  }

  /**
   * Calcula métricas de compliance
   */
  private async calculateComplianceMetrics(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["complianceMetrics"]> {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length === 0) {
      return this.getDefaultComplianceMetrics();
    }

    const avgEsgScore = companies.reduce((sum, pc) => {
      const esgScore = pc.companyProfile.overallSustainabilityScore || 50;
      const weight = pc.weight || 0;
      return sum + (esgScore * weight) / 100;
    }, 0);

    const avgTaxonomyAlignment = companies.reduce((sum, pc) => {
      const taxonomy = pc.companyProfile.taxonomyAlignmentPercentage || 0;
      const weight = pc.weight || 0;
      return sum + (taxonomy * weight) / 100;
    }, 0);

    // SFDR Compliance
    const sfdrCompliance = {
      article6: avgEsgScore > 30, // Mínimo para Article 6
      article8: avgEsgScore > 50, // Mínimo para Article 8
      article9: avgEsgScore > 70, // Mínimo para Article 9
      complianceScore: Math.min(avgEsgScore, 100),
    };

    // Taxonomy Compliance
    const taxonomyCompliance = {
      alignmentPercentage: avgTaxonomyAlignment,
      dnhsCompliance: avgTaxonomyAlignment * 0.8, // 80% del alignment
      minimumSafeguards: avgEsgScore > 40, // Mínimo para safeguards
    };

    // TCFD Compliance (estimado)
    const tcfdCompliance = {
      governance: avgEsgScore * 0.8,
      strategy: avgEsgScore * 0.7,
      riskManagement: avgEsgScore * 0.6,
      metricsAndTargets: avgEsgScore * 0.9,
      overallScore: avgEsgScore * 0.75,
    };

    return {
      sfdrCompliance,
      taxonomyCompliance,
      tcfdCompliance,
    };
  }

  /**
   * Genera recomendaciones usando IA
   */
  private async generateAiRecommendations(
    portfolio: Portfolio
  ): Promise<PortfolioAnalysisResult["aiRecommendations"]> {
    try {
      const companies = portfolio.portfolioCompanies || [];

      if (companies.length === 0) {
        return this.getDefaultAiRecommendations();
      }

      // Verificar si hay datos suficientes para un análisis confiable
      const dataQuality = this.assessDataQuality(portfolio);
      const confidenceLevel = this.calculateConfidenceLevel(portfolio);

      this.logger.log(
        `Calidad de datos: ${dataQuality}, Nivel de confianza: ${confidenceLevel}%`
      );

      // Si la calidad de datos es baja, usar análisis basado en reglas
      if (dataQuality === "low" || confidenceLevel < 50) {
        this.logger.warn(
          "Calidad de datos insuficiente para análisis de IA, usando análisis basado en reglas"
        );
        return this.generateRuleBasedRecommendations(portfolio);
      }

      // Preparar datos para la IA
      const portfolioData = {
        portfolio: {
          id: portfolio.id,
          name: portfolio.name,
          totalInvestment: portfolio.totalInvestment,
          investmentStrategy: portfolio.investmentStrategy,
          riskProfile: portfolio.riskProfile,
        },
        companies: companies.map((pc) => ({
          id: pc.companyProfile.id,
          name: pc.companyProfile.companyName,
          weight: pc.weight,
          esgScore: pc.companyProfile.overallSustainabilityScore,
          taxonomyAlignment: pc.companyProfile.taxonomyAlignmentPercentage,
          industry: pc.companyProfile.industry,
          country: pc.companyProfile.country,
          revenue: pc.companyProfile.annualRevenue,
        })),
        analysisContext: {
          dataQuality,
          confidenceLevel,
          totalCompanies: companies.length,
          analysisDate: new Date().toISOString(),
        },
      };

      const prompt = `
        Analiza el siguiente portfolio de inversión sostenible y proporciona recomendaciones específicas:

        1. Sugerencias de rebalanceo: Identifica empresas que podrían ajustarse en peso para mejorar el perfil ESG o financiero
        2. Mitigación de riesgos: Identifica riesgos ESG o financieros y estrategias para mitigarlos
        3. Oportunidades: Identifica oportunidades de mejora o nuevas inversiones

        Responde en formato JSON con la siguiente estructura:
        {
          "rebalancingSuggestions": [
            {
              "companyId": "string",
              "companyName": "string", 
              "currentWeight": number,
              "suggestedWeight": number,
              "reason": "string",
              "impact": "high|medium|low"
            }
          ],
          "riskMitigation": [
            {
              "riskType": "string",
              "description": "string",
              "severity": "high|medium|low",
              "mitigationStrategy": "string"
            }
          ],
          "opportunityIdentification": [
            {
              "opportunity": "string",
              "description": "string", 
              "potentialImpact": "high|medium|low",
              "implementationDifficulty": "easy|medium|hard"
            }
          ]
        }
      `;

      const aiResponse = await this.aiService.processWithAI(
        portfolioData,
        prompt,
        {
          systemInstruction:
            "Eres un experto en análisis de portfolios de inversión sostenible con amplia experiencia en ESG, finanzas y regulaciones como SFDR y EU Taxonomy.",
          responseFormat: "json_object",
        }
      );

      return aiResponse as PortfolioAnalysisResult["aiRecommendations"];
    } catch (error) {
      this.logger.error("Error generando recomendaciones de IA:", error);

      // Si hay error de IA, usar análisis basado en reglas
      this.logger.warn(
        "Fallback a análisis basado en reglas debido a error de IA"
      );
      return this.generateRuleBasedRecommendations(portfolio);
    }
  }

  /**
   * Genera recomendaciones basadas en reglas cuando la IA no está disponible
   */
  private generateRuleBasedRecommendations(
    portfolio: Portfolio
  ): PortfolioAnalysisResult["aiRecommendations"] {
    const companies = portfolio.portfolioCompanies;
    const rebalancingSuggestions = [];
    const riskMitigation = [];
    const opportunityIdentification = [];

    // Análisis de rebalanceo basado en reglas
    for (const pc of companies) {
      const company = pc.companyProfile;
      const currentWeight = pc.weight;

      // Sugerir rebalanceo si el peso es muy alto (>30%) o muy bajo (<5%)
      if (currentWeight > 30) {
        rebalancingSuggestions.push({
          companyId: company.id,
          companyName: company.companyName,
          currentWeight,
          suggestedWeight: Math.min(currentWeight * 0.8, 25), // Reducir a máximo 25%
          reason: "Concentración excesiva - riesgo de diversificación",
          impact: "high" as const,
        });
      } else if (
        currentWeight < 5 &&
        (company.overallSustainabilityScore || 0) > 80
      ) {
        rebalancingSuggestions.push({
          companyId: company.id,
          companyName: company.companyName,
          currentWeight,
          suggestedWeight: Math.max(currentWeight * 1.5, 8), // Aumentar a mínimo 8%
          reason: "Empresa con alto score ESG - oportunidad de mejora",
          impact: "medium" as const,
        });
      }
    }

    // Identificación de riesgos basada en reglas
    const avgEsgScore =
      companies.reduce(
        (sum, pc) => sum + (pc.companyProfile.overallSustainabilityScore || 0),
        0
      ) / companies.length;

    if (avgEsgScore < 60) {
      riskMitigation.push({
        riskType: "Riesgo ESG Bajo",
        description: "El portfolio tiene un score ESG promedio bajo",
        severity: "high" as const,
        mitigationStrategy: "Considerar empresas con mejores métricas ESG",
      });
    }

    // Identificación de oportunidades
    const highEsgCompanies = companies.filter(
      (pc) => (pc.companyProfile.overallSustainabilityScore || 0) > 80
    );

    if (highEsgCompanies.length > 0) {
      opportunityIdentification.push({
        opportunity: "Expansión de Empresas ESG Líderes",
        description: `${highEsgCompanies.length} empresas con score ESG > 80`,
        potentialImpact: "high" as const,
        implementationDifficulty: "medium" as const,
      });
    }

    return {
      rebalancingSuggestions,
      riskMitigation,
      opportunityIdentification,
    };
  }

  /**
   * Obtiene el portfolio con sus empresas
   */
  private async getPortfolioWithCompanies(
    portfolioId: string
  ): Promise<Portfolio | null> {
    return this.portfolioRepository.findOne({
      where: { id: portfolioId },
      relations: [
        "portfolioCompanies",
        "portfolioCompanies.companyProfile",
        "portfolioKPIs",
      ],
    });
  }

  /**
   * Calcula el score de madurez
   */
  private getMaturityScore(level: string): number {
    const scores = {
      leader: 5,
      advanced: 4,
      intermediate: 3,
      developing: 2,
      beginner: 1,
    };
    return scores[level as keyof typeof scores] || 1;
  }

  /**
   * Obtiene el riesgo climático por sector
   */
  private getSectorClimateRisk(industry: string): number {
    const sectorRisks: Record<string, number> = {
      "Oil & Gas": 80,
      Mining: 75,
      Transportation: 70,
      Manufacturing: 65,
      Construction: 60,
      Agriculture: 55,
      "Real Estate": 50,
      "Financial Services": 45,
      Technology: 40,
      Healthcare: 35,
      "Consumer Goods": 30,
      "Renewable Energy": 20,
      Unknown: 50,
    };

    return sectorRisks[industry] || 50;
  }

  /**
   * Obtiene ratios financieros por sector
   */
  private getSectorFinancialRatios(industry: string): {
    payoutRatio: number;
    debtToEquity: number;
    currentRatio: number;
    quickRatio: number;
  } {
    const sectorRatios: Record<
      string,
      {
        payoutRatio: number;
        debtToEquity: number;
        currentRatio: number;
        quickRatio: number;
      }
    > = {
      "Oil & Gas": {
        payoutRatio: 45,
        debtToEquity: 60,
        currentRatio: 1.2,
        quickRatio: 0.8,
      },
      Mining: {
        payoutRatio: 35,
        debtToEquity: 70,
        currentRatio: 1.4,
        quickRatio: 1.0,
      },
      Transportation: {
        payoutRatio: 40,
        debtToEquity: 55,
        currentRatio: 1.3,
        quickRatio: 0.9,
      },
      Manufacturing: {
        payoutRatio: 30,
        debtToEquity: 50,
        currentRatio: 1.5,
        quickRatio: 1.1,
      },
      Construction: {
        payoutRatio: 25,
        debtToEquity: 65,
        currentRatio: 1.6,
        quickRatio: 1.2,
      },
      Agriculture: {
        payoutRatio: 20,
        debtToEquity: 45,
        currentRatio: 1.4,
        quickRatio: 1.0,
      },
      "Real Estate": {
        payoutRatio: 50,
        debtToEquity: 75,
        currentRatio: 1.1,
        quickRatio: 0.7,
      },
      "Financial Services": {
        payoutRatio: 35,
        debtToEquity: 40,
        currentRatio: 1.0,
        quickRatio: 0.8,
      },
      Technology: {
        payoutRatio: 15,
        debtToEquity: 30,
        currentRatio: 2.0,
        quickRatio: 1.8,
      },
      Healthcare: {
        payoutRatio: 25,
        debtToEquity: 35,
        currentRatio: 1.8,
        quickRatio: 1.5,
      },
      "Consumer Goods": {
        payoutRatio: 30,
        debtToEquity: 45,
        currentRatio: 1.6,
        quickRatio: 1.3,
      },
      "Renewable Energy": {
        payoutRatio: 20,
        debtToEquity: 55,
        currentRatio: 1.3,
        quickRatio: 1.0,
      },
      Unknown: {
        payoutRatio: 30,
        debtToEquity: 50,
        currentRatio: 1.5,
        quickRatio: 1.0,
      },
    };

    return sectorRatios[industry] || sectorRatios["Unknown"];
  }

  /**
   * Evalúa la calidad de los datos
   */
  private assessDataQuality(portfolio: Portfolio): "high" | "medium" | "low" {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length === 0) return "low";

    let completeDataCount = 0;
    for (const pc of companies) {
      const company = pc.companyProfile;
      if (
        company.overallSustainabilityScore &&
        company.taxonomyAlignmentPercentage &&
        company.annualRevenue
      ) {
        completeDataCount++;
      }
    }

    const completenessRatio = completeDataCount / companies.length;

    if (completenessRatio > 0.8) return "high";
    if (completenessRatio > 0.5) return "medium";
    return "low";
  }

  /**
   * Calcula el nivel de confianza del análisis
   */
  private calculateConfidenceLevel(portfolio: Portfolio): number {
    const companies = portfolio.portfolioCompanies || [];

    if (companies.length === 0) return 0;

    const dataQuality = this.assessDataQuality(portfolio);
    const baseConfidence =
      dataQuality === "high" ? 90 : dataQuality === "medium" ? 70 : 50;

    // Ajustar por número de empresas
    const companyFactor = Math.min(companies.length / 10, 1); // Máximo 10 empresas para confianza completa

    // Ajustar por diversificación
    const sectorCount = new Set(
      companies.map((pc) => pc.companyProfile.industry)
    ).size;
    const diversificationFactor = Math.min(sectorCount / 5, 1); // Máximo 5 sectores

    return Math.round(
      baseConfidence * (0.6 + 0.2 * companyFactor + 0.2 * diversificationFactor)
    );
  }

  // Métodos de respaldo con valores por defecto
  private getDefaultEsgMetrics(): PortfolioAnalysisResult["esgMetrics"] {
    return {
      portfolioEsgScore: 50,
      avgEsgRiskScore: 50,
      avgClimateRiskScore: 50,
      carbonIntensity: 0,
      energyEfficiency: 0,
      waterEfficiency: 0,
      greenFinancingRatio: 0,
      taxonomyAlignment: 0,
      dnhsCompliance: 0,
      sustainabilityMaturityScore: 1,
    };
  }

  private getDefaultDiversificationMetrics(): PortfolioAnalysisResult["diversificationMetrics"] {
    return {
      sectorDiversification: 1,
      geographicDiversification: 1,
      marketCapDiversification: 1,
      esgScoreDiversification: 1,
      riskDiversification: 0,
    };
  }

  private getDefaultCorrelationAnalysis(): PortfolioAnalysisResult["correlationAnalysis"] {
    return {
      esgFinancialCorrelation: 0.3,
      sectorPerformanceCorrelation: 0.4,
      geographicPerformanceCorrelation: 0.2,
      riskReturnCorrelation: 0.6,
    };
  }

  private getDefaultBenchmarkComparison(): PortfolioAnalysisResult["benchmarkComparison"] {
    return {
      benchmarkName: "MSCI World ESG",
      portfolioReturn: 0.08,
      benchmarkReturn: 0.08,
      excessReturn: 0,
      trackingError: 0.05,
      informationRatio: 0,
      beta: 1.0,
      alpha: 0,
    };
  }

  private getDefaultComplianceMetrics(): PortfolioAnalysisResult["complianceMetrics"] {
    return {
      sfdrCompliance: {
        article6: false,
        article8: false,
        article9: false,
        complianceScore: 0,
      },
      taxonomyCompliance: {
        alignmentPercentage: 0,
        dnhsCompliance: 0,
        minimumSafeguards: false,
      },
      tcfdCompliance: {
        governance: 0,
        strategy: 0,
        riskManagement: 0,
        metricsAndTargets: 0,
        overallScore: 0,
      },
    };
  }

  private getDefaultAiRecommendations(): PortfolioAnalysisResult["aiRecommendations"] {
    return {
      rebalancingSuggestions: [],
      riskMitigation: [],
      opportunityIdentification: [],
    };
  }
}
