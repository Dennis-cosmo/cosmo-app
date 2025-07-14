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
} from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { Public } from "../auth/decorators/public.decorator";
import { CompanyProfilesService } from "./company-profiles.service";
import { CreateCompanyProfileDto } from "./dto/create-company-profile.dto";
import { UpdateCompanyProfileDto } from "./dto/update-company-profile.dto";
import { RequestVisibilityDto } from "./dto/request-visibility.dto";

@Controller("company-profiles")
@UseGuards(JwtAuthGuard)
export class CompanyProfilesController {
  constructor(private companyProfilesService: CompanyProfilesService) {}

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
    return this.companyProfilesService.getProfileByUserId(userId);
  }

  @Put("my-profile")
  async updateMyProfile(
    @Request() req: any,
    @Body() updateDto: UpdateCompanyProfileDto
  ) {
    const userId = req.user.id;
    return this.companyProfilesService.updateProfile(userId, updateDto);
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

  // Endpoints para administradores
  @Post(":id/approve")
  @HttpCode(HttpStatus.OK)
  async approveVisibility(@Param("id") id: string) {
    return this.companyProfilesService.approveVisibility(id);
  }
}
