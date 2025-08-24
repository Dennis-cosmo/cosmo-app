import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { AiController } from "./ai.controller";
import { AiService } from "./services/ai.service";
import { AiCacheService } from "./services/ai-cache.service";
import { ExpenseClassifierService } from "./services/expense-classifier.service";
import { AiCache } from "./entities/ai-cache.entity";
import { SustainabilityAnalysisResult } from "@cosmo/database";
import { OpenAiProvider } from "./providers/openai.provider";
import { DeepSeekProvider } from "./providers/deepseek.provider";
import { AiProviderFactory } from "./services/ai-provider.factory";
import { SustainabilityAnalyzerService } from "./services/sustainability-analyzer.service";
import { SustainabilityResultsService } from "./services/sustainability-results.service";
import { BatchAnalyzerService } from "./services/batch-analyzer.service";
import { EnhancedSustainabilityJobService } from "./services/enhanced-sustainability-job.service";
import { PersistentJobService } from "./services/persistent-job.service";
import { EnhancedBatchAnalyzerService } from "./services/enhanced-batch-analyzer.service";
import { ProfileSyncService } from "./services/profile-sync.service";
import { ProfileSyncEventsService } from "./services/profile-sync-events.service";
import { ProfileSyncValidatorService } from "./services/profile-sync-validator.service";
import { TokenUsageService } from "./services/token-usage.service";
import { AnalysisRequestService } from "./services/analysis-request.service";
import { AnalysisRequestController } from "./controllers/analysis-request.controller";
import { CompanyProfilesModule } from "../company-profiles/company-profiles.module";
import { CompanyProfile, User, SustainabilityJob, TokenUsage, OrganizationTaxonomy, TaxonomyActivity, AnalysisRequest } from "@cosmo/database";
import { CommonModule } from "../common/common.module";

@Module({
  imports: [
    ConfigModule,
    CommonModule, // Para EmailService
    TypeOrmModule.forFeature([
      AiCache,
      SustainabilityAnalysisResult,
      CompanyProfile, // Agregado para ProfileSyncService
      User, // Para EnhancedSustainabilityJobService y SustainabilityAnalyzerService
      SustainabilityJob, // Para PersistentJobService
      TokenUsage, // Para TokenUsageService
      AnalysisRequest, // Para AnalysisRequestService
      OrganizationTaxonomy, // Para SustainabilityAnalyzerService
      TaxonomyActivity, // Para SustainabilityAnalyzerService
    ]),
    CompanyProfilesModule,
  ],
  controllers: [AiController, AnalysisRequestController],
  providers: [
    AiService,
    AiCacheService,
    ExpenseClassifierService,
    OpenAiProvider,
    DeepSeekProvider,
    AiProviderFactory,
    SustainabilityAnalyzerService,
    SustainabilityResultsService,
    BatchAnalyzerService,
    EnhancedSustainabilityJobService, // Servicio mejorado de jobs (legacy)
    PersistentJobService, // Servicio persistente en DB
    EnhancedBatchAnalyzerService, // Batch analyzer con persistencia
    ProfileSyncService, // Servicio de sincronización
    ProfileSyncEventsService, // Servicio de eventos
    ProfileSyncValidatorService, // Servicio de validación agregado
    TokenUsageService, // Servicio de tracking de tokens
    AnalysisRequestService, // Servicio de solicitudes de análisis
  ],
  exports: [
    AiService,
    AiCacheService,
    ExpenseClassifierService,
    AiProviderFactory,
    SustainabilityAnalyzerService,
    SustainabilityResultsService,
    BatchAnalyzerService,
    EnhancedSustainabilityJobService, // Exportado para uso en otros módulos (legacy)
    PersistentJobService, // Exportado para uso en otros módulos
    EnhancedBatchAnalyzerService, // Exportado para uso en otros módulos
    ProfileSyncService, // Exportado para uso en otros módulos
    ProfileSyncEventsService, // Exportado para uso en otros módulos
    ProfileSyncValidatorService, // Exportado para uso en otros módulos
    TokenUsageService, // Exportado para uso en otros módulos
    AnalysisRequestService, // Exportado para uso en otros módulos
  ],
})
export class AiModule {}
