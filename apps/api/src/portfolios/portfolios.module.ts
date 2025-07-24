import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PortfolioController } from "./portfolios.controller";
import { PortfolioService } from "./portfolios.service";
import { Portfolio, PortfolioCompany, PortfolioKPI, CompanyProfile } from "@cosmo/database";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Portfolio,
      PortfolioCompany,
      PortfolioKPI,
      CompanyProfile,
    ]),
  ],
  controllers: [PortfolioController],
  providers: [PortfolioService],
  exports: [PortfolioService],
})
export class PortfolioModule {} 