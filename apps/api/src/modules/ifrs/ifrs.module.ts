import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IFRSReport } from '@cosmo/database';
import { IFRSController } from './ifrs.controller';
import { IFRSService } from './ifrs.service';
import { IfrsExcelGeneratorService } from './services/ifrs-excel-generator.service';
import { CommonModule } from '../../common/common.module';
import { RedisModule } from '../../redis/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([IFRSReport]),
    CommonModule, // For S3Service
    RedisModule, // For caching
  ],
  controllers: [IFRSController],
  providers: [IFRSService, IfrsExcelGeneratorService],
  exports: [IFRSService, IfrsExcelGeneratorService],
})
export class IFRSModule {}
