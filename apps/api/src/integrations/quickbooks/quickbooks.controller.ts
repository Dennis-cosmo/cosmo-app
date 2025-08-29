import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Req,
  Param,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { QuickBooksService } from "./quickbooks.service";
import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard";
import { Request } from "express";
import { User } from "@cosmo/database";

interface RequestWithUser extends Request {
  user: User;
}

@Controller("integrations/quickbooks")
@UseGuards(JwtAuthGuard)
export class QuickBooksController {
  constructor(
    private readonly quickBooksService: QuickBooksService,
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  @Get("get-auth-url")
  async getAuthUrl(@Req() req: RequestWithUser) {
    const authUrl = await this.quickBooksService.generateAuthUrl(req.user);
    return {
      success: true,
      authUrl,
    };
  }

  @Get("callback")
  async handleCallback(@Req() req: RequestWithUser) {
    const { code, realmId, state } = req.query as {
      code: string;
      realmId: string;
      state: string;
    };

    if (!code || !realmId) {
      return {
        success: false,
        error: "Código de autorización o Company ID no proporcionados",
      };
    }

    try {
      const result = await this.quickBooksService.exchangeCodeForTokens(
        code,
        realmId,
        req.user
      );
      return {
        success: true,
        data: result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  @Post("sync")
  async syncExpenses(@Req() req: RequestWithUser) {
    // Obtener usuario actualizado desde la BD para tener los tokens de QuickBooks
    const freshUser = await this.userRepository.findOne({
      where: { id: req.user.id },
    });

    if (!freshUser) {
      return { success: false, error: "Usuario no encontrado" };
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30); // Últimos 30 días
    const endDate = new Date();

    const expenses = await this.quickBooksService.getExpenses(
      freshUser,
      startDate,
      endDate
    );

    return {
      success: true,
      data: expenses,
    };
  }

  @Post("token")
  async updateToken(
    @Req() req: RequestWithUser,
    @Body() body: { accessToken: string; refreshToken: string }
  ) {
    await this.quickBooksService.updateAccessToken(
      req.user,
      body.accessToken,
      body.refreshToken
    );

    return {
      success: true,
      message: "Token actualizado correctamente",
    };
  }

  @Post("preferences")
  async savePreferences(
    @Req() req: RequestWithUser,
    @Body()
    body: {
      dataTypes: string[];
      syncFrequency: string;
      importPeriod: string;
    }
  ) {
    await this.quickBooksService.savePreferences(req.user, body);

    return {
      success: true,
      message: "Preferencias guardadas correctamente",
    };
  }

  @Post("status")
  async getConnectionStatus(@Req() req: RequestWithUser) {
    const status = await this.quickBooksService.getConnectionStatus(req.user);

    return {
      success: true,
      data: status,
    };
  }

  @Post("exchange-tokens")
  async exchangeTokens(
    @Req() req: RequestWithUser,
    @Body()
    body: {
      code: string;
      companyId: string;
    }
  ) {
    const result = await this.quickBooksService.exchangeCodeForTokens(
      body.code,
      body.companyId,
      req.user
    );

    return {
      success: true,
      data: result,
    };
  }
}
