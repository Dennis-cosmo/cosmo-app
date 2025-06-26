import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "../auth/auth.module";

import { TaxonomyService } from "./taxonomy.service";
import { TaxonomyController } from "./taxonomy.controller";
import { TaxonomySector, TaxonomyActivity } from "@cosmo/database";

@Module({
  imports: [
    TypeOrmModule.forFeature([TaxonomySector, TaxonomyActivity]),
    ConfigModule,
    AuthModule,
  ],
  controllers: [TaxonomyController],
  providers: [TaxonomyService],
  exports: [TaxonomyService],
})
export class TaxonomyModule {}
