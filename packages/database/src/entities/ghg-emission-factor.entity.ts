import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum EmissionScope {
  SCOPE_1 = "scope_1", // Direct emissions
  SCOPE_2 = "scope_2", // Indirect energy emissions
  SCOPE_3 = "scope_3", // Other indirect emissions
}

export enum EmissionCategory {
  // Scope 1 categories
  STATIONARY_COMBUSTION = "stationary_combustion",
  MOBILE_COMBUSTION = "mobile_combustion",
  PROCESS_EMISSIONS = "process_emissions",
  FUGITIVE_EMISSIONS = "fugitive_emissions",
  
  // Scope 2 categories
  PURCHASED_ELECTRICITY = "purchased_electricity",
  PURCHASED_HEAT = "purchased_heat",
  PURCHASED_STEAM = "purchased_steam",
  PURCHASED_COOLING = "purchased_cooling",
  
  // Scope 3 categories (15 categories as per GHG Protocol)
  PURCHASED_GOODS_SERVICES = "purchased_goods_services",
  CAPITAL_GOODS = "capital_goods",
  FUEL_ENERGY_ACTIVITIES = "fuel_energy_activities",
  UPSTREAM_TRANSPORTATION = "upstream_transportation",
  WASTE_GENERATED = "waste_generated",
  BUSINESS_TRAVEL = "business_travel",
  EMPLOYEE_COMMUTING = "employee_commuting",
  UPSTREAM_LEASED_ASSETS = "upstream_leased_assets",
  DOWNSTREAM_TRANSPORTATION = "downstream_transportation",
  PROCESSING_SOLD_PRODUCTS = "processing_sold_products",
  USE_SOLD_PRODUCTS = "use_sold_products",
  END_OF_LIFE_SOLD_PRODUCTS = "end_of_life_sold_products",
  DOWNSTREAM_LEASED_ASSETS = "downstream_leased_assets",
  FRANCHISES = "franchises",
  INVESTMENTS = "investments",
}

export enum DataSource {
  DEFRA = "defra", // UK Department for Environment, Food & Rural Affairs
  EPA = "epa", // US Environmental Protection Agency
  ADEME = "ademe", // French Environment and Energy Management Agency
  IPCC = "ipcc", // Intergovernmental Panel on Climate Change
  IEA = "iea", // International Energy Agency
  NATIONAL = "national", // National environmental bodies
  CUSTOM = "custom", // Custom factors
}

export enum Unit {
  // Energy units
  KWH = "kWh",
  MWH = "MWh",
  GWH = "GWh",
  KJ = "kJ",
  MJ = "MJ",
  GJ = "GJ",
  
  // Volume units
  LITERS = "liters",
  GALLONS = "gallons",
  CUBIC_METERS = "m³",
  
  // Mass units
  KG = "kg",
  TONNES = "tonnes",
  POUNDS = "lbs",
  
  // Distance units
  KM = "km",
  MILES = "miles",
  
  // Other units
  HOURS = "hours",
  UNITS = "units",
  CURRENCY = "currency",
}

@Entity("ghg_emission_factors")
@Index(["category", "fuelType", "country", "year"])
@Index(["scope", "category"])
export class GhgEmissionFactor {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar" })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "enum", enum: EmissionScope })
  scope!: EmissionScope;

  @Column({ type: "enum", enum: EmissionCategory })
  category!: EmissionCategory;

  @Column({ type: "varchar", nullable: true })
  fuelType?: string; // e.g., "Natural Gas", "Diesel", "Gasoline"

  @Column({ type: "varchar", nullable: true })
  subCategory?: string; // Additional categorization

  // Emission factor value (kg CO2e per unit)
  @Column({ type: "decimal", precision: 15, scale: 6 })
  co2Factor!: number;

  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  ch4Factor!: number;

  @Column({ type: "decimal", precision: 15, scale: 6, default: 0 })
  n2oFactor!: number;

  // Total CO2 equivalent factor (includes GWP)
  @Column({ type: "decimal", precision: 15, scale: 6 })
  co2eTotal!: number;

  @Column({ type: "enum", enum: Unit })
  unit!: Unit;

  @Column({ type: "varchar", nullable: true })
  unitDescription?: string; // e.g., "per kWh", "per liter"

  @Column({ type: "varchar", nullable: true })
  country?: string; // ISO country code

  @Column({ type: "varchar", nullable: true })
  region?: string; // Regional specification

  @Column({ type: "enum", enum: DataSource })
  dataSource!: DataSource;

  @Column({ type: "varchar", nullable: true })
  sourceReference?: string; // Reference to original publication

  @Column({ type: "varchar", nullable: true })
  sourceUrl?: string;

  @Column({ type: "int" })
  year!: number; // Year of the emission factor

  @Column({ type: "varchar", nullable: true })
  version?: string; // Version of the dataset

  // Global Warming Potential values used
  @Column({ type: "int", default: 100 })
  gwpTimeframe!: number; // Usually 100 years

  @Column({ type: "varchar", default: "AR5" })
  gwpSource!: string; // IPCC Assessment Report (AR5, AR6, etc.)

  // Quality and uncertainty
  @Column({ type: "varchar", nullable: true })
  qualityRating?: string; // High, Medium, Low

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  uncertaintyPercentage?: number;

  // Metadata
  @Column({ type: "json", nullable: true })
  metadata?: Record<string, any>;

  @Column({ type: "boolean", default: true })
  isActive!: boolean;

  @Column({ type: "boolean", default: false })
  isDefault!: boolean; // Default factor for this category/fuel type

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
