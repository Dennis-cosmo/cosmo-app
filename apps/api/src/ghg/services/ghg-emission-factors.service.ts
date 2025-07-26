import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  GhgEmissionFactor,
  EmissionScope,
  EmissionCategory,
  DataSource,
  Unit,
} from "@cosmo/database";

@Injectable()
export class GhgEmissionFactorsService {
  private readonly logger = new Logger(GhgEmissionFactorsService.name);

  constructor(
    @InjectRepository(GhgEmissionFactor)
    private readonly emissionFactorRepository: Repository<GhgEmissionFactor>,
  ) {}

  /**
   * Initialize default emission factors if needed
   * This method should be called manually when needed
   */
  async initializeIfNeeded() {
    try {
      const count = await this.emissionFactorRepository.count();
      if (count === 0) {
        this.logger.log("Initializing default emission factors...");
        await this.initializeDefaultEmissionFactors();
      }
    } catch (error: any) {
      this.logger.error(`Error initializing emission factors: ${error.message}`);
    }
  }

  /**
   * Gets emission factors with optional filtering
   */
  async getEmissionFactors(
    scope?: EmissionScope,
    category?: EmissionCategory,
    country?: string,
    fuelType?: string
  ): Promise<GhgEmissionFactor[]> {
    const queryBuilder = this.emissionFactorRepository
      .createQueryBuilder("factor")
      .where("factor.isActive = true");

    if (scope) {
      queryBuilder.andWhere("factor.scope = :scope", { scope });
    }

    if (category) {
      queryBuilder.andWhere("factor.category = :category", { category });
    }

    if (country) {
      queryBuilder.andWhere("(factor.country = :country OR factor.country IS NULL)", { country });
    }

    if (fuelType) {
      queryBuilder.andWhere("factor.fuelType ILIKE :fuelType", { fuelType: `%${fuelType}%` });
    }

    return queryBuilder
      .orderBy("factor.isDefault", "DESC")
      .addOrderBy("factor.year", "DESC")
      .getMany();
  }

  /**
   * Gets the default emission factor for a specific scope and category
   */
  async getDefaultEmissionFactor(
    scope: EmissionScope,
    category: EmissionCategory,
    country?: string,
    fuelType?: string
  ): Promise<GhgEmissionFactor | null> {
    const queryBuilder = this.emissionFactorRepository
      .createQueryBuilder("factor")
      .where("factor.scope = :scope", { scope })
      .andWhere("factor.category = :category", { category })
      .andWhere("factor.isActive = true")
      .orderBy("factor.isDefault", "DESC")
      .addOrderBy("factor.year", "DESC");

    if (country) {
      queryBuilder.andWhere("(factor.country = :country OR factor.country IS NULL)", { country });
    }

    if (fuelType) {
      queryBuilder.andWhere("factor.fuelType ILIKE :fuelType", { fuelType: `%${fuelType}%` });
    }

    return queryBuilder.getOne();
  }

  /**
   * Initializes default emission factors for MVP
   */
  private async initializeDefaultEmissionFactors(): Promise<void> {
    const defaultFactors: Partial<GhgEmissionFactor>[] = [
      // SCOPE 1 - Stationary Combustion
      {
        name: "Natural Gas - Stationary Combustion",
        description: "Natural gas combustion in stationary equipment",
        scope: EmissionScope.SCOPE_1,
        category: EmissionCategory.STATIONARY_COMBUSTION,
        fuelType: "Natural Gas",
        co2Factor: 0.0531, // kg CO2 per kWh
        ch4Factor: 0.000001, // kg CH4 per kWh
        n2oFactor: 0.0000001, // kg N2O per kWh
        co2eTotal: 0.0532, // kg CO2e per kWh (including GWP)
        unit: Unit.KWH,
        unitDescription: "per kWh",
        dataSource: DataSource.EPA,
        sourceReference: "EPA 2024 Emission Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },
      {
        name: "Diesel - Stationary Combustion",
        description: "Diesel fuel combustion in stationary equipment",
        scope: EmissionScope.SCOPE_1,
        category: EmissionCategory.STATIONARY_COMBUSTION,
        fuelType: "Diesel",
        co2Factor: 2.68, // kg CO2 per liter
        ch4Factor: 0.0003, // kg CH4 per liter
        n2oFactor: 0.00006, // kg N2O per liter
        co2eTotal: 2.69, // kg CO2e per liter
        unit: Unit.LITERS,
        unitDescription: "per liter",
        dataSource: DataSource.DEFRA,
        sourceReference: "DEFRA 2024 GHG Conversion Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },

      // SCOPE 1 - Mobile Combustion
      {
        name: "Gasoline - Mobile Combustion",
        description: "Gasoline combustion in vehicles",
        scope: EmissionScope.SCOPE_1,
        category: EmissionCategory.MOBILE_COMBUSTION,
        fuelType: "Gasoline",
        co2Factor: 2.31, // kg CO2 per liter
        ch4Factor: 0.0002, // kg CH4 per liter
        n2oFactor: 0.00004, // kg N2O per liter
        co2eTotal: 2.32, // kg CO2e per liter
        unit: Unit.LITERS,
        unitDescription: "per liter",
        dataSource: DataSource.EPA,
        sourceReference: "EPA 2024 Emission Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },
      {
        name: "Diesel - Mobile Combustion",
        description: "Diesel fuel combustion in vehicles",
        scope: EmissionScope.SCOPE_1,
        category: EmissionCategory.MOBILE_COMBUSTION,
        fuelType: "Diesel",
        co2Factor: 2.68, // kg CO2 per liter
        ch4Factor: 0.0001, // kg CH4 per liter
        n2oFactor: 0.00005, // kg N2O per liter
        co2eTotal: 2.69, // kg CO2e per liter
        unit: Unit.LITERS,
        unitDescription: "per liter",
        dataSource: DataSource.EPA,
        sourceReference: "EPA 2024 Emission Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },

      // SCOPE 2 - Purchased Electricity (Global Average)
      {
        name: "Grid Electricity - Global Average",
        description: "Average grid electricity emission factor",
        scope: EmissionScope.SCOPE_2,
        category: EmissionCategory.PURCHASED_ELECTRICITY,
        fuelType: "Grid Electricity",
        co2Factor: 0.475, // kg CO2 per kWh (global average)
        ch4Factor: 0.000015, // kg CH4 per kWh
        n2oFactor: 0.000003, // kg N2O per kWh
        co2eTotal: 0.476, // kg CO2e per kWh
        unit: Unit.KWH,
        unitDescription: "per kWh",
        dataSource: DataSource.IEA,
        sourceReference: "IEA 2024 Global Energy Statistics",
        year: 2024,
        isActive: true,
        isDefault: true,
      },

      // SCOPE 2 - Purchased Electricity (US)
      {
        name: "Grid Electricity - United States",
        description: "US grid electricity emission factor",
        scope: EmissionScope.SCOPE_2,
        category: EmissionCategory.PURCHASED_ELECTRICITY,
        fuelType: "Grid Electricity",
        country: "US",
        co2Factor: 0.386, // kg CO2 per kWh (US average)
        ch4Factor: 0.000012, // kg CH4 per kWh
        n2oFactor: 0.000002, // kg N2O per kWh
        co2eTotal: 0.387, // kg CO2e per kWh
        unit: Unit.KWH,
        unitDescription: "per kWh",
        dataSource: DataSource.EPA,
        sourceReference: "EPA eGRID 2024",
        year: 2024,
        isActive: true,
        isDefault: false,
      },

      // SCOPE 2 - Purchased Electricity (EU)
      {
        name: "Grid Electricity - European Union",
        description: "EU grid electricity emission factor",
        scope: EmissionScope.SCOPE_2,
        category: EmissionCategory.PURCHASED_ELECTRICITY,
        fuelType: "Grid Electricity",
        region: "EU",
        co2Factor: 0.295, // kg CO2 per kWh (EU average)
        ch4Factor: 0.000008, // kg CH4 per kWh
        n2oFactor: 0.000001, // kg N2O per kWh
        co2eTotal: 0.296, // kg CO2e per kWh
        unit: Unit.KWH,
        unitDescription: "per kWh",
        dataSource: DataSource.ADEME,
        sourceReference: "European Environment Agency 2024",
        year: 2024,
        isActive: true,
        isDefault: false,
      },

      // SCOPE 3 - Business Travel
      {
        name: "Air Travel - Domestic Short Haul",
        description: "Domestic flights under 500 miles",
        scope: EmissionScope.SCOPE_3,
        category: EmissionCategory.BUSINESS_TRAVEL,
        fuelType: "Aviation Fuel",
        subCategory: "Domestic Short Haul",
        co2Factor: 0.255, // kg CO2 per km per passenger
        ch4Factor: 0.000001, // kg CH4 per km per passenger
        n2oFactor: 0.000008, // kg N2O per km per passenger
        co2eTotal: 0.258, // kg CO2e per km per passenger
        unit: Unit.KM,
        unitDescription: "per passenger-km",
        dataSource: DataSource.DEFRA,
        sourceReference: "DEFRA 2024 GHG Conversion Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },
      {
        name: "Air Travel - International Long Haul",
        description: "International flights over 3700 km",
        scope: EmissionScope.SCOPE_3,
        category: EmissionCategory.BUSINESS_TRAVEL,
        fuelType: "Aviation Fuel",
        subCategory: "International Long Haul",
        co2Factor: 0.195, // kg CO2 per km per passenger
        ch4Factor: 0.000001, // kg CH4 per km per passenger
        n2oFactor: 0.000006, // kg N2O per km per passenger
        co2eTotal: 0.198, // kg CO2e per km per passenger
        unit: Unit.KM,
        unitDescription: "per passenger-km",
        dataSource: DataSource.DEFRA,
        sourceReference: "DEFRA 2024 GHG Conversion Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },

      // SCOPE 3 - Employee Commuting
      {
        name: "Car - Employee Commuting",
        description: "Average passenger car for employee commuting",
        scope: EmissionScope.SCOPE_3,
        category: EmissionCategory.EMPLOYEE_COMMUTING,
        fuelType: "Mixed Fuel",
        co2Factor: 0.171, // kg CO2 per km
        ch4Factor: 0.000002, // kg CH4 per km
        n2oFactor: 0.000001, // kg N2O per km
        co2eTotal: 0.172, // kg CO2e per km
        unit: Unit.KM,
        unitDescription: "per km",
        dataSource: DataSource.DEFRA,
        sourceReference: "DEFRA 2024 GHG Conversion Factors",
        year: 2024,
        isActive: true,
        isDefault: true,
      },
    ];

    // Create emission factors in batches
    const batchSize = 10;
    for (let i = 0; i < defaultFactors.length; i += batchSize) {
      const batch = defaultFactors.slice(i, i + batchSize);
      const entities = batch.map(factor => this.emissionFactorRepository.create(factor));
      await this.emissionFactorRepository.save(entities);
    }

    this.logger.log(`Initialized ${defaultFactors.length} default emission factors`);
  }

  /**
   * Creates a custom emission factor
   */
  async createCustomEmissionFactor(
    emissionFactorData: Partial<GhgEmissionFactor>
  ): Promise<GhgEmissionFactor> {
    const emissionFactor = this.emissionFactorRepository.create({
      ...emissionFactorData,
      dataSource: DataSource.CUSTOM,
      isActive: true,
      isDefault: false,
    });

    return this.emissionFactorRepository.save(emissionFactor);
  }

  /**
   * Updates an emission factor
   */
  async updateEmissionFactor(
    id: string,
    updateData: Partial<GhgEmissionFactor>
  ): Promise<GhgEmissionFactor> {
    await this.emissionFactorRepository.update(id, updateData);
    const updated = await this.emissionFactorRepository.findOne({ where: { id } });
    
    if (!updated) {
      throw new Error(`Emission factor with ID ${id} not found`);
    }

    return updated;
  }

  /**
   * Gets emission factor by ID
   */
  async getEmissionFactorById(id: string): Promise<GhgEmissionFactor | null> {
    return this.emissionFactorRepository.findOne({
      where: { id, isActive: true }
    });
  }

  /**
   * Searches emission factors by name or fuel type
   */
  async searchEmissionFactors(query: string): Promise<GhgEmissionFactor[]> {
    return this.emissionFactorRepository
      .createQueryBuilder("factor")
      .where("factor.isActive = true")
      .andWhere(
        "(factor.name ILIKE :query OR factor.fuelType ILIKE :query OR factor.description ILIKE :query)",
        { query: `%${query}%` }
      )
      .orderBy("factor.isDefault", "DESC")
      .addOrderBy("factor.year", "DESC")
      .limit(20)
      .getMany();
  }
}
