import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CompanyProfilesController } from "./company-profiles.controller";
import { CompanyProfilesService } from "./company-profiles.service";
import { CompanyProfile } from "./entities/company-profile.entity";
import { InvestorInteraction } from "../investor-interactions/entities/investor-interaction.entity";
import { SustainabilityAnalysisResult } from "@cosmo/database";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CompanyProfile,
      InvestorInteraction,
      SustainabilityAnalysisResult,
    ]),
  ],
  controllers: [CompanyProfilesController],
  providers: [CompanyProfilesService],
  exports: [CompanyProfilesService],
})
export class CompanyProfilesModule {}
