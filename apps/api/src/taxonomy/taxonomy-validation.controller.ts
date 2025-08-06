import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
} from "@nestjs/common";
import {
  TaxonomyValidationService,
  TaxonomyValidationResult,
  GreenFinanceMetrics,
  ReportingFrameworkValidation,
} from "./taxonomy-validation.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

export interface ValidateProfileRequest {
  countries?: string[];
}

export interface ValidationResponse {
  success: boolean;
  data?: {
    validationResults: TaxonomyValidationResult[];
    greenFinanceMetrics: GreenFinanceMetrics;
    reportingFrameworks: ReportingFrameworkValidation[];
    esgScore: number;
  };
  message?: string;
}

@Controller("taxonomy/validation")
@UseGuards(JwtAuthGuard)
export class TaxonomyValidationController {
  constructor(
    private readonly taxonomyValidationService: TaxonomyValidationService
  ) {}

  /**
   * Validar perfil de empresa contra estándares de green finance
   */
  @Post("company-profile/:profileId")
  async validateCompanyProfile(
    @Param("profileId") profileId: string,
    @Body() request: ValidateProfileRequest,
    @Request() req: any
  ): Promise<ValidationResponse> {
    try {
      const { countries = ["EU", "CO", "CR", "PA"] } = request;

      // Validar resultados de taxonomía por país
      const validationResults =
        await this.taxonomyValidationService.validateCompanyProfile(
          profileId,
          countries
        );

      // Obtener perfil para cálculos adicionales
      const profile = await this.taxonomyValidationService[
        "companyProfileRepository"
      ].findOne({
        where: { id: profileId },
      });

      if (!profile) {
        return {
          success: false,
          message: "Company profile not found",
        };
      }

      // Calcular métricas de green finance
      const greenFinanceMetrics =
        await this.taxonomyValidationService.calculateGreenFinanceMetrics(
          profile
        );

      // Validar frameworks de reporting
      const reportingFrameworks =
        await this.taxonomyValidationService.validateReportingFrameworks(
          profile
        );

      // Calcular score ESG
      const esgScore =
        await this.taxonomyValidationService.calculateESGScore(profile);

      return {
        success: true,
        data: {
          validationResults,
          greenFinanceMetrics,
          reportingFrameworks,
          esgScore,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error validating company profile",
      };
    }
  }

  /**
   * Obtener métricas de green finance de un perfil
   */
  @Get("company-profile/:profileId/green-finance-metrics")
  async getGreenFinanceMetrics(
    @Param("profileId") profileId: string,
    @Request() req: any
  ): Promise<ValidationResponse> {
    try {
      const profile = await this.taxonomyValidationService[
        "companyProfileRepository"
      ].findOne({
        where: { id: profileId },
      });

      if (!profile) {
        return {
          success: false,
          message: "Company profile not found",
        };
      }

      const greenFinanceMetrics =
        await this.taxonomyValidationService.calculateGreenFinanceMetrics(
          profile
        );

      return {
        success: true,
        data: {
          greenFinanceMetrics,
        } as any,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error calculating green finance metrics",
      };
    }
  }

  /**
   * Obtener validación de frameworks de reporting
   */
  @Get("company-profile/:profileId/reporting-frameworks")
  async getReportingFrameworksValidation(
    @Param("profileId") profileId: string,
    @Request() req: any
  ): Promise<ValidationResponse> {
    try {
      const profile = await this.taxonomyValidationService[
        "companyProfileRepository"
      ].findOne({
        where: { id: profileId },
      });

      if (!profile) {
        return {
          success: false,
          message: "Company profile not found",
        };
      }

      const reportingFrameworks =
        await this.taxonomyValidationService.validateReportingFrameworks(
          profile
        );

      return {
        success: true,
        data: {
          reportingFrameworks,
        } as any,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error validating reporting frameworks",
      };
    }
  }

  /**
   * Obtener score ESG de un perfil
   */
  @Get("company-profile/:profileId/esg-score")
  async getESGScore(
    @Param("profileId") profileId: string,
    @Request() req: any
  ): Promise<ValidationResponse> {
    try {
      const profile = await this.taxonomyValidationService[
        "companyProfileRepository"
      ].findOne({
        where: { id: profileId },
      });

      if (!profile) {
        return {
          success: false,
          message: "Company profile not found",
        };
      }

      const esgScore =
        await this.taxonomyValidationService.calculateESGScore(profile);

      return {
        success: true,
        data: {
          esgScore,
        } as any,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error calculating ESG score",
      };
    }
  }

  /**
   * Obtener validación de taxonomía por país específico
   */
  @Get("company-profile/:profileId/country/:country")
  async getCountryValidation(
    @Param("profileId") profileId: string,
    @Param("country") country: string,
    @Request() req: any
  ): Promise<ValidationResponse> {
    try {
      const validationResults =
        await this.taxonomyValidationService.validateCompanyProfile(profileId, [
          country,
        ]);

      if (validationResults.length === 0) {
        return {
          success: false,
          message: "No validation results found for this country",
        };
      }

      return {
        success: true,
        data: {
          validationResults: [validationResults[0]],
        } as any,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Error validating against country taxonomy",
      };
    }
  }
}
