import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FinancialController } from "./financial.controller";
import { AlphaVantageService } from "./alpha-vantage.service";
import { CompanyFinancialEnhancerService } from "./company-financial-enhancer.service";
import { CompanyProfile } from "@cosmo/database";

@Module({
  imports: [TypeOrmModule.forFeature([CompanyProfile])],
  controllers: [FinancialController],
  providers: [AlphaVantageService, CompanyFinancialEnhancerService],
  exports: [AlphaVantageService, CompanyFinancialEnhancerService],
})
export class FinancialModule {}
