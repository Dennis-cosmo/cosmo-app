import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GhgController } from "./ghg.controller";
import { GhgActivityDataService } from "./services/ghg-activity-data.service";
import { GhgCalculationService } from "./services/ghg-calculation.service";
import { GhgEmissionFactorsService } from "./services/ghg-emission-factors.service";
import { GhgPdfGeneratorService } from "./services/ghg-pdf-generator.service";
import { GhgReportsService } from "./services/ghg-reports-new.service";
import { GhgTaxonomySyncService } from "./services/ghg-taxonomy-sync.service";
import { GhgActivityData, GhgCalculation, GhgEmissionFactor, GhgReport, OrganizationTaxonomy, User } from "@cosmo/database";
import { CommonModule } from "../common/common.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GhgActivityData,
      GhgCalculation,
      GhgEmissionFactor,
      GhgReport,
      OrganizationTaxonomy,
      User,
    ]),
    TypeOrmModule,
    CommonModule,
  ],
  controllers: [GhgController],
  providers: [
    GhgActivityDataService,
    GhgCalculationService,
    GhgEmissionFactorsService,
    GhgPdfGeneratorService,
    GhgReportsService,
    GhgTaxonomySyncService,
  ],
  exports: [
    GhgActivityDataService,
    GhgCalculationService,
    GhgEmissionFactorsService,
    GhgTaxonomySyncService,
  ],
})
export class GhgModule {}
