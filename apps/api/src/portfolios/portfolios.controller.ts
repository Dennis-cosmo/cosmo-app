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

@Controller("portfolios")
@UseGuards(JwtAuthGuard)
export class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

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
}
