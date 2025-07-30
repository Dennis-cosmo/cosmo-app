import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  Res,
  Logger,
} from "@nestjs/common";
import { Response } from "express";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { GhgActivityDataService } from "./services/ghg-activity-data.service";
import { GhgCalculationService } from "./services/ghg-calculation.service";
import { GhgPdfGeneratorService } from "./services/ghg-pdf-generator.service";
import { GhgReportsService } from "./services/ghg-reports-new.service";
import { GhgEmissionFactorsService } from "./services/ghg-emission-factors.service";
import { GhgReportFormat } from "@cosmo/database/entities/ghg-report.entity";
import { CreateActivityDataDto } from "./dto/create-activity-data.dto";
import { UpdateActivityDataDto } from "./dto/update-activity-data.dto";
import { CreateCalculationDto } from "./dto/create-calculation.dto";
import {
  EmissionScope,
  EmissionCategory,
} from "@cosmo/database/entities/ghg-emission-factor.entity";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

@Controller("ghg")
@UseGuards(JwtAuthGuard)
export class GhgController {
  private readonly logger = new Logger(GhgController.name);

  constructor(
    private readonly activityDataService: GhgActivityDataService,
    private readonly calculationService: GhgCalculationService,
    private readonly pdfGeneratorService: GhgPdfGeneratorService,
    private readonly reportsService: GhgReportsService,
    private readonly emissionFactorsService: GhgEmissionFactorsService,
    @InjectDataSource()
    private readonly dataSource: DataSource
  ) {}

  // Activity Data endpoints
  @Post("activities")
  async createActivityData(
    @Request() req: any,
    @Body() createDto: CreateActivityDataDto
  ) {
    return this.activityDataService.createActivityData(req.user.id, createDto);
  }

  @Get("activities")
  async getActivityData(
    @Request() req: any,
    @Query("scope") scope?: EmissionScope,
    @Query("category") category?: EmissionCategory,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    try {
      const activityData = await this.activityDataService.getUserActivityData(
        req.user.id,
        scope,
        category,
        startDate,
        endDate
      );
      
      return {
        success: true,
        data: activityData,
        count: activityData.length,
        message: "Activity data retrieved successfully"
      };
    } catch (error: any) {
      this.logger.error(`Error retrieving activity data: ${error.message}`);
      throw error;
    }
  }

  @Get("activities/taxonomy-sync")
  async syncTaxonomyActivities(
    @Request() req: any
  ) {
    try {
      // Obtener organizationId del usuario
      const user = await this.dataSource
        .getRepository("User")
        .findOne({
          where: { id: req.user.id },
          relations: ["organization"],
        });

      if (!user?.organization?.id) {
        return {
          success: false,
          message: "Usuario no tiene organización asociada"
        };
      }

      const result = await this.activityDataService.syncTaxonomyActivitiesToGhgData(
        req.user.id,
        user.organization.id
      );

      return {
        success: result.success,
        data: {
          syncedCount: result.syncedCount,
          message: result.message,
        },
        message: result.message
      };
    } catch (error: any) {
      this.logger.error(`Error syncing taxonomy activities: ${error.message}`);
      return {
        success: false,
        message: `Error: ${error.message}`
      };
    }
  }

  @Get("activities/taxonomy")
  async getTaxonomyActivitiesAsGhgData(
    @Request() req: any
  ) {
    try {
      // Obtener organizationId del usuario
      const user = await this.dataSource
        .getRepository("User")
        .findOne({
          where: { id: req.user.id },
          relations: ["organization"],
        });

      if (!user?.organization?.id) {
        return {
          success: false,
          data: [],
          message: "Usuario no tiene organización asociada"
        };
      }

      const activities = await this.activityDataService.getTaxonomyActivitiesAsGhgData(
        req.user.id,
        user.organization.id
      );

      return {
        success: true,
        data: activities,
        count: activities.length,
        message: "Taxonomy activities retrieved successfully"
      };
    } catch (error: any) {
      this.logger.error(`Error getting taxonomy activities: ${error.message}`);
      return {
        success: false,
        data: [],
        message: `Error: ${error.message}`
      };
    }
  }

  @Get("activities/:id")
  async getActivityDataById(@Request() req: any, @Param("id") id: string) {
    return this.activityDataService.getActivityDataById(id, req.user.id);
  }

  @Put("activities/:id")
  async updateActivityData(
    @Request() req: any,
    @Param("id") id: string,
    @Body() updateDto: UpdateActivityDataDto
  ) {
    return this.activityDataService.updateActivityData(
      id,
      req.user.id,
      updateDto
    );
  }

  @Delete("activities/:id")
  async deleteActivityData(@Request() req: any, @Param("id") id: string) {
    return this.activityDataService.deleteActivityData(id, req.user.id);
  }

  // Calculation endpoints
  @Post("calculations")
  async createCalculation(
    @Request() req: any,
    @Body() createDto: CreateCalculationDto
  ) {
    return this.calculationService.createCalculation(
      req.user.id,
      createDto,
      req.user
    );
  }

  @Post("calculations/:id/calculate")
  async performCalculation(@Request() req: any, @Param("id") id: string) {
    return this.calculationService.performCalculation(id, req.user.id);
  }

  @Get("calculations")
  async getCalculations(@Request() req: any) {
    return this.calculationService.getUserCalculations(req.user.id);
  }

  @Get("calculations/:id")
  async getCalculationById(@Request() req: any, @Param("id") id: string) {
    return this.calculationService.getCalculationById(id, req.user.id);
  }

  @Delete("calculations/:id")
  async deleteCalculation(@Request() req: any, @Param("id") id: string) {
    return this.calculationService.deleteCalculation(id, req.user.id);
  }

  // Summary and validation endpoints
  @Get("summary")
  async getActivitySummary(
    @Request() req: any,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    return this.activityDataService.getActivityDataSummary(
      req.user.id,
      startDate,
      endDate
    );
  }

  @Post("validate")
  async validateActivityData(
    @Request() req: any,
    @Body() body: { startDate: string; endDate: string }
  ) {
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);
    return this.activityDataService.validateActivityDataForCalculation(
      req.user.id,
      startDate,
      endDate
    );
  }

  // PDF Report endpoints
  @Post("reports/pdf")
  async generatePdfReport(
    @Request() req: any,
    @Body() body: { calculationId: string },
    @Res() res: Response
  ) {
    try {
      const { report, buffer } = await this.reportsService.generateGhgReport(
        body.calculationId,
        req.user.id,
        req.user,
        GhgReportFormat.PDF
      );

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${report.fileName || "ghg_report.pdf"}"`,
        "Content-Length": buffer.length.toString(),
      });

      res.send(buffer);
    } catch (error: any) {
      this.logger.error(`Error generating PDF report: ${error.message}`);
      throw error;
    }
  }

  @Get("reports")
  async listReports(@Request() req: any) {
    return this.reportsService.listGhgReports(req.user.id);
  }

  @Get("reports/:id")
  async getReportById(@Request() req: any, @Param("id") id: string) {
    return this.reportsService.getGhgReportById(id, req.user.id);
  }

  @Get("reports/:id/download")
  async downloadReport(
    @Request() req: any,
    @Param("id") id: string,
    @Res() res: Response
  ) {
    try {
      const buffer = await this.reportsService.downloadGhgReport(
        id,
        req.user.id
      );
      const report = await this.reportsService.getGhgReportById(
        id,
        req.user.id
      );

      res.set({
        "Content-Type":
          report.format === "pdf" ? "application/pdf" : "text/csv",
        "Content-Disposition": `attachment; filename="${report.fileName || `ghg_report.${report.format}`}"`,
        "Content-Length": buffer.length.toString(),
      });

      res.send(buffer);
    } catch (error: any) {
      this.logger.error(`Error downloading report: ${error.message}`);
      throw error;
    }
  }

  @Delete("reports/:id")
  async deleteReport(@Request() req: any, @Param("id") id: string) {
    return this.reportsService.deleteGhgReport(id, req.user.id);
  }

  // Quick calculation endpoint for MVP
  @Post("calculate")
  async quickCalculate(@Request() req: any, @Body() body: any) {
    try {
      // Create a temporary calculation for quick results
      const createDto: CreateCalculationDto = {
        name: "Quick Calculation",
        reportingPeriodStart:
          body.startDate || new Date().toISOString().split("T")[0],
        reportingPeriodEnd:
          body.endDate || new Date().toISOString().split("T")[0],
        companyName:
          req.user.organizationName ||
          `${req.user.firstName} ${req.user.lastName}`,
      };

      const calculation = await this.calculationService.createCalculation(
        req.user.id,
        createDto,
        req.user
      );

      // Perform the calculation
      const result = await this.calculationService.performCalculation(
        calculation.id,
        req.user.id
      );

      return result;
    } catch (error: any) {
      this.logger.error(`Error in quick calculation: ${error.message}`);
      throw error;
    }
  }

  // Initialize emission factors - temporary endpoint for setup
  @Post("initialize-emission-factors")
  async initializeEmissionFactors(@Request() req: any) {
    try {
      this.logger.log(`Initializing emission factors requested by user ${req.user.id}`);
      await this.emissionFactorsService.initializeIfNeeded();
      return { success: true, message: "Emission factors initialized successfully" };
    } catch (error: any) {
      this.logger.error(`Error initializing emission factors: ${error.message}`);
      throw error;
    }
  }

  // Get latest calculation for dashboard overview
  @Get("dashboard/latest-calculation")
  async getLatestCalculationForDashboard(@Request() req: any) {
    try {
      const latestCalculation = await this.calculationService.getLatestSuccessfulCalculation(req.user.id);
      
      if (!latestCalculation) {
        return { 
          success: true, 
          data: null, 
          message: "No calculations found" 
        };
      }

      // Return structured data for dashboard
      return {
        success: true,
        data: {
          id: latestCalculation.id,
          name: latestCalculation.name,
          calculatedAt: latestCalculation.calculatedAt,
          reportingPeriod: {
            start: latestCalculation.reportingPeriodStart,
            end: latestCalculation.reportingPeriodEnd
          },
          totals: {
            scope1: parseFloat(latestCalculation.scope1Total.toString()),
            scope2: parseFloat(latestCalculation.scope2Total.toString()),
            scope3: parseFloat(latestCalculation.scope3Total.toString()),
            total: parseFloat(latestCalculation.totalEmissions.toString())
          },
          breakdown: {
            scope1: latestCalculation.scope1Breakdown,
            scope2: latestCalculation.scope2Breakdown,
            scope3: latestCalculation.scope3Breakdown
          }
        }
      };
    } catch (error: any) {
      this.logger.error(`Error getting latest calculation for dashboard: ${error.message}`);
      throw error;
    }
  }
}
