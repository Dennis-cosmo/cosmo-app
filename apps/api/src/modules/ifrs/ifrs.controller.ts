import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { IFRSService } from './ifrs.service';
import { IFRSReport } from '@cosmo/database';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

interface RequestWithUser extends Request {
  user: {
    id: number;
    companyId: number;
  }
}

@Controller('ifrs')
@UseGuards(JwtAuthGuard)
export class IFRSController {
  constructor(private readonly ifrsService: IFRSService) {}

  @Post('reports')
  async createReport(@Body() data: Partial<IFRSReport>, @Req() req: RequestWithUser) {
    if (!req.user?.companyId) {
      throw new Error('Company ID is required');
    }
    return this.ifrsService.createReport(data, req.user.companyId);
  }

  @Get('reports/:id')
  async getReportById(@Param('id') id: number) {
    return this.ifrsService.getReportById(id);
  }

  @Get('reports/company/:companyId')
  async getCompanyReports(@Param('companyId') companyId: number) {
    return this.ifrsService.getCompanyReports(companyId);
  }

  @Put('reports/:id')
  async updateReport(
    @Param('id') id: number,
    @Body() data: Partial<IFRSReport>
  ) {
    return this.ifrsService.updateReport(id, data);
  }

  @Delete('reports/:id')
  async deleteReport(@Param('id') id: number) {
    return this.ifrsService.deleteReport(id);
  }
}
