import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Request,
  Param,
  Query,
  Patch,
  Delete,
  BadRequestException,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { LoginWith2FADto } from "./dto/login-with-2fa.dto";
import { LocalAuthGuard } from "./guards/local-auth.guard";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { AccountCleanupService } from "./services/account-cleanup.service";
import { TwoFactorService } from "./services/two-factor.service";
import { AdminOnly } from "./decorators/admin-only.decorator";
import {
  VerifyTwoFactorDto,
  SetupTwoFactorDto,
  DisableTwoFactorDto,
} from "./dto/two-factor.dto";
import { RegistrationType } from "../common";

@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private accountCleanupService: AccountCleanupService,
    private twoFactorService: TwoFactorService
  ) {}

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post("login-2fa")
  @HttpCode(HttpStatus.OK)
  async loginWith2FA(@Body() loginDto: LoginWith2FADto) {
    return this.authService.loginWith2FA(loginDto);
  }

  @Get("verify-email")
  @HttpCode(HttpStatus.OK)
  async verifyEmail(@Query("token") token: string) {
    return this.authService.verifyEmail(token);
  }

  @Post("resend-verification")
  @HttpCode(HttpStatus.OK)
  async resendVerificationEmail(@Body("email") email: string) {
    return this.authService.resendVerificationEmail(email);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("complete-onboarding")
  @HttpCode(HttpStatus.OK)
  async completeOnboarding(@Request() req: any, @Body() onboardingData: any) {
    return this.authService.completeOnboarding(req.user.id, onboardingData);
  }

  @UseGuards(JwtAuthGuard)
  @Get("profile")
  getProfile(@Request() req: any) {
    return req.user;
  }

  // Endpoints administrativos para gestión de cuentas no verificadas
  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Get("admin/unverified-stats")
  @HttpCode(HttpStatus.OK)
  async getUnverifiedAccountsStats() {
    return this.accountCleanupService.getUnverifiedAccountsStats();
  }

  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Delete("admin/cleanup-unverified")
  @HttpCode(HttpStatus.OK)
  async manualCleanupUnverified(@Query("days") days?: string) {
    const daysOld = days ? parseInt(days) : 7;
    return this.accountCleanupService.manualCleanup(daysOld);
  }

  @UseGuards(JwtAuthGuard)
  @AdminOnly()
  @Post("admin/send-reminders")
  @HttpCode(HttpStatus.OK)
  async sendVerificationReminders() {
    await this.accountCleanupService.sendVerificationReminders();
    return { success: true, message: "Recordatorios enviados" };
  }

  // ================================
  // ENDPOINTS DE 2FA
  // ================================

  @UseGuards(JwtAuthGuard)
  @Post("2fa/setup")
  @HttpCode(HttpStatus.OK)
  async setupTwoFactor(@Request() req: any) {
    const userId = req.user.id;
    return this.twoFactorService.generateTwoFactorSecret(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post("2fa/verify-setup")
  @HttpCode(HttpStatus.OK)
  async verifyTwoFactorSetup(
    @Request() req: any,
    @Body() setupDto: SetupTwoFactorDto
  ) {
    const userId = req.user.id;
    const result = await this.twoFactorService.verifyTwoFactorToken(
      userId,
      setupDto.verificationToken,
      true // Es configuración inicial
    );

    if (!result.isValid) {
      throw new BadRequestException("Token de verificación inválido");
    }

    return {
      success: true,
      message: "2FA configurado y activado exitosamente",
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("2fa/verify")
  @HttpCode(HttpStatus.OK)
  async verifyTwoFactor(
    @Request() req: any,
    @Body() verifyDto: VerifyTwoFactorDto
  ) {
    const userId = req.user.id;
    const result = await this.twoFactorService.verifyTwoFactorToken(
      userId,
      verifyDto.token
    );

    return {
      isValid: result.isValid,
      usedBackupCode: result.usedBackupCode,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("2fa/disable")
  @HttpCode(HttpStatus.OK)
  async disableTwoFactor(
    @Request() req: any,
    @Body() disableDto: DisableTwoFactorDto
  ) {
    const userId = req.user.id;
    await this.twoFactorService.disableTwoFactor(userId, disableDto.token);

    return {
      success: true,
      message: "2FA desactivado exitosamente",
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("2fa/status")
  async getTwoFactorStatus(@Request() req: any) {
    const userId = req.user.id;
    return this.twoFactorService.getTwoFactorStatus(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post("2fa/backup-codes/regenerate")
  @HttpCode(HttpStatus.OK)
  async regenerateBackupCodes(@Request() req: any) {
    const userId = req.user.id;
    const newCodes = await this.twoFactorService.regenerateBackupCodes(userId);

    return {
      success: true,
      backupCodes: newCodes,
      message: "Códigos de respaldo regenerados exitosamente",
    };
  }

  @Post("test-company-profile")
  async testCompanyProfileCreation() {
    try {
      // Simular datos de registro
      const testRegisterDto = {
        email: "test@company.com",
        password: "testpassword123",
        firstName: "Test",
        lastName: "Company",
        registrationType: RegistrationType.COMPANY,
        organizationName: "Test Company Ltd",
        operatingCountries: ["Spain"],
        companyLegalName: "Test Company Legal Name",
        taxId: "B12345678",
        companySize: "11-50",
        website: "https://testcompany.com",
        address: "Calle Test 123, Madrid",
        sustainabilityLevel: "beginner",
        sustainabilityGoals: ["Reducir emisiones"],
        certifications: ["ISO 14001"],
        sustainabilityBudgetRange: "10k-50k",
        sustainabilityNotes:
          "Empresa en proceso de implementación de sostenibilidad",
        euTaxonomySectorIds: [1, 2],
        euTaxonomySectorNames: ["Manufacturing", "Technology"],
        euTaxonomyActivities: [],
        acceptTerms: true,
      };

      const result = await this.authService.register(testRegisterDto);
      return {
        success: true,
        message: "CompanyProfile creado exitosamente",
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: "Error al crear CompanyProfile",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}
