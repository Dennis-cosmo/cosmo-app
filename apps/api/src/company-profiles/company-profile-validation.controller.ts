import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import {
  CompanyProfileValidationService,
  ValidationResult,
  FinancialMetrics,
} from "./company-profile-validation.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";

@Controller("company-profile/validation")
@UseGuards(JwtAuthGuard)
export class CompanyProfileValidationController {
  constructor(
    private readonly validationService: CompanyProfileValidationService
  ) {}

  /**
   * Valida y sincroniza datos del perfil con información del registro
   */
  @Post("validate")
  async validateProfile(
    @Request() req: any,
    @Body() profileData: CreateCompanyProfileDto | UpdateCompanyProfileDto
  ): Promise<ValidationResult> {
    const userId = req.user.id;
    return await this.validationService.validateAndSyncProfile(
      userId,
      profileData
    );
  }

  /**
   * Endpoint de prueba para verificar autenticación
   */
  @Get("test")
  async testAuth(@Request() req: any) {
    return {
      message: "Autenticación exitosa",
      userId: req.user.id,
      email: req.user.email,
    };
  }

  /**
   * Obtiene métricas financieras calculadas para el perfil del usuario
   */
  @Get("financial-metrics")
  async getFinancialMetrics(@Request() req: any): Promise<FinancialMetrics> {
    const userId = req.user.id;
    return await this.validationService.getFinancialMetrics(userId);
  }

  /**
   * Actualiza campos calculados en el perfil
   */
  @Post("update-calculated-fields")
  async updateCalculatedFields(@Request() req: any) {
    const userId = req.user.id;
    return await this.validationService.updateCalculatedFields(userId);
  }

  /**
   * Valida un perfil específico por ID (para administradores)
   */
  @Post("validate/:userId")
  async validateProfileById(
    @Param("userId") userId: string,
    @Body() profileData: CreateCompanyProfileDto | UpdateCompanyProfileDto
  ): Promise<ValidationResult> {
    return await this.validationService.validateAndSyncProfile(
      userId,
      profileData
    );
  }

  /**
   * Obtiene métricas financieras para un usuario específico (para administradores)
   */
  @Get("financial-metrics/:userId")
  async getFinancialMetricsById(
    @Param("userId") userId: string
  ): Promise<FinancialMetrics> {
    return await this.validationService.getFinancialMetrics(userId);
  }
}
