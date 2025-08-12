import {
  Controller,
  Post,
  Get,
  Param,
  Delete,
  UseGuards,
  Request,
  Res,
  Logger,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ReportsService } from "./services/reports.service";

@ApiTags("reports")
@Controller("reports")
@UseGuards(JwtAuthGuard)
export class ReportsController {
  private readonly logger = new Logger(ReportsController.name);

  constructor(private readonly reportsService: ReportsService) {}

  @Post("sustainability/generate")
  @ApiOperation({
    summary: "Genera un reporte de sostenibilidad PDF",
    description:
      "Genera un PDF del reporte de sostenibilidad basado en el último análisis del usuario",
  })
  @ApiResponse({
    status: 201,
    description: "Reporte generado exitosamente",
    schema: {
      type: "object",
      properties: {
        reportId: { type: "string" },
        message: { type: "string" },
        downloadUrl: { type: "string" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description:
      "No se encontró análisis de sostenibilidad para generar el reporte",
  })
  async generateSustainabilityReport(@Request() req: any) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(
        `Generando reporte de sostenibilidad para usuario ${userId}`
      );

      const { report, pdfBuffer } =
        await this.reportsService.generateSustainabilityReport(userId, user);

      return {
        reportId: report.id,
        message: "Reporte generado exitosamente",
        downloadUrl: `/reports/${report.id}/download`,
        reportData: {
          name: report.name,
          sustainabilityScore: report.sustainabilityScore,
          totalGreenExpenses: report.totalGreenExpenses,
          totalNonGreenExpenses: report.totalNonGreenExpenses,
          carbonFootprint: report.carbonFootprint,
          createdAt: report.createdAt,
        },
      };
    } catch (error: any) {
      this.logger.error(`Error generando reporte: ${error.message}`);
      throw error;
    }
  }

  @Post("sustainability/generate-and-download")
  @ApiOperation({
    summary:
      "Genera y descarga inmediatamente un reporte de sostenibilidad PDF",
    description:
      "Genera un PDF del reporte y lo devuelve como descarga directa",
  })
  @ApiResponse({
    status: 200,
    description: "PDF del reporte de sostenibilidad",
    headers: {
      "Content-Type": {
        description: "application/pdf",
        schema: { type: "string" },
      },
      "Content-Disposition": {
        description: 'attachment; filename="sustainability_report.pdf"',
        schema: { type: "string" },
      },
    },
  })
  async generateAndDownloadSustainabilityReport(
    @Request() req: any,
    @Res() res: Response
  ) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(`Generando y descargando reporte para usuario ${userId}`);

      const { report, pdfBuffer } =
        await this.reportsService.generateSustainabilityReport(userId, user);

      // Configurar headers para descarga de PDF
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cosmo_sustainability_report_${report.createdAt.toISOString().split("T")[0]}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      // Enviar PDF como respuesta
      res.send(pdfBuffer);
    } catch (error: any) {
      this.logger.error(
        `Error generando y descargando reporte: ${error.message}`
      );
      throw error;
    }
  }

  @Post("sustainability/generate-enhanced")
  @ApiOperation({
    summary: "Genera un reporte MEJORADO de sostenibilidad PDF para entidades financieras",
    description:
      "Genera un PDF profesional con KPIs detallados, tablas EU Taxonomy y recomendaciones organizadas",
  })
  @ApiResponse({
    status: 201,
    description: "Reporte mejorado generado exitosamente",
    schema: {
      type: "object",
      properties: {
        reportId: { type: "string" },
        message: { type: "string" },
        downloadUrl: { type: "string" },
        reportVersion: { type: "string", example: "enhanced" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description:
      "No se encontró análisis de sostenibilidad para generar el reporte",
  })
  async generateEnhancedSustainabilityReport(@Request() req: any) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(
        `Generando reporte MEJORADO de sostenibilidad para usuario ${userId}`
      );

      const { report, pdfBuffer } =
        await this.reportsService.generateEnhancedSustainabilityReport(userId, user);

      return {
        reportId: report.id,
        message: "Reporte mejorado generado exitosamente",
        reportVersion: "enhanced",
        downloadUrl: `/reports/${report.id}/download`,
        reportData: {
          name: report.name,
          sustainabilityScore: report.sustainabilityScore,
          totalGreenExpenses: report.totalGreenExpenses,
          totalNonGreenExpenses: report.totalNonGreenExpenses,
          carbonFootprint: report.carbonFootprint,
          createdAt: report.createdAt,
          reportType: report.reportType,
          euTaxonomyCompliant: report.metadata?.euTaxonomyCompliant,
        },
      };
    } catch (error: any) {
      this.logger.error(`Error generando reporte mejorado: ${error.message}`);
      throw error;
    }
  }

  @Post("sustainability/generate-enhanced-and-download")
  @ApiOperation({
    summary:
      "Genera y descarga inmediatamente un reporte MEJORADO de sostenibilidad PDF",
    description:
      "Genera un PDF profesional para entidades financieras y lo devuelve como descarga directa",
  })
  @ApiResponse({
    status: 200,
    description: "PDF del reporte mejorado de sostenibilidad",
    headers: {
      "Content-Type": {
        description: "application/pdf",
        schema: { type: "string" },
      },
      "Content-Disposition": {
        description: 'attachment; filename="enhanced_sustainability_report.pdf"',
        schema: { type: "string" },
      },
    },
  })
  async generateAndDownloadEnhancedSustainabilityReport(
    @Request() req: any,
    @Res() res: Response
  ) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(`Generando y descargando reporte MEJORADO para usuario ${userId}`);

      const { report, pdfBuffer } =
        await this.reportsService.generateEnhancedSustainabilityReport(userId, user);

      // Configurar headers para descarga de PDF mejorado
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cosmo_enhanced_sustainability_report_${report.createdAt.toISOString().split("T")[0]}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      // Enviar PDF como respuesta
      res.send(pdfBuffer);
    } catch (error: any) {
      this.logger.error(
        `Error generando y descargando reporte mejorado: ${error.message}`
      );
      throw error;
    }
  }

  @Post("sustainability/generate-professional")
  @ApiOperation({
    summary: "Genera un reporte PROFESIONAL de sostenibilidad con jsPDF y tablas elegantes",
    description:
      "Genera un PDF con tipografía profesional, tablas detalladas por actividad, análisis DNSH completo y formato para entidades financieras",
  })
  @ApiResponse({
    status: 201,
    description: "Reporte profesional generado exitosamente",
    schema: {
      type: "object",
      properties: {
        reportId: { type: "string" },
        message: { type: "string" },
        downloadUrl: { type: "string" },
        reportVersion: { type: "string", example: "professional" },
        generatedWith: { type: "string", example: "jsPDF-autoTable" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description:
      "No se encontró análisis de sostenibilidad para generar el reporte",
  })
  async generateProfessionalSustainabilityReport(@Request() req: any) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(
        `Generando reporte PROFESIONAL de sostenibilidad para usuario ${userId}`
      );

      const { report, pdfBuffer } =
        await this.reportsService.generateProfessionalSustainabilityReport(userId, user);

      return {
        reportId: report.id,
        message: "Reporte profesional generado exitosamente",
        reportVersion: "professional",
        generatedWith: "jsPDF-autoTable",
        downloadUrl: `/reports/${report.id}/download`,
        reportData: {
          name: report.name,
          sustainabilityScore: report.sustainabilityScore,
          totalGreenExpenses: report.totalGreenExpenses,
          totalNonGreenExpenses: report.totalNonGreenExpenses,
          carbonFootprint: report.carbonFootprint,
          createdAt: report.createdAt,
          reportType: report.reportType,
          detailedActivitiesIncluded: report.metadata?.detailedActivitiesIncluded,
          professionalFormatting: report.metadata?.professionalFormatting,
        },
      };
    } catch (error: any) {
      this.logger.error(`Error generando reporte profesional: ${error.message}`);
      throw error;
    }
  }

  @Post("sustainability/generate-professional-and-download")
  @ApiOperation({
    summary:
      "Genera y descarga inmediatamente un reporte PROFESIONAL de sostenibilidad",
    description:
      "Genera un PDF profesional con jsPDF, tablas elegantes y análisis detallado por actividad económica",
  })
  @ApiResponse({
    status: 200,
    description: "PDF del reporte profesional de sostenibilidad",
    headers: {
      "Content-Type": {
        description: "application/pdf",
        schema: { type: "string" },
      },
      "Content-Disposition": {
        description: 'attachment; filename="professional_sustainability_report.pdf"',
        schema: { type: "string" },
      },
    },
  })
  async generateAndDownloadProfessionalSustainabilityReport(
    @Request() req: any,
    @Res() res: Response
  ) {
    try {
      const userId = req.user.id;
      const user = req.user;

      this.logger.log(`Generando y descargando reporte PROFESIONAL para usuario ${userId}`);

      const { report, pdfBuffer } =
        await this.reportsService.generateProfessionalSustainabilityReport(userId, user);

      // Configurar headers para descarga de PDF profesional
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cosmo_professional_sustainability_report_${report.createdAt.toISOString().split("T")[0]}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      // Enviar PDF como respuesta
      res.send(pdfBuffer);
    } catch (error: any) {
      this.logger.error(
        `Error generando y descargando reporte profesional: ${error.message}`
      );
      throw error;
    }
  }

  @Get()
  @ApiOperation({
    summary: "Obtiene la lista de reportes del usuario",
    description: "Devuelve todos los reportes generados por el usuario actual",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de reportes del usuario",
    schema: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          startDate: { type: "string", format: "date" },
          endDate: { type: "string", format: "date" },
          status: { type: "string" },
          reportType: { type: "string" },
          sustainabilityScore: { type: "number" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  })
  async getUserReports(@Request() req: any) {
    const userId = req.user.id;
    return this.reportsService.getUserReports(userId);
  }

  @Get(":reportId")
  @ApiOperation({
    summary: "Obtiene un reporte específico",
    description: "Devuelve los detalles de un reporte específico del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Detalles del reporte",
  })
  @ApiResponse({
    status: 404,
    description: "Reporte no encontrado",
  })
  async getReport(@Param("reportId") reportId: string, @Request() req: any) {
    const userId = req.user.id;
    return this.reportsService.getReportById(reportId, userId);
  }

  @Get(":reportId/download")
  @ApiOperation({
    summary: "Descarga el PDF de un reporte específico",
    description: "Descarga el archivo PDF de un reporte previamente generado",
  })
  @ApiResponse({
    status: 200,
    description: "PDF del reporte",
    headers: {
      "Content-Type": {
        description: "application/pdf",
        schema: { type: "string" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: "Reporte o PDF no encontrado",
  })
  async downloadReport(
    @Param("reportId") reportId: string,
    @Request() req: any,
    @Res() res: Response
  ) {
    try {
      const userId = req.user.id;

      this.logger.log(`Descargando reporte ${reportId} para usuario ${userId}`);

      // Primero intentamos obtener el PDF desde el archivo guardado
      let pdfBuffer: Buffer;
      try {
        pdfBuffer = await this.reportsService.downloadReportPdf(
          reportId,
          userId
        );
      } catch (error) {
        // Si no encontramos el archivo, regeneramos el PDF
        this.logger.warn(`PDF no encontrado, regenerando reporte ${reportId}`);
        const user = req.user;
        const result = await this.reportsService.generateSustainabilityReport(
          userId,
          user
        );
        pdfBuffer = result.pdfBuffer;
      }

      const report = await this.reportsService.getReportById(reportId, userId);

      // Configurar headers para descarga
      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="cosmo_${report.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf"`,
        "Content-Length": pdfBuffer.length.toString(),
      });

      res.send(pdfBuffer);
    } catch (error: any) {
      this.logger.error(`Error descargando reporte: ${error.message}`);
      throw error;
    }
  }

  @Delete(":reportId")
  @ApiOperation({
    summary: "Elimina un reporte específico",
    description:
      "Elimina un reporte y su archivo PDF asociado de S3 y almacenamiento local",
  })
  @ApiResponse({
    status: 200,
    description: "Reporte eliminado exitosamente",
    schema: {
      type: "object",
      properties: {
        message: { type: "string" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: "Reporte no encontrado",
  })
  async deleteReport(@Param("reportId") reportId: string, @Request() req: any) {
    try {
      const userId = req.user.id;

      this.logger.log(`Eliminando reporte ${reportId} para usuario ${userId}`);

      await this.reportsService.deleteReport(reportId, userId);

      return {
        message: "Reporte eliminado exitosamente",
      };
    } catch (error: any) {
      this.logger.error(`Error eliminando reporte: ${error.message}`);
      throw error;
    }
  }

  @Get(":reportId/download-url")
  @ApiOperation({
    summary: "Obtiene URL firmada para descarga desde S3",
    description:
      "Genera una URL temporal firmada para descargar el PDF desde S3",
  })
  @ApiResponse({
    status: 200,
    description: "URL firmada generada",
    schema: {
      type: "object",
      properties: {
        downloadUrl: { type: "string" },
        expiresIn: { type: "number" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: "Reporte no encontrado o no disponible en S3",
  })
  async getSignedDownloadUrl(
    @Param("reportId") reportId: string,
    @Request() req: any
  ) {
    try {
      const userId = req.user.id;

      this.logger.log(`Generando URL firmada para reporte ${reportId}`);

      const downloadUrl = await this.reportsService.getSignedDownloadUrl(
        reportId,
        userId
      );

      return {
        downloadUrl,
        expiresIn: 3600, // 1 hora
      };
    } catch (error: any) {
      this.logger.error(`Error generando URL firmada: ${error.message}`);
      throw error;
    }
  }
}
