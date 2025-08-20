import { Injectable, Logger } from "@nestjs/common";
import { BaseApiService } from "./base-api.service";
import { ESGScore } from "../interfaces/alpha-vantage.interface";

@Injectable()
export class ESGService {
  private readonly logger = new Logger(ESGService.name);

  constructor(private readonly baseApi: BaseApiService) {}

  /**
   * Obtener puntuación ESG de una empresa
   */
  async getESGScore(symbol: string): Promise<ESGScore | null> {
    try {
      const cacheKey = this.baseApi.generateCacheKey("ESG_SCORE", { symbol });
      const data = (await this.baseApi.makeRequest(
        { function: "ESG_SCORE", symbol: symbol.toUpperCase() },
        cacheKey
      )) as any;

      if (!data.symbol || !data.totalEsg) {
        this.logger.warn(`No se encontraron datos ESG para ${symbol}`);
        return null;
      }

      return {
        symbol: data.symbol,
        esgScore: parseFloat(data.esgScore) || 0,
        environmentalScore: parseFloat(data.environmentalScore) || 0,
        socialScore: parseFloat(data.socialScore) || 0,
        governanceScore: parseFloat(data.governanceScore) || 0,
        controversyLevel: parseInt(data.controversyLevel) || 0,
        controversyScore: parseFloat(data.controversyScore) || 0,
        peerCount: parseInt(data.peerCount) || 0,
        peerGroup: data.peerGroup || "",
        peerEsgScorePerformance: data.peerEsgScorePerformance || "",
        peerGovernancePerformance: data.peerGovernancePerformance || "",
        peerSocialPerformance: data.peerSocialPerformance || "",
        peerEnvironmentPerformance: data.peerEnvironmentPerformance || "",
        peerHighestControversyPerformance:
          data.peerHighestControversyPerformance || "",
        adjustedEsgScore: parseFloat(data.adjustedEsgScore) || 0,
        adjustedEnvironmentalScore:
          parseFloat(data.adjustedEnvironmentalScore) || 0,
        adjustedSocialScore: parseFloat(data.adjustedSocialScore) || 0,
        adjustedGovernanceScore: parseFloat(data.adjustedGovernanceScore) || 0,
        adjustedControversyScore:
          parseFloat(data.adjustedControversyScore) || 0,
        totalEsg: parseFloat(data.totalEsg) || 0,
        totalEsgPercentile: parseFloat(data.totalEsgPercentile) || 0,
        environmentPercentile: parseFloat(data.environmentPercentile) || 0,
        socialPercentile: parseFloat(data.socialPercentile) || 0,
        governancePercentile: parseFloat(data.governancePercentile) || 0,
        adult: parseInt(data.adult) || 0,
        alcoholic: parseInt(data.alcoholic) || 0,
        animalTesting: parseInt(data.animalTesting) || 0,
        catholic: parseInt(data.catholic) || 0,
        controversialWeapons: parseInt(data.controversialWeapons) || 0,
        smallArms: parseInt(data.smallArms) || 0,
        furLeather: parseInt(data.furLeather) || 0,
        gambling: parseInt(data.gambling) || 0,
        gmo: parseInt(data.gmo) || 0,
        militaryContract: parseInt(data.militaryContract) || 0,
        nuclear: parseInt(data.nuclear) || 0,
        pesticides: parseInt(data.pesticides) || 0,
        tobacco: parseInt(data.tobacco) || 0,
        palmOil: parseInt(data.palmOil) || 0,
        coal: parseInt(data.coal) || 0,
        other: parseInt(data.other) || 0,
        totalInsight: parseInt(data.totalInsight) || 0,
        environmentInsight: parseInt(data.environmentInsight) || 0,
        socialInsight: parseInt(data.socialInsight) || 0,
        governanceInsight: parseInt(data.governanceInsight) || 0,
      };
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para ${symbol}`);
        return null;
      }
      this.logger.error(`Error obteniendo ESG score para ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Obtener múltiples puntuaciones ESG en paralelo
   */
  async getMultipleESGScores(symbols: string[]): Promise<(ESGScore | null)[]> {
    const results = await Promise.allSettled(
      symbols.map((symbol) => this.getESGScore(symbol))
    );

    return results.map((result) =>
      result.status === "fulfilled" ? result.value : null
    );
  }

  /**
   * Calcular métricas ESG agregadas para un portfolio
   */
  async calculatePortfolioESGMetrics(
    portfolioCompanies: Array<{ symbol: string; weight: number }>
  ): Promise<{
    weightedEsgScore: number;
    weightedEnvironmentalScore: number;
    weightedSocialScore: number;
    weightedGovernanceScore: number;
    averageControversyLevel: number;
    esgBreakdown: {
      high: number;
      medium: number;
      low: number;
    };
  }> {
    try {
      const symbols = portfolioCompanies.map((pc) => pc.symbol);
      const esgScores = await this.getMultipleESGScores(symbols);

      let totalWeight = 0;
      let weightedEsgScore = 0;
      let weightedEnvironmentalScore = 0;
      let weightedSocialScore = 0;
      let weightedGovernanceScore = 0;
      let totalControversyLevel = 0;
      let validScores = 0;

      const esgBreakdown = { high: 0, medium: 0, low: 0 };

      portfolioCompanies.forEach((company, index) => {
        const esgScore = esgScores[index];
        if (esgScore) {
          const weight = company.weight || 0;
          totalWeight += weight;
          weightedEsgScore += esgScore.totalEsg * weight;
          weightedEnvironmentalScore += esgScore.environmentalScore * weight;
          weightedSocialScore += esgScore.socialScore * weight;
          weightedGovernanceScore += esgScore.governanceScore * weight;
          totalControversyLevel += esgScore.controversyLevel;
          validScores++;

          // Clasificar por nivel ESG
          if (esgScore.totalEsg >= 70) esgBreakdown.high++;
          else if (esgScore.totalEsg >= 40) esgBreakdown.medium++;
          else esgBreakdown.low++;
        }
      });

      if (totalWeight === 0) {
        return {
          weightedEsgScore: 0,
          weightedEnvironmentalScore: 0,
          weightedSocialScore: 0,
          weightedGovernanceScore: 0,
          averageControversyLevel: 0,
          esgBreakdown,
        };
      }

      return {
        weightedEsgScore: weightedEsgScore / totalWeight,
        weightedEnvironmentalScore: weightedEnvironmentalScore / totalWeight,
        weightedSocialScore: weightedSocialScore / totalWeight,
        weightedGovernanceScore: weightedGovernanceScore / totalWeight,
        averageControversyLevel:
          validScores > 0 ? totalControversyLevel / validScores : 0,
        esgBreakdown,
      };
    } catch (error) {
      this.logger.error("Error calculando métricas ESG del portfolio:", error);
      return {
        weightedEsgScore: 0,
        weightedEnvironmentalScore: 0,
        weightedSocialScore: 0,
        weightedGovernanceScore: 0,
        averageControversyLevel: 0,
        esgBreakdown: { high: 0, medium: 0, low: 0 },
      };
    }
  }

  /**
   * Obtener análisis de controversias ESG
   */
  getControversyAnalysis(esgScore: ESGScore): {
    level: "low" | "medium" | "high";
    description: string;
    riskFactors: string[];
  } {
    const controversyLevel = esgScore.controversyLevel;
    const riskFactors: string[] = [];

    // Analizar factores de riesgo específicos
    if (esgScore.adult > 0) riskFactors.push("Adult Entertainment");
    if (esgScore.alcoholic > 0) riskFactors.push("Alcohol");
    if (esgScore.animalTesting > 0) riskFactors.push("Animal Testing");
    if (esgScore.controversialWeapons > 0)
      riskFactors.push("Controversial Weapons");
    if (esgScore.gambling > 0) riskFactors.push("Gambling");
    if (esgScore.militaryContract > 0) riskFactors.push("Military Contracts");
    if (esgScore.nuclear > 0) riskFactors.push("Nuclear Power");
    if (esgScore.tobacco > 0) riskFactors.push("Tobacco");
    if (esgScore.coal > 0) riskFactors.push("Coal");
    if (esgScore.palmOil > 0) riskFactors.push("Palm Oil");

    let level: "low" | "medium" | "high" = "low";
    let description = "Bajo nivel de controversias";

    if (controversyLevel >= 5) {
      level = "high";
      description = "Alto nivel de controversias ESG";
    } else if (controversyLevel >= 2) {
      level = "medium";
      description = "Nivel moderado de controversias ESG";
    }

    return { level, description, riskFactors };
  }

  /**
   * Calcular score de taxonomía EU basado en datos ESG
   */
  calculateTaxonomyAlignment(esgScore: ESGScore): number {
    // Estimación basada en ESG score y controversias
    let baseScore = esgScore.totalEsg;

    // Penalizar por controversias
    const controversyPenalty = esgScore.controversyLevel * 5;
    baseScore -= controversyPenalty;

    // Bonus por buenas prácticas ambientales
    if (esgScore.environmentalScore > 70) {
      baseScore += 10;
    }

    // Penalizar por factores excluyentes
    if (esgScore.coal > 0 || esgScore.controversialWeapons > 0) {
      baseScore -= 20;
    }

    return Math.max(0, Math.min(100, baseScore));
  }
}
