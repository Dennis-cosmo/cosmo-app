import { Controller, Get, Post, Query, Body, UseGuards } from "@nestjs/common";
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
    description: "Datos históricos obtenidos",
  })
  async getHistoricalData(
    @Query("symbol") symbol: string,
    @Query("interval") interval: "daily" | "weekly" | "monthly" = "daily"
  ) {
    return this.alphaVantageService.getHistoricalData(symbol, interval);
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
}
