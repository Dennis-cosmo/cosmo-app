import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CompanyProfile } from "@cosmo/database";
import { AlphaVantageService } from "./alpha-vantage.service";
import { StockDataService } from "./services/stock-data.service";
import { ESGService } from "./services/esg.service";

export interface EnhancedCompanyProfile extends CompanyProfile {
  financialData?: {
    stockSymbol?: string;
    currentPrice?: number;
    marketCap?: number;
    peRatio?: number;
    dividendYield?: number;
    volatility?: number;
    sharpeRatio?: number;
    totalReturn?: number;
    esgScore?: number;
    environmentalScore?: number;
    socialScore?: number;
    governanceScore?: number;
    lastUpdated?: Date;
  };
}

export interface CompanyFinancialEnhancement {
  companyId: string;
  companyName: string;
  stockSymbol?: string;
  financialData?: {
    currentPrice?: number;
    marketCap?: number;
    peRatio?: number;
    dividendYield?: number;
    volatility?: number;
    sharpeRatio?: number;
    totalReturn?: number;
  };
  esgData?: {
    esgScore?: number;
    environmentalScore?: number;
    socialScore?: number;
    governanceScore?: number;
    controversyLevel?: number;
  };
  enhancementStatus: "enhanced" | "partial" | "not_found" | "error";
  lastUpdated?: Date;
}

@Injectable()
export class CompanyFinancialEnhancerService {
  private readonly logger = new Logger(CompanyFinancialEnhancerService.name);

  constructor(
    @InjectRepository(CompanyProfile)
    private readonly companyProfileRepository: Repository<CompanyProfile>,
    private readonly alphaVantageService: AlphaVantageService,
    private readonly stockDataService: StockDataService,
    private readonly esgService: ESGService
  ) {}

  /**
   * Buscar símbolo de acción basado en el nombre de la empresa
   */
  private async findStockSymbol(companyName: string): Promise<string | null> {
    try {
      // Mapeo básico de nombres de empresas a símbolos
      const symbolMap: Record<string, string> = {
        // Empresas tecnológicas
        "Apple Inc": "AAPL",
        Apple: "AAPL",
        "Microsoft Corporation": "MSFT",
        Microsoft: "MSFT",
        "Alphabet Inc": "GOOGL",
        Google: "GOOGL",
        "Amazon.com Inc": "AMZN",
        Amazon: "AMZN",
        "Meta Platforms Inc": "META",
        Facebook: "META",
        "Tesla Inc": "TSLA",
        Tesla: "TSLA",
        "NVIDIA Corporation": "NVDA",
        NVIDIA: "NVDA",
        "Netflix Inc": "NFLX",
        Netflix: "NFLX",
        "Salesforce Inc": "CRM",
        Salesforce: "CRM",
        "Adobe Inc": "ADBE",
        Adobe: "ADBE",
        "Oracle Corporation": "ORCL",
        Oracle: "ORCL",
        "Intel Corporation": "INTC",
        Intel: "INTC",
        "Cisco Systems Inc": "CSCO",
        Cisco: "CSCO",

        // Empresas financieras
        "JPMorgan Chase & Co": "JPM",
        JPMorgan: "JPM",
        "Bank of America Corp": "BAC",
        "Bank of America": "BAC",
        "Wells Fargo & Co": "WFC",
        "Wells Fargo": "WFC",
        "Goldman Sachs Group Inc": "GS",
        "Goldman Sachs": "GS",

        // Empresas de consumo
        "Procter & Gamble Co": "PG",
        "Procter & Gamble": "PG",
        "Coca-Cola Co": "KO",
        "Coca-Cola": "KO",
        "PepsiCo Inc": "PEP",
        PepsiCo: "PEP",
        "Walmart Inc": "WMT",
        Walmart: "WMT",
        "Johnson & Johnson": "JNJ",
        "Pfizer Inc": "PFE",
        Pfizer: "PFE",

        // Empresas industriales
        "General Electric Co": "GE",
        "General Electric": "GE",
        "Boeing Co": "BA",
        Boeing: "BA",
        "3M Co": "MMM",
        "3M": "MMM",

        // Empresas de energía
        "Exxon Mobil Corp": "XOM",
        "Exxon Mobil": "XOM",
        "Chevron Corp": "CVX",
        Chevron: "CVX",
        ConocoPhillips: "COP",

        // Empresas de telecomunicaciones
        "AT&T Inc": "T",
        "AT&T": "T",
        "Verizon Communications Inc": "VZ",
        Verizon: "VZ",
        "T-Mobile US Inc": "TMUS",
        "T-Mobile": "TMUS",
      };

      // Buscar coincidencia exacta
      if (symbolMap[companyName]) {
        return symbolMap[companyName];
      }

      // Buscar coincidencia parcial
      const normalizedName = companyName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      for (const [name, symbol] of Object.entries(symbolMap)) {
        const normalizedMapName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
        if (
          normalizedName.includes(normalizedMapName) ||
          normalizedMapName.includes(normalizedName)
        ) {
          return symbol;
        }
      }

      return null;
    } catch (error) {
      this.logger.error(`Error buscando símbolo para ${companyName}:`, error);
      return null;
    }
  }

  /**
   * Complementar una empresa específica con datos financieros
   */
  async enhanceCompanyFinancialData(
    companyId: string
  ): Promise<CompanyFinancialEnhancement> {
    try {
      const company = await this.companyProfileRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        return {
          companyId,
          companyName: "Unknown",
          enhancementStatus: "not_found",
        };
      }

      const stockSymbol = await this.findStockSymbol(company.companyName);

      if (!stockSymbol) {
        return {
          companyId,
          companyName: company.companyName,
          enhancementStatus: "not_found",
          lastUpdated: new Date(),
        };
      }

      // Obtener datos financieros
      let financialData = {};
      let esgData = {};
      let enhancementStatus: "enhanced" | "partial" | "not_found" | "error" =
        "partial";

      try {
        // Obtener datos usando servicios especializados
        const [quote, metrics, esgScore, overview] = await Promise.allSettled([
          this.stockDataService.getStockQuote(stockSymbol),
          this.stockDataService.calculateFinancialMetrics(stockSymbol),
          this.esgService.getESGScore(stockSymbol),
          this.stockDataService.getCompanyOverview(stockSymbol),
        ]);

        // Procesar datos financieros
        if (quote.status === "fulfilled" && quote.value !== null) {
          financialData = {
            currentPrice: quote.value.price,
            marketCap: quote.value.price * quote.value.volume,
            volatility: 0, // Se calculará con metrics
            sharpeRatio: 0, // Se calculará con metrics
            totalReturn:
              ((quote.value.price - quote.value.previousClose) /
                quote.value.previousClose) *
              100,
          };
        }

        if (metrics.status === "fulfilled" && metrics.value !== null) {
          financialData = {
            ...financialData,
            volatility: metrics.value.volatility,
            sharpeRatio: metrics.value.sharpeRatio,
          };
        }

        if (esgScore.status === "fulfilled" && esgScore.value !== null) {
          esgData = {
            esgScore: esgScore.value.esgScore,
            environmentalScore: esgScore.value.environmentalScore,
            socialScore: esgScore.value.socialScore,
            governanceScore: esgScore.value.governanceScore,
            controversyLevel: esgScore.value.controversyLevel,
          };
        }

        // Determinar estado de mejora
        if (
          quote.status === "fulfilled" &&
          quote.value !== null &&
          metrics.status === "fulfilled" &&
          metrics.value !== null
        ) {
          enhancementStatus = "enhanced";
        } else if (
          (quote.status === "fulfilled" && quote.value !== null) ||
          (metrics.status === "fulfilled" && metrics.value !== null)
        ) {
          enhancementStatus = "partial";
        }
      } catch (error) {
        this.logger.error(
          `Error obteniendo datos financieros para ${stockSymbol}:`,
          error
        );
        enhancementStatus = "error";
      }

      return {
        companyId,
        companyName: company.companyName,
        stockSymbol,
        financialData:
          Object.keys(financialData).length > 0 ? financialData : undefined,
        esgData: Object.keys(esgData).length > 0 ? esgData : undefined,
        enhancementStatus,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error(
        `Error mejorando datos financieros para empresa ${companyId}:`,
        error
      );
      return {
        companyId,
        companyName: "Error",
        enhancementStatus: "error",
        lastUpdated: new Date(),
      };
    }
  }

  /**
   * Complementar múltiples empresas con datos financieros
   */
  async enhanceMultipleCompanies(
    companyIds: string[]
  ): Promise<CompanyFinancialEnhancement[]> {
    const enhancements: CompanyFinancialEnhancement[] = [];

    for (const companyId of companyIds) {
      try {
        const enhancement = await this.enhanceCompanyFinancialData(companyId);
        enhancements.push(enhancement);

        // Pequeña pausa para evitar rate limiting
        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error) {
        this.logger.error(`Error procesando empresa ${companyId}:`, error);
        enhancements.push({
          companyId,
          companyName: "Error",
          enhancementStatus: "error",
          lastUpdated: new Date(),
        });
      }
    }

    return enhancements;
  }

  /**
   * Obtener empresas que pueden ser mejoradas (tienen nombre reconocible)
   */
  async getEnhanceableCompanies(): Promise<
    { id: string; name: string; canEnhance: boolean }[]
  > {
    try {
      const companies = await this.companyProfileRepository.find({
        select: ["id", "companyName"],
      });

      const results = [];
      for (const company of companies) {
        const stockSymbol = await this.findStockSymbol(company.companyName);
        results.push({
          id: company.id,
          name: company.companyName,
          canEnhance: !!stockSymbol,
        });
      }

      return results;
    } catch (error) {
      this.logger.error("Error obteniendo empresas mejorables:", error);
      return [];
    }
  }

  /**
   * Actualizar métricas de portfolio con datos financieros reales
   */
  async enhancePortfolioMetrics(portfolioCompanies: any[]): Promise<any[]> {
    const enhancedCompanies = [];

    for (const pc of portfolioCompanies) {
      try {
        const enhancement = await this.enhanceCompanyFinancialData(
          pc.company_profile_id
        );

        enhancedCompanies.push({
          ...pc,
          financialEnhancement: enhancement,
        });
      } catch (error) {
        this.logger.warn(
          `No se pudo mejorar empresa ${pc.company_profile_id}:`,
          error
        );
        enhancedCompanies.push(pc);
      }
    }

    return enhancedCompanies;
  }
}
