import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GhgController } from "./ghg.controller";
import { GhgActivityDataService } from "./services/ghg-activity-data.service";
import { GhgCalculationService } from "./services/ghg-calculation.service";
import { GhgEmissionFactorsService } from "./services/ghg-emission-factors.service";
import { GhgPdfGeneratorService } from "./services/ghg-pdf-generator.service";
import { GhgReportsService } from "./services/ghg-reports-new.service";
import { GhgTaxonomySyncService } from "./services/ghg-taxonomy-sync.service";
import { GhgActivityData } from "@cosmo/database/entities/ghg-activity-data.entity";
import { GhgCalculation } from "@cosmo/database/entities/ghg-calculation.entity";
import { GhgEmissionFactor } from "@cosmo/database/entities/ghg-emission-factor.entity";
import { GhgReport } from "@cosmo/database/entities/ghg-report.entity";
import { OrganizationTaxonomy } from "@cosmo/database/entities/organization-taxonomy.entity";
import { User } from "@cosmo/database/entities/user.entity";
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
