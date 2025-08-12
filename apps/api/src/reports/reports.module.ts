import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Report } from "@cosmo/database";
import { ReportsController } from "./reports.controller";
import { ReportsService } from "./services/reports.service";
import { PdfGeneratorService } from "./services/pdf-generator.service";
import { EnhancedPdfGeneratorService } from "./services/enhanced-pdf-generator.service";
import { ProfessionalPdfGeneratorService } from "./services/professional-pdf-generator.service";
// import { ProfessionalPdfkitGeneratorService } from "./services/professional-pdfkit-generator.service";
import { ProfessionalPdfkitGeneratorV2Service } from "./services/professional-pdfkit-generator-v2.service";
import { AiModule } from "../ai/ai.module";
import { CommonModule } from "../common/common.module";
import { GhgModule } from "../ghg/ghg.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Report]),
    AiModule, // Para acceder a SustainabilityResultsService
    CommonModule, // Para acceder a S3Service
    GhgModule, // Para acceder a GhgCalculationService
  ],
  controllers: [ReportsController],
  providers: [ReportsService, PdfGeneratorService, EnhancedPdfGeneratorService, ProfessionalPdfGeneratorService, ProfessionalPdfkitGeneratorV2Service],
  exports: [ReportsService, PdfGeneratorService, EnhancedPdfGeneratorService, ProfessionalPdfGeneratorService, ProfessionalPdfkitGeneratorV2Service],
})
export class ReportsModule {}
