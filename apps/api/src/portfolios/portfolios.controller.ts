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
import { Request as ExpressRequest } from 'express';
import { PortfolioService } from "./portfolios.service";
import { CreatePortfolioDto, UpdatePortfolioDto, PortfolioFilters } from "../../../../packages/shared/src/types/portfolio.types";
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
    return this.portfolioService.createPortfolio(req.user.id, createPortfolioDto);
  }

  @Get()
  async getPortfolios(@Request() req: ExpressRequest & { user: { id: string } }) {
    return this.portfolioService.getPortfoliosByUserId(req.user.id);
  }

  @Get("available-companies")
  @Public()
  async getAvailableCompanies(@Query() filters: PortfolioFilters) {
    console.log('Available companies endpoint called with filters:', filters);
    
    // Respuesta simple y directa sin dependencias
    return [
      {
        id: "1",
        userId: "mock-user",
        user: null,
        visibilityStatus: "visible",
        viewsCount: 0,
        inquiriesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        companyName: "EcoTech Solutions",
        industry: "Clean Energy",
        country: "Germany",
        overallSustainabilityScore: 88,
        taxonomyAlignmentPercentage: 85,
        totalGreenInvestment: 2500000,
        annualRevenue: 5000000,
        carbonFootprint: 150,
        energyConsumption: 800,
        waterConsumption: 1200,
        euTaxonomySectorNames: ["Energía", "Manufactura"],
        sustainabilityMaturityLevel: "advanced",
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Líder en soluciones de energía renovable",
        website: "https://ecotech-solutions.de",
        contactEmail: "contact@ecotech-solutions.de",
        contactPerson: "Dr. Anna Schmidt",
      },
      {
        id: "2",
        userId: "mock-user",
        user: null,
        visibilityStatus: "visible",
        viewsCount: 0,
        inquiriesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        companyName: "Nordic Wind Power",
        industry: "Clean Energy",
        country: "Denmark",
        overallSustainabilityScore: 93,
        taxonomyAlignmentPercentage: 91,
        totalGreenInvestment: 4500000,
        annualRevenue: 8500000,
        carbonFootprint: 80,
        energyConsumption: 1200,
        waterConsumption: 600,
        euTaxonomySectorNames: ["Energía", "Infraestructura"],
        sustainabilityMaturityLevel: "leader",
        revenueRange: "10M-50M",
        fundingStage: "Series C",
        description: "Parques eólicos offshore",
        website: "https://nordic-wind.dk",
        contactEmail: "contact@nordic-wind.dk",
        contactPerson: "Lars Nielsen",
      }
    ];
  }

  @Get(":id")
  async getPortfolio(@Param("id") id: string) {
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

  @Post(":id/calculate-kpis")
  async calculatePortfolioKPIs(@Param("id") id: string) {
    return this.portfolioService.calculatePortfolioKPIs(id);
  }

} 