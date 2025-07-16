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
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { LocalAuthGuard } from "./guards/local-auth.guard";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { AccountCleanupService } from "./services/account-cleanup.service";
import { AdminOnly } from "./decorators/admin-only.decorator";

@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private accountCleanupService: AccountCleanupService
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
}
