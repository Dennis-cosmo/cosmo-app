import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TaxonomyController } from "./taxonomy.controller";
import { TaxonomyLoaderController } from "./taxonomy-loader.controller";
import { OrganizationTaxonomyService } from "./organization-taxonomy.service";
import { TaxonomyService } from "./taxonomy.service";
import { TaxonomySyncService } from "./taxonomy-sync.service";
import { TaxonomyLoaderService } from "./services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";
import { OrganizationTaxonomy } from "@cosmo/database/entities/organization-taxonomy.entity";
import { Organization } from "@cosmo/database/entities/organization.entity";
import { TaxonomySector, TaxonomyActivity, TaxonomySyncLog, User } from "@cosmo/database";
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
    ]),
    GhgModule,
  ],
  controllers: [TaxonomyController, TaxonomyLoaderController],
  providers: [
    OrganizationTaxonomyService,
    TaxonomyService,
    TaxonomySyncService,
    TaxonomyLoaderService,
    LatamTaxonomyService,
  ],
  exports: [
    OrganizationTaxonomyService,
    TaxonomyService,
    TaxonomySyncService,
    TaxonomyLoaderService,
    LatamTaxonomyService,
  ],
})
export class TaxonomyModule {}
