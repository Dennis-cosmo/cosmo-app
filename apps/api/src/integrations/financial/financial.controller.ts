import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
  Param,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { AlphaVantageService } from "./alpha-vantage.service";
import { CompanyFinancialEnhancerService } from "./company-financial-enhancer.service";

@ApiTags("financial")
@Controller("financial")
@UseGuards(JwtAuthGuard)
export class FinancialController {
  constructor(
    private readonly alphaVantageService: AlphaVantageService,
    private readonly companyEnhancerService: CompanyFinancialEnhancerService
  ) {}

  @Get("quote")
  @ApiOperation({
    summary: "Obtener cotización en tiempo real de una acción",
  })
  @ApiQuery({
    name: "symbol",
    required: true,
    description: "Símbolo de la acción (ej: AAPL, MSFT, TSLA)",
  })
  @ApiResponse({
    status: 200,
    description: "Cotización obtenida exitosamente",
  })
  async getStockQuote(@Query("symbol") symbol: string) {
    return this.alphaVantageService.getStockQuote(symbol);
  }

  @Get("overview")
  @ApiOperation({
    summary: "Obtener información general de una empresa",
  })
  @ApiQuery({
    name: "symbol",
    required: true,
    description: "Símbolo de la acción",
  })
  @ApiResponse({
    status: 200,
    description: "Información de la empresa obtenida",
  })
  async getCompanyOverview(@Query("symbol") symbol: string) {
    return this.alphaVantageService.getCompanyOverview(symbol);
  }

  @Get("esg")
  @ApiOperation({
    summary: "Obtener puntuación ESG de una empresa",
  })
  @ApiQuery({
    name: "symbol",
    required: true,
    description: "Símbolo de la acción",
  })
  @ApiResponse({
    status: 200,
    description: "Puntuación ESG obtenida",
  })
  async getESGScore(@Query("symbol") symbol: string) {
    return this.alphaVantageService.getESGScore(symbol);
  }

  @Get("metrics")
  @ApiOperation({
    summary: "Obtener métricas financieras calculadas",
  })
  @ApiQuery({
    name: "symbol",
    required: true,
    description: "Símbolo de la acción",
  })
  @ApiResponse({
    status: 200,
    description: "Métricas financieras calculadas",
  })
  async getFinancialMetrics(@Query("symbol") symbol: string) {
    return this.alphaVantageService.calculateFinancialMetrics(symbol);
  }

  @Get("historical")
  @ApiOperation({
    summary: "Obtener datos históricos de precios",
  })
  @ApiQuery({
    name: "symbol",
    required: true,
    description: "Símbolo de la acción",
  })
  @ApiQuery({
    name: "interval",
    required: false,
    enum: ["daily", "weekly", "monthly"],
    description: "Intervalo de tiempo",
  })
  @ApiResponse({
    status: 200,
  })
  async getHistoricalData(
    @Query("symbol") symbol: string,
    @Query("interval") interval: "daily" | "weekly" | "monthly" = "daily"
  ) {
    return this.alphaVantageService.getHistoricalData(symbol, interval);
  }

  @Get("benchmarks/search")
  @ApiOperation({
    summary: "Buscar benchmarks/ETFs por keywords",
  })
  @ApiQuery({
    name: "keywords",
    required: true,
    description: "Palabras clave para buscar (ej: ESG, MSCI, S&P)",
  })
  @ApiResponse({
    status: 200,
    description: "Resultados de búsqueda de benchmarks",
  })
  async searchBenchmarks(@Query("keywords") keywords: string) {
    return this.alphaVantageService.searchBenchmarks(keywords);
  }

  @Get("benchmarks/popular")
  @ApiOperation({
    summary: "Obtener benchmarks populares",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de benchmarks populares",
  })
  async getPopularBenchmarks() {
    return this.alphaVantageService.getPopularBenchmarks();
  }

  @Get("benchmarks/esg")
  @ApiOperation({
    summary: "Obtener benchmarks ESG específicos",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de benchmarks ESG",
  })
  async getESGBenchmarks() {
    return this.alphaVantageService.getESGBenchmarks();
  }

  @Get("benchmarks/:symbol")
  @ApiOperation({
    summary: "Obtener datos completos de un benchmark específico",
  })
  @ApiResponse({
    status: 200,
    description: "Datos completos del benchmark",
  })
  async getBenchmarkData(@Param("symbol") symbol: string) {
    return this.alphaVantageService.getBenchmarkData(symbol);
  }

  // ===== ENDPOINTS PARA MEJORAR EMPRESAS EXISTENTES =====

  @Get("companies/enhanceable")
  @ApiOperation({
    summary: "Obtener empresas que pueden ser mejoradas con datos financieros",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de empresas mejorables",
  })
  async getEnhanceableCompanies() {
    return this.companyEnhancerService.getEnhanceableCompanies();
  }

  @Post("companies/enhance")
  @ApiOperation({
    summary: "Complementar empresa con datos financieros externos",
  })
  @ApiResponse({
    status: 200,
    description: "Empresa mejorada con datos financieros",
  })
  async enhanceCompany(@Body() body: { companyId: string }) {
    return this.companyEnhancerService.enhanceCompanyFinancialData(
      body.companyId
    );
  }

  @Post("companies/enhance-multiple")
  @ApiOperation({
    summary: "Complementar múltiples empresas con datos financieros",
  })
  @ApiResponse({
    status: 200,
    description: "Empresas mejoradas con datos financieros",
  })
  async enhanceMultipleCompanies(@Body() body: { companyIds: string[] }) {
    return this.companyEnhancerService.enhanceMultipleCompanies(
      body.companyIds
    );
  }

  @Post("portfolios/enhance-metrics")
  @ApiOperation({
    summary: "Mejorar métricas de portfolio con datos financieros reales",
  })
  @ApiResponse({
    status: 200,
    description: "Métricas de portfolio mejoradas",
  })
  async enhancePortfolioMetrics(@Body() body: { portfolioCompanies: any[] }) {
    return this.companyEnhancerService.enhancePortfolioMetrics(
      body.portfolioCompanies
    );
  }

  // ===== ENDPOINTS DE MONITOREO Y ESTADÍSTICAS =====

  @Get("stats")
  @ApiOperation({
    summary: "Obtener estadísticas del servicio Alpha Vantage",
  })
  @ApiResponse({
    status: 200,
    description: "Estadísticas del servicio",
  })
  async getServiceStats() {
    return this.alphaVantageService.getServiceStats();
  }

  @Get("health")
  @ApiOperation({
    summary: "Verificar estado de salud de la API Alpha Vantage",
  })
  @ApiResponse({
    status: 200,
    description: "Estado de salud del servicio",
  })
  async checkApiHealth() {
    return this.alphaVantageService.checkApiHealth();
  }

  @Post("cache/clear")
  @ApiOperation({
    summary: "Limpiar cache del servicio Alpha Vantage",
  })
  @ApiResponse({
    status: 200,
    description: "Cache limpiado exitosamente",
  })
  async clearCache() {
    await this.alphaVantageService.clearCache();
    return { message: "Cache limpiado exitosamente" };
  }

  @Post("cache/clear-redis")
  @ApiOperation({
    summary: "Limpiar cache Redis del servicio Alpha Vantage",
  })
  @ApiResponse({
    status: 200,
    description: "Cache Redis limpiado exitosamente",
  })
  async clearRedisCache() {
    await this.alphaVantageService.clearRedisCache();
    return { message: "Cache Redis limpiado exitosamente" };
  }

  @Get("rate-limits")
  @ApiOperation({
    summary: "Obtener información de rate limits",
  })
  @ApiResponse({
    status: 200,
    description: "Información de rate limits",
  })
  async getRateLimitInfo() {
    const baseInfo = this.alphaVantageService.getRateLimitInfo();
    const globalStatus = this.alphaVantageService.getGlobalRateLimitStatus();

    return {
      ...baseInfo,
      globalStatus,
    };
  }

  @Post("rate-limits/reset")
  @ApiOperation({
    summary: "Resetear rate limit global",
  })
  @ApiResponse({
    status: 200,
    description: "Rate limit reseteado exitosamente",
  })
  async resetRateLimit() {
    this.alphaVantageService.resetGlobalRateLimit();
    return { message: "Rate limit global reseteado exitosamente" };
  }
}
