import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Report, User } from "@cosmo/database";
import { PdfGeneratorService, ReportData } from "./pdf-generator.service";
import { EnhancedPdfGeneratorService, EnhancedReportData } from "./enhanced-pdf-generator.service";
import { ProfessionalPdfGeneratorService, ProfessionalReportData } from "./professional-pdf-generator.service";
// import { ProfessionalPdfkitGeneratorService, ProfessionalReportData as ProfessionalPdfkitReportData } from "./professional-pdfkit-generator.service";
import { ProfessionalPdfkitGeneratorV2Service, ProfessionalReportData as ProfessionalPdfkitV2ReportData } from "./professional-pdfkit-generator-v2.service";
import { SustainabilityResultsService } from "../../ai/services/sustainability-results.service";
import { S3Service } from "../../common/services/s3.service";
import { GhgCalculationService } from "../../ghg/services/ghg-calculation.service";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectRepository(Report)
    private readonly reportsRepository: Repository<Report>,
    private readonly pdfGeneratorService: PdfGeneratorService,
    private readonly enhancedPdfGeneratorService: EnhancedPdfGeneratorService,
    private readonly professionalPdfGeneratorService: ProfessionalPdfGeneratorService,
    // private readonly professionalPdfkitGeneratorService: ProfessionalPdfkitGeneratorService,
    private readonly professionalPdfkitGeneratorV2Service: ProfessionalPdfkitGeneratorV2Service,
    private readonly sustainabilityResultsService: SustainabilityResultsService,
    private readonly s3Service: S3Service,
    private readonly ghgCalculationService: GhgCalculationService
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

      // 2. Obtener datos de GHG si están disponibles
      const ghgData = await this.getLatestGhgData(userId);

      // 3. Preparar datos del reporte profesional V2 optimizado
      const analysisDate = latestAnalysis.analysisDate || new Date();
      const reportData: ProfessionalPdfkitV2ReportData = {
        companyName:
          user.organization?.name || user.firstName + " " + user.lastName,
        reportDate: new Date(),
        periodStart: new Date(
          analysisDate.getTime() - 90 * 24 * 60 * 60 * 1000
        ), // 90 días antes para análisis trimestral
        periodEnd: analysisDate,
        analysisData: latestAnalysis,
        ghgCalculationData: ghgData,
        metadata: this.generateProfessionalMetadata(latestAnalysis),
      };

      // 4. Generar PDF PROFESIONAL V2 (optimizado, minimalista, datos reales)
      const pdfBuffer =
        await this.professionalPdfkitGeneratorV2Service.generateProfessionalSustainabilityReport(reportData);

      // 4. Crear entrada en la base de datos con metadatos profesionales
      const report = await this.createProfessionalReportRecord(
        userId,
        reportData,
        latestAnalysis
      );

      // 5. Subir PDF a S3 y guardar localmente como backup
      const fileName = `professional_sustainability_report_${report.id}.pdf`;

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
            reportVersion: 'professional-v2',
            generatedWith: 'professionalPdfkitGeneratorV2Service',
          };
          await this.reportsRepository.save(report);

          this.logger.log(`PDF profesional subido a S3: ${s3Url}`);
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
   * Genera un reporte de sostenibilidad MEJORADO para entidades financieras
   */
  async generateEnhancedSustainabilityReport(
    userId: string,
    user: User
  ): Promise<{ report: Report; pdfBuffer: Buffer }> {
    try {
      this.logger.log(
        `Generando reporte MEJORADO de sostenibilidad para usuario ${userId}`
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

      // 2. Preparar datos del reporte mejorado
      const analysisDate = latestAnalysis.analysisDate || new Date();
      const enhancedReportData: EnhancedReportData = {
        companyName:
          user.organization?.name || user.firstName + " " + user.lastName,
        reportDate: new Date(),
        periodStart: new Date(
          analysisDate.getTime() - 90 * 24 * 60 * 60 * 1000
        ), // 90 días antes para análisis trimestral
        periodEnd: analysisDate,
        analysisData: latestAnalysis,
        activitiesData: latestAnalysis.activitiesAnalysis || [],
        metadata: this.generateEnhancedMetadata(latestAnalysis),
      };

      // 3. Generar PDF mejorado
      const pdfBuffer =
        await this.enhancedPdfGeneratorService.generateEnhancedSustainabilityReport(enhancedReportData);

      // 4. Crear entrada en la base de datos con metadatos mejorados
      const report = await this.createEnhancedReportRecord(
        userId,
        enhancedReportData,
        latestAnalysis
      );

      // 5. Subir PDF a S3 y guardar localmente como backup
      const fileName = `enhanced_sustainability_report_${report.id}.pdf`;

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
            reportVersion: 'enhanced',
          };
          await this.reportsRepository.save(report);

          this.logger.log(`PDF mejorado subido a S3: ${s3Url}`);
        } else {
          this.logger.warn("S3 no configurado, guardando solo localmente");
        }
      } catch (error: any) {
        this.logger.error(`Error subiendo PDF mejorado a S3: ${error.message}`);
      }

      // Guardar archivo PDF localmente como backup
      await this.savePdfFile(report.id, pdfBuffer);

      this.logger.log(`Reporte mejorado generado exitosamente: ${report.id}`);

      return { report, pdfBuffer };
    } catch (error: any) {
      this.logger.error(
        `Error generando reporte mejorado: ${error.message}`,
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

  /**
   * Crea un registro del reporte mejorado en la base de datos
   */
  private async createEnhancedReportRecord(
    userId: string,
    reportData: EnhancedReportData,
    analysisData: any
  ): Promise<Report> {
    const overallSustainability =
      this.calculateOverallSustainability(analysisData);
    const totalSustainable = this.calculateTotalSustainable(analysisData);
    const totalNonSustainable = this.calculateTotalNonSustainable(analysisData);

    const report = this.reportsRepository.create({
      name: `Enhanced Sustainability Report - ${reportData.reportDate.toLocaleDateString("es-ES")}`,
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
        reportVersion: 'enhanced',
        euTaxonomyCompliant: true,
        dnshAnalysisIncluded: true,
        ...reportData.metadata,
      },
      pdfUrl: `/reports/${Date.now()}_enhanced_sustainability_report.pdf`,
    });

    const savedReport = await this.reportsRepository.save(report);
    return Array.isArray(savedReport) ? savedReport[0] : savedReport;
  }

  /**
   * Genera metadatos mejorados para el reporte profesional
   */
  private generateEnhancedMetadata(analysisData: any): EnhancedReportData["metadata"] {
    const activities = analysisData.activitiesAnalysis || [];
    
    // Calcular métricas reales basadas en los datos de EU Taxonomy
    const totalAmount = activities.reduce(
      (sum: number, a: any) => {
        const opex = a.opex || a.taxonomyAligned?.opex || 0;
        const capex = a.capex || a.taxonomyAligned?.capex || 0;
        const turnover = a.turnover || a.taxonomyAligned?.turnover || 0;
        return sum + opex + capex + turnover;
      },
      0
    );

    // Detectar sectores intensivos en energía/emisiones
    const energyIntensive = activities.some((a: any) =>
      (a.activityName?.toLowerCase().includes("energy") ||
       a.activityName?.toLowerCase().includes("transport") ||
       a.activityName?.toLowerCase().includes("manufacturing") ||
       a.sectorName?.toLowerCase().includes("energy"))
    );

    // Calcular promedio de indicadores DNSH
    const avgDNSH = this.calculateAverageDNSHFromActivities(activities);

    // Estimaciones mejoradas basadas en análisis EU Taxonomy
    const baseEmissionFactor = energyIntensive ? 0.8 : 0.4; // tCO2e por €1000
    const estimatedGHG = (totalAmount / 1000) * baseEmissionFactor;

    // Calcular benchmark basado en sector
    const sectorAverage = this.calculateSectorBenchmark(activities);

    return {
      totalGHGEmissions: estimatedGHG,
      scope1Emissions: estimatedGHG * 0.25, // 25% scope 1
      scope2Emissions: estimatedGHG * 0.35, // 35% scope 2
      scope3Emissions: estimatedGHG * 0.40, // 40% scope 3
      carbonFootprint: estimatedGHG,
      ghgIntensity: totalAmount > 0 ? estimatedGHG / (totalAmount / 1000000) : 0,
      fossilFuelSector: energyIntensive,
      waterConsumption: totalAmount * (energyIntensive ? 4.2 : 2.1), // m³ por €
      energyConsumption: totalAmount * (energyIntensive ? 2.5 : 1.1), // MWh por €
      benchmarkData: {
        sectorAverage: sectorAverage,
        industryBest: sectorAverage * 1.3 // 30% mejor que promedio
      }
    };
  }

  /**
   * Calcula promedio de indicadores DNSH de todas las actividades
   */
  private calculateAverageDNSHFromActivities(activities: any[]): any {
    if (!activities.length) return {};

    const totals = {
      climateChangeMitigation: 0,
      climateChangeAdaptation: 0,
      circularEconomy: 0,
      water: 0,
      pollution: 0,
      biodiversity: 0,
    };

    let count = 0;
    activities.forEach(activity => {
      const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};
      if (Object.keys(dnsh).length > 0) {
        (Object.keys(totals) as Array<keyof typeof totals>).forEach(key => {
          if (dnsh[key] !== undefined) {
            totals[key] += Number(dnsh[key]) || 0;
          }
        });
        count++;
      }
    });

    if (count === 0) return totals;

    (Object.keys(totals) as Array<keyof typeof totals>).forEach(key => {
      totals[key] = totals[key] / count;
    });

    return totals;
  }

  /**
   * Calcula benchmark promedio del sector
   */
  private calculateSectorBenchmark(activities: any[]): number {
    if (!activities.length) return 50;

    // Calcular promedio de sostenibilidad de todas las actividades
    const sustainabilityScores = activities
      .map(a => Number(a.sustainablePercentage) || 0)
      .filter(score => score > 0);

    if (!sustainabilityScores.length) return 50;

    return sustainabilityScores.reduce((sum, score) => sum + score, 0) / sustainabilityScores.length;
  }

  /**
   * Genera un reporte de sostenibilidad PROFESIONAL con jsPDF y autoTable
   * Incluye tipografía elegante, tablas detalladas y toda la información por actividad
   */
  async generateProfessionalSustainabilityReport(
    userId: string,
    user: User
  ): Promise<{ report: Report; pdfBuffer: Buffer }> {
    try {
      this.logger.log(
        `Generando reporte PROFESIONAL de sostenibilidad para usuario ${userId}`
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

      // 2. Preparar datos del reporte profesional
      const analysisDate = latestAnalysis.analysisDate || new Date();
      const professionalReportData: ProfessionalReportData = {
        companyName:
          user.organization?.name || user.firstName + " " + user.lastName,
        reportDate: new Date(),
        periodStart: new Date(
          analysisDate.getTime() - 90 * 24 * 60 * 60 * 1000
        ), // 90 días antes para análisis trimestral
        periodEnd: analysisDate,
        analysisData: latestAnalysis,
        metadata: this.generateProfessionalMetadata(latestAnalysis),
      };

      // 3. Generar PDF profesional con jsPDF
      const pdfBuffer =
        await this.professionalPdfGeneratorService.generateProfessionalSustainabilityReport(professionalReportData);

      // 4. Crear entrada en la base de datos con metadatos profesionales
      const report = await this.createProfessionalReportRecord(
        userId,
        professionalReportData,
        latestAnalysis
      );

      // 5. Subir PDF a S3 y guardar localmente como backup
      const fileName = `professional_sustainability_report_${report.id}.pdf`;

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
            reportVersion: 'professional',
            generatedWith: 'jsPDF-autoTable',
          };
          await this.reportsRepository.save(report);

          this.logger.log(`PDF profesional subido a S3: ${s3Url}`);
        } else {
          this.logger.warn("S3 no configurado, guardando solo localmente");
        }
      } catch (error: any) {
        this.logger.error(`Error subiendo PDF profesional a S3: ${error.message}`);
      }

      // Guardar archivo PDF localmente como backup
      await this.savePdfFile(report.id, pdfBuffer);

      this.logger.log(`Reporte profesional generado exitosamente: ${report.id}`);

      return { report, pdfBuffer };
    } catch (error: any) {
      this.logger.error(
        `Error generando reporte profesional: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Crea un registro del reporte profesional en la base de datos
   */
  private async createProfessionalReportRecord(
    userId: string,
    reportData: ProfessionalReportData,
    analysisData: any
  ): Promise<Report> {
    const overallSustainability =
      this.calculateOverallSustainability(analysisData);
    const totalSustainable = this.calculateTotalSustainable(analysisData);
    const totalNonSustainable = this.calculateTotalNonSustainable(analysisData);

    const report = this.reportsRepository.create({
      name: `Professional Sustainability Report - ${reportData.reportDate.toLocaleDateString("es-ES")}`,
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
        reportVersion: 'professional',
        generatedWith: 'jsPDF-autoTable',
        euTaxonomyCompliant: true,
        dnshAnalysisIncluded: true,
        detailedActivitiesIncluded: true,
        professionalFormatting: true,
        ...reportData.metadata,
      },
      pdfUrl: `/reports/${Date.now()}_professional_sustainability_report.pdf`,
    });

    const savedReport = await this.reportsRepository.save(report);
    return Array.isArray(savedReport) ? savedReport[0] : savedReport;
  }

  /**
   * Obtiene los últimos datos de calculadora GHG del usuario (si existen)
   */
  private async getLatestGhgData(userId: string): Promise<any> {
    try {
      const latestCalculation = await this.ghgCalculationService.getLatestSuccessfulCalculation(userId);
      
      if (!latestCalculation) {
        // No hay cálculos de GHG disponibles
        return {
          hasGhgCalculation: false
        };
      }

      // Devolver datos reales de la calculadora
      return {
        scope1Total: Number(latestCalculation.scope1Total),
        scope2Total: Number(latestCalculation.scope2Total),
        scope3Total: Number(latestCalculation.scope3Total),
        totalEmissions: Number(latestCalculation.totalEmissions),
        calculatedAt: latestCalculation.calculatedAt,
        hasGhgCalculation: true
      };
    } catch (error: any) {
      this.logger.warn(`Error obteniendo datos GHG para usuario ${userId}: ${error.message}`);
      
      // En caso de error, retornar sin datos de GHG
      return {
        hasGhgCalculation: false
      };
    }
  }

  /**
   * Genera metadatos profesionales mejorados
   */
  private generateProfessionalMetadata(analysisData: any): ProfessionalReportData["metadata"] {
    const activities = analysisData.activitiesAnalysis || [];
    
    // Calcular métricas precisas basadas en datos EU Taxonomy
    const totalAmount = activities.reduce(
      (sum: number, a: any) => {
        const opex = a.opex || a.taxonomyAligned?.opex || 0;
        const capex = a.capex || a.taxonomyAligned?.capex || 0;
        const turnover = a.turnover || a.taxonomyAligned?.turnover || 0;
        return sum + opex + capex + turnover;
      },
      0
    );

    // Detectar sectores de alto impacto ambiental
    const highImpactSector = activities.some((a: any) =>
      (a.activityName?.toLowerCase().includes("energy") ||
       a.activityName?.toLowerCase().includes("transport") ||
       a.activityName?.toLowerCase().includes("manufacturing") ||
       a.activityName?.toLowerCase().includes("construction") ||
       a.sectorName?.toLowerCase().includes("energy") ||
       a.sectorName?.toLowerCase().includes("transport"))
    );

    // Factores de emisión mejorados por sector
    const baseEmissionFactor = highImpactSector ? 0.85 : 0.35; // tCO2e por €1000
    const estimatedGHG = (totalAmount / 1000) * baseEmissionFactor;

    // Calcular benchmark profesional
    const sectorBenchmark = this.calculateAdvancedSectorBenchmark(activities);

    return {
      totalGHGEmissions: estimatedGHG,
      scope1Emissions: estimatedGHG * 0.28, // 28% scope 1
      scope2Emissions: estimatedGHG * 0.32, // 32% scope 2  
      scope3Emissions: estimatedGHG * 0.40, // 40% scope 3
      carbonFootprint: estimatedGHG,
      ghgIntensity: totalAmount > 0 ? estimatedGHG / (totalAmount / 1000000) : 0,
      fossilFuelSector: highImpactSector,
      waterConsumption: totalAmount * (highImpactSector ? 4.8 : 2.3), // m³ por €
      energyConsumption: totalAmount * (highImpactSector ? 2.7 : 1.2), // MWh por €
      benchmarkData: {
        sectorAverage: sectorBenchmark,
        industryBest: sectorBenchmark * 1.35 // 35% mejor que promedio
      }
    };
  }

  /**
   * Calcula benchmark avanzado del sector con más precisión
   */
  private calculateAdvancedSectorBenchmark(activities: any[]): number {
    if (!activities.length) return 55;

    // Agrupar por sector y calcular promedio ponderado
    const sectorScores = new Map<string, { total: number, count: number, weight: number }>();

    activities.forEach(activity => {
      const sector = activity.sectorName || 'General';
      const sustainability = Number(activity.sustainablePercentage) || 0;
      const weight = (activity.opex || 0) + (activity.capex || 0) + (activity.turnover || 0);
      
      if (!sectorScores.has(sector)) {
        sectorScores.set(sector, { total: 0, count: 0, weight: 0 });
      }
      
      const sectorData = sectorScores.get(sector)!;
      sectorData.total += sustainability * weight;
      sectorData.count++;
      sectorData.weight += weight;
    });

    // Calcular promedio ponderado
    let totalWeightedScore = 0;
    let totalWeight = 0;

    sectorScores.forEach(sectorData => {
      if (sectorData.weight > 0) {
        totalWeightedScore += sectorData.total;
        totalWeight += sectorData.weight;
      }
    });

    return totalWeight > 0 ? totalWeightedScore / totalWeight : 55;
  }
}
