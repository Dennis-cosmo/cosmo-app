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
  SustainabilityJob,
  TaxonomySyncLog,
  Organization,
  OrganizationTaxonomy,
  Portfolio,
  PortfolioCompany,
  PortfolioKPI,
  PortfolioAnalysis,
  AnalysisRequest,
} from "@cosmo/database";
import { AiCache } from "./ai/entities/ai-cache.entity";
import { InvestorInteraction } from "./investor-interactions/entities/investor-interaction.entity";
import { AppController } from "./app.controller";
import { AppInitService } from "./app-init.service";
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
import { GhgModule } from "./ghg/ghg.module";
import { PortfolioModule } from "./portfolios/portfolios.module";
import { FinancialModule } from "./integrations/financial/financial.module";
import { RedisModule } from "./redis/redis.module";
import {
  CompanyProfile,
  TaxonomySector,
  TaxonomyActivity,
  GhgEmissionFactor,
  GhgActivityData,
  GhgCalculation,
  GhgReport,
  TokenUsage,
} from "@cosmo/database";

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
        const isProduction =
          configService.get<string>("NODE_ENV") === "production";
        const databaseUrl = configService.get<string>("DATABASE_URL");

        if (databaseUrl) {
          // Use DATABASE_URL if available (includes SSL configuration)
          const isAwsRds = databaseUrl.includes("rds.amazonaws.com");

          console.log("🔍 Database configuration:", {
            isProduction,
            isAwsRds,
            databaseUrl: databaseUrl.replace(/:[^:]*@/, ":***@"), // Hide password
            willUseSSL: isProduction || isAwsRds,
          });

          // For AWS RDS, use individual parameters instead of URL to ensure SSL config works
          if (isAwsRds) {
            // Parse the DATABASE_URL to extract components
            const url = new URL(databaseUrl);
            const config: any = {
              type: "postgres",
              host: url.hostname,
              port: parseInt(url.port) || 5432,
              username: url.username,
              password: url.password,
              database: url.pathname.slice(1), // Remove leading slash
              ssl: {
                rejectUnauthorized: false, // Accept self-signed certificates for AWS RDS
                ca: undefined, // Don't use CA verification
              },
              entities: [
                User,
                Expense,
                Report,
                CompanyLead,
                SyncLog,
                TaxonomySector,
                TaxonomyActivity,
                TaxonomySyncLog,
                SustainabilityAnalysisResult,
                SustainabilityJob,
                AiCache,
                CompanyProfile,
                InvestorInteraction,
                Organization,
                OrganizationTaxonomy,
                Portfolio,
                PortfolioCompany,
                PortfolioKPI,
                PortfolioAnalysis,
                AnalysisRequest,
                TokenUsage,
                GhgEmissionFactor,
                GhgActivityData,
                GhgCalculation,
                GhgReport,
              ],
              synchronize: false, // Deshabilitado - usar solo migraciones
              logging: configService.get<string>("NODE_ENV") === "development",
            };

            console.log("🔐 AWS RDS SSL configuration applied:", config.ssl);
            return config;
          }

          const baseConfig: any = {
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
              TaxonomySyncLog,
              SustainabilityAnalysisResult,
              SustainabilityJob,
              AiCache,
              CompanyProfile,
              InvestorInteraction,
              Organization,
              OrganizationTaxonomy,
              Portfolio,
              PortfolioCompany,
              PortfolioKPI,
              AnalysisRequest,
              TokenUsage,
              GhgEmissionFactor,
              GhgActivityData,
              GhgCalculation,
              GhgReport,
            ],
            synchronize: false, // Deshabilitado - usar solo migraciones
            logging: configService.get<string>("NODE_ENV") === "development",
          };

          // Add SSL configuration for production (non-AWS RDS)
          if (isProduction) {
            baseConfig.ssl = {
              rejectUnauthorized: false,
              ca: undefined,
            };
            console.log(
              "🔐 Production SSL configuration applied:",
              baseConfig.ssl
            );
          }

          return baseConfig;
        } else {
          // Fallback to individual connection parameters
          const dbHost =
            configService.get<string>("DATABASE_HOST") || "localhost";
          const isAwsRds = dbHost.includes("rds.amazonaws.com");

          return {
            type: "postgres",
            host: dbHost,
            port: parseInt(
              configService.get<string>("DATABASE_PORT") || "5432"
            ),
            username: configService.get<string>("DATABASE_USER") || "postgres",
            password:
              configService.get<string>("DATABASE_PASSWORD") || "postgres123",
            database: configService.get<string>("DATABASE_DB") || "cosmo_dev",
            // SSL configuration for AWS RDS (both production and development connecting to RDS)
            ssl:
              isProduction || isAwsRds
                ? {
                    rejectUnauthorized: false, // For AWS RDS
                  }
                : false,
            entities: [
              User,
              Expense,
              Report,
              CompanyLead,
              SyncLog,
              TaxonomySector,
              TaxonomyActivity,
              TaxonomySyncLog,
              SustainabilityAnalysisResult,
              SustainabilityJob,
              AiCache,
              CompanyProfile,
              InvestorInteraction,
              Organization,
              OrganizationTaxonomy,
              Portfolio,
              PortfolioCompany,
              PortfolioKPI,
              PortfolioAnalysis,
              AnalysisRequest,
              TokenUsage,
              GhgEmissionFactor,
              GhgActivityData,
              GhgCalculation,
              GhgReport,
            ],
            synchronize: false, // Deshabilitado - usar solo migraciones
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
    PortfolioModule,
    GhgModule,
    FinancialModule,
    RedisModule,
  ],
  controllers: [AppController],
  providers: [
    // Aplicar limitador de tasa globalmente
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    AppInitService,
  ],
})
export class AppModule {}
