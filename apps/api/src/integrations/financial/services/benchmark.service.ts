import { Injectable, Logger } from "@nestjs/common";
import { BaseApiService } from "./base-api.service";
import { StockDataService } from "./stock-data.service";
import { ESGService } from "./esg.service";
import {
  BenchmarkData,
  BenchmarkSearchResult,
  ETFProfile,
  SearchResult,
} from "../interfaces/alpha-vantage.interface";

@Injectable()
export class BenchmarkService {
  private readonly logger = new Logger(BenchmarkService.name);

  constructor(
    private readonly baseApi: BaseApiService,
    private readonly stockDataService: StockDataService,
    private readonly esgService: ESGService
  ) {}

  /**
   * Buscar benchmarks/ETFs por keywords
   */
  async searchBenchmarks(keywords: string): Promise<BenchmarkSearchResult[]> {
    try {
      const searchResults = await this.stockDataService.searchSymbols(keywords);

      // Filtrar solo ETFs y fondos
      const etfResults = searchResults.filter(
        (result) =>
          result.type === "ETF" ||
          result.type === "Mutual Fund" ||
          result.name.toLowerCase().includes("index") ||
          result.name.toLowerCase().includes("fund")
      );

      return etfResults.map((result) => ({
        symbol: result.symbol,
        name: result.name,
        type: result.type,
        region: result.region,
        currency: result.currency,
        matchScore: result.matchScore,
      }));
    } catch (error: any) {
      // Si es rate limit, solo log y retornar array vacío
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(
          `Rate limit alcanzado para búsqueda de benchmarks: ${keywords}`
        );
        return [];
      }
      this.logger.error(`Error buscando benchmarks para ${keywords}:`, error);
      return [];
    }
  }

  /**
   * Obtener datos completos de un benchmark/ETF
   */
  async getBenchmarkData(symbol: string): Promise<BenchmarkData | null> {
    try {
      // Obtener datos en paralelo
      const [quote, esgScore, metrics, overview] = await Promise.allSettled([
        this.stockDataService.getStockQuote(symbol),
        this.esgService.getESGScore(symbol),
        this.stockDataService.calculateFinancialMetrics(symbol),
        this.stockDataService.getCompanyOverview(symbol),
      ]);

      // Verificar que tenemos al menos datos básicos
      if (quote.status === "rejected" || !quote.value) {
        this.logger.warn(
          `No se pudieron obtener datos básicos para benchmark: ${symbol}`
        );
        return null;
      }

      const quoteData = quote.value;
      const esgData = esgScore.status === "fulfilled" ? esgScore.value : null;
      const metricsData = metrics.status === "fulfilled" ? metrics.value : null;
      const overviewData =
        overview.status === "fulfilled" ? overview.value : null;

      // Construir objeto de benchmark
      const benchmark: BenchmarkData = {
        id: symbol,
        name: overviewData?.name || symbol,
        type: "market_index",
        description: overviewData?.description || `Benchmark ${symbol}`,
        source: "Alpha Vantage",
        lastUpdated: new Date().toISOString(),
        metrics: {
          esgScore: esgData?.totalEsg || 0,
          taxonomyAlignment: esgData
            ? this.esgService.calculateTaxonomyAlignment(esgData)
            : 0,
          carbonIntensity: this.estimateCarbonIntensity(esgData),
          volatility: metricsData?.volatility || 0,
          sharpeRatio: metricsData?.sharpeRatio || 0,
          totalReturn: metricsData?.totalReturn || 0,
        },
        metadata: {
          companiesCount: this.estimateCompaniesCount(symbol),
          marketCap: overviewData?.marketCap || "N/A",
          region: overviewData?.country || "Global",
          sector: overviewData?.sector || "Multi-sector",
        },
      };

      return benchmark;
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para benchmark: ${symbol}`);
        return null;
      }
      this.logger.error(
        `Error obteniendo datos de benchmark ${symbol}:`,
        error
      );
      return null;
    }
  }

  /**
   * Obtener múltiples benchmarks populares
   */
  async getPopularBenchmarks(): Promise<BenchmarkData[]> {
    const popularSymbols = [
      "SPY", // S&P 500 ETF
      "ESG", // FlexShares STOXX US ESG
      "ESGD", // iShares ESG Aware MSCI EAFE
      "ESGE", // iShares ESG Aware MSCI EM
      "ESGV", // Vanguard ESG US Stock ETF
      "DSI", // iShares MSCI KLD 400 Social ETF
      "ICLN", // iShares Global Clean Energy ETF
      "ESGU", // iShares ESG Aware MSCI USA ETF
    ];

    const results = await Promise.allSettled(
      popularSymbols.map((symbol) => this.getBenchmarkData(symbol))
    );

    return results
      .filter(
        (result): result is PromiseFulfilledResult<BenchmarkData> =>
          result.status === "fulfilled" && result.value !== null
      )
      .map((result) => result.value);
  }

  /**
   * Obtener benchmarks ESG específicos
   */
  async getESGBenchmarks(): Promise<BenchmarkData[]> {
    const esgSymbols = [
      "ESG", // FlexShares STOXX US ESG
      "ESGD", // iShares ESG Aware MSCI EAFE
      "ESGE", // iShares ESG Aware MSCI EM
      "ESGV", // Vanguard ESG US Stock ETF
      "DSI", // iShares MSCI KLD 400 Social ETF
      "ICLN", // iShares Global Clean Energy ETF
      "ESGU", // iShares ESG Aware MSCI USA ETF
      "ESGF", // iShares ESG Aware MSCI EAFE Growth
      "ESGV", // Vanguard ESG US Stock ETF
      "ESGD", // iShares ESG Aware MSCI EAFE ETF
    ];

    const results = await Promise.allSettled(
      esgSymbols.map((symbol) => this.getBenchmarkData(symbol))
    );

    return results
      .filter(
        (result): result is PromiseFulfilledResult<BenchmarkData> =>
          result.status === "fulfilled" && result.value !== null
      )
      .map((result) => result.value);
  }

  /**
   * Obtener perfil completo de un ETF
   */
  async getETFProfile(symbol: string): Promise<ETFProfile | null> {
    try {
      const cacheKey = this.baseApi.generateCacheKey("ETF_PROFILE", { symbol });
      const data = (await this.baseApi.makeRequest(
        { function: "ETF_PROFILE", symbol: symbol.toUpperCase() },
        cacheKey
      )) as any;

      if (!data.symbol) {
        this.logger.warn(`No se encontró perfil ETF para ${symbol}`);
        return null;
      }

      return {
        symbol: data.symbol,
        name: data.name,
        description: data.description,
        exchange: data.exchange,
        type: data.type,
        sector: data.sector,
        industry: data.industry,
        marketCap: data.marketCap,
        peRatio: data.peRatio,
        dividendYield: data.dividendYield,
        eps: data.eps,
        beta: data.beta,
        fiftyTwoWeekHigh: data.fiftyTwoWeekHigh,
        fiftyTwoWeekLow: data.fiftyTwoWeekLow,
        holdings: data.holdings || [],
      };
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para ETF: ${symbol}`);
        return null;
      }
      this.logger.error(`Error obteniendo perfil ETF para ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Comparar portfolio con benchmarks
   */
  async compareWithBenchmarks(
    portfolioMetrics: {
      esgScore: number;
      taxonomyAlignment: number;
      volatility: number;
      sharpeRatio: number;
      totalReturn: number;
    },
    benchmarkIds: string[] = []
  ): Promise<{
    portfolio: any;
    benchmarks: BenchmarkData[];
    comparison: {
      bestEsgScore: { benchmarkId: string; value: number };
      bestTaxonomyAlignment: { benchmarkId: string; value: number };
      bestSharpeRatio: { benchmarkId: string; value: number };
      averageMetrics: any;
    };
  }> {
    try {
      // Obtener benchmarks para comparar
      const benchmarks =
        benchmarkIds.length > 0
          ? await this.getMultipleBenchmarks(benchmarkIds)
          : await this.getPopularBenchmarks();

      // Encontrar mejores benchmarks por métrica
      const bestEsgScore = benchmarks.reduce((best, current) =>
        current.metrics.esgScore > best.metrics.esgScore ? current : best
      );

      const bestTaxonomyAlignment = benchmarks.reduce((best, current) =>
        current.metrics.taxonomyAlignment > best.metrics.taxonomyAlignment
          ? current
          : best
      );

      const bestSharpeRatio = benchmarks.reduce((best, current) =>
        current.metrics.sharpeRatio > best.metrics.sharpeRatio ? current : best
      );

      // Calcular métricas promedio
      const averageMetrics = {
        esgScore:
          benchmarks.reduce((sum, b) => sum + b.metrics.esgScore, 0) /
          benchmarks.length,
        taxonomyAlignment:
          benchmarks.reduce((sum, b) => sum + b.metrics.taxonomyAlignment, 0) /
          benchmarks.length,
        volatility:
          benchmarks.reduce((sum, b) => sum + b.metrics.volatility, 0) /
          benchmarks.length,
        sharpeRatio:
          benchmarks.reduce((sum, b) => sum + b.metrics.sharpeRatio, 0) /
          benchmarks.length,
        totalReturn:
          benchmarks.reduce((sum, b) => sum + b.metrics.totalReturn, 0) /
          benchmarks.length,
      };

      return {
        portfolio: portfolioMetrics,
        benchmarks,
        comparison: {
          bestEsgScore: {
            benchmarkId: bestEsgScore.id,
            value: bestEsgScore.metrics.esgScore,
          },
          bestTaxonomyAlignment: {
            benchmarkId: bestTaxonomyAlignment.id,
            value: bestTaxonomyAlignment.metrics.taxonomyAlignment,
          },
          bestSharpeRatio: {
            benchmarkId: bestSharpeRatio.id,
            value: bestSharpeRatio.metrics.sharpeRatio,
          },
          averageMetrics,
        },
      };
    } catch (error: any) {
      // Si es rate limit, solo log y retornar datos vacíos
      if (error.code === "RATE_LIMIT") {
        this.logger.warn("Rate limit alcanzado para comparación de benchmarks");
        return {
          portfolio: portfolioMetrics,
          benchmarks: [],
          comparison: {
            bestEsgScore: { benchmarkId: "", value: 0 },
            bestTaxonomyAlignment: { benchmarkId: "", value: 0 },
            bestSharpeRatio: { benchmarkId: "", value: 0 },
            averageMetrics: {
              esgScore: 0,
              taxonomyAlignment: 0,
              volatility: 0,
              sharpeRatio: 0,
              totalReturn: 0,
            },
          },
        };
      }
      this.logger.error("Error comparando portfolio con benchmarks:", error);
      throw error;
    }
  }

  /**
   * Obtener múltiples benchmarks
   */
  async getMultipleBenchmarks(symbols: string[]): Promise<BenchmarkData[]> {
    const results = await Promise.allSettled(
      symbols.map((symbol) => this.getBenchmarkData(symbol))
    );

    return results
      .filter(
        (result): result is PromiseFulfilledResult<BenchmarkData> =>
          result.status === "fulfilled" && result.value !== null
      )
      .map((result) => result.value);
  }

  // ===== MÉTODOS AUXILIARES =====

  private estimateCarbonIntensity(esgData: any): number {
    if (!esgData) return 0.5; // Valor por defecto

    // Estimación basada en score ambiental
    const environmentalScore = esgData.environmentalScore;
    return Math.max(0, (100 - environmentalScore) / 100);
  }

  private estimateCompaniesCount(symbol: string): number {
    // Estimaciones basadas en ETFs conocidos
    const estimates: { [key: string]: number } = {
      SPY: 500, // S&P 500
      ESG: 200, // STOXX US ESG
      ESGD: 400, // MSCI EAFE ESG
      ESGE: 300, // MSCI EM ESG
      ESGV: 1500, // Vanguard ESG US
      DSI: 400, // MSCI KLD 400
      ICLN: 30, // Clean Energy
      ESGU: 300, // MSCI USA ESG
    };

    return estimates[symbol] || 100; // Valor por defecto
  }
}
