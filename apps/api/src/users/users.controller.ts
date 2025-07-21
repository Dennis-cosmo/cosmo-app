import {
  Controller,
  Get,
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
}
