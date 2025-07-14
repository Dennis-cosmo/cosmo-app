import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Report } from "@cosmo/database";
import { ReportsController } from "./reports.controller";
import { ReportsService } from "./services/reports.service";
import { PdfGeneratorService } from "./services/pdf-generator.service";
import { AiModule } from "../ai/ai.module";
import { CommonModule } from "../common/common.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Report]),
    AiModule, // Para acceder a SustainabilityResultsService
    CommonModule, // Para acceder a S3Service
  ],
  controllers: [ReportsController],
  providers: [ReportsService, PdfGeneratorService],
  exports: [ReportsService, PdfGeneratorService],
})
export class ReportsModule {}
