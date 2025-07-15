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
import { ProfileSyncService } from "./services/profile-sync.service";
import { ProfileSyncEventsService } from "./services/profile-sync-events.service";
import { ProfileSyncValidatorService } from "./services/profile-sync-validator.service";
import { CompanyProfilesModule } from "../company-profiles/company-profiles.module";
import { CompanyProfile } from "../company-profiles/entities/company-profile.entity";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      AiCache,
      SustainabilityAnalysisResult,
      CompanyProfile, // Agregado para ProfileSyncService
    ]),
    CompanyProfilesModule,
  ],
  controllers: [AiController],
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
    ProfileSyncService, // Servicio de sincronización
    ProfileSyncEventsService, // Servicio de eventos
    ProfileSyncValidatorService, // Servicio de validación agregado
  ],
  exports: [
    AiService,
    AiCacheService,
    ExpenseClassifierService,
    AiProviderFactory,
    SustainabilityAnalyzerService,
    SustainabilityResultsService,
    BatchAnalyzerService,
    ProfileSyncService, // Exportado para uso en otros módulos
    ProfileSyncEventsService, // Exportado para uso en otros módulos
    ProfileSyncValidatorService, // Exportado para uso en otros módulos
  ],
})
export class AiModule {}
