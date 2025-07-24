import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Report, User } from "@cosmo/database";
import { PdfGeneratorService, ReportData } from "./pdf-generator.service";
import { SustainabilityResultsService } from "../../ai/services/sustainability-results.service";
import { S3Service } from "../../common/services/s3.service";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectRepository(Report)
    private readonly reportsRepository: Repository<Report>,
    private readonly pdfGeneratorService: PdfGeneratorService,
    private readonly sustainabilityResultsService: SustainabilityResultsService,
    private readonly s3Service: S3Service
  ) {}

  /**
   * Genera un reporte de sostenibilidad PDF basado en el último análisis del usuario
   */
  async generateSustainabilityReport(
    userId: string,
    user: User
  ): Promise<{ report: Report; pdfBuffer: Buffer }> {
    try {
      this.logger.log(
        `Generando reporte de sostenibilidad para usuario ${userId}`
      );

      // 1. Obtener el último análisis de sostenibilidad
      const latestAnalysis =
        await this.sustainabilityResultsService.getLatestAnalysisForUser(
          userId
        );

      if (!latestAnalysis) {
        throw new NotFoundException(
          "No se encontró ningún análisis de sostenibilidad para generar el reporte"
        );
      }

      // 2. Preparar datos del reporte
      const analysisDate = latestAnalysis.analysisDate || new Date();
      const reportData: ReportData = {
        companyName:
          user.organization?.name || user.firstName + " " + user.lastName,
        reportDate: new Date(),
        periodStart: new Date(
          analysisDate.getTime() - 30 * 24 * 60 * 60 * 1000
        ), // 30 días antes
        periodEnd: analysisDate,
        analysisData: latestAnalysis,
        metadata: this.generateMetadata(latestAnalysis),
      };

      // 3. Generar PDF
      const pdfBuffer =
        await this.pdfGeneratorService.generateSustainabilityReport(reportData);

      // 4. Crear entrada en la base de datos
      const report = await this.createReportRecord(
        userId,
        reportData,
        latestAnalysis
      );

      // 5. Subir PDF a S3 y guardar localmente como backup
      const fileName = `sustainability_report_${report.id}.pdf`;

      try {
        // Intentar subir a S3
        if (this.s3Service.isConfigured()) {
          const s3Url = await this.s3Service.uploadPdf(
            pdfBuffer,
            fileName,
            userId,
            report.id
          );

          // Actualizar el reporte con la URL de S3
          report.pdfUrl = s3Url;
          report.metadata = {
            ...report.metadata,
            s3Key: `reports/${userId}/${report.id}/${fileName}`,
            uploadedToS3: true,
          };
          await this.reportsRepository.save(report);

          this.logger.log(`PDF subido a S3: ${s3Url}`);
        } else {
          this.logger.warn("S3 no configurado, guardando solo localmente");
        }
      } catch (error: any) {
        this.logger.error(`Error subiendo a S3: ${error.message}`);
      }

      // Guardar archivo PDF localmente como backup
      await this.savePdfFile(report.id, pdfBuffer);

      this.logger.log(`Reporte generado exitosamente: ${report.id}`);

      return { report, pdfBuffer };
    } catch (error: any) {
      this.logger.error(
        `Error generando reporte: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Crea un registro del reporte en la base de datos
   */
  private async createReportRecord(
    userId: string,
    reportData: ReportData,
    analysisData: any
  ): Promise<Report> {
    const overallSustainability =
      this.calculateOverallSustainability(analysisData);
    const totalSustainable = this.calculateTotalSustainable(analysisData);
    const totalNonSustainable = this.calculateTotalNonSustainable(analysisData);

    const report = this.reportsRepository.create({
      name: `Sustainability Report - ${reportData.reportDate.toLocaleDateString("es-ES")}`,
      startDate: reportData.periodStart,
      endDate: reportData.periodEnd,
      status: "generated",
      reportType: "sustainability",
      sustainabilityScore: overallSustainability,
      totalGreenExpenses: totalSustainable,
      totalNonGreenExpenses: totalNonSustainable,
      carbonFootprint: reportData.metadata?.carbonFootprint,
      userId,
      metadata: {
        analysisId: analysisData.id,
        totalActivities: analysisData.activitiesAnalysis?.length || 0,
        totalExpensesAnalyzed: analysisData.totalExpensesAnalyzed,
        totalAmountAnalyzed: Number(analysisData.totalAmountAnalyzed),
        aiModel: analysisData.aiModel,
        ...reportData.metadata,
      },
      pdfUrl: `/reports/${Date.now()}_sustainability_report.pdf`, // URL relativa
    });

    return this.reportsRepository.save(report);
  }

  /**
   * Guarda el archivo PDF en el sistema de archivos
   */
  private async savePdfFile(
    reportId: string,
    pdfBuffer: Buffer
  ): Promise<void> {
    try {
      const uploadsDir = path.join(process.cwd(), "uploads", "reports");

      // Crear directorio si no existe
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const filePath = path.join(uploadsDir, `${reportId}.pdf`);
      fs.writeFileSync(filePath, pdfBuffer);

      this.logger.log(`PDF guardado en: ${filePath}`);
    } catch (error: any) {
      this.logger.warn(`No se pudo guardar el PDF: ${error.message}`);
      // No lanzar error, ya que el PDF se puede servir desde memoria
    }
  }

  /**
   * Genera metadatos para el reporte basado en el análisis
   */
  private generateMetadata(analysisData: any): ReportData["metadata"] {
    const activities = analysisData.activitiesAnalysis || [];

    // Calcular métricas estimadas basadas en las actividades
    const totalAmount = activities.reduce(
      (sum: number, a: any) =>
        sum + (a.sustainableTotal || 0) + (a.nonSustainableTotal || 0),
      0
    );

    // Estimaciones básicas - estos serían calculados con datos reales en producción
    const estimatedGHG = totalAmount * 0.5; // 0.5 tCO2e por €1000
    const energyIntensive = activities.some(
      (a: any) =>
        a.activityName?.toLowerCase().includes("energy") ||
        a.activityName?.toLowerCase().includes("transport")
    );

    return {
      totalGHGEmissions: estimatedGHG,
      scope1Emissions: estimatedGHG * 0.3,
      scope2Emissions: estimatedGHG * 0.2,
      scope3Emissions: estimatedGHG * 0.5,
      carbonFootprint: estimatedGHG,
      ghgIntensity:
        totalAmount > 0 ? estimatedGHG / (totalAmount / 1000000) : 0, // Por millón de euros
      fossilFuelSector: energyIntensive,
      waterConsumption: totalAmount * 2.5, // m³ estimados
      energyConsumption: totalAmount * 1.2, // MWh estimados
    };
  }

  private calculateOverallSustainability(analysisData: any): number {
    const activities = analysisData.activitiesAnalysis || [];
    if (activities.length === 0) return 0;

    const totalSustainable = activities.reduce(
      (sum: number, a: any) => sum + (a.sustainableTotal || 0),
      0
    );
    const totalAmount = activities.reduce(
      (sum: number, a: any) =>
        sum + (a.sustainableTotal || 0) + (a.nonSustainableTotal || 0),
      0
    );

    return totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
  }

  private calculateTotalSustainable(analysisData: any): number {
    const activities = analysisData.activitiesAnalysis || [];
    return activities.reduce(
      (sum: number, a: any) => sum + (a.sustainableTotal || 0),
      0
    );
  }

  private calculateTotalNonSustainable(analysisData: any): number {
    const activities = analysisData.activitiesAnalysis || [];
    return activities.reduce(
      (sum: number, a: any) => sum + (a.nonSustainableTotal || 0),
      0
    );
  }

  /**
   * Obtiene todos los reportes de un usuario
   */
  async getUserReports(userId: string): Promise<Report[]> {
    try {
      const reports = await this.reportsRepository.find({
        where: { userId },
        order: { createdAt: "DESC" },
      });

      this.logger.log(
        `Obtenidos ${reports.length} reportes para usuario ${userId}`
      );
      return reports;
    } catch (error: any) {
      this.logger.error(
        `Error obteniendo reportes del usuario: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtiene un reporte específico por ID
   */
  async getReportById(reportId: string, userId: string): Promise<Report> {
    try {
      const report = await this.reportsRepository.findOne({
        where: { id: reportId, userId },
      });

      if (!report) {
        throw new NotFoundException(`Reporte ${reportId} no encontrado`);
      }

      return report;
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error(`Error obteniendo reporte: ${error.message}`);
      throw error;
    }
  }

  /**
   * Elimina un reporte y su archivo asociado
   */
  async deleteReport(reportId: string, userId: string): Promise<void> {
    try {
      const report = await this.getReportById(reportId, userId);

      // Eliminar de S3 si existe
      if (report.metadata?.uploadedToS3 && this.s3Service.isConfigured()) {
        try {
          const fileName = `sustainability_report_${reportId}.pdf`;
          await this.s3Service.deletePdf(userId, reportId, fileName);
          this.logger.log(`PDF eliminado de S3 para reporte ${reportId}`);
        } catch (error: any) {
          this.logger.warn(`Error eliminando PDF de S3: ${error.message}`);
        }
      }

      // Eliminar archivo local si existe
      try {
        const localPath = path.join(
          process.cwd(),
          "uploads",
          "reports",
          `${reportId}.pdf`
        );
        if (fs.existsSync(localPath)) {
          fs.unlinkSync(localPath);
          this.logger.log(`Archivo local eliminado: ${localPath}`);
        }
      } catch (error: any) {
        this.logger.warn(`Error eliminando archivo local: ${error.message}`);
      }

      // Eliminar registro de la base de datos
      await this.reportsRepository.delete(reportId);

      this.logger.log(`Reporte ${reportId} eliminado exitosamente`);
    } catch (error: any) {
      this.logger.error(`Error eliminando reporte: ${error.message}`);
      throw error;
    }
  }

  /**
   * Descarga un PDF desde S3 o archivo local
   */
  async downloadReportPdf(reportId: string, userId: string): Promise<Buffer> {
    try {
      const report = await this.getReportById(reportId, userId);

      // Intentar descargar desde S3 primero
      if (report.metadata?.uploadedToS3 && this.s3Service.isConfigured()) {
        try {
          const fileName = `sustainability_report_${reportId}.pdf`;
          const buffer = await this.s3Service.downloadPdf(
            userId,
            reportId,
            fileName
          );
          this.logger.log(`PDF descargado desde S3 para reporte ${reportId}`);
          return buffer;
        } catch (error: any) {
          this.logger.warn(
            `Error descargando desde S3: ${error.message}, intentando archivo local`
          );
        }
      }

      // Fallback: descargar desde archivo local
      const localPath = path.join(
        process.cwd(),
        "uploads",
        "reports",
        `${reportId}.pdf`
      );

      if (!fs.existsSync(localPath)) {
        throw new NotFoundException(
          `Archivo PDF no encontrado para el reporte ${reportId}`
        );
      }

      const buffer = fs.readFileSync(localPath);
      this.logger.log(
        `PDF descargado desde archivo local para reporte ${reportId}`
      );
      return buffer;
    } catch (error: any) {
      this.logger.error(`Error descargando PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Genera URL firmada para descarga desde S3
   */
  async getSignedDownloadUrl(
    reportId: string,
    userId: string
  ): Promise<string> {
    try {
      const report = await this.getReportById(reportId, userId);

      if (!report.metadata?.uploadedToS3 || !this.s3Service.isConfigured()) {
        throw new Error("Reporte no disponible en S3");
      }

      const fileName = `sustainability_report_${reportId}.pdf`;
      const signedUrl = await this.s3Service.getSignedDownloadUrl(
        userId,
        reportId,
        fileName,
        3600 // 1 hora
      );

      this.logger.log(`URL firmada generada para reporte ${reportId}`);
      return signedUrl;
    } catch (error: any) {
      this.logger.error(`Error generando URL firmada: ${error.message}`);
      throw error;
    }
  }
}
