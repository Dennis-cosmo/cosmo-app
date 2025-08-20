import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FinancialController } from "./financial.controller";
import { AlphaVantageService } from "./alpha-vantage.service";
import { CompanyFinancialEnhancerService } from "./company-financial-enhancer.service";
import { BaseApiService } from "./services/base-api.service";
import { StockDataService } from "./services/stock-data.service";
import { ESGService } from "./services/esg.service";
import { BenchmarkService } from "./services/benchmark.service";
import { CompanyProfile } from "@cosmo/database";
import { RedisModule } from "../../redis/redis.module";

@Module({
  imports: [TypeOrmModule.forFeature([CompanyProfile]), RedisModule],
  controllers: [FinancialController],
  providers: [
    // Servicios base
    BaseApiService,

    // Servicios especializados
    StockDataService,
    ESGService,
    BenchmarkService,

    // Servicios principales
    AlphaVantageService,
    CompanyFinancialEnhancerService,
  ],
  exports: [
    AlphaVantageService,
    CompanyFinancialEnhancerService,
    BaseApiService,
    StockDataService,
    ESGService,
    BenchmarkService,
  ],
})
export class FinancialModule {}
