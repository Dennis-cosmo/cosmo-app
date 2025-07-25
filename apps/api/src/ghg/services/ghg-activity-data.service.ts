import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import { GhgActivityData } from "@cosmo/database/entities/ghg-activity-data.entity";
import { GhgEmissionFactor } from "@cosmo/database/entities/ghg-emission-factor.entity";
import { CreateActivityDataDto } from "../dto/create-activity-data.dto";
import { UpdateActivityDataDto } from "../dto/update-activity-data.dto";
import {
  EmissionScope,
  EmissionCategory,
} from "@cosmo/database/entities/ghg-emission-factor.entity";

@Injectable()
export class GhgActivityDataService {
  private readonly logger = new Logger(GhgActivityDataService.name);

  constructor(
    @InjectRepository(GhgActivityData)
    private readonly activityDataRepository: Repository<GhgActivityData>,
    @InjectRepository(GhgEmissionFactor)
    private readonly emissionFactorRepository: Repository<GhgEmissionFactor>
  ) {}

  /**
   * Creates a new activity data entry
   */
  async createActivityData(
    userId: string,
    createActivityDataDto: CreateActivityDataDto
  ): Promise<GhgActivityData> {
    try {
      this.logger.log(`Creating activity data for user ${userId}`);

      // Validate emission factor if provided
      if (createActivityDataDto.emissionFactorId) {
        const emissionFactor = await this.emissionFactorRepository.findOne({
          where: { id: createActivityDataDto.emissionFactorId, isActive: true },
        });

        if (!emissionFactor) {
          throw new BadRequestException(
            `Emission factor with ID ${createActivityDataDto.emissionFactorId} not found`
          );
        }

        // Validate that the emission factor matches the scope and category
        if (
          emissionFactor.scope !== createActivityDataDto.scope ||
          emissionFactor.category !== createActivityDataDto.category
        ) {
          throw new BadRequestException(
            `Emission factor scope/category mismatch. Expected: ${createActivityDataDto.scope}/${createActivityDataDto.category}, Got: ${emissionFactor.scope}/${emissionFactor.category}`
          );
        }
      }

      // Validate date range
      const startDate = new Date(createActivityDataDto.reportingPeriodStart);
      const endDate = new Date(createActivityDataDto.reportingPeriodEnd);

      if (startDate >= endDate) {
        throw new BadRequestException(
          "Reporting period start date must be before end date"
        );
      }

      const activityData = new GhgActivityData();
      Object.assign(activityData, {
        name: createActivityDataDto.name,
        description: createActivityDataDto.description,
        reportingPeriodStart: startDate,
        reportingPeriodEnd: endDate,
        scope: createActivityDataDto.scope,
        category: createActivityDataDto.category,
        subCategory: createActivityDataDto.subCategory,
        activityType: createActivityDataDto.activityType,
        activityAmount: createActivityDataDto.activityAmount,
        activityUnit: createActivityDataDto.activityUnit,
        activityUnitDescription: createActivityDataDto.activityUnitDescription,
        emissionFactorId: createActivityDataDto.emissionFactorId,
        customEmissionFactor: createActivityDataDto.customEmissionFactor,
        customEmissionFactorSource:
          createActivityDataDto.customEmissionFactorSource,
        facilityName: createActivityDataDto.facilityName,
        facilityLocation: createActivityDataDto.facilityLocation,
        country: createActivityDataDto.country,
        region: createActivityDataDto.region,
        inputMethod: createActivityDataDto.inputMethod || "manual",
        dataQuality: createActivityDataDto.dataQuality || "estimated",
        dataSource: createActivityDataDto.dataSource,
        sourceDocument: createActivityDataDto.sourceDocument,
        notes: createActivityDataDto.notes,
        metadata: createActivityDataDto.metadata,
        userId,
      });

      const savedActivityData =
        await this.activityDataRepository.save(activityData);
      this.logger.log(`Created activity data with ID: ${savedActivityData.id}`);

      return savedActivityData;
    } catch (error: any) {
      this.logger.error(`Error creating activity data: ${error.message}`);
      throw error;
    }
  }

  /**
   * Updates an existing activity data entry
   */
  async updateActivityData(
    activityDataId: string,
    userId: string,
    updateActivityDataDto: UpdateActivityDataDto
  ): Promise<GhgActivityData> {
    try {
      const activityData = await this.getActivityDataById(
        activityDataId,
        userId
      );

      // Validate emission factor if being updated
      if (updateActivityDataDto.emissionFactorId) {
        const emissionFactor = await this.emissionFactorRepository.findOne({
          where: { id: updateActivityDataDto.emissionFactorId, isActive: true },
        });

        if (!emissionFactor) {
          throw new BadRequestException(
            `Emission factor with ID ${updateActivityDataDto.emissionFactorId} not found`
          );
        }
      }

      // Validate date range if being updated
      if (
        updateActivityDataDto.reportingPeriodStart ||
        updateActivityDataDto.reportingPeriodEnd
      ) {
        const startDate = updateActivityDataDto.reportingPeriodStart
          ? new Date(updateActivityDataDto.reportingPeriodStart)
          : activityData.reportingPeriodStart;
        const endDate = updateActivityDataDto.reportingPeriodEnd
          ? new Date(updateActivityDataDto.reportingPeriodEnd)
          : activityData.reportingPeriodEnd;

        if (startDate >= endDate) {
          throw new BadRequestException(
            "Reporting period start date must be before end date"
          );
        }

        updateActivityDataDto.reportingPeriodStart = startDate
          .toISOString()
          .split("T")[0];
        updateActivityDataDto.reportingPeriodEnd = endDate
          .toISOString()
          .split("T")[0];
      }

      // Clear calculated emissions when activity data changes
      if (
        updateActivityDataDto.activityAmount !== undefined ||
        updateActivityDataDto.emissionFactorId !== undefined ||
        updateActivityDataDto.customEmissionFactor !== undefined
      ) {
        activityData.co2Emissions = undefined;
        activityData.ch4Emissions = undefined;
        activityData.n2oEmissions = undefined;
        activityData.totalCo2eEmissions = undefined;
      }

      Object.assign(activityData, updateActivityDataDto);
      const updatedActivityData =
        await this.activityDataRepository.save(activityData);

      this.logger.log(`Updated activity data ${activityDataId}`);
      return updatedActivityData;
    } catch (error: any) {
      this.logger.error(`Error updating activity data: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets activity data by ID
   */
  async getActivityDataById(
    activityDataId: string,
    userId: string
  ): Promise<GhgActivityData> {
    const activityData = await this.activityDataRepository.findOne({
      where: { id: activityDataId, userId },
      relations: ["emissionFactor"],
    });

    if (!activityData) {
      throw new NotFoundException(
        `Activity data with ID ${activityDataId} not found`
      );
    }

    return activityData;
  }

  /**
   * Gets all activity data for a user
   */
  async getUserActivityData(
    userId: string,
    scope?: EmissionScope,
    category?: EmissionCategory,
    startDate?: string,
    endDate?: string
  ): Promise<GhgActivityData[]> {
    const queryBuilder = this.activityDataRepository
      .createQueryBuilder("activityData")
      .leftJoinAndSelect("activityData.emissionFactor", "emissionFactor")
      .where("activityData.userId = :userId", { userId });

    if (scope) {
      queryBuilder.andWhere("activityData.scope = :scope", { scope });
    }

    if (category) {
      queryBuilder.andWhere("activityData.category = :category", { category });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere(
        "activityData.reportingPeriodStart >= :startDate AND activityData.reportingPeriodEnd <= :endDate",
        { startDate, endDate }
      );
    }

    return queryBuilder
      .orderBy("activityData.reportingPeriodStart", "DESC")
      .addOrderBy("activityData.createdAt", "DESC")
      .getMany();
  }

  /**
   * Gets activity data for a specific reporting period
   */
  async getActivityDataForPeriod(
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
      order: { reportingPeriodStart: "ASC", createdAt: "ASC" },
    });
  }

  /**
   * Deletes activity data
   */
  async deleteActivityData(
    activityDataId: string,
    userId: string
  ): Promise<void> {
    const activityData = await this.getActivityDataById(activityDataId, userId);
    await this.activityDataRepository.remove(activityData);
    this.logger.log(`Deleted activity data ${activityDataId}`);
  }

  /**
   * Bulk creates activity data from CSV import
   */
  async bulkCreateActivityData(
    userId: string,
    activityDataList: CreateActivityDataDto[]
  ): Promise<GhgActivityData[]> {
    try {
      this.logger.log(
        `Bulk creating ${activityDataList.length} activity data entries for user ${userId}`
      );

      const results: GhgActivityData[] = [];

      // Process in batches to avoid overwhelming the database
      const batchSize = 50;
      for (let i = 0; i < activityDataList.length; i += batchSize) {
        const batch = activityDataList.slice(i, i + batchSize);

        const batchResults = await Promise.all(
          batch.map((dto) => this.createActivityData(userId, dto))
        );

        results.push(...batchResults);
      }

      this.logger.log(
        `Successfully created ${results.length} activity data entries`
      );
      return results;
    } catch (error: any) {
      this.logger.error(`Error in bulk create: ${error.message}`);
      throw error;
    }
  }

  /**
   * Gets activity data summary by scope
   */
  async getActivityDataSummary(
    userId: string,
    startDate?: string,
    endDate?: string
  ) {
    const queryBuilder = this.activityDataRepository
      .createQueryBuilder("activityData")
      .select([
        "activityData.scope",
        "activityData.category",
        "COUNT(activityData.id) as count",
        "SUM(activityData.activityAmount) as totalAmount",
        "SUM(activityData.totalCo2eEmissions) as totalEmissions",
      ])
      .where("activityData.userId = :userId", { userId })
      .groupBy("activityData.scope, activityData.category");

    if (startDate && endDate) {
      queryBuilder.andWhere(
        "activityData.reportingPeriodStart >= :startDate AND activityData.reportingPeriodEnd <= :endDate",
        { startDate, endDate }
      );
    }

    const results = await queryBuilder.getRawMany();

    // Group by scope
    const summary = {
      scope1: {
        count: 0,
        totalEmissions: 0,
        categories: {} as Record<string, number>,
      },
      scope2: {
        count: 0,
        totalEmissions: 0,
        categories: {} as Record<string, number>,
      },
      scope3: {
        count: 0,
        totalEmissions: 0,
        categories: {} as Record<string, number>,
      },
      total: { count: 0, totalEmissions: 0 },
    };

    results.forEach((result) => {
      const scope = result.activityData_scope;
      const category = result.activityData_category;
      const count = parseInt(result.count);
      const emissions = parseFloat(result.totalEmissions || 0);

      if (scope === EmissionScope.SCOPE_1) {
        summary.scope1.count += count;
        summary.scope1.totalEmissions += emissions;
        summary.scope1.categories[category] = emissions;
      } else if (scope === EmissionScope.SCOPE_2) {
        summary.scope2.count += count;
        summary.scope2.totalEmissions += emissions;
        summary.scope2.categories[category] = emissions;
      } else if (scope === EmissionScope.SCOPE_3) {
        summary.scope3.count += count;
        summary.scope3.totalEmissions += emissions;
        summary.scope3.categories[category] = emissions;
      }

      summary.total.count += count;
      summary.total.totalEmissions += emissions;
    });

    return summary;
  }

  /**
   * Validates activity data for calculation readiness
   */
  async validateActivityDataForCalculation(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
    summary: any;
  }> {
    const activityData = await this.getActivityDataForPeriod(
      userId,
      startDate,
      endDate
    );
    const errors: string[] = [];
    const warnings: string[] = [];

    if (activityData.length === 0) {
      errors.push("No activity data found for the specified reporting period");
    }

    let missingEmissionFactors = 0;
    let missingScope1 = true;
    let missingScope2 = true;

    activityData.forEach((data) => {
      // Check for emission factors
      if (!data.emissionFactorId && !data.customEmissionFactor) {
        missingEmissionFactors++;
      }

      // Check scope coverage
      if (data.scope === EmissionScope.SCOPE_1) missingScope1 = false;
      if (data.scope === EmissionScope.SCOPE_2) missingScope2 = false;

      // Check data quality
      if (data.dataQuality === "proxy") {
        warnings.push(
          `Activity data "${data.name}" uses proxy data which may affect accuracy`
        );
      }
    });

    if (missingEmissionFactors > 0) {
      warnings.push(
        `${missingEmissionFactors} activity data entries are missing emission factors`
      );
    }

    if (missingScope1) {
      warnings.push(
        "No Scope 1 emissions data found - consider adding direct emissions sources"
      );
    }

    if (missingScope2) {
      warnings.push(
        "No Scope 2 emissions data found - consider adding purchased energy data"
      );
    }

    const summary = await this.getActivityDataSummary(
      userId,
      startDate.toISOString().split("T")[0],
      endDate.toISOString().split("T")[0]
    );

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      summary,
    };
  }
}
