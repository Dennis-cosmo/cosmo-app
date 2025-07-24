import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@cosmo/database/entities/user.entity';
import { GhgReport, GhgReportType, GhgReportFormat } from '@cosmo/database/entities/ghg-report.entity';
import { GhgCalculation } from '@cosmo/database/entities/ghg-calculation.entity';
import { GhgActivityData } from '@cosmo/database/entities/ghg-activity-data.entity';
import { GhgPdfGeneratorService, GhgReportData } from './ghg-pdf-generator.service';
import { S3Service } from '../../common/services/s3.service';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class GhgReportsService {
  private readonly logger = new Logger(GhgReportsService.name);

  constructor(
    @InjectRepository(GhgReport)
    private readonly ghgReportRepository: Repository<GhgReport>,
    @InjectRepository(GhgCalculation)
    private readonly ghgCalculationRepository: Repository<GhgCalculation>,
    @InjectRepository(GhgActivityData)
    private readonly ghgActivityDataRepository: Repository<GhgActivityData>,
    private readonly ghgPdfGeneratorService: GhgPdfGeneratorService,
    private readonly s3Service: S3Service,
  ) {}

  /**
   * Genera un reporte GHG en formato PDF o CSV
   */
  async generateGhgReport(
    calculationId: string,
    userId: string,
    user: User,
    format: GhgReportFormat = GhgReportFormat.PDF,
    reportType: GhgReportType = GhgReportType.INVENTORY,
  ): Promise<{ report: GhgReport; buffer: Buffer }> {
    try {
      this.logger.log(`Generando reporte GHG para cálculo ${calculationId}`);

      // 1. Obtener el cálculo GHG
      const calculation = await this.ghgCalculationRepository.findOne({
        where: { id: calculationId, userId },
        relations: ['user'],
      });

      if (!calculation) {
        throw new NotFoundException(`GHG calculation ${calculationId} not found`);
      }

      // 2. Obtener datos de actividad
      const activityData = await this.ghgActivityDataRepository.find({
        where: { userId, reportingPeriodStart: calculation.reportingPeriodStart },
        relations: ['emissionFactor'],
      });

      // 3. Preparar datos del reporte
      const reportData: GhgReportData = {
        companyName: user.organizationName || `${user.firstName} ${user.lastName}`,
        reportDate: new Date(),
        periodStart: new Date(calculation.reportingPeriodStart),
        periodEnd: new Date(calculation.reportingPeriodEnd),
        calculation,
        activityData,
        metadata: {
          totalEmissions: calculation.totalEmissions || 0,
          scope1Emissions: calculation.scope1Total || 0,
          scope2Emissions: calculation.scope2Total || 0,
          scope3Emissions: calculation.scope3Total || 0,
          emissionsPerEmployee: calculation.emissionsPerEmployee,
          emissionsPerRevenue: calculation.emissionsPerRevenue,
          emissionsPerUnit: calculation.emissionsPerUnit,
          intensityUnit: calculation.intensityUnit,
        },
      };

      // 4. Generar reporte según formato
      let buffer: Buffer;
      let fileName: string;
      let mimeType: string;

      if (format === GhgReportFormat.PDF) {
        buffer = await this.ghgPdfGeneratorService.generateGhgReport(reportData);
        fileName = `ghg_report_${calculationId}.pdf`;
        mimeType = 'application/pdf';
      } else if (format === GhgReportFormat.CSV) {
        buffer = Buffer.from(this.generateCsvReport(reportData));
        fileName = `ghg_report_${calculationId}.csv`;
        mimeType = 'text/csv';
      } else {
        throw new Error(`Unsupported report format: ${format}`);
      }

      // 5. Crear registro en la base de datos
      const report = this.ghgReportRepository.create({
        name: `GHG ${reportType} Report - ${reportData.companyName}`,
        description: `GHG emissions report for period ${reportData.periodStart.toDateString()} to ${reportData.periodEnd.toDateString()}`,
        reportType,
        format,
        reportingPeriodStart: reportData.periodStart,
        reportingPeriodEnd: reportData.periodEnd,
        status: 'generated',
        fileName,
        fileSizeBytes: buffer.length,
        totalEmissions: calculation.totalEmissions || 0,
        scope1Emissions: calculation.scope1Total || 0,
        scope2Emissions: calculation.scope2Total || 0,
        scope3Emissions: calculation.scope3Total || 0,
        emissionsIntensity: calculation.emissionsPerEmployee,
        intensityUnit: calculation.intensityUnit,
        calculationId,
        userId,
        generatedAt: new Date(),
        generatedBy: user.id,
        metadata: {
          generatedAt: new Date().toISOString(),
          calculationId,
          activityCount: reportData.activityData.length,
          intensityMetrics: {
            emissionsPerEmployee: calculation.emissionsPerEmployee,
            emissionsPerRevenue: calculation.emissionsPerRevenue,
            emissionsPerUnit: calculation.emissionsPerUnit,
            intensityUnit: calculation.intensityUnit,
          },
          ghgProtocolVersion: '2015',
          reportVersion: '1.0',
        },
      });

      const savedReport = await this.ghgReportRepository.save(report);

      // 6. Subir archivo a S3 y guardar localmente
      try {
        if (this.s3Service.isConfigured()) {
          const s3Url = await this.s3Service.uploadPdf(
            buffer,
            fileName,
            userId,
            savedReport.id
          );
          savedReport.s3Url = s3Url;
          savedReport.metadata = {
            ...savedReport.metadata,
            s3Key: `reports/${userId}/${savedReport.id}/${fileName}`,
            uploadedToS3: true,
          };
          await this.ghgReportRepository.save(savedReport);
        }
      } catch (error: any) {
        this.logger.error(`Error uploading to S3: ${error.message}`);
      }

      // Guardar archivo localmente como backup
      await this.saveReportFile(savedReport.id, buffer, format);

      this.logger.log(`Reporte GHG generado exitosamente: ${savedReport.id}`);
      return { report: savedReport, buffer };
    } catch (error: any) {
      this.logger.error(`Error generando reporte GHG: ${error.message}`);
      throw error;
    }
  }

  /**
   * Genera reporte CSV
   */
  private generateCsvReport(reportData: GhgReportData): string {
    const csvLines: string[] = [];
    
    // Header
    csvLines.push('GHG EMISSIONS REPORT');
    csvLines.push(`Company,${reportData.companyName}`);
    csvLines.push(`Period,${reportData.periodStart.toDateString()} - ${reportData.periodEnd.toDateString()}`);
    csvLines.push(`Generated,${reportData.reportDate.toISOString()}`);
    csvLines.push('');

    // Summary
    csvLines.push('EMISSIONS SUMMARY');
    csvLines.push(`Total Emissions,${reportData.calculation.totalEmissions || 0} t CO2e`);
    csvLines.push(`Scope 1,${reportData.calculation.scope1Total || 0} t CO2e,${this.calculatePercentage(reportData.calculation.scope1Total || 0, reportData.calculation.totalEmissions || 0)}`);
    csvLines.push(`Scope 2,${reportData.calculation.scope2Total || 0} t CO2e,${this.calculatePercentage(reportData.calculation.scope2Total || 0, reportData.calculation.totalEmissions || 0)}`);
    csvLines.push(`Scope 3,${reportData.calculation.scope3Total || 0} t CO2e,${this.calculatePercentage(reportData.calculation.scope3Total || 0, reportData.calculation.totalEmissions || 0)}`);
    csvLines.push('');

    // Intensity metrics
    const hasIntensityMetrics = reportData.calculation.emissionsPerEmployee || 
                               reportData.calculation.emissionsPerRevenue || 
                               reportData.calculation.emissionsPerUnit;
    
    if (hasIntensityMetrics) {
      csvLines.push('INTENSITY METRICS');
      
      if (reportData.calculation.emissionsPerEmployee) {
        csvLines.push(`Emissions per Employee,${reportData.calculation.emissionsPerEmployee} t CO2e`);
      }
      if (reportData.calculation.emissionsPerRevenue) {
        csvLines.push(`Emissions per Revenue,${(reportData.calculation.emissionsPerRevenue * 1000).toFixed(4)} kg CO2e/$`);
      }
      if (reportData.calculation.emissionsPerUnit) {
        const unit = reportData.calculation.intensityUnit || 'Unit';
        csvLines.push(`Emissions per ${unit},${reportData.calculation.emissionsPerUnit} t CO2e`);
      }
      csvLines.push('');
    }

    // Activity data
    csvLines.push('ACTIVITY DATA');
    csvLines.push('Name,Scope,Category,Amount,Unit,Emission Factor,CO2,CH4,N2O,Total CO2e');
    
    reportData.activityData.forEach(activity => {
      csvLines.push([
        activity.name,
        activity.scope.replace('_', ' ').toUpperCase(),
        activity.category.replace(/_/g, ' '),
        activity.activityAmount || 0,
        activity.activityUnit || 'N/A',
        activity.emissionFactor?.co2eTotal || activity.customEmissionFactor || 0,
        activity.co2Emissions || 0,
        activity.ch4Emissions || 0,
        activity.n2oEmissions || 0,
        activity.totalCo2eEmissions || 0,
      ].join(','));
    });

    return csvLines.join('\n');
  }

  /**
   * Obtiene un reporte GHG por ID
   */
  async getGhgReportById(reportId: string, userId: string): Promise<GhgReport> {
    const report = await this.ghgReportRepository.findOne({
      where: { id: reportId, userId },
      relations: ['calculation', 'user'],
    });

    if (!report) {
      throw new NotFoundException(`GHG report ${reportId} not found`);
    }

    return report;
  }

  /**
   * Lista reportes GHG del usuario
   */
  async listGhgReports(userId: string): Promise<GhgReport[]> {
    return this.ghgReportRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      relations: ['calculation'],
    });
  }

  /**
   * Descarga un reporte GHG
   */
  async downloadGhgReport(reportId: string, userId: string): Promise<Buffer> {
    try {
      const report = await this.getGhgReportById(reportId, userId);

      // Intentar descargar desde S3 primero
      if (report.metadata?.uploadedToS3 && this.s3Service.isConfigured()) {
        try {
          const buffer = await this.s3Service.downloadPdf(
            userId,
            reportId,
            report.fileName || `ghg_report_${reportId}.${report.format}`
          );
          this.logger.log(`Reporte GHG descargado desde S3: ${reportId}`);
          return buffer;
        } catch (error: any) {
          this.logger.warn(`Error descargando desde S3: ${error.message}, intentando archivo local`);
        }
      }

      // Fallback: descargar desde archivo local
      const localPath = path.join(
        process.cwd(),
        'uploads',
        'ghg-reports',
        `${reportId}.${report.format}`
      );

      if (!fs.existsSync(localPath)) {
        throw new NotFoundException(`Report file not found for GHG report ${reportId}`);
      }

      const buffer = fs.readFileSync(localPath);
      this.logger.log(`Reporte GHG descargado desde archivo local: ${reportId}`);
      return buffer;
    } catch (error: any) {
      this.logger.error(`Error descargando reporte GHG: ${error.message}`);
      throw error;
    }
  }

  /**
   * Elimina un reporte GHG
   */
  async deleteGhgReport(reportId: string, userId: string): Promise<void> {
    try {
      const report = await this.getGhgReportById(reportId, userId);

      // Eliminar de S3 si existe
      if (report.metadata?.uploadedToS3 && this.s3Service.isConfigured()) {
        try {
          await this.s3Service.deletePdf(
            userId,
            reportId,
            report.fileName || `ghg_report_${reportId}.${report.format}`
          );
          this.logger.log(`Archivo GHG eliminado de S3: ${reportId}`);
        } catch (error: any) {
          this.logger.warn(`Error eliminando archivo GHG de S3: ${error.message}`);
        }
      }

      // Eliminar archivo local si existe
      try {
        const localPath = path.join(
          process.cwd(),
          'uploads',
          'ghg-reports',
          `${reportId}.${report.format}`
        );
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
          this.logger.log(`Archivo GHG local eliminado: ${localPath}`);
        }
      } catch (error: any) {
        this.logger.warn(`Error eliminando archivo GHG local: ${error.message}`);
      }

      // Eliminar registro de la base de datos
      await this.ghgReportRepository.delete(reportId);
      this.logger.log(`Reporte GHG ${reportId} eliminado exitosamente`);
    } catch (error: any) {
      this.logger.error(`Error eliminando reporte GHG: ${error.message}`);
      throw error;
    }
  }

  /**
   * Genera URL firmada para descarga desde S3
   */
  async getSignedDownloadUrl(reportId: string, userId: string): Promise<string> {
    try {
      const report = await this.getGhgReportById(reportId, userId);

      if (!report.metadata?.uploadedToS3 || !this.s3Service.isConfigured()) {
        throw new Error('Report not available in S3');
      }

      const signedUrl = await this.s3Service.getSignedDownloadUrl(
        userId,
        reportId,
        report.fileName || `ghg_report_${reportId}.${report.format}`,
        3600 // 1 hora
      );

      this.logger.log(`URL firmada generada para reporte GHG ${reportId}`);
      return signedUrl;
    } catch (error: any) {
      this.logger.error(`Error generando URL firmada: ${error.message}`);
      throw error;
    }
  }

  // Métodos auxiliares

  private calculatePercentage(value: number, total: number): string {
    if (total === 0) return '0%';
    return `${((value / total) * 100).toFixed(1)}%`;
  }

  private async saveReportFile(reportId: string, buffer: Buffer, format: GhgReportFormat): Promise<void> {
    try {
      const uploadsDir = path.join(process.cwd(), 'uploads', 'ghg-reports');
      
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, `${reportId}.${format}`);
      fs.writeFileSync(filePath, buffer);
      
      this.logger.log(`Reporte GHG guardado localmente: ${filePath}`);
    } catch (error: any) {
      this.logger.error(`Error guardando archivo local: ${error.message}`);
      throw error;
    }
  }
}
