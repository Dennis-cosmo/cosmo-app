import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
  Delete,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { UsersService } from "./users.service";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get("profile")
  async getProfile(@Req() req: any) {
    const userId = req.user.id;
    return this.usersService.findOneById(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get("dashboard-profile")
  async getDashboardProfile(@Req() req: any) {
    const userId = req.user.id;
    return this.usersService.getUserProfile(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete("delete-account")
  @HttpCode(HttpStatus.OK)
  async deleteAccount(@Req() req: any) {
    const userId = req.user.id;
    return this.usersService.deleteAccount(userId);
  }

  @Post(":userId/quickbooks-tokens")
  async saveQuickBooksTokens(
    @Param("userId") userId: string,
    @Body() body: {
      accessToken: string;
      refreshToken: string;
      companyId: string;
      expiresIn: number;
      tokenType: string;
    }
  ) {
    await this.usersService.saveQuickBooksTokens(userId, body);
    
    return {
      success: true,
      message: "QuickBooks tokens saved successfully",
    };
  }
}
