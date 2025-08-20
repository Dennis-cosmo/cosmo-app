import { Injectable, Logger } from "@nestjs/common";
import { BaseApiService } from "./base-api.service";
import {
  StockQuote,
  CompanyOverview,
  TimeSeriesData,
  TimeSeriesResponse,
  FinancialMetrics,
  SearchResult,
} from "../interfaces/alpha-vantage.interface";

@Injectable()
export class StockDataService {
  private readonly logger = new Logger(StockDataService.name);

  constructor(private readonly baseApi: BaseApiService) {}

  /**
   * Obtener cotización en tiempo real de una acción
   */
  async getStockQuote(symbol: string): Promise<StockQuote | null> {
    try {
      const cacheKey = this.baseApi.generateCacheKey("GLOBAL_QUOTE", {
        symbol,
      });
      const data = (await this.baseApi.makeRequest(
        { function: "GLOBAL_QUOTE", symbol: symbol.toUpperCase() },
        cacheKey
      )) as any;

      const quote = data["Global Quote"];
      if (!quote || !quote["05. price"]) {
        this.logger.warn(`No se encontraron datos para ${symbol}`);
        return null;
      }

      return {
        symbol: quote["01. symbol"],
        open: parseFloat(quote["02. open"]) || 0,
        high: parseFloat(quote["03. high"]) || 0,
        low: parseFloat(quote["04. low"]) || 0,
        price: parseFloat(quote["05. price"]) || 0,
        volume: parseInt(quote["06. volume"]) || 0,
        latestTradingDay: quote["07. latest trading day"],
        previousClose: parseFloat(quote["08. previous close"]) || 0,
        change: parseFloat(quote["09. change"]) || 0,
        changePercent: quote["10. change percent"] || "0%",
      };
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para ${symbol}`);
        return null;
      }
      this.logger.error(`Error obteniendo cotización para ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Obtener información general de una empresa
   */
  async getCompanyOverview(symbol: string): Promise<CompanyOverview | null> {
    try {
      const cacheKey = this.baseApi.generateCacheKey("OVERVIEW", { symbol });
      const data = (await this.baseApi.makeRequest(
        { function: "OVERVIEW", symbol: symbol.toUpperCase() },
        cacheKey
      )) as any;

      if (!data.Symbol) {
        this.logger.warn(`No se encontró información para ${symbol}`);
        return null;
      }

      return {
        symbol: data.Symbol,
        name: data.Name,
        description: data.Description,
        exchange: data.Exchange,
        currency: data.Currency,
        country: data.Country,
        sector: data.Sector,
        industry: data.Industry,
        marketCap: data.MarketCapitalization,
        peRatio: data.PERatio,
        dividendYield: data.DividendYield,
        eps: data.EPS,
        beta: data.Beta,
        fiftyTwoWeekHigh: data["52WeekHigh"],
        fiftyTwoWeekLow: data["52WeekLow"],
      };
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para ${symbol}`);
        return null;
      }
      this.logger.error(`Error obteniendo overview para ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Obtener datos históricos de precios
   */
  async getHistoricalData(
    symbol: string,
    interval: "daily" | "weekly" | "monthly" = "daily",
    outputSize: "compact" | "full" = "compact"
  ): Promise<TimeSeriesData[] | null> {
    try {
      const functionMap = {
        daily: "TIME_SERIES_DAILY",
        weekly: "TIME_SERIES_WEEKLY",
        monthly: "TIME_SERIES_MONTHLY",
      };

      const cacheKey = this.baseApi.generateCacheKey(functionMap[interval], {
        symbol,
        outputSize,
      });

      const data = (await this.baseApi.makeRequest(
        {
          function: functionMap[interval],
          symbol: symbol.toUpperCase(),
          outputsize: outputSize,
        },
        cacheKey
      )) as any;

      const timeSeriesKey = this.getTimeSeriesKey(interval);
      const timeSeriesData = data[timeSeriesKey];

      if (!timeSeriesData) {
        this.logger.warn(`No se encontraron datos históricos para ${symbol}`);
        return null;
      }

      return Object.entries(timeSeriesData).map(
        ([date, values]: [string, any]) => ({
          date,
          open: parseFloat(values["1. open"]) || 0,
          high: parseFloat(values["2. high"]) || 0,
          low: parseFloat(values["3. low"]) || 0,
          close: parseFloat(values["4. close"]) || 0,
          volume: parseInt(values["5. volume"]) || 0,
          adjustedClose: parseFloat(values["5. adjusted close"]) || undefined,
          dividendAmount: parseFloat(values["7. dividend amount"]) || undefined,
          splitCoefficient:
            parseFloat(values["8. split coefficient"]) || undefined,
        })
      );
    } catch (error: any) {
      // Si es rate limit, solo log y retornar null
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para ${symbol}`);
        return null;
      }
      this.logger.error(
        `Error obteniendo datos históricos para ${symbol}:`,
        error
      );
      return null;
    }
  }

  /**
   * Buscar símbolos por keywords
   */
  async searchSymbols(keywords: string): Promise<SearchResult[]> {
    try {
      const cacheKey = this.baseApi.generateCacheKey("SYMBOL_SEARCH", {
        keywords,
      });
      const data = (await this.baseApi.makeRequest(
        { function: "SYMBOL_SEARCH", keywords: keywords.toUpperCase() },
        cacheKey
      )) as any;

      const matches = data.bestMatches;
      if (!matches || !Array.isArray(matches)) {
        this.logger.warn(`No se encontraron símbolos para: ${keywords}`);
        return [];
      }

      return matches.map((match: any) => ({
        symbol: match["1. symbol"],
        name: match["2. name"],
        type: match["3. type"],
        region: match["4. region"],
        marketOpen: match["5. marketOpen"],
        marketClose: match["6. marketClose"],
        timezone: match["7. timezone"],
        currency: match["8. currency"],
        matchScore: parseFloat(match["9. matchScore"]) || 0,
      }));
    } catch (error: any) {
      // Si es rate limit, solo log y retornar array vacío
      if (error.code === "RATE_LIMIT") {
        this.logger.warn(`Rate limit alcanzado para búsqueda: ${keywords}`);
        return [];
      }
      this.logger.error(`Error buscando símbolos para ${keywords}:`, error);
      return [];
    }
  }

  /**
   * Calcular métricas financieras básicas
   */
  async calculateFinancialMetrics(
    symbol: string
  ): Promise<FinancialMetrics | null> {
    try {
      const [quote, overview, historicalData] = await Promise.allSettled([
        this.getStockQuote(symbol),
        this.getCompanyOverview(symbol),
        this.getHistoricalData(symbol, "daily", "compact"),
      ]);

      // Verificar que tenemos datos mínimos
      if (quote.status === "rejected" || !quote.value) {
        this.logger.warn(
          `Datos insuficientes para calcular métricas para ${symbol}`
        );
        return null;
      }

      const quoteData = quote.value;
      const overviewData =
        overview.status === "fulfilled" ? overview.value : null;
      const historicalDataArray =
        historicalData.status === "fulfilled" ? historicalData.value : null;

      // Calcular métricas básicas
      const metrics: FinancialMetrics = {
        symbol,
        currentPrice: quoteData.price,
        volatility: 0,
        sharpeRatio: 0,
        totalReturn:
          ((quoteData.price - quoteData.previousClose) /
            quoteData.previousClose) *
          100,
        volume: quoteData.volume,
        marketCap: parseFloat(overviewData?.marketCap || "0"),
        beta: parseFloat(overviewData?.beta || "0"),
        peRatio: parseFloat(overviewData?.peRatio || "0"),
        dividendYield: parseFloat(overviewData?.dividendYield || "0"),
      };

      // Calcular volatilidad y Sharpe ratio si tenemos datos históricos
      if (historicalDataArray && historicalDataArray.length >= 30) {
        const returns = this.calculateReturns(historicalDataArray.slice(0, 30));
        metrics.volatility = this.calculateVolatility(returns);
        metrics.sharpeRatio = this.calculateSharpeRatio(returns);
      }

      return metrics;
    } catch (error) {
      this.logger.error(`Error calculando métricas para ${symbol}:`, error);
      return null;
    }
  }

  /**
   * Obtener múltiples cotizaciones en paralelo
   */
  async getMultipleQuotes(symbols: string[]): Promise<(StockQuote | null)[]> {
    const results = await Promise.allSettled(
      symbols.map((symbol) => this.getStockQuote(symbol))
    );

    return results.map((result) =>
      result.status === "fulfilled" ? result.value : null
    );
  }

  // ===== MÉTODOS AUXILIARES =====

  private getTimeSeriesKey(interval: string): string {
    const keyMap: { [key: string]: string } = {
      daily: "Time Series (Daily)",
      weekly: "Weekly Time Series",
      monthly: "Monthly Time Series",
    };
    return keyMap[interval] || "Time Series (Daily)";
  }

  private calculateReturns(data: TimeSeriesData[]): number[] {
    return data
      .map((day, i) => {
        if (i === 0) return 0;
        return (day.close - data[i - 1].close) / data[i - 1].close;
      })
      .slice(1);
  }

  private calculateVolatility(returns: number[]): number {
    if (returns.length === 0) return 0;

    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const variance =
      returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) /
      returns.length;

    return Math.sqrt(variance) * Math.sqrt(252) * 100; // Anualizada en porcentaje
  }

  private calculateSharpeRatio(returns: number[]): number {
    if (returns.length === 0) return 0;

    const meanReturn =
      returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const volatility = this.calculateVolatility(returns) / 100; // Convertir de porcentaje a decimal
    const riskFreeRate = 0.02; // 2% anual

    const excessReturn = meanReturn * 252 - riskFreeRate;
    return volatility > 0 ? excessReturn / volatility : 0;
  }
}
