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
import { CompanyProfilesModule } from "../company-profiles/company-profiles.module";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([AiCache, SustainabilityAnalysisResult]),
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
  ],
  exports: [
    AiService,
    AiCacheService,
    ExpenseClassifierService,
    AiProviderFactory,
    SustainabilityAnalyzerService,
    SustainabilityResultsService,
    BatchAnalyzerService,
  ],
})
export class AiModule {}
