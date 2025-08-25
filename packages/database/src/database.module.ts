import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import * as path from "path";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>("DATABASE_URL");
        const nodeEnv = configService.get<string>("NODE_ENV");
        const isProduction = nodeEnv === "production";
        const isAwsRds = databaseUrl?.includes("rds.amazonaws.com");
        
        const config: any = {
          type: "postgres",
          url: databaseUrl,
          entities: [path.join(__dirname, "entities/**/*.entity{.ts,.js}")],
          migrations: [path.join(__dirname, "migrations/**/*{.ts,.js}")],
          autoLoadEntities: true,
          synchronize: nodeEnv === "development",
          logging: nodeEnv === "development" ? ["query", "error"] : ["error"],
        };

        // Configurar SSL para AWS RDS o producción
        if (isProduction || isAwsRds) {
          config.ssl = { rejectUnauthorized: false };
          console.log("🔐 SSL configured for database connection");
        }

        console.log(`🗄️ Database module configured for: ${nodeEnv}`);
        return config;
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
