import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  Portfolio,
  PortfolioCompany,
  PortfolioKPI,
  CompanyProfile,
  PortfolioAnalysis,
} from "@cosmo/database";
import { PortfolioController } from "./portfolios.controller";
import { PortfolioService } from "./portfolios.service";
import { PortfolioAnalysisService } from "./services/portfolio-analysis.service";
import { PortfolioPdfGeneratorService } from "./services/portfolio-pdf-generator.service";
import { PortfolioAnalysisStorageService } from "./services/portfolio-analysis-storage.service";
import { PortfolioComparisonService } from "./services/portfolio-comparison.service";
import { AiModule } from "../ai/ai.module";
import { CommonModule } from "../common/common.module";
import { CompanyProfilesModule } from "../company-profiles/company-profiles.module";
import { FinancialModule } from "../integrations/financial/financial.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Portfolio,
      PortfolioCompany,
      PortfolioKPI,
      CompanyProfile,
      PortfolioAnalysis,
    ]),
    AiModule, // Para acceder a AiService
    CommonModule, // Para acceder a EmailService
    CompanyProfilesModule, // Para acceder a CompanyProfileService
    FinancialModule, // Para acceder a AlphaVantageService
  ],
  controllers: [PortfolioController],
  providers: [
    PortfolioService,
    PortfolioAnalysisService,
    PortfolioPdfGeneratorService,
    PortfolioAnalysisStorageService,
    PortfolioComparisonService,
  ],
  exports: [
    PortfolioService,
    PortfolioAnalysisService,
    PortfolioPdfGeneratorService,
    PortfolioAnalysisStorageService,
    PortfolioComparisonService,
  ],
})
export class PortfolioModule {}
