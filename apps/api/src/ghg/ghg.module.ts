import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GhgController } from "./ghg.controller";
import { GhgActivityDataService } from "./services/ghg-activity-data.service";
import { GhgCalculationService } from "./services/ghg-calculation.service";
import { GhgPdfGeneratorService } from "./services/ghg-pdf-generator.service";
import { GhgReportsService } from "./services/ghg-reports-new.service";
import { S3Service } from "../common/services/s3.service";
import {
  GhgEmissionFactor,
  GhgActivityData,
  GhgCalculation,
  GhgReport,
} from "@cosmo/database";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GhgEmissionFactor,
      GhgActivityData,
      GhgCalculation,
      GhgReport,
    ], undefined),
  ],
  controllers: [GhgController],
  providers: [
    GhgActivityDataService,
    GhgCalculationService,
    GhgPdfGeneratorService,
    GhgReportsService,
    S3Service,
  ],
  exports: [
    GhgActivityDataService,
    GhgCalculationService,
    GhgPdfGeneratorService,
    GhgReportsService,
  ],
})
export class GhgModule {}
