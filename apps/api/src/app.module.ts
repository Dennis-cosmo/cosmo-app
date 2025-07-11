import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { TypeOrmModule } from "@nestjs/typeorm";
import {
  User,
  Expense,
  Report,
  SyncLog,
  SustainabilityAnalysisResult,
} from "@cosmo/database";
import { AiCache } from "./ai/entities/ai-cache.entity";
import { CompanyProfile } from "./company-profiles/entities/company-profile.entity";
import { InvestorInteraction } from "./investor-interactions/entities/investor-interaction.entity";
import { AppController } from "./app.controller";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { ExpensesModule } from "./expenses/expenses.module";
import { ReportsModule } from "./reports/reports.module";
import { AiModule } from "./ai/ai.module";
import { TaxonomyModule } from "./taxonomy/taxonomy.module";
import { LeadsModule } from "./leads/leads.module";
import { CompanyLead } from "./leads/entities/company-lead.entity";
import { ScheduleModule } from "@nestjs/schedule";
import { IntegrationsModule } from "./integrations/integrations.module";
import { SyncModule } from "./sync/sync.module";
import { CompanyProfilesModule } from "./company-profiles/company-profiles.module";
import { TaxonomySector, TaxonomyActivity } from "@cosmo/database";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // <-- Asegura que las variables de entorno estén disponibles globalmente
      // Apunta al .env correcto según el entorno
      // En local (dev), sube dos niveles para encontrar el .env raíz.
      // En producción (docker), usa la ruta provista por el volumen.
      envFilePath:
        process.env.NODE_ENV === "production" ? ".env" : "../../.env",
    }),

    // Conexión a la base de datos
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>("DATABASE_URL");

        if (databaseUrl) {
          // Usar DATABASE_URL si está disponible (recomendado para Docker)
          return {
            type: "postgres",
            url: databaseUrl,
            entities: [
              User,
              Expense,
              Report,
              CompanyLead,
              SyncLog,
              TaxonomySector,
              TaxonomyActivity,
              SustainabilityAnalysisResult,
              AiCache,
              CompanyProfile,
              InvestorInteraction,
            ],
            synchronize:
              configService.get<string>("NODE_ENV") === "development",
            logging: configService.get<string>("NODE_ENV") === "development",
          };
        } else {
          // Fallback a variables individuales
          return {
            type: "postgres",
            host: configService.get<string>("DATABASE_HOST") || "localhost",
            port: parseInt(
              configService.get<string>("DATABASE_PORT") || "5432"
            ),
            username:
              configService.get<string>("DATABASE_USERNAME") || "postgres",
            password:
              configService.get<string>("DATABASE_PASSWORD") || "postgres123",
            database: configService.get<string>("DATABASE_NAME") || "cosmo_dev",
            entities: [
              User,
              Expense,
              Report,
              CompanyLead,
              SyncLog,
              TaxonomySector,
              TaxonomyActivity,
              SustainabilityAnalysisResult,
              AiCache,
              CompanyProfile,
              InvestorInteraction,
            ],
            synchronize:
              configService.get<string>("NODE_ENV") === "development",
            logging: configService.get<string>("NODE_ENV") === "development",
          };
        }
      },
    }),

    // Limitador de tasa para evitar abusos
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 100,
      },
    ]),

    // Módulos de la aplicación
    AuthModule,
    UsersModule,
    ExpensesModule,
    ReportsModule,
    AiModule,
    TaxonomyModule,
    LeadsModule,
    ScheduleModule.forRoot(),
    IntegrationsModule,
    SyncModule,
    CompanyProfilesModule,
  ],
  controllers: [AppController],
  providers: [
    // Aplicar limitador de tasa globalmente
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
