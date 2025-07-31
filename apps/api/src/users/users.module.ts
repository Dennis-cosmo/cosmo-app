import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "@cosmo/database";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { TaxonomyModule } from "../taxonomy/taxonomy.module";

@Module({
  imports: [TypeOrmModule.forFeature([User]), TaxonomyModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
