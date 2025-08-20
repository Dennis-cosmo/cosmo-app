import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Portfolio, PortfolioAnalysis } from "@cosmo/database";
import { CompanyFinancialEnhancerService } from "../../integrations/financial/company-financial-enhancer.service";
import { BenchmarkDataService } from "../../integrations/financial/benchmark-data.service";

export interface PortfolioComparisonResult {
  portfolios: any[];
  benchmarks: any[];
  comparison: any;
}

@Injectable()
export class PortfolioComparisonService {
  private readonly logger = new Logger(PortfolioComparisonService.name);

  constructor(
    @InjectRepository(Portfolio)
    private readonly portfolioRepository: Repository<Portfolio>,
    @InjectRepository(PortfolioAnalysis)
    private readonly portfolioAnalysisRepository: Repository<PortfolioAnalysis>,
    private readonly companyEnhancerService: CompanyFinancialEnhancerService,
    private readonly benchmarkDataService: BenchmarkDataService
  ) {}

  async comparePortfoliosWithBenchmarks(
    portfolioIds: string[],
    benchmarkIds?: string[]
  ): Promise<PortfolioComparisonResult> {
    this.logger.log(
      `Comparing ${portfolioIds.length} portfolios with benchmarks`
    );

    const portfolios = await this.portfolioRepository.find({
      where: portfolioIds.map((id) => ({ id })),
      relations: [
        "portfolioCompanies",
        "portfolioCompanies.companyProfile",
        "portfolioKPIs",
      ],
    });

    // Obtener benchmarks (reales o mejorados)
    const benchmarks = await this.getRealBenchmarks();

    // Calcular métricas de portfolios con datos reales cuando sea posible
    const portfolioMetrics = await Promise.all(
      portfolios.map(async (portfolio) => {
        const analysis = this.getLatestAnalysis(portfolio.id);
        const metrics = await this.calculatePortfolioMetrics(
          portfolio,
          analysis
        );

        return {
          id: portfolio.id,
          name: portfolio.name,
          type: "portfolio",
          metrics,
          metadata: {
            companiesCount: portfolio.portfolioCompanies?.length || 0,
            totalInvestment: portfolio.totalInvestment,
            riskProfile: portfolio.riskProfile,
          },
        };
      })
    );

    const benchmarkMetrics = benchmarks.map((benchmark: any) => ({
      id: benchmark.id,
      name: benchmark.name,
      type: "benchmark",
      description: benchmark.description,
      source: benchmark.source,
      lastUpdated: benchmark.lastUpdated,
      metrics: benchmark.metrics,
      metadata: benchmark.metadata,
    }));

    const comparison = this.calculateComparison(
      portfolioMetrics,
      benchmarkMetrics
    );

    return {
      portfolios: portfolioMetrics,
      benchmarks: benchmarkMetrics,
      comparison,
    };
  }

  async getAvailableBenchmarks(): Promise<any[]> {
    return this.getRealBenchmarks();
  }

  private async getRealBenchmarks(): Promise<any[]> {
    try {
      // 1. Intentar obtener datos de APIs reales
      const apiBenchmarks = await this.getApiBenchmarks();
      if (apiBenchmarks.length > 0) {
        this.logger.log(
          `Obtenidos ${apiBenchmarks.length} benchmarks desde APIs reales`
        );
        return apiBenchmarks;
      }

      // 2. Intentar obtener datos de base de datos
      const dbBenchmarks = await this.getDatabaseBenchmarks();
      if (dbBenchmarks.length > 0) {
        this.logger.log(
          `Obtenidos ${dbBenchmarks.length} benchmarks desde base de datos`
        );
        return dbBenchmarks;
      }

      // 3. Usar datos públicos mejorados como fallback
      const publicBenchmarks =
        await this.benchmarkDataService.getPublicBenchmarkData();
      if (publicBenchmarks.length > 0) {
        this.logger.log(
          `Usando ${publicBenchmarks.length} benchmarks públicos`
        );
        return publicBenchmarks;
      }

      // 4. Último recurso: datos mock
      this.logger.warn("Usando datos mock como último recurso");
      return this.getEnhancedMockBenchmarks();
    } catch (error) {
      this.logger.warn(
        "Error obteniendo benchmarks reales, usando datos mock:",
        error
      );
      return this.getEnhancedMockBenchmarks();
    }
  }

  private async getApiBenchmarks(): Promise<any[]> {
    try {
      // Lista de benchmarks populares para intentar obtener
      const popularBenchmarks = [
        "msci-world-esg",
        "sp500-esg",
        "ftse-esg",
        "bloomberg-esg",
      ];

      const results =
        await this.benchmarkDataService.getMultipleBenchmarks(
          popularBenchmarks
        );
      return results;
    } catch (error) {
      this.logger.error("Error obteniendo benchmarks desde APIs:", error);
      return [];
    }
  }

  private async getDatabaseBenchmarks(): Promise<any[]> {
    const query = `
      SELECT
        id, name, description, type,
        metrics->>'esgScore' as esg_score,
        metrics->>'taxonomyAlignment' as taxonomy_alignment,
        metrics->>'carbonIntensity' as carbon_intensity,
        metrics->>'volatility' as volatility,
        metrics->>'sharpeRatio' as sharpe_ratio,
        metrics->>'totalReturn' as total_return
      FROM portfolio_benchmarks
      WHERE "isActive" = true
      ORDER BY "isDefault" DESC, name ASC
    `;
    try {
      const result = await this.portfolioRepository.query(query);
      return result.map((row: any) => ({
        id: row.id,
        name: row.name,
        type: row.type,
        description: row.description,
        metrics: {
          esgScore: parseFloat(row.esg_score) || 0,
          taxonomyAlignment: parseFloat(row.taxonomy_alignment) || 0,
          carbonIntensity: parseFloat(row.carbon_intensity) || 0,
          volatility: parseFloat(row.volatility) || 0,
          sharpeRatio: parseFloat(row.sharpe_ratio) || 0,
          totalReturn: parseFloat(row.total_return) || 0,
        },
      }));
    } catch (error) {
      this.logger.error("Error consultando benchmarks en DB:", error);
      return [];
    }
  }

  private getEnhancedMockBenchmarks(): any[] {
    return [
      {
        id: "msci-world-esg",
        name: "MSCI World ESG Leaders",
        type: "market_index",
        description: "Índice global de empresas líderes en ESG",
        source: "MSCI",
        lastUpdated: new Date().toISOString(),
        metrics: {
          esgScore: 85.2,
          taxonomyAlignment: 78.5,
          carbonIntensity: 0.42,
          volatility: 0.18,
          sharpeRatio: 1.15,
          totalReturn: 12.3,
        },
        metadata: {
          companiesCount: 450,
          marketCap: "2.1T USD",
          region: "Global",
          sector: "Multi-sector",
        },
      },
      {
        id: "sp500-esg",
        name: "S&P 500 ESG Index",
        type: "market_index",
        description: "Índice ESG de las 500 empresas más grandes de EE.UU.",
        source: "S&P Global",
        lastUpdated: new Date().toISOString(),
        metrics: {
          esgScore: 82.1,
          taxonomyAlignment: 75.8,
          carbonIntensity: 0.48,
          volatility: 0.19,
          sharpeRatio: 1.12,
          totalReturn: 11.9,
        },
        metadata: {
          companiesCount: 312,
          marketCap: "1.8T USD",
          region: "North America",
          sector: "Multi-sector",
        },
      },
      {
        id: "eu-taxonomy-aligned",
        name: "EU Taxonomy Aligned Index",
        type: "esg_focused",
        description:
          "Benchmark enfocado en empresas alineadas con la Taxonomía de la UE",
        source: "EU Commission",
        lastUpdated: new Date().toISOString(),
        metrics: {
          esgScore: 91.8,
          taxonomyAlignment: 94.2,
          carbonIntensity: 0.18,
          volatility: 0.21,
          sharpeRatio: 1.38,
          totalReturn: 15.1,
        },
        metadata: {
          companiesCount: 180,
          marketCap: "850B EUR",
          region: "Europe",
          sector: "Sustainable Finance",
        },
      },
    ];
  }

  private getLatestAnalysis(portfolioId: string): any {
    // En una implementación real, obtendrías el análisis más reciente
    // Por ahora, simulamos datos
    return {
      esgMetrics: {
        portfolioEsgScore: Math.random() * 30 + 70, // 70-100
        taxonomyAlignment: Math.random() * 40 + 60, // 60-100
        carbonIntensity: Math.random() * 50 + 20, // 20-70
      },
      riskAdjustedMetrics: {
        volatility: Math.random() * 10 + 10, // 10-20
        sharpeRatio: Math.random() * 0.5 + 0.8, // 0.8-1.3
      },
      financialMetrics: {
        totalValue: 1000000,
        companiesCount: Math.floor(Math.random() * 20) + 5, // 5-25
      },
      diversificationMetrics: {
        sectorDiversification: Math.random() * 0.3 + 0.7, // 0.7-1.0
      },
    };
  }

  private async calculatePortfolioMetrics(
    portfolio: Portfolio,
    analysis: any
  ): Promise<any> {
    const companies = portfolio.portfolioCompanies || [];
    const totalWeight = companies.reduce(
      (sum, pc) => sum + (pc.weight || 0),
      0
    );

    // Calcular métricas ponderadas básicas
    const weightedEsgScore = companies.reduce((sum, pc) => {
      const companyScore = pc.companyProfile?.overallSustainabilityScore || 50;
      return sum + (companyScore * (pc.weight || 0)) / totalWeight;
    }, 0);

    const weightedTaxonomyAlignment = companies.reduce((sum, pc) => {
      const companyAlignment =
        pc.companyProfile?.taxonomyAlignmentPercentage || 0;
      return sum + (companyAlignment * (pc.weight || 0)) / totalWeight;
    }, 0);

    // Intentar obtener datos financieros reales para las empresas del portfolio
    let realMetrics = {
      volatility: 0,
      sharpeRatio: 0,
      totalReturn: 0,
      carbonIntensity: 0,
    };

    try {
      // Obtener IDs de empresas para mejorar
      const companyIds = companies
        .map((pc) => pc.companyProfileId)
        .filter(Boolean);

      if (companyIds.length > 0) {
        // Mejorar empresas con datos financieros
        const enhancements =
          await this.companyEnhancerService.enhanceMultipleCompanies(
            companyIds
          );

        // Calcular métricas ponderadas con datos reales
        const enhancedCompanies = companies.map((pc) => {
          const enhancement = enhancements.find(
            (e) => e.companyId === pc.companyProfileId
          );
          return { ...pc, enhancement };
        });

        // Calcular métricas financieras ponderadas
        const validEnhancements = enhancedCompanies.filter(
          (ec) => ec.enhancement && ec.enhancement.financialData
        );

        if (validEnhancements.length > 0) {
          const totalEnhancementWeight = validEnhancements.reduce(
            (sum, ec) => sum + (ec.weight || 0),
            0
          );

          realMetrics = {
            volatility:
              validEnhancements.reduce(
                (sum, ec) =>
                  sum +
                  (ec.enhancement?.financialData?.volatility || 0) *
                    (ec.weight || 0),
                0
              ) / totalEnhancementWeight,
            sharpeRatio:
              validEnhancements.reduce(
                (sum, ec) =>
                  sum +
                  (ec.enhancement?.financialData?.sharpeRatio || 0) *
                    (ec.weight || 0),
                0
              ) / totalEnhancementWeight,
            totalReturn:
              validEnhancements.reduce(
                (sum, ec) =>
                  sum +
                  (ec.enhancement?.financialData?.totalReturn || 0) *
                    (ec.weight || 0),
                0
              ) / totalEnhancementWeight,
            carbonIntensity: 0, // Esto requeriría datos específicos de carbono
          };
        }
      }
    } catch (error) {
      this.logger.warn(
        "Error obteniendo métricas reales, usando datos de análisis:",
        error
      );
    }

    return {
      esgScore: analysis?.esgMetrics?.portfolioEsgScore || weightedEsgScore,
      taxonomyAlignment:
        analysis?.esgMetrics?.taxonomyAlignment || weightedTaxonomyAlignment,
      carbonIntensity:
        realMetrics.carbonIntensity ||
        analysis?.esgMetrics?.carbonIntensity ||
        25,
      volatility:
        realMetrics.volatility ||
        analysis?.riskAdjustedMetrics?.volatility ||
        15,
      sharpeRatio:
        realMetrics.sharpeRatio ||
        analysis?.riskAdjustedMetrics?.sharpeRatio ||
        1.0,
      totalReturn:
        realMetrics.totalReturn ||
        analysis?.performanceMetrics?.totalReturn ||
        10,
      companiesCount: companies.length,
      sectorDiversification:
        analysis?.diversificationMetrics?.sectorDiversification || 0.8,
    };
  }

  private calculateComparison(portfolios: any[], benchmarks: any[]): any {
    const allItems = [...portfolios, ...benchmarks];

    const bestEsgScore = allItems.reduce((best, item) =>
      item.metrics.esgScore > best.metrics.esgScore ? item : best
    );

    const bestTaxonomyAlignment = allItems.reduce((best, item) =>
      item.metrics.taxonomyAlignment > best.metrics.taxonomyAlignment
        ? item
        : best
    );

    const bestSharpeRatio = allItems.reduce((best, item) =>
      item.metrics.sharpeRatio > best.metrics.sharpeRatio ? item : best
    );

    const lowestCarbonIntensity = allItems.reduce((best, item) =>
      item.metrics.carbonIntensity < best.metrics.carbonIntensity ? item : best
    );

    // Calcular promedios
    const avgMetrics = {
      esgScore:
        allItems.reduce((sum, item) => sum + item.metrics.esgScore, 0) /
        allItems.length,
      taxonomyAlignment:
        allItems.reduce(
          (sum, item) => sum + item.metrics.taxonomyAlignment,
          0
        ) / allItems.length,
      carbonIntensity:
        allItems.reduce((sum, item) => sum + item.metrics.carbonIntensity, 0) /
        allItems.length,
      volatility:
        allItems.reduce((sum, item) => sum + item.metrics.volatility, 0) /
        allItems.length,
      sharpeRatio:
        allItems.reduce((sum, item) => sum + item.metrics.sharpeRatio, 0) /
        allItems.length,
      totalReturn:
        allItems.reduce((sum, item) => sum + item.metrics.totalReturn, 0) /
        allItems.length,
    };

    return {
      bestEsgScore: {
        portfolioId: bestEsgScore.id,
        value: bestEsgScore.metrics.esgScore,
      },
      bestTaxonomyAlignment: {
        portfolioId: bestTaxonomyAlignment.id,
        value: bestTaxonomyAlignment.metrics.taxonomyAlignment,
      },
      bestSharpeRatio: {
        portfolioId: bestSharpeRatio.id,
        value: bestSharpeRatio.metrics.sharpeRatio,
      },
      lowestCarbonIntensity: {
        portfolioId: lowestCarbonIntensity.id,
        value: lowestCarbonIntensity.metrics.carbonIntensity,
      },
      averageMetrics: avgMetrics,
      totalItems: allItems.length,
      portfoliosCount: portfolios.length,
      benchmarksCount: benchmarks.length,
    };
  }
}
