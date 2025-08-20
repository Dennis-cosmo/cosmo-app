import { Injectable, Logger } from "@nestjs/common";
import axios from "axios";

export interface StockQuote {
  symbol: string;
  open: number;
  high: number;
  low: number;
  price: number;
  volume: number;
  latestTradingDay: string;
  previousClose: number;
  change: number;
  changePercent: string;
}

export interface CompanyOverview {
  symbol: string;
  name: string;
  description: string;
  exchange: string;
  currency: string;
  country: string;
  sector: string;
  industry: string;
  marketCap: string;
  peRatio: string;
  dividendYield: string;
  eps: string;
  beta: string;
  fiftyTwoWeekHigh: string;
  fiftyTwoWeekLow: string;
}

export interface ESGScore {
  symbol: string;
  esgScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  controversyLevel: number;
  controversyScore: number;
  peerCount: number;
  peerGroup: string;
  peerEsgScorePerformance: string;
  peerGovernancePerformance: string;
  peerSocialPerformance: string;
  peerEnvironmentPerformance: string;
  peerHighestControversyPerformance: string;
  adjustedEsgScore: number;
  adjustedEnvironmentalScore: number;
  adjustedSocialScore: number;
  adjustedGovernanceScore: number;
  adjustedControversyScore: number;
  totalEsg: number;
  totalEsgPercentile: number;
  environmentPercentile: number;
  socialPercentile: number;
  governancePercentile: number;
  adult: number;
  alcoholic: number;
  animalTesting: number;
  catholic: number;
  controversialWeapons: number;
  smallArms: number;
  furLeather: number;
  gambling: number;
  gmo: number;
  militaryContract: number;
  nuclear: number;
  pesticides: number;
  tobacco: number;
  palmOil: number;
  coal: number;
  other: number;
  totalInsight: number;
  environmentInsight: number;
  socialInsight: number;
  governanceInsight: number;
}

@Injectable()
export class AlphaVantageService {
  private readonly logger = new Logger(AlphaVantageService.name);
  private readonly apiKey: string;
  private readonly baseUrl = "https://www.alphavantage.co/query";

  constructor() {
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || "";
    if (!this.apiKey) {
      this.logger.warn("ALPHA_VANTAGE_API_KEY no configurada");
    }
  }

  /**
   * Obtener cotización en tiempo real de una acción
   * Retorna null si no hay datos disponibles
   */
  async getStockQuote(symbol: string): Promise<StockQuote | null> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "GLOBAL_QUOTE",
          symbol: symbol.toUpperCase(),
          apikey: this.apiKey,
        },
      });

      const data = response.data["Global Quote"];
      if (!data || !data["05. price"]) {
        this.logger.warn(
          `No se encontraron datos de cotización para ${symbol}`
        );
        return null;
      }

      return {
        symbol: data["01. symbol"] || symbol,
        open: parseFloat(data["02. open"]) || 0,
        high: parseFloat(data["03. high"]) || 0,
        low: parseFloat(data["04. low"]) || 0,
        price: parseFloat(data["05. price"]) || 0,
        volume: parseInt(data["06. volume"]) || 0,
        latestTradingDay: data["07. latest trading day"] || "",
        previousClose: parseFloat(data["08. previous close"]) || 0,
        change: parseFloat(data["09. change"]) || 0,
        changePercent: data["10. change percent"] || "0%",
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      this.logger.warn(
        `Error obteniendo cotización para ${symbol}: ${errorMessage}`
      );
      return null;
    }
  }

  /**
   * Obtener información general de la empresa
   */
  async getCompanyOverview(symbol: string): Promise<CompanyOverview> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "OVERVIEW",
          symbol: symbol.toUpperCase(),
          apikey: this.apiKey,
        },
      });

      const data = response.data;
      if (!data.Symbol) {
        throw new Error(`No se encontraron datos para ${symbol}`);
      }

      return {
        symbol: data.Symbol || "",
        name: data.Name || "",
        description: data.Description || "",
        exchange: data.Exchange || "",
        currency: data.Currency || "",
        country: data.Country || "",
        sector: data.Sector || "",
        industry: data.Industry || "",
        marketCap: data.MarketCapitalization || "",
        peRatio: data.PERatio || "",
        dividendYield: data.DividendYield || "",
        eps: data.EPS || "",
        beta: data.Beta || "",
        fiftyTwoWeekHigh: data["52WeekHigh"] || "",
        fiftyTwoWeekLow: data["52WeekLow"] || "",
      };
    } catch (error) {
      this.logger.error(`Error obteniendo overview para ${symbol}:`, error);
      throw error;
    }
  }

  /**
   * Obtener puntuación ESG de una empresa
   * Retorna null si no hay datos disponibles
   */
  async getESGScore(symbol: string): Promise<ESGScore | null> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "ESG_RATING",
          symbol: symbol.toUpperCase(),
          apikey: this.apiKey,
        },
      });

      const data = response.data;

      // Verificar si hay datos válidos
      if (!data.symbol || !data.totalEsg) {
        this.logger.warn(`No se encontraron datos ESG para ${symbol}`);
        return null;
      }

      return {
        symbol: data.symbol,
        esgScore: parseFloat(data.totalEsg) || 0,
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
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      this.logger.warn(
        `Error obteniendo ESG score para ${symbol}: ${errorMessage}`
      );
      return null;
    }
  }

  /**
   * Obtener datos históricos de precios
   * Retorna null si no hay datos disponibles
   */
  async getHistoricalData(
    symbol: string,
    interval: "daily" | "weekly" | "monthly" = "daily"
  ): Promise<any[] | null> {
    try {
      const response = await axios.get(this.baseUrl, {
        params: {
          function: "TIME_SERIES_" + interval.toUpperCase(),
          symbol: symbol.toUpperCase(),
          apikey: this.apiKey,
          outputsize: "compact", // Últimos 100 puntos
        },
      });

      const timeSeriesKey = `Time Series (${interval.charAt(0).toUpperCase() + interval.slice(1)})`;
      const data = response.data[timeSeriesKey];

      if (!data) {
        this.logger.warn(`No se encontraron datos históricos para ${symbol}`);
        return null;
      }

      return Object.entries(data).map(([date, values]: [string, any]) => ({
        date,
        open: parseFloat(values["1. open"]) || 0,
        high: parseFloat(values["2. high"]) || 0,
        low: parseFloat(values["3. low"]) || 0,
        close: parseFloat(values["4. close"]) || 0,
        volume: parseInt(values["5. volume"]) || 0,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      this.logger.warn(
        `Error obteniendo datos históricos para ${symbol}: ${errorMessage}`
      );
      return null;
    }
  }

  /**
   * Calcular métricas financieras básicas
   * Retorna null si no hay datos suficientes
   */
  async calculateFinancialMetrics(symbol: string): Promise<any | null> {
    try {
      const [quote, historicalData] = await Promise.all([
        this.getStockQuote(symbol),
        this.getHistoricalData(symbol, "daily"),
      ]);

      // Verificar que tenemos datos mínimos
      if (!quote || !historicalData || historicalData.length < 2) {
        this.logger.warn(
          `Datos insuficientes para calcular métricas para ${symbol}`
        );
        return null;
      }

      // Calcular volatilidad (desviación estándar de retornos)
      const returns = historicalData
        .slice(0, 30)
        .map((day, i, arr) => {
          if (i === 0) return 0;
          return (day.close - arr[i - 1].close) / arr[i - 1].close;
        })
        .slice(1);

      const meanReturn =
        returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
      const variance =
        returns.reduce((sum, ret) => sum + Math.pow(ret - meanReturn, 2), 0) /
        returns.length;
      const volatility = Math.sqrt(variance) * Math.sqrt(252); // Anualizada

      // Calcular Sharpe Ratio (asumiendo risk-free rate de 2%)
      const riskFreeRate = 0.02;
      const excessReturn = meanReturn * 252 - riskFreeRate;
      const sharpeRatio = excessReturn / volatility;

      return {
        symbol,
        currentPrice: quote.price,
        volatility: volatility * 100, // En porcentaje
        sharpeRatio,
        totalReturn:
          ((quote.price - quote.previousClose) / quote.previousClose) * 100,
        volume: quote.volume,
        marketCap: quote.price * quote.volume, // Estimación básica
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      this.logger.warn(
        `Error calculando métricas para ${symbol}: ${errorMessage}`
      );
      return null;
    }
  }
}
