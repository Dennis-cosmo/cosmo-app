import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { CompanyProfile } from "./entities/company-profile.entity";
import { CompanyProfilesController } from "./company-profiles.controller";
import { CompanyProfilesService } from "./company-profiles.service";
import { SustainabilityAnalysisResult, Report } from "@cosmo/database";
import { CommonModule } from "../common/common.module";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      CompanyProfile,
      SustainabilityAnalysisResult,
      Report,
    ]),
    CommonModule, // Para acceder a S3Service
  ],
  controllers: [CompanyProfilesController],
  providers: [CompanyProfilesService],
  exports: [CompanyProfilesService],
})
export class CompanyProfilesModule {}
