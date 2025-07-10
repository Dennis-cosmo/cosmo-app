import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Report, User } from "@cosmo/database";
import { PdfGeneratorService, ReportData } from "./pdf-generator.service";
import { SustainabilityResultsService } from "../../ai/services/sustainability-results.service";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectRepository(Report)
    private readonly reportsRepository: Repository<Report>,
    private readonly pdfGeneratorService: PdfGeneratorService,
    private readonly sustainabilityResultsService: SustainabilityResultsService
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
          user.organizationName || user.firstName + " " + user.lastName,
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

      // 5. Guardar archivo PDF si se requiere (opcional)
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
   * Obtiene todos los reportes de un usuario
   */
  async getUserReports(userId: string): Promise<Report[]> {
    return this.reportsRepository.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * Obtiene un reporte específico por ID
   */
  async getReportById(reportId: string, userId: string): Promise<Report> {
    const report = await this.reportsRepository.findOne({
      where: { id: reportId, userId },
    });

    if (!report) {
      throw new NotFoundException("Reporte no encontrado");
    }

    return report;
  }

  /**
   * Descarga el PDF de un reporte
   */
  async downloadReportPdf(reportId: string, userId: string): Promise<Buffer> {
    const report = await this.getReportById(reportId, userId);

    if (!report.pdfUrl) {
      throw new NotFoundException("PDF no disponible para este reporte");
    }

    try {
      const pdfPath = path.join(
        process.cwd(),
        "uploads",
        "reports",
        `${reportId}.pdf`
      );
      return fs.readFileSync(pdfPath);
    } catch (error: any) {
      this.logger.error(`Error leyendo PDF: ${error.message}`);
      throw new NotFoundException("Archivo PDF no encontrado");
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
}
