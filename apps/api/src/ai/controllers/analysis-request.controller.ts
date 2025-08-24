import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  Headers,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { Public } from "../../auth/decorators/public.decorator";
import { AnalysisRequestService, CreateAnalysisRequestDto, ApproveAnalysisRequestDto } from "../services/analysis-request.service";
import { AnalysisRequestType } from "@cosmo/database";

@ApiTags("analysis-requests")
@Controller("analysis-requests")
@UseGuards(JwtAuthGuard)
export class AnalysisRequestController {
  constructor(
    private readonly analysisRequestService: AnalysisRequestService
  ) {}

  @Post()
  @ApiOperation({ summary: "Crear solicitud de acceso al análisis" })
  @ApiResponse({ status: 201, description: "Solicitud creada exitosamente" })
  @ApiResponse({ status: 400, description: "Ya existe una solicitud pendiente" })
  async createRequest(
    @Req() req: any,
    @Body() dto: CreateAnalysisRequestDto
  ) {
    const userId = req.user.id;
    const request = await this.analysisRequestService.createRequest(userId, dto);
    
    return {
      success: true,
      message: "Solicitud enviada. Recibirás una respuesta por email.",
      data: {
        id: request.id,
        status: request.status,
        requestType: request.requestType,
        createdAt: request.createdAt
      }
    };
  }

  @Get("status")
  @ApiOperation({ summary: "Verificar estado de acceso del usuario" })
  @ApiResponse({ status: 200, description: "Estado de acceso del usuario" })
  async getAccessStatus(@Req() req: any) {
    const userId = req.user.id;
    const hasAccess = await this.analysisRequestService.hasActiveAccess(userId);
    const activeRequest = hasAccess 
      ? await this.analysisRequestService.getUserActiveRequest(userId)
      : null;

    return {
      hasAccess,
      request: activeRequest ? {
        id: activeRequest.id,
        requestType: activeRequest.requestType,
        analysisCountUsed: activeRequest.analysisCountUsed,
        analysisCountLimit: activeRequest.analysisCountLimit,
        tokensUsed: activeRequest.tokensUsed,
        estimatedCostUsed: activeRequest.estimatedCostUsed,
        expiresAt: activeRequest.expiresAt,
        daysUntilExpiry: activeRequest.daysUntilExpiry
      } : null
    };
  }

  @Get("my-requests")
  @ApiOperation({ summary: "Obtener mis solicitudes de análisis" })
  async getMyRequests(@Req() req: any) {
    const userId = req.user.id;
    const requests = await this.analysisRequestService.getUserRequests(userId);
    
    return {
      requests
    };
  }

  // Endpoint para cancelar solicitud (debe ir antes del genérico :id)
  @Delete(":id/cancel")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Cancelar solicitud propia (Usuario)" })
  @ApiParam({ name: "id", description: "ID de la solicitud" })
  async cancelRequest(
    @Param("id") requestId: string,
    @Req() req: any
  ) {
    const userId = req.user.id;
    const request = await this.analysisRequestService.cancelRequest(requestId, userId);

    return {
      success: true,
      message: "Solicitud cancelada exitosamente",
      data: request
    };
  }

  // Endpoint para obtener una solicitud específica (para admin)
  @Get(":id")
  @Public()
  @ApiOperation({ summary: "Obtener solicitud específica (Admin)" })
  @ApiParam({ name: "id", description: "ID de la solicitud" })
  async getRequest(
    @Param("id") requestId: string,
    @Headers("authorization") authHeader: string
  ) {
    // Validación de admin usando header
    if (!authHeader?.startsWith("Bearer ")) {
      return { error: "Token de autorización requerido" };
    }

    const token = authHeader.split(" ")[1];
    if (token !== process.env.TEMP_ADMIN_KEY) {
      return { error: "Acceso no autorizado" };
    }

    const request = await this.analysisRequestService.getRequestById(requestId);
    
    if (!request) {
      console.log(`Request ${requestId} not found`);
      return { error: "Solicitud no encontrada" };
    }
    
    console.log(`Request ${requestId} found, status: ${request.status}`);
    return request;
  }

  // Endpoints de administración
  @Get("admin/pending")
  @Public()
  @ApiOperation({ summary: "Obtener solicitudes pendientes (Admin)" })
  @ApiQuery({ name: "adminKey", description: "Clave de administrador temporal" })
  async getPendingRequests(@Query("adminKey") adminKey: string) {
    // Validación simple de admin (temporal)
    if (adminKey !== process.env.TEMP_ADMIN_KEY) {
      return { error: "Acceso no autorizado" };
    }

    const requests = await this.analysisRequestService.getPendingRequests();
    return { requests };
  }

  @Post(":id/approve")
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Aprobar solicitud (Admin)" })
  @ApiParam({ name: "id", description: "ID de la solicitud" })
  async approveRequest(
    @Param("id") requestId: string,
    @Headers("authorization") authHeader: string,
    @Body() dto: ApproveAnalysisRequestDto
  ) {
    // Validación de admin usando header
    if (!authHeader?.startsWith("Bearer ")) {
      return { error: "Token de autorización requerido" };
    }

    const token = authHeader.split(" ")[1];
    if (token !== process.env.TEMP_ADMIN_KEY) {
      return { error: "Acceso no autorizado" };
    }

    const adminEmail = "dennisarango@simplycosmo.com";
    const request = await this.analysisRequestService.approveRequest(requestId, adminEmail, dto);

    return {
      success: true,
      message: "Solicitud aprobada exitosamente",
      data: request
    };
  }

  @Post(":id/reject")
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Rechazar solicitud (Admin)" })
  @ApiParam({ name: "id", description: "ID de la solicitud" })
  async rejectRequest(
    @Param("id") requestId: string,
    @Headers("authorization") authHeader: string,
    @Body() body: { adminNotes?: string }
  ) {
    // Validación de admin usando header
    if (!authHeader?.startsWith("Bearer ")) {
      return { error: "Token de autorización requerido" };
    }

    const token = authHeader.split(" ")[1];
    if (token !== process.env.TEMP_ADMIN_KEY) {
      return { error: "Acceso no autorizado" };
    }

    const adminEmail = "dennisarango@simplycosmo.com";
    const request = await this.analysisRequestService.rejectRequest(
      requestId, 
      adminEmail, 
      body.adminNotes
    );

    return {
      success: true,
      message: "Solicitud rechazada",
      data: request
    };
  }
}