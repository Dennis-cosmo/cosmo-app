import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { CompanyProfilesController } from "./company-profiles.controller";
import { CompanyProfilesService } from "./company-profiles.service";
import {
  CompanyProfile,
  SustainabilityAnalysisResult,
  Report,
  Organization,
  User,
} from "@cosmo/database";
import { CommonModule } from "../common/common.module";
import { CompanyProfileValidationService } from "./company-profile-validation.service";
import { CompanyProfileValidationController } from "./company-profile-validation.controller";

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forFeature([
      CompanyProfile,
      SustainabilityAnalysisResult,
      Report,
      Organization,
      User,
    ]),
    CommonModule, // Para acceder a S3Service
  ],
  controllers: [CompanyProfilesController, CompanyProfileValidationController],
  providers: [CompanyProfilesService, CompanyProfileValidationService],
  exports: [CompanyProfilesService, CompanyProfileValidationService],
})
export class CompanyProfilesModule {}
