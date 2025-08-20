import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Res,
  NotFoundException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { Request as ExpressRequest } from "express";
import { PortfolioService } from "./portfolios.service";
import {
  CreatePortfolioDto,
  UpdatePortfolioDto,
  PortfolioFilters,
} from "../../../../packages/shared/src/types/portfolio.types";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { Public } from "../auth/decorators/public.decorator";
import {
  PortfolioAnalysisService,
  PortfolioAnalysisOptions,
} from "./services/portfolio-analysis.service";
import {
  PortfolioPdfGeneratorService,
  PortfolioReportData,
} from "./services/portfolio-pdf-generator.service";
import { PortfolioAnalysisStorageService } from "./services/portfolio-analysis-storage.service";
import { PortfolioComparisonService } from "./services/portfolio-comparison.service";
import { ApiOperation, ApiResponse, ApiQuery } from "@nestjs/swagger";
import { Response } from "express";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Portfolio } from "@cosmo/database";
import { AlphaVantageService } from "../integrations/financial/alpha-vantage.service";

@Controller("portfolios")
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  private readonly logger = new Logger(PortfolioController.name);

  constructor(
    private readonly portfolioService: PortfolioService,
    private readonly portfolioAnalysisService: PortfolioAnalysisService,
    private readonly portfolioPdfGeneratorService: PortfolioPdfGeneratorService,
    private readonly portfolioAnalysisStorageService: PortfolioAnalysisStorageService,
    private readonly portfolioComparisonService: PortfolioComparisonService,
    private readonly alphaVantageService: AlphaVantageService,
    @InjectRepository(Portfolio)
    private readonly portfolioRepository: Repository<Portfolio>
  ) {}

  @Post()
  async createPortfolio(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Body() createPortfolioDto: CreatePortfolioDto
  ) {
    return this.portfolioService.createPortfolio(
      req.user.id,
      createPortfolioDto
    );
  }

  @Get()
  async getPortfolios(
    @Request() req: ExpressRequest & { user: { id: string } }
  ) {
    return this.portfolioService.getPortfoliosByUserId(req.user.id);
  }

  @Get("available-companies")
  @Public()
  async getAvailableCompanies(
    @Query("searchTerm") searchTerm?: string,
    @Query("countries") countries?: string,
    @Query("minScore") minScore?: number,
    @Query("maxScore") maxScore?: number,
    @Query("minTaxonomyAlignment") minTaxonomyAlignment?: number,
    @Query("sustainabilityLevel") sustainabilityLevel?: string,
    @Query("minAnnualRevenue") minAnnualRevenue?: number,
    @Query("maxAnnualRevenue") maxAnnualRevenue?: number,
    @Query("minSustainableRevenueRatio") minSustainableRevenueRatio?: number,
    @Query("maxSustainableRevenueRatio") maxSustainableRevenueRatio?: number,
    @Query("hasGreenFinancing") hasGreenFinancing?: boolean,
    @Query("minGreenFinancingRatio") minGreenFinancingRatio?: number,
    @Query("maxEsgRiskScore") maxEsgRiskScore?: number,
    @Query("hasEsgReport") hasEsgReport?: boolean,
    @Query("minOverallESGScore") minOverallESGScore?: number,
    // === NUEVOS FILTROS FINANCIEROS ===
    @Query("minSustainableTurnover") minSustainableTurnover?: number,
    @Query("maxSustainableTurnover") maxSustainableTurnover?: number,
    @Query("minSustainableCapex") minSustainableCapex?: number,
    @Query("maxSustainableCapex") maxSustainableCapex?: number,
    @Query("minSustainableOpex") minSustainableOpex?: number,
    @Query("maxSustainableOpex") maxSustainableOpex?: number,
    @Query("minEbitda") minEbitda?: number,
    @Query("maxEbitda") maxEbitda?: number
  ) {
    const filters: PortfolioFilters = {
      searchTerm,
      countries: countries ? countries.split(",") : undefined,
      minScore,
      maxScore,
      minTaxonomyAlignment,
      sustainabilityLevel: sustainabilityLevel
        ? sustainabilityLevel.split(",")
        : undefined,
      minAnnualRevenue,
      maxAnnualRevenue,
      minSustainableRevenueRatio,
      maxSustainableRevenueRatio,
      hasGreenFinancing,
      minGreenFinancingRatio,
      maxEsgRiskScore,
      hasEsgReport,
      minOverallESGScore,
      // === NUEVOS FILTROS FINANCIEROS ===
      minSustainableTurnover,
      maxSustainableTurnover,
      minSustainableCapex,
      maxSustainableCapex,
      minSustainableOpex,
      maxSustainableOpex,
      minEbitda,
      maxEbitda,
    };

    return this.portfolioService.getAvailableCompanies(filters);
  }

  /**
   * Obtiene benchmarks disponibles
   */
  @Get("benchmarks")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Obtiene benchmarks disponibles" })
  @ApiResponse({ status: 200, description: "Benchmarks obtenidos" })
  async getBenchmarks() {
    try {
      const benchmarks =
        await this.portfolioComparisonService.getAvailableBenchmarks();
      return {
        success: true,
        data: benchmarks,
        message: "Benchmarks obtenidos exitosamente",
      };
    } catch (error: any) {
      this.logger.error("Error obteniendo benchmarks:", error);
      throw new BadRequestException(error.message);
    }
  }

  @Get(":id")
  async getPortfolioById(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Param("id") id: string
  ) {
    return this.portfolioService.getPortfolioById(id);
  }

  @Put(":id")
  async updatePortfolio(
    @Param("id") id: string,
    @Body() updatePortfolioDto: UpdatePortfolioDto
  ) {
    return this.portfolioService.updatePortfolio(id, updatePortfolioDto);
  }

  @Delete(":id")
  async deletePortfolio(@Param("id") id: string) {
    return this.portfolioService.deletePortfolio(id);
  }

  @Get(":id/kpis")
  async getPortfolioKPIs(@Param("id") id: string) {
    const portfolio = await this.portfolioService.getPortfolioById(id);
    return portfolio.portfolioKPIs;
  }

  @Post(":id/recalculate-weights")
  async recalculatePortfolioWeights(
    @Request() req: ExpressRequest & { user: { id: string } },
    @Param("id") portfolioId: string,
    @Body()
    body: {
      weightMethod:
        | "all"
        | "equal"
        | "market_cap"
        | "risk_adjusted"
        | "esg_score";
    }
  ) {
    return this.portfolioService.recalculatePortfolioWeights(
      portfolioId,
      body.weightMethod
    );
  }

  /**
   * Analiza un portfolio completo
   */
  @Post(":id/analyze")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Analiza un portfolio completo" })
  @ApiResponse({ status: 200, description: "Análisis completado" })
  async analyzePortfolio(
    @Param("id") portfolioId: string,
    @Body() analysisOptions: PortfolioAnalysisOptions,
    @Request() req: any
  ) {
    try {
      // Verificar que el portfolio pertenece al usuario
      const portfolio =
        await this.portfolioService.getPortfolioById(portfolioId);
      if (!portfolio) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      const analysisResult =
        await this.portfolioAnalysisService.analyzePortfolio(
          portfolioId,
          analysisOptions
        );

      return {
        success: true,
        data: analysisResult,
        message: "Análisis completado exitosamente",
      };
    } catch (error: any) {
      this.logger.error(`Error analizando portfolio ${portfolioId}:`, error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Genera un reporte PDF del portfolio
   */
  @Post(":id/report/pdf")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Genera un reporte PDF del portfolio" })
  @ApiResponse({ status: 200, description: "PDF generado exitosamente" })
  async generatePortfolioReport(
    @Param("id") portfolioId: string,
    @Body()
    reportOptions: {
      includeAiAnalysis?: boolean;
      includeBenchmarkComparison?: boolean;
      includeTrendAnalysis?: boolean;
      includeComplianceCheck?: boolean;
    },
    @Request() req: any,
    @Res() res: Response
  ) {
    try {
      // Verificar que el portfolio pertenece al usuario
      const portfolio =
        await this.portfolioService.getPortfolioById(portfolioId);
      if (!portfolio) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Verificar que el portfolio pertenece al usuario autenticado
      if (portfolio.userId !== req.user.id) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Obtener el análisis más reciente
      const latestAnalysis =
        await this.portfolioAnalysisStorageService.getLatestAnalysis(
          portfolioId
        );

      if (!latestAnalysis || latestAnalysis.status !== "completed") {
        throw new BadRequestException(
          "No hay un análisis completado disponible para generar el reporte. Ejecuta un análisis primero."
        );
      }

      // Generar PDF
      const reportData: PortfolioReportData = {
        portfolioName: portfolio.name,
        portfolioId: portfolio.id,
        reportDate: new Date(),
        analysisResult: latestAnalysis.analysisData,
        metadata: {
          generatedBy: req.user.email,
          reportType: "portfolio_analysis",
          version: "1.0.0",
        },
      };

      const pdfBuffer =
        await this.portfolioPdfGeneratorService.generatePortfolioReport(
          reportData
        );

      // Configurar headers para descarga
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="portfolio_analysis_${portfolio.name.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      res.send(pdfBuffer);
    } catch (error: any) {
      this.logger.error(
        `Error generando reporte PDF para portfolio ${portfolioId}:`,
        error
      );
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Inicia un análisis asíncrono del portfolio
   */
  @Post(":id/analyze")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Inicia análisis asíncrono del portfolio" })
  @ApiResponse({ status: 200, description: "Análisis iniciado" })
  async startAnalysis(
    @Param("id") portfolioId: string,
    @Body() analysisOptions: PortfolioAnalysisOptions,
    @Request() req: any
  ) {
    try {
      // Verificar que el portfolio pertenece al usuario
      const portfolio =
        await this.portfolioService.getPortfolioById(portfolioId);
      if (!portfolio) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Verificar que el portfolio pertenece al usuario autenticado
      if (portfolio.userId !== req.user.id) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Crear análisis pendiente en la base de datos
      const pendingAnalysis =
        await this.portfolioAnalysisStorageService.createPendingAnalysis(
          portfolioId
        );

      // Iniciar análisis en background (no esperar)
      this.portfolioAnalysisService
        .analyzePortfolio(portfolioId, analysisOptions)
        .then(async (analysisResult) => {
          // Guardar resultado en la base de datos
          await this.portfolioAnalysisStorageService.updateAnalysisData(
            pendingAnalysis.id,
            analysisResult,
            {
              confidenceLevel: analysisResult.metadata.confidenceLevel,
              dataQuality: analysisResult.metadata.dataQuality,
              analysisDate: new Date(),
              processingTime: Date.now() - pendingAnalysis.createdAt.getTime(),
              aiProvider: "deepseek",
            }
          );
        })
        .catch(async (error) => {
          // Marcar como fallido
          await this.portfolioAnalysisStorageService.updateAnalysisStatus(
            pendingAnalysis.id,
            "failed",
            error.message
          );
        });

      return {
        success: true,
        data: {
          analysisId: pendingAnalysis.id,
          status: "pending",
          message:
            "Análisis iniciado. Los resultados estarán disponibles pronto.",
        },
        message: "Análisis iniciado exitosamente",
      };
    } catch (error: any) {
      this.logger.error(
        `Error iniciando análisis del portfolio ${portfolioId}:`,
        error
      );
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Obtiene el análisis más reciente del portfolio (incluyendo pendientes)
   */
  @Get(":id/analysis")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Obtiene el análisis más reciente del portfolio" })
  @ApiResponse({ status: 200, description: "Análisis obtenido" })
  async getLatestAnalysis(
    @Param("id") portfolioId: string,
    @Request() req: any
  ) {
    try {
      // Verificar que el portfolio pertenece al usuario
      const portfolio =
        await this.portfolioService.getPortfolioById(portfolioId);
      if (!portfolio) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Verificar que el portfolio pertenece al usuario autenticado
      if (portfolio.userId !== req.user.id) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Obtener análisis más reciente (incluyendo pendientes) usando consulta SQL directa
      const analysisResults = await this.portfolioRepository.query(
        `SELECT id, portfolio_id, analysis_data, metadata, status, created_at, updated_at, error_message
         FROM portfolio_analyses 
         WHERE portfolio_id = $1
         ORDER BY created_at DESC 
         LIMIT 1`,
        [portfolioId]
      );

      if (!analysisResults || analysisResults.length === 0) {
        return {
          success: false,
          data: null,
          message: "No hay análisis disponible para este portfolio",
        };
      }

      const analysis = analysisResults[0];

      return {
        success: true,
        data: {
          analysisId: analysis.id,
          status: analysis.status,
          analysisData: analysis.analysis_data,
          metadata: analysis.metadata,
          createdAt: analysis.created_at,
          updatedAt: analysis.updated_at,
          errorMessage: analysis.error_message,
        },
        message: "Análisis obtenido exitosamente",
      };
    } catch (error: any) {
      this.logger.error(
        `Error obteniendo análisis del portfolio ${portfolioId}:`,
        error
      );
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Obtiene un análisis específico por ID
   */
  @Get("analysis/:analysisId")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Obtiene un análisis específico por ID" })
  @ApiResponse({ status: 200, description: "Análisis obtenido" })
  async getAnalysisById(
    @Param("analysisId") analysisId: string,
    @Request() req: any
  ) {
    try {
      // Obtener análisis específico usando consulta SQL directa
      const analysisResults = await this.portfolioRepository.query(
        `SELECT pa.id, pa.portfolio_id, pa.analysis_data, pa.metadata, pa.status, 
                pa.created_at, pa.updated_at, pa.error_message,
                p.user_id
         FROM portfolio_analyses pa
         JOIN portfolios p ON pa.portfolio_id = p.id
         WHERE pa.id = $1`,
        [analysisId]
      );

      if (!analysisResults || analysisResults.length === 0) {
        throw new NotFoundException("Análisis no encontrado");
      }

      const analysis = analysisResults[0];

      // Verificar que el portfolio pertenece al usuario autenticado
      if (analysis.user_id !== req.user.id) {
        throw new NotFoundException("Análisis no encontrado");
      }

      return {
        success: true,
        data: {
          analysisId: analysis.id,
          portfolioId: analysis.portfolio_id,
          status: analysis.status,
          analysisData: analysis.analysis_data,
          metadata: analysis.metadata,
          createdAt: analysis.created_at,
          updatedAt: analysis.updated_at,
          errorMessage: analysis.error_message,
        },
        message: "Análisis obtenido exitosamente",
      };
    } catch (error: any) {
      this.logger.error(`Error obteniendo análisis ${analysisId}:`, error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Obtiene métricas rápidas del portfolio
   */
  @Get(":id/metrics")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Obtiene métricas rápidas del portfolio" })
  @ApiResponse({ status: 200, description: "Métricas obtenidas" })
  async getPortfolioMetrics(
    @Param("id") portfolioId: string,
    @Request() req: any
  ) {
    try {
      // Verificar que el portfolio pertenece al usuario
      const portfolio =
        await this.portfolioService.getPortfolioById(portfolioId);
      if (!portfolio) {
        throw new NotFoundException("Portfolio no encontrado");
      }

      // Análisis básico sin IA para métricas rápidas
      const analysisResult =
        await this.portfolioAnalysisService.analyzePortfolio(portfolioId, {
          includeAiAnalysis: false,
          includeBenchmarkComparison: false,
          includeTrendAnalysis: false,
          includeComplianceCheck: false,
        });

      return {
        success: true,
        data: {
          esgScore: analysisResult.esgMetrics.portfolioEsgScore,
          taxonomyAlignment: analysisResult.esgMetrics.taxonomyAlignment,
          companiesCount: analysisResult.financialMetrics.companiesCount,
          totalInvestment: analysisResult.financialMetrics.totalValue,
          diversification:
            (1 - analysisResult.diversificationMetrics.sectorDiversification) *
            100,
          confidenceLevel: analysisResult.metadata.confidenceLevel,
          dataQuality: analysisResult.metadata.dataQuality,
        },
        message: "Métricas obtenidas exitosamente",
      };
    } catch (error: any) {
      this.logger.error(
        `Error obteniendo métricas del portfolio ${portfolioId}:`,
        error
      );
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Compara dos portfolios
   */
  @Post("compare")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Compara dos portfolios" })
  @ApiResponse({ status: 200, description: "Comparación completada" })
  async comparePortfolios(
    @Body() body: { portfolioId1: string; portfolioId2: string },
    @Request() req: any
  ) {
    try {
      const { portfolioId1, portfolioId2 } = body;

      // Verificar que ambos portfolios pertenecen al usuario
      const portfolio1 =
        await this.portfolioService.getPortfolioById(portfolioId1);
      const portfolio2 =
        await this.portfolioService.getPortfolioById(portfolioId2);

      if (!portfolio1 || !portfolio2) {
        throw new NotFoundException("Uno o ambos portfolios no encontrados");
      }

      // Analizar ambos portfolios
      const analysis1 =
        await this.portfolioAnalysisService.analyzePortfolio(portfolioId1);
      const analysis2 =
        await this.portfolioAnalysisService.analyzePortfolio(portfolioId2);

      // Generar comparación
      const comparison = {
        portfolio1: {
          name: portfolio1.name,
          esgScore: analysis1.esgMetrics.portfolioEsgScore,
          taxonomyAlignment: analysis1.esgMetrics.taxonomyAlignment,
          companiesCount: analysis1.financialMetrics.companiesCount,
          diversification:
            (1 - analysis1.diversificationMetrics.sectorDiversification) * 100,
        },
        portfolio2: {
          name: portfolio2.name,
          esgScore: analysis2.esgMetrics.portfolioEsgScore,
          taxonomyAlignment: analysis2.esgMetrics.taxonomyAlignment,
          companiesCount: analysis2.financialMetrics.companiesCount,
          diversification:
            (1 - analysis2.diversificationMetrics.sectorDiversification) * 100,
        },
        differences: {
          esgScoreDiff:
            analysis1.esgMetrics.portfolioEsgScore -
            analysis2.esgMetrics.portfolioEsgScore,
          taxonomyAlignmentDiff:
            analysis1.esgMetrics.taxonomyAlignment -
            analysis2.esgMetrics.taxonomyAlignment,
          companiesCountDiff:
            analysis1.financialMetrics.companiesCount -
            analysis2.financialMetrics.companiesCount,
          diversificationDiff:
            (1 -
              analysis1.diversificationMetrics.sectorDiversification -
              (1 - analysis2.diversificationMetrics.sectorDiversification)) *
            100,
        },
      };

      return {
        success: true,
        data: comparison,
        message: "Comparación completada exitosamente",
      };
    } catch (error: any) {
      this.logger.error("Error comparando portfolios:", error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Compara múltiples portfolios con benchmarks
   */
  @Post("compare-with-benchmarks")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Compara portfolios con benchmarks" })
  @ApiResponse({
    status: 200,
    description: "Comparación con benchmarks completada",
  })
  async compareWithBenchmarks(
    @Body() body: { portfolioIds: string[]; benchmarkIds?: string[] },
    @Request() req: any
  ) {
    try {
      const { portfolioIds, benchmarkIds } = body;

      // Verificar que todos los portfolios pertenecen al usuario
      for (const portfolioId of portfolioIds) {
        const portfolio =
          await this.portfolioService.getPortfolioById(portfolioId);
        if (!portfolio || portfolio.userId !== req.user.id) {
          throw new NotFoundException(
            `Portfolio ${portfolioId} no encontrado o no autorizado`
          );
        }
      }

      const result =
        await this.portfolioComparisonService.comparePortfoliosWithBenchmarks(
          portfolioIds,
          benchmarkIds
        );

      return {
        success: true,
        data: result,
        message: "Comparación con benchmarks completada exitosamente",
      };
    } catch (error: any) {
      this.logger.error("Error comparando con benchmarks:", error);
      throw new BadRequestException(error.message);
    }
  }

  // ===== ENDPOINTS DE BENCHMARKS =====

  @Get("benchmarks/search")
  @ApiOperation({ summary: "Buscar benchmarks por keywords" })
  @ApiQuery({
    name: "keywords",
    required: true,
    description: "Palabras clave para buscar",
  })
  @ApiResponse({
    status: 200,
    description: "Resultados de búsqueda de benchmarks",
  })
  async searchBenchmarks(@Query("keywords") keywords: string) {
    try {
      const results =
        await this.alphaVantageService.benchmarks.searchBenchmarks(keywords);
      return {
        success: true,
        data: results,
        message: `Encontrados ${results.length} benchmarks para "${keywords}"`,
      };
    } catch (error: any) {
      this.logger.error("Error buscando benchmarks:", error);
      throw new BadRequestException(error.message);
    }
  }

  @Get("benchmarks/popular")
  @ApiOperation({ summary: "Obtener benchmarks populares" })
  @ApiResponse({ status: 200, description: "Lista de benchmarks populares" })
  async getPopularBenchmarks() {
    try {
      const benchmarks =
        await this.alphaVantageService.benchmarks.getPopularBenchmarks();
      return {
        success: true,
        data: benchmarks,
        message: `Cargados ${benchmarks.length} benchmarks populares`,
      };
    } catch (error: any) {
      this.logger.error("Error obteniendo benchmarks populares:", error);
      throw new BadRequestException(error.message);
    }
  }

  @Get("benchmarks/esg")
  @ApiOperation({ summary: "Obtener benchmarks ESG específicos" })
  @ApiResponse({ status: 200, description: "Lista de benchmarks ESG" })
  async getESGBenchmarks() {
    try {
      const benchmarks =
        await this.alphaVantageService.benchmarks.getESGBenchmarks();
      return {
        success: true,
        data: benchmarks,
        message: `Cargados ${benchmarks.length} benchmarks ESG`,
      };
    } catch (error: any) {
      this.logger.error("Error obteniendo benchmarks ESG:", error);
      throw new BadRequestException(error.message);
    }
  }

  @Get("benchmarks/:symbol")
  @ApiOperation({
    summary: "Obtener datos completos de un benchmark específico",
  })
  @ApiResponse({ status: 200, description: "Datos completos del benchmark" })
  async getBenchmarkData(@Param("symbol") symbol: string) {
    try {
      const benchmark =
        await this.alphaVantageService.benchmarks.getBenchmarkData(symbol);
      if (!benchmark) {
        throw new NotFoundException(`Benchmark ${symbol} no encontrado`);
      }
      return {
        success: true,
        data: benchmark,
        message: `Datos del benchmark ${symbol} cargados exitosamente`,
      };
    } catch (error: any) {
      this.logger.error(`Error obteniendo benchmark ${symbol}:`, error);
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Endpoint de prueba para verificar autenticación
   */
  @Get("test-auth")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Endpoint de prueba para verificar autenticación" })
  @ApiResponse({ status: 200, description: "Autenticación exitosa" })
  async testAuth(@Request() req: any) {
    return {
      success: true,
      message: "Autenticación exitosa",
      user: {
        id: req.user.id,
        email: req.user.email,
      },
    };
  }
}
