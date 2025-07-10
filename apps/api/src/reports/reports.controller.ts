import {
  Controller,
  Post,
  Get,
  Param,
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
}
