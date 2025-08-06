import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { Public } from "../auth/decorators/public.decorator";
import { CompanyProfilesService } from "./company-profiles.service";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";
import { RequestVisibilityDto } from "./dto/request-visibility.dto";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Controller("company-profiles")
@UseGuards(JwtAuthGuard)
export class CompanyProfilesController {
  private readonly logger = new Logger(CompanyProfilesController.name);

  constructor(
    private companyProfilesService: CompanyProfilesService,
    private configService: ConfigService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createProfile(
    @Request() req: any,
    @Body() createDto: CreateCompanyProfileDto
  ) {
    const userId = req.user.id;
    return this.companyProfilesService.createProfile(userId, createDto);
  }

  @Get("my-profile")
  async getMyProfile(@Request() req: any) {
    const userId = req.user.id;
    try {
      return await this.companyProfilesService.getProfileByUserId(userId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        // Si no existe perfil, devolver null en lugar de error
        return null;
      }
      throw error;
    }
  }

  @Put("my-profile")
  async updateMyProfile(
    @Request() req: any,
    @Body() updateDto: UpdateCompanyProfileDto
  ) {
    const userId = req.user.id;
    return this.companyProfilesService.updateProfile(userId, updateDto);
  }

  @Patch(":id")
  async updateProfileById(
    @Param("id") id: string,
    @Body() updateDto: UpdateCompanyProfileDto,
    @Request() req: any
  ) {
    // Verificar que el usuario sea el propietario del perfil
    const userId = req.user.id;
    const profile = await this.companyProfilesService.getProfileById(id);

    if (!profile) {
      throw new NotFoundException("Perfil no encontrado");
    }

    if (profile.userId !== userId) {
      throw new ForbiddenException(
        "No tienes permisos para actualizar este perfil"
      );
    }

    return this.companyProfilesService.updateProfileById(id, updateDto);
  }

  @Post("toggle-visibility")
  @HttpCode(HttpStatus.OK)
  async toggleVisibility(@Request() req: any) {
    const userId = req.user.id;
    return this.companyProfilesService.toggleVisibility(userId);
  }

  @Get("visible")
  @Public()
  async getVisibleProfiles(
    @Query("industry") industry?: string,
    @Query("companySize") companySize?: string,
    @Query("country") country?: string,
    @Query("sustainabilityMaturityLevel") sustainabilityMaturityLevel?: string,
    @Query("sustainabilityScoreMin") sustainabilityScoreMin?: number,
    @Query("sustainabilityScoreMax") sustainabilityScoreMax?: number,
    @Query("revenueRange") revenueRange?: string,
    @Query("fundingStage") fundingStage?: string,
    @Query("investmentNeed") investmentNeed?: string,
    @Query("taxonomyAlignment") taxonomyAlignment?: boolean,
    @Query("search") search?: string,
    @Query("limit") limit?: number,
    @Query("offset") offset?: number,
    @Query("sortBy")
    sortBy?:
      | "sustainability_score"
      | "views_count"
      | "created_at"
      | "latest_analysis_date",
    @Query("sortOrder") sortOrder?: "ASC" | "DESC"
  ) {
    const filters = {
      industry,
      companySize,
      country,
      sustainabilityMaturityLevel,
      sustainabilityScoreMin,
      sustainabilityScoreMax,
      revenueRange,
      fundingStage,
      investmentNeed,
      taxonomyAlignment,
      search,
      limit,
      offset,
      sortBy,
      sortOrder,
    };

    return this.companyProfilesService.getVisibleProfiles(filters);
  }

  @Get(":id")
  @Public()
  async getProfileById(@Param("id") id: string) {
    return this.companyProfilesService.getProfileById(id);
  }

  @Post(":id/view")
  @Public()
  @HttpCode(HttpStatus.OK)
  async trackView(@Param("id") id: string) {
    await this.companyProfilesService.trackView(id);
    return { message: "View tracked successfully" };
  }

  @Post(":id/inquiry")
  @Public()
  @HttpCode(HttpStatus.OK)
  async trackInquiry(
    @Param("id") id: string,
    @Body() body?: { message?: string }
  ) {
    await this.companyProfilesService.trackInquiry(id);
    return { message: "Inquiry tracked successfully" };
  }

  @Get(":id/analyses")
  @Public()
  async getCompanyAnalyses(@Param("id") id: string) {
    return this.companyProfilesService.getCompanyAnalyses(id);
  }

  @Get(":id/latest-report/download-url")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Obtiene URL de descarga del último reporte ESG para inversionistas",
    description:
      "Genera URL firmada para descargar el último reporte ESG de una empresa visible",
  })
  @ApiResponse({
    status: 200,
    description: "URL de descarga generada exitosamente",
    schema: {
      type: "object",
      properties: {
        downloadUrl: { type: "string" },
        reportInfo: {
          type: "object",
          properties: {
            reportId: { type: "string" },
            reportName: { type: "string" },
            createdAt: { type: "string" },
            sustainabilityScore: { type: "number" },
            analysisDate: { type: "string" },
          },
        },
        expiresIn: { type: "number" },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description:
      "Empresa no encontrada, no visible, o sin reportes disponibles",
  })
  @ApiResponse({
    status: 403,
    description: "Sin permisos para acceder a esta empresa",
  })
  async getLatestReportDownloadUrl(
    @Param("id") companyId: string,
    @Request() req: any
  ): Promise<any> {
    const investorUserId = req.user.id;
    const userType = req.user.registrationType;

    try {
      this.logger.log(
        `🔍 Usuario ${investorUserId} solicitando descarga de reporte. Tipo: ${userType}`
      );

      // Validar que es un inversionista o banco
      if (!["investment", "bank"].includes(userType)) {
        this.logger.warn(
          `❌ Acceso denegado. Usuario tipo '${userType}' no autorizado para descargas. Tipos válidos: investment, bank`
        );
        throw new ForbiddenException(
          `Solo usuarios de tipo inversión o banco pueden descargar reportes de empresas. Tu tipo: ${userType}`
        );
      }

      // Obtener URL de descarga del último reporte
      const downloadInfo =
        await this.companyProfilesService.getLatestReportDownloadUrl(
          companyId,
          investorUserId
        );

      this.logger.log(
        `URL de descarga generada para empresa ${companyId}, reporte ${downloadInfo.reportInfo.reportId}`
      );

      return downloadInfo;
    } catch (error: any) {
      this.logger.error(
        `Error generando URL de descarga para empresa ${companyId}: ${error.message}`
      );
      throw error;
    }
  }

  @Get(":id/latest-report/info")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene información del último reporte ESG sin descargarlo",
    description:
      "Devuelve metadatos del último reporte ESG disponible para inversionistas",
  })
  @ApiResponse({
    status: 200,
    description: "Información del último reporte",
    schema: {
      type: "object",
      properties: {
        hasReport: { type: "boolean" },
        reportInfo: {
          type: "object",
          properties: {
            reportId: { type: "string" },
            reportName: { type: "string" },
            createdAt: { type: "string" },
            sustainabilityScore: { type: "number" },
            totalGreenExpenses: { type: "number" },
            totalNonGreenExpenses: { type: "number" },
            analysisDate: { type: "string" },
            totalActivities: { type: "number" },
          },
        },
      },
    },
  })
  async getLatestReportInfo(
    @Param("id") companyId: string,
    @Request() req: any
  ): Promise<any> {
    const investorUserId = req.user.id;
    const userType = req.user.registrationType;

    try {
      this.logger.log(
        `🔍 Usuario ${investorUserId} solicitando info de reporte. Tipo: ${userType}`
      );

      // Validar que es un inversionista o banco
      if (!["investment", "bank"].includes(userType)) {
        this.logger.warn(
          `❌ Acceso denegado. Usuario tipo '${userType}' no autorizado para reportes. Tipos válidos: investment, bank`
        );
        throw new ForbiddenException(
          `Solo usuarios de tipo inversión o banco pueden acceder a reportes de empresas. Tu tipo: ${userType}`
        );
      }

      // Obtener información del último reporte
      const reportInfo = await this.companyProfilesService.getLatestReportInfo(
        companyId,
        investorUserId
      );

      return reportInfo;
    } catch (error: any) {
      this.logger.error(
        `Error obteniendo info de reporte para empresa ${companyId}: ${error.message}`
      );
      throw error;
    }
  }

  @Post(":id/track-report-download")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Registra que un inversionista descargó un reporte",
    description:
      "Tracking interno para estadísticas de descargas por inversionistas",
  })
  @ApiResponse({
    status: 200,
    description: "Descarga registrada exitosamente",
  })
  async trackReportDownload(
    @Param("id") companyId: string,
    @Body() trackingData: { reportId: string },
    @Request() req: any
  ): Promise<any> {
    const investorUserId = req.user.id;

    try {
      await this.companyProfilesService.trackReportDownload(
        companyId,
        trackingData.reportId,
        investorUserId
      );

      this.logger.log(
        `Descarga de reporte ${trackingData.reportId} registrada para inversionista ${investorUserId} en empresa ${companyId}`
      );

      return {
        success: true,
        message: "Descarga registrada exitosamente",
      };
    } catch (error: any) {
      this.logger.error(`Error registrando descarga: ${error.message}`);
      // No fallar por tracking, es opcional
      return {
        success: false,
        message: "Error en tracking (no crítico)",
      };
    }
  }

  @Get("debug/s3-test")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Test de conectividad S3 (debugging)",
    description: "Verifica que la configuración de S3 funcione correctamente",
  })
  async testS3Connection(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(`🧪 Usuario ${userId} ejecutando test de S3`);

      // Importar S3Service dinámicamente si es necesario
      const { S3Service } = await import("../common/services/s3.service");
      const s3Service = new S3Service(this.configService);

      const testResult = await s3Service.testS3Connection();

      this.logger.log(`🧪 Resultado test S3: ${JSON.stringify(testResult)}`);

      return {
        timestamp: new Date().toISOString(),
        userId,
        s3Test: testResult,
      };
    } catch (error: any) {
      this.logger.error(`❌ Error en test S3: ${error.message}`);
      return {
        timestamp: new Date().toISOString(),
        userId,
        error: error.message,
        s3Test: {
          success: false,
          message: `Error ejecutando test: ${error.message}`,
        },
      };
    }
  }

  @Get("debug/:companyId/test-report-url")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Test de URL de reporte específico (debugging)",
    description: "Genera URL firmada para un reporte específico para debugging",
  })
  async testReportUrl(
    @Param("companyId") companyId: string,
    @Request() req: any
  ): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(
        `🧪 Usuario ${userId} probando URL de reporte para empresa ${companyId}`
      );

      // Obtener info del último reporte (sin generar URL aún)
      const reportInfo = await this.companyProfilesService.getLatestReportInfo(
        companyId,
        userId
      );

      if (!reportInfo.hasReport) {
        return {
          success: false,
          message: "No hay reportes disponibles para esta empresa",
          reportInfo,
        };
      }

      // Ahora intentar generar URL
      const downloadInfo =
        await this.companyProfilesService.getLatestReportDownloadUrl(
          companyId,
          userId
        );

      return {
        success: true,
        message: "URL generada exitosamente",
        reportInfo,
        downloadInfo: {
          hasUrl: !!downloadInfo.downloadUrl,
          urlLength: downloadInfo.downloadUrl?.length || 0,
          expiresIn: downloadInfo.expiresIn,
          // No incluir la URL completa por seguridad, solo una parte
          urlPreview: downloadInfo.downloadUrl?.substring(0, 100) + "...",
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error en test de URL para empresa ${companyId}: ${error.message}`
      );
      return {
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      };
    }
  }

  // Endpoints para administradores
  @Post(":id/approve")
  @HttpCode(HttpStatus.OK)
  async approveVisibility(@Param("id") id: string) {
    return this.companyProfilesService.approveVisibility(id);
  }
}
