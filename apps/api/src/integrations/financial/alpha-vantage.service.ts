import { Injectable, Logger } from "@nestjs/common";
import { BaseApiService } from "./services/base-api.service";
import { StockDataService } from "./services/stock-data.service";
import { ESGService } from "./services/esg.service";
import { BenchmarkService } from "./services/benchmark.service";
import * as Interfaces from "./interfaces/alpha-vantage.interface";

@Injectable()
export class AlphaVantageService {
  private readonly logger = new Logger(AlphaVantageService.name);

  constructor(
    private readonly baseApi: BaseApiService,
    private readonly stockDataService: StockDataService,
    private readonly esgService: ESGService,
    private readonly benchmarkService: BenchmarkService
  ) {
    this.logger.log("🚀 Alpha Vantage Service inicializado");
  }

  // ===== MÉTODOS DE ACCESO DIRECTO A SERVICIOS =====

  /**
   * Acceso directo al servicio de datos de acciones
   */
  get stockData(): StockDataService {
    return this.stockDataService;
  }

  /**
   * Acceso directo al servicio ESG
   */
  get esg(): ESGService {
    return this.esgService;
  }

  /**
   * Acceso directo al servicio de benchmarks
   */
  get benchmarks(): BenchmarkService {
    return this.benchmarkService;
  }

  // ===== MÉTODOS DE CONVENIENCIA (MANTENER COMPATIBILIDAD) =====

  /**
   * Obtener cotización en tiempo real de una acción
   * @deprecated Usar stockData.getStockQuote() en su lugar
   */
  async getStockQuote(symbol: string): Promise<Interfaces.StockQuote | null> {
    this.logger.warn(
      "⚠️ getStockQuote() está deprecado. Usar stockData.getStockQuote() en su lugar"
    );
    return this.stockDataService.getStockQuote(symbol);
  }

  /**
   * Obtener información general de una empresa
   * @deprecated Usar stockData.getCompanyOverview() en su lugar
   */
  async getCompanyOverview(
    symbol: string
  ): Promise<Interfaces.CompanyOverview | null> {
    this.logger.warn(
      "⚠️ getCompanyOverview() está deprecado. Usar stockData.getCompanyOverview() en su lugar"
    );
    return this.stockDataService.getCompanyOverview(symbol);
  }

  /**
   * Obtener puntuación ESG de una empresa
   * @deprecated Usar esg.getESGScore() en su lugar
   */
  async getESGScore(symbol: string): Promise<Interfaces.ESGScore | null> {
    this.logger.warn(
      "⚠️ getESGScore() está deprecado. Usar esg.getESGScore() en su lugar"
    );
    return this.esgService.getESGScore(symbol);
  }

  /**
   * Obtener datos históricos de precios
   * @deprecated Usar stockData.getHistoricalData() en su lugar
   */
  async getHistoricalData(
    symbol: string,
    interval: "daily" | "weekly" | "monthly" = "daily"
  ): Promise<Interfaces.TimeSeriesData[] | null> {
    this.logger.warn(
      "⚠️ getHistoricalData() está deprecado. Usar stockData.getHistoricalData() en su lugar"
    );
    return this.stockDataService.getHistoricalData(symbol, interval);
  }

  /**
   * Calcular métricas financieras básicas
   * @deprecated Usar stockData.calculateFinancialMetrics() en su lugar
   */
  async calculateFinancialMetrics(
    symbol: string
  ): Promise<Interfaces.FinancialMetrics | null> {
    this.logger.warn(
      "⚠️ calculateFinancialMetrics() está deprecado. Usar stockData.calculateFinancialMetrics() en su lugar"
    );
    return this.stockDataService.calculateFinancialMetrics(symbol);
  }

  // ===== MÉTODOS NUEVOS PARA BENCHMARKS =====

  /**
   * Buscar benchmarks/ETFs por keywords
   */
  async searchBenchmarks(
    keywords: string
  ): Promise<Interfaces.BenchmarkSearchResult[]> {
    return this.benchmarkService.searchBenchmarks(keywords);
  }

  /**
   * Obtener datos completos de un benchmark/ETF
   */
  async getBenchmarkData(
    symbol: string
  ): Promise<Interfaces.BenchmarkData | null> {
    return this.benchmarkService.getBenchmarkData(symbol);
  }

  /**
   * Obtener múltiples benchmarks populares
   */
  async getPopularBenchmarks(): Promise<Interfaces.BenchmarkData[]> {
    return this.benchmarkService.getPopularBenchmarks();
  }

  /**
   * Obtener benchmarks ESG específicos
   */
  async getESGBenchmarks(): Promise<Interfaces.BenchmarkData[]> {
    return this.benchmarkService.getESGBenchmarks();
  }

  // ===== MÉTODOS DE GESTIÓN Y MONITOREO =====

  /**
   * Obtener estadísticas del servicio
   */
  async getServiceStats(): Promise<{
    apiKeyConfigured: boolean;
    cacheStats: any;
    config: any;
  }> {
    return {
      apiKeyConfigured: this.baseApi.isApiKeyConfigured(),
      cacheStats: await this.baseApi.getCacheStats(),
      config: this.baseApi.getConfig(),
    };
  }

  /**
   * Limpiar cache
   */
  clearCache(): void {
    this.baseApi.clearCache();
  }

  /**
   * Limpiar cache Redis
   */
  async clearRedisCache(): Promise<void> {
    try {
      await this.baseApi.clearRedisCache();
      this.logger.log("🗑️ Cache Redis limpiado");
    } catch (error) {
      this.logger.error("Error limpiando cache Redis:", error);
      throw error;
    }
  }

  /**
   * Verificar estado de la API
   */
  async checkApiHealth(): Promise<{
    status: "healthy" | "unhealthy" | "unknown";
    message: string;
    details?: any;
  }> {
    try {
      if (!this.baseApi.isApiKeyConfigured()) {
        return {
          status: "unhealthy",
          message: "API key no configurada",
        };
      }

      // Probar con una llamada simple
      const testQuote = await this.stockDataService.getStockQuote("AAPL");

      if (testQuote) {
        return {
          status: "healthy",
          message: "API funcionando correctamente",
          details: {
            testSymbol: "AAPL",
            price: testQuote.price,
          },
        };
      } else {
        return {
          status: "unhealthy",
          message: "API no responde correctamente",
        };
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      return {
        status: "unhealthy",
        message: `Error de conexión: ${errorMessage}`,
        details: { error: errorMessage },
      };
    }
  }

  /**
   * Obtener información de rate limits
   */
  getRateLimitInfo(): {
    requestsPerMinute: number;
    requestsPerDay: number;
    currentUsage?: number;
  } {
    // Alpha Vantage tiene límites diferentes según el plan
    // Free: 5 requests/minute, 500 requests/day
    // Premium: 30 requests/minute, 1000 requests/day
    return {
      requestsPerMinute: 5, // Free tier
      requestsPerDay: 500, // Free tier
      // TODO: Implementar tracking de uso actual
    };
  }

  /**
   * Obtener estado del rate limit global
   */
  getGlobalRateLimitStatus() {
    return BaseApiService.getGlobalRateLimitStatus();
  }

  /**
   * Resetear rate limit global
   */
  resetGlobalRateLimit(): void {
    BaseApiService.resetGlobalRateLimit();
  }

  // ===== MÉTODOS DE UTILIDAD =====

  /**
   * Formatear precio para display
   */
  formatPrice(price: number, currency: string = "USD"): string {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  }

  /**
   * Formatear porcentaje para display
   */
  formatPercentage(value: number): string {
    return `${value.toFixed(2)}%`;
  }

  /**
   * Formatear número grande (market cap, etc.)
   */
  formatLargeNumber(value: number): string {
    if (value >= 1e12) return `${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return value.toFixed(2);
  }

  /**
   * Validar símbolo de acción
   */
  validateSymbol(symbol: string): boolean {
    // Validación básica: solo letras, números y puntos
    const symbolRegex = /^[A-Za-z0-9.]{1,10}$/;
    return symbolRegex.test(symbol);
  }

  /**
   * Obtener información de trading hours
   */
  getTradingHours(market: string = "US"): {
    open: string;
    close: string;
    timezone: string;
  } {
    const markets: {
      [key: string]: { open: string; close: string; timezone: string };
    } = {
      US: { open: "09:30", close: "16:00", timezone: "UTC-04" },
      EU: { open: "08:00", close: "16:30", timezone: "UTC+01" },
      ASIA: { open: "09:00", close: "15:00", timezone: "UTC+09" },
    };

    return markets[market] || markets.US;
  }
}

// Exportar interfaces para compatibilidad
export {
  StockQuote,
  CompanyOverview,
  ESGScore,
  TimeSeriesData,
  FinancialMetrics,
  BenchmarkData,
  BenchmarkSearchResult,
  SearchResult,
  NewsItem,
  NewsResponse,
  EarningsData,
  ETFProfile,
  TechnicalIndicator,
  TechnicalIndicatorResponse,
} from "./interfaces/alpha-vantage.interface";
