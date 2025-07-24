import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";

import { TaxonomyService } from "./taxonomy.service";
import { TaxonomySyncService } from "./taxonomy-sync.service";
import { TaxonomyController } from "./taxonomy.controller";
import { TaxonomyLoaderController } from "./taxonomy-loader.controller";

// Servicios simplificados
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";
import { TaxonomyLoaderService } from "./services/taxonomy-loader.service";
import { OrganizationTaxonomyService } from "./organization-taxonomy.service";

import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
  OrganizationTaxonomy,
  Organization,
} from "@cosmo/database";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TaxonomySector,
      TaxonomyActivity,
      TaxonomySyncLog,
      OrganizationTaxonomy,
      Organization,
    ]),
    ConfigModule,
  ],
  controllers: [TaxonomyController, TaxonomyLoaderController],
  providers: [
    TaxonomyService,
    TaxonomySyncService,
    LatamTaxonomyService,
    TaxonomyLoaderService,
    OrganizationTaxonomyService,
  ],
  exports: [
    TaxonomyService,
    TaxonomySyncService,
    LatamTaxonomyService,
    TaxonomyLoaderService,
    OrganizationTaxonomyService,
  ],
})
export class TaxonomyModule {}
