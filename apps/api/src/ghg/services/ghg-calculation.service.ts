import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import {
  GhgCalculation,
  GhgActivityData,
  GhgEmissionFactor,
  User,
  EmissionScope,
  EmissionCategory,
  CalculationStatus,
} from "@cosmo/database";
import { CreateCalculationDto } from "../dto/create-calculation.dto";
import {
  CalculationResultDto,
  ScopeBreakdownDto,
  EmissionBreakdownDto,
  IntensityMetricsDto,
} from "../dto/calculation-response.dto";

export interface EmissionResult {
  co2Emissions: number;
  ch4Emissions: number;
  n2oEmissions: number;
  totalCo2eEmissions: number;
}

@Injectable()
export class GhgCalculationService {
  private readonly logger = new Logger(GhgCalculationService.name);

  constructor(
    @InjectRepository(GhgCalculation)
    private readonly calculationRepository: Repository<GhgCalculation>,
    @InjectRepository(GhgActivityData)
    private readonly activityDataRepository: Repository<GhgActivityData>,
    @InjectRepository(GhgEmissionFactor)
    private readonly emissionFactorRepository: Repository<GhgEmissionFactor>
  ) {}

  /**
   * Creates a new GHG calculation
   */
  async createCalculation(
    userId: string,
    createCalculationDto: CreateCalculationDto,
    user: User
  ): Promise<GhgCalculation> {
    try {
      this.logger.log(`Creating GHG calculation for user ${userId}`);

      const calculation = this.calculationRepository.create({
        ...createCalculationDto,
        userId,
        companyName:
          createCalculationDto.companyName ||
          user.organizationName ||
          `${user.firstName} ${user.lastName}`,
        reportingPeriodStart: new Date(
          createCalculationDto.reportingPeriodStart
        ),
        reportingPeriodEnd: new Date(createCalculationDto.reportingPeriodEnd),
      });

      const savedCalculation =
        await this.calculationRepository.save(calculation);
      this.logger.log(`Created calculation with ID: ${savedCalculation.id}`);

      return savedCalculation;
    } catch (error: any) {
      this.logger.error(`Error creating calculation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Performs GHG calculation based on activity data
   */
  async performCalculation(
    calculationId: string,
    userId: string
  ): Promise<CalculationResultDto> {
    try {
      this.logger.log(`Performing GHG calculation for ${calculationId}`);

      const calculation = await this.getCalculationById(calculationId, userId);

      // Get all activity data for the reporting period
      const activityData = await this.getActivityDataForPeriod(
        userId,
        calculation.reportingPeriodStart,
        calculation.reportingPeriodEnd
      );

      if (activityData.length === 0) {
        throw new BadRequestException(
          "No activity data found for the specified reporting period"
        );
      }

      // Calculate emissions for each activity data entry
      const calculationResults = await Promise.all(
        activityData.map((data) => this.calculateEmissionsForActivity(data))
      );

      // Update activity data with calculated emissions
      await Promise.all(
        activityData.map((data, index) => {
          const result = calculationResults[index];
          data.co2Emissions = result.co2Emissions;
          data.ch4Emissions = result.ch4Emissions;
          data.n2oEmissions = result.n2oEmissions;
          data.totalCo2eEmissions = result.totalCo2eEmissions;
          return this.activityDataRepository.save(data);
        })
      );

      // Aggregate results by scope
      const scopeTotals = this.aggregateByScope(
        activityData,
        calculationResults
      );
      const categoryBreakdown = this.aggregateByCategory(
        activityData,
        calculationResults
      );

      // Calculate intensity metrics
      const intensityMetrics = this.calculateIntensityMetrics(
        scopeTotals.total,
        calculation.revenue,
        calculation.numberOfEmployees,
        calculation.productionVolume
      );

      // Update calculation record
      calculation.scope1Total = scopeTotals.scope1;
      calculation.scope2Total = scopeTotals.scope2;
      calculation.scope3Total = scopeTotals.scope3;
      calculation.totalEmissions = scopeTotals.total;
      calculation.scope1Breakdown = categoryBreakdown.scope1;
      calculation.scope2Breakdown = categoryBreakdown.scope2;
      calculation.scope3Breakdown = categoryBreakdown.scope3;
      calculation.emissionsPerRevenue = intensityMetrics.emissionsPerRevenue;
      calculation.emissionsPerEmployee = intensityMetrics.emissionsPerEmployee;
      calculation.emissionsPerUnit = intensityMetrics.emissionsPerUnit;
      calculation.status = CalculationStatus.CALCULATED;
      calculation.calculatedAt = new Date();

      await this.calculationRepository.save(calculation);

      // Build response
      const scopeBreakdown = this.buildScopeBreakdown(
        scopeTotals,
        categoryBreakdown
      );

      const result: CalculationResultDto = {
        id: calculation.id,
        name: calculation.name,
        reportingPeriodStart: (calculation.reportingPeriodStart instanceof Date 
          ? calculation.reportingPeriodStart 
          : new Date(calculation.reportingPeriodStart))
          .toISOString()
          .split("T")[0],
        reportingPeriodEnd: (calculation.reportingPeriodEnd instanceof Date 
          ? calculation.reportingPeriodEnd 
          : new Date(calculation.reportingPeriodEnd))
          .toISOString()
          .split("T")[0],
        scope1Total: calculation.scope1Total,
        scope2Total: calculation.scope2Total,
        scope3Total: calculation.scope3Total,
        totalEmissions: calculation.totalEmissions,
        scopeBreakdown,
        intensityMetrics,
        status: calculation.status,
        calculatedAt: (calculation.calculatedAt instanceof Date 
          ? calculation.calculatedAt 
          : new Date(calculation.calculatedAt!)).toISOString(),
        metadata: calculation.metadata,
      };

      this.logger.log(
        `Calculation completed for ${calculationId}. Total emissions: ${scopeTotals.total} tCO2e`
      );
      return result;
    } catch (error: any) {
      this.logger.error(`Error performing calculation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Calculates emissions for a single activity data entry
   */
  private async calculateEmissionsForActivity(
    activityData: GhgActivityData
  ): Promise<EmissionResult> {
    let emissionFactor: GhgEmissionFactor | null = null;

    // Use custom emission factor if provided
    if (activityData.customEmissionFactor) {
      return {
        co2Emissions:
          activityData.activityAmount * activityData.customEmissionFactor,
        ch4Emissions: 0,
        n2oEmissions: 0,
        totalCo2eEmissions:
          activityData.activityAmount * activityData.customEmissionFactor,
      };
    }

    // Get emission factor from database
    if (activityData.emissionFactorId) {
      emissionFactor = await this.emissionFactorRepository.findOne({
        where: { id: activityData.emissionFactorId, isActive: true },
      });
    }

    // Find default emission factor if none specified
    if (!emissionFactor) {
      emissionFactor = await this.findDefaultEmissionFactor(
        activityData.scope,
        activityData.category,
        activityData.country
      );
    }

    if (!emissionFactor) {
      this.logger.warn(
        `No emission factor found for activity ${activityData.id}`
      );
      return {
        co2Emissions: 0,
        ch4Emissions: 0,
        n2oEmissions: 0,
        totalCo2eEmissions: 0,
      };
    }

    // Apply unit conversion if needed
    const convertedAmount = this.convertUnits(
      activityData.activityAmount,
      activityData.activityUnit,
      emissionFactor.unit
    );

    // Calculate emissions using the GHG Protocol formula:
    // Emissions (CO₂e) = Activity Data × Emission Factor × GWP
    const co2Emissions = convertedAmount * emissionFactor.co2Factor;
    const ch4Emissions = convertedAmount * emissionFactor.ch4Factor;
    const n2oEmissions = convertedAmount * emissionFactor.n2oFactor;
    const totalCo2eEmissions = convertedAmount * emissionFactor.co2eTotal;

    return {
      co2Emissions,
      ch4Emissions,
      n2oEmissions,
      totalCo2eEmissions,
    };
  }

  /**
   * Finds the default emission factor for a given scope, category, and country
   */
  private async findDefaultEmissionFactor(
    scope: EmissionScope,
    category: EmissionCategory,
    country?: string
  ): Promise<GhgEmissionFactor | null> {
    const queryBuilder = this.emissionFactorRepository
      .createQueryBuilder("factor")
      .where("factor.scope = :scope", { scope })
      .andWhere("factor.category = :category", { category })
      .andWhere("factor.isActive = true")
      .orderBy("factor.isDefault", "DESC")
      .addOrderBy("factor.year", "DESC");

    if (country) {
      queryBuilder.andWhere(
        "(factor.country = :country OR factor.country IS NULL)",
        { country }
      );
    }

    return queryBuilder.getOne();
  }

  /**
   * Converts between different units (basic implementation)
   */
  private convertUnits(
    amount: number,
    fromUnit: string,
    toUnit: string
  ): number {
    // For MVP, assume units match. In production, implement full unit conversion
    if (fromUnit === toUnit) {
      return amount;
    }

    // Add basic conversions as needed
    const conversionFactors: Record<string, Record<string, number>> = {
      kWh: { MWh: 0.001, GWh: 0.000001 },
      MWh: { kWh: 1000, GWh: 0.001 },
      liters: { gallons: 0.264172 },
      gallons: { liters: 3.78541 },
      kg: { tonnes: 0.001 },
      tonnes: { kg: 1000 },
    };

    if (conversionFactors[fromUnit]?.[toUnit]) {
      return amount * conversionFactors[fromUnit][toUnit];
    }

    this.logger.warn(
      `Unit conversion not implemented: ${fromUnit} to ${toUnit}`
    );
    return amount; // Return original amount if conversion not available
  }

  /**
   * Aggregates emissions by scope
   */
  private aggregateByScope(
    activityData: GhgActivityData[],
    results: EmissionResult[]
  ): { scope1: number; scope2: number; scope3: number; total: number } {
    const totals = { scope1: 0, scope2: 0, scope3: 0, total: 0 };

    activityData.forEach((data, index) => {
      const emissions = results[index].totalCo2eEmissions / 1000; // Convert kg to tonnes

      switch (data.scope) {
        case EmissionScope.SCOPE_1:
          totals.scope1 += emissions;
          break;
        case EmissionScope.SCOPE_2:
          totals.scope2 += emissions;
          break;
        case EmissionScope.SCOPE_3:
          totals.scope3 += emissions;
          break;
      }
    });

    totals.total = totals.scope1 + totals.scope2 + totals.scope3;
    return totals;
  }

  /**
   * Aggregates emissions by category within each scope
   */
  private aggregateByCategory(
    activityData: GhgActivityData[],
    results: EmissionResult[]
  ): {
    scope1: Record<string, number>;
    scope2: Record<string, number>;
    scope3: Record<string, number>;
  } {
    const breakdown = {
      scope1: {} as Record<string, number>,
      scope2: {} as Record<string, number>,
      scope3: {} as Record<string, number>,
    };

    activityData.forEach((data, index) => {
      const emissions = results[index].totalCo2eEmissions / 1000; // Convert kg to tonnes
      const category = data.category;

      switch (data.scope) {
        case EmissionScope.SCOPE_1:
          breakdown.scope1[category] =
            (breakdown.scope1[category] || 0) + emissions;
          break;
        case EmissionScope.SCOPE_2:
          breakdown.scope2[category] =
            (breakdown.scope2[category] || 0) + emissions;
          break;
        case EmissionScope.SCOPE_3:
          breakdown.scope3[category] =
            (breakdown.scope3[category] || 0) + emissions;
          break;
      }
    });

    return breakdown;
  }

  /**
   * Calculates intensity metrics
   */
  private calculateIntensityMetrics(
    totalEmissions: number,
    revenue?: number,
    employees?: number,
    productionVolume?: number
  ): IntensityMetricsDto {
    const metrics: IntensityMetricsDto = {};

    if (revenue && revenue > 0) {
      metrics.emissionsPerRevenue = totalEmissions / revenue;
    }

    if (employees && employees > 0) {
      metrics.emissionsPerEmployee = totalEmissions / employees;
    }

    if (productionVolume && productionVolume > 0) {
      metrics.emissionsPerUnit = totalEmissions / productionVolume;
    }

    return metrics;
  }

  /**
   * Builds scope breakdown for response
   */
  private buildScopeBreakdown(
    scopeTotals: {
      scope1: number;
      scope2: number;
      scope3: number;
      total: number;
    },
    categoryBreakdown: {
      scope1: Record<string, number>;
      scope2: Record<string, number>;
      scope3: Record<string, number>;
    }
  ): ScopeBreakdownDto[] {
    const breakdown: ScopeBreakdownDto[] = [];

    if (scopeTotals.scope1 > 0) {
      breakdown.push({
        scope: EmissionScope.SCOPE_1,
        totalEmissions: scopeTotals.scope1,
        percentage: (scopeTotals.scope1 / scopeTotals.total) * 100,
        categories: this.buildCategoryBreakdown(
          categoryBreakdown.scope1,
          scopeTotals.scope1
        ),
      });
    }

    if (scopeTotals.scope2 > 0) {
      breakdown.push({
        scope: EmissionScope.SCOPE_2,
        totalEmissions: scopeTotals.scope2,
        percentage: (scopeTotals.scope2 / scopeTotals.total) * 100,
        categories: this.buildCategoryBreakdown(
          categoryBreakdown.scope2,
          scopeTotals.scope2
        ),
      });
    }

    if (scopeTotals.scope3 > 0) {
      breakdown.push({
        scope: EmissionScope.SCOPE_3,
        totalEmissions: scopeTotals.scope3,
        percentage: (scopeTotals.scope3 / scopeTotals.total) * 100,
        categories: this.buildCategoryBreakdown(
          categoryBreakdown.scope3,
          scopeTotals.scope3
        ),
      });
    }

    return breakdown;
  }

  /**
   * Builds category breakdown for a scope
   */
  private buildCategoryBreakdown(
    categories: Record<string, number>,
    scopeTotal: number
  ): EmissionBreakdownDto[] {
    return Object.entries(categories).map(([category, emissions]) => ({
      category: category as EmissionCategory,
      co2Emissions: emissions * 1000, // Convert back to kg for display
      ch4Emissions: 0, // Simplified for MVP
      n2oEmissions: 0, // Simplified for MVP
      totalCo2eEmissions: emissions * 1000,
      percentage: (emissions / scopeTotal) * 100,
    }));
  }

  /**
   * Gets activity data for a specific period
   */
  private async getActivityDataForPeriod(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<GhgActivityData[]> {
    return this.activityDataRepository.find({
      where: {
        userId,
        reportingPeriodStart: Between(startDate, endDate),
      },
      relations: ["emissionFactor"],
      order: { createdAt: "ASC" },
    });
  }

  /**
   * Gets a calculation by ID
   */
  async getCalculationById(
    calculationId: string,
    userId: string
  ): Promise<GhgCalculation> {
    const calculation = await this.calculationRepository.findOne({
      where: { id: calculationId, userId },
    });

    if (!calculation) {
      throw new NotFoundException(
        `Calculation with ID ${calculationId} not found`
      );
    }

    return calculation;
  }

  /**
   * Gets all calculations for a user
   */
  async getUserCalculations(userId: string): Promise<GhgCalculation[]> {
    return this.calculationRepository.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });
  }

  /**
   * Deletes a calculation
   */
  async deleteCalculation(
    calculationId: string,
    userId: string
  ): Promise<void> {
    const calculation = await this.getCalculationById(calculationId, userId);
    await this.calculationRepository.remove(calculation);
    this.logger.log(`Deleted calculation ${calculationId}`);
  }

  /**
   * Gets the latest successful calculation for a user (for dashboard)
   */
  async getLatestSuccessfulCalculation(userId: string): Promise<GhgCalculation | null> {
    try {
      const calculation = await this.calculationRepository.findOne({
        where: { 
          userId,
          status: CalculationStatus.CALCULATED
        },
        order: { calculatedAt: "DESC" }
      });

      return calculation;
    } catch (error: any) {
      this.logger.error(`Error getting latest calculation for user ${userId}: ${error.message}`);
      return null;
    }
  }
}
