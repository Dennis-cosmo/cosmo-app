import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { EmissionScope, EmissionCategory } from "@cosmo/database";

export class EmissionBreakdownDto {
  @ApiProperty({
    description: "Emission category",
    enum: EmissionCategory,
    example: EmissionCategory.PURCHASED_ELECTRICITY,
  })
  category!: EmissionCategory;

  @ApiProperty({
    description: "CO2 emissions in kg",
    example: 1250.5,
  })
  co2Emissions!: number;

  @ApiProperty({
    description: "CH4 emissions in kg",
    example: 0.15,
  })
  ch4Emissions!: number;

  @ApiProperty({
    description: "N2O emissions in kg",
    example: 0.02,
  })
  n2oEmissions!: number;

  @ApiProperty({
    description: "Total CO2 equivalent emissions in kg",
    example: 1255.8,
  })
  totalCo2eEmissions!: number;

  @ApiPropertyOptional({
    description: "Percentage of total emissions",
    example: 15.2,
  })
  percentage?: number;
}

export class ScopeBreakdownDto {
  @ApiProperty({
    description: "Emission scope",
    enum: EmissionScope,
    example: EmissionScope.SCOPE_2,
  })
  scope!: EmissionScope;

  @ApiProperty({
    description: "Total emissions for this scope in tCO2e",
    example: 125.5,
  })
  totalEmissions!: number;

  @ApiProperty({
    description: "Percentage of total emissions",
    example: 45.2,
  })
  percentage!: number;

  @ApiProperty({
    description: "Breakdown by category",
    type: [EmissionBreakdownDto],
  })
  categories!: EmissionBreakdownDto[];
}

export class IntensityMetricsDto {
  @ApiPropertyOptional({
    description: "Emissions per revenue (tCO2e per $ revenue)",
    example: 0.000025,
  })
  emissionsPerRevenue?: number;

  @ApiPropertyOptional({
    description: "Emissions per employee (tCO2e per employee)",
    example: 1.85,
  })
  emissionsPerEmployee?: number;

  @ApiPropertyOptional({
    description: "Emissions per unit of production",
    example: 0.005,
  })
  emissionsPerUnit?: number;

  @ApiPropertyOptional({
    description: "Description of the production unit",
    example: "per unit produced",
  })
  intensityUnit?: string;
}

export class CalculationResultDto {
  @ApiProperty({
    description: "Calculation ID",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  id!: string;

  @ApiProperty({
    description: "Calculation name",
    example: "Annual GHG Inventory 2024",
  })
  name!: string;

  @ApiProperty({
    description: "Reporting period start date",
    example: "2024-01-01",
  })
  reportingPeriodStart!: string;

  @ApiProperty({
    description: "Reporting period end date",
    example: "2024-12-31",
  })
  reportingPeriodEnd!: string;

  @ApiProperty({
    description: "Total Scope 1 emissions in tCO2e",
    example: 45.2,
  })
  scope1Total!: number;

  @ApiProperty({
    description: "Total Scope 2 emissions in tCO2e",
    example: 125.8,
  })
  scope2Total!: number;

  @ApiProperty({
    description: "Total Scope 3 emissions in tCO2e",
    example: 89.1,
  })
  scope3Total!: number;

  @ApiProperty({
    description: "Total emissions across all scopes in tCO2e",
    example: 260.1,
  })
  totalEmissions!: number;

  @ApiProperty({
    description: "Breakdown by scope",
    type: [ScopeBreakdownDto],
  })
  scopeBreakdown!: ScopeBreakdownDto[];

  @ApiPropertyOptional({
    description: "Intensity metrics",
    type: IntensityMetricsDto,
  })
  intensityMetrics?: IntensityMetricsDto;

  @ApiPropertyOptional({
    description: "Overall uncertainty percentage",
    example: 15.5,
  })
  overallUncertainty?: number;

  @ApiPropertyOptional({
    description: "Data quality score",
    example: "Medium",
  })
  dataQualityScore?: string;

  @ApiPropertyOptional({
    description: "Year-over-year change percentage",
    example: -5.2,
  })
  yearOverYearChange?: number;

  @ApiProperty({
    description: "Calculation status",
    example: "calculated",
  })
  status!: string;

  @ApiProperty({
    description: "When the calculation was performed",
    example: "2024-01-15T10:30:00Z",
  })
  calculatedAt!: string;

  @ApiPropertyOptional({
    description: "Additional metadata",
    example: { "methodology": "GHG Protocol", "version": "1.0" },
  })
  metadata?: Record<string, any>;
}
