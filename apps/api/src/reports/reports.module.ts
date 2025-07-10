import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Report } from "@cosmo/database";
import { ReportsController } from "./reports.controller";
import { ReportsService } from "./services/reports.service";
import { PdfGeneratorService } from "./services/pdf-generator.service";
import { AiModule } from "../ai/ai.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Report]),
    AiModule, // Para acceder a SustainabilityResultsService
  ],
  controllers: [ReportsController],
  providers: [ReportsService, PdfGeneratorService],
  exports: [ReportsService, PdfGeneratorService],
})
export class ReportsModule {}
