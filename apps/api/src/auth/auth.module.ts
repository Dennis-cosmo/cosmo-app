import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { User } from "@cosmo/database";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { JwtStrategy } from "./strategies/jwt.strategy";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { OrganizationModule } from "../organization/organization.module";
import { TaxonomyModule } from "../taxonomy/taxonomy.module";
import { CompanyProfilesModule } from "../company-profiles/company-profiles.module";

import { CommonModule } from "../common/common.module";
import { AccountCleanupService } from "./services/account-cleanup.service";
import { TwoFactorService } from "./services/two-factor.service";

@Module({
  imports: [
    ConfigModule,
    CommonModule,
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([User]),
    PassportModule,
    OrganizationModule,
    TaxonomyModule,
    CompanyProfilesModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret:
          configService.get<string>("JWT_SECRET") ||
          "dev_secret_key_change_in_production",
        signOptions: {
          expiresIn: configService.get<string>("JWT_EXPIRATION") || "7d",
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    JwtAuthGuard,
    AccountCleanupService,
    TwoFactorService,
  ],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}
