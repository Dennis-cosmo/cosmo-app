import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TaxonomyController } from "./taxonomy.controller";
import { TaxonomyLoaderController } from "./taxonomy-loader.controller";
import { TaxonomyValidationController } from "./taxonomy-validation.controller";
import { OrganizationTaxonomyService } from "./organization-taxonomy.service";
import { TaxonomyValidationService } from "./taxonomy-validation.service";
import { TaxonomyService } from "./taxonomy.service";
import { TaxonomySyncService } from "./taxonomy-sync.service";
import { TaxonomyLoaderService } from "./services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";
import { TaxonomyUpdateCheckerService } from "./services/taxonomy-update-checker.service";
import {
  OrganizationTaxonomy,
  Organization,
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
  User,
  CompanyProfile,
} from "@cosmo/database";
import { GhgModule } from "../ghg/ghg.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      OrganizationTaxonomy,
      Organization,
      TaxonomySector,
      TaxonomyActivity,
      TaxonomySyncLog,
      User,
      CompanyProfile,
    ]),
    GhgModule,
  ],
  controllers: [
    TaxonomyController,
    TaxonomyLoaderController,
    TaxonomyValidationController,
  ],
  providers: [
    OrganizationTaxonomyService,
    TaxonomyValidationService,
    TaxonomyService,
    TaxonomySyncService,
    TaxonomyLoaderService,
    LatamTaxonomyService,
    TaxonomyUpdateCheckerService,
  ],
  exports: [
    OrganizationTaxonomyService,
    TaxonomyValidationService,
    TaxonomyService,
    TaxonomySyncService,
    TaxonomyLoaderService,
    LatamTaxonomyService,
    TaxonomyUpdateCheckerService,
  ],
})
export class TaxonomyModule {}
