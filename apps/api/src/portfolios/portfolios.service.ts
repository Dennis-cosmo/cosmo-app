import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  Portfolio,
  PortfolioVisibility,
  PortfolioCompany,
  PortfolioKPI,
  KPIType,
  CompanyProfile,
  SustainabilityMaturityLevel,
  ProfileVisibilityStatus,
} from "@cosmo/database";
import {
  CreatePortfolioDto,
  UpdatePortfolioDto,
  PortfolioFilters,
} from "@cosmo/shared/src/types/portfolio.types";
import { MOCK_COMPANIES_DATA } from "./constants/mock-companies.data";

@Injectable()
export class PortfolioService {
  private readonly logger = new Logger(PortfolioService.name);

  constructor(
    @InjectRepository(Portfolio)
    private portfolioRepository: Repository<Portfolio>,
    @InjectRepository(PortfolioCompany)
    private portfolioCompanyRepository: Repository<PortfolioCompany>,
    @InjectRepository(PortfolioKPI)
    private portfolioKpiRepository: Repository<PortfolioKPI>,
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>
  ) {}

  async createPortfolio(
    userId: string,
    createPortfolioDto: CreatePortfolioDto
  ): Promise<Portfolio> {
    const { name, description, visibility, companies } = createPortfolioDto;

    // Crear el portfolio
    const portfolio = this.portfolioRepository.create({
      userId,
      name,
      description,
      visibility: visibility || PortfolioVisibility.PRIVATE,
    });

    const savedPortfolio = await this.portfolioRepository.save(portfolio);

    // Crear las relaciones con empresas
    if (companies && companies.length > 0) {
      const portfolioCompanies = companies.map((company) =>
        this.portfolioCompanyRepository.create({
          portfolioId: savedPortfolio.id,
          companyProfileId: company.companyProfileId,
          weight: company.weight,
          notes: company.notes,
        })
      );

      await this.portfolioCompanyRepository.save(portfolioCompanies);
    }

    // Calcular KPIs del portfolio
    await this.calculatePortfolioKPIs(savedPortfolio.id);

    return this.getPortfolioById(savedPortfolio.id);
  }

  async getPortfoliosByUserId(userId: string): Promise<Portfolio[]> {
    // Obtener portfolios reales del usuario
    const portfolios = await this.portfolioRepository.find({
      where: { userId },
      relations: [
        "portfolioCompanies",
        "portfolioCompanies.companyProfile",
        "portfolioKPIs",
      ],
    });

    // Si no hay portfolios, crear uno por defecto con empresas reales
    if (portfolios.length === 0) {
      return this.createDefaultPortfolioWithRealCompanies(userId);
    }

    return portfolios;
  }

  private async createDefaultPortfolioWithRealCompanies(
    userId: string
  ): Promise<Portfolio[]> {
    // Obtener empresas reales públicas con mejor score de sostenibilidad
    const realCompanies = await this.companyProfileRepository.find({
      where: { visibilityStatus: ProfileVisibilityStatus.VISIBLE },
      order: { overallSustainabilityScore: "DESC" },
      take: 10,
    });

    if (realCompanies.length === 0) {
      // Si no hay empresas reales, usar mock data
      this.logger.log("No se encontraron empresas reales, usando mock data");
      return this.createDefaultPortfolioWithMockCompanies(userId);
    }

    // Crear portfolio por defecto con empresas reales
    const defaultPortfolio = this.portfolioRepository.create({
      userId,
      name: "Portfolio Sostenible",
      description:
        "Portfolio por defecto con empresas líderes en sostenibilidad",
      visibility: PortfolioVisibility.PRIVATE,
    });

    const savedPortfolio =
      await this.portfolioRepository.save(defaultPortfolio);

    // Agregar empresas al portfolio con pesos iguales
    const portfolioCompanies = realCompanies.map((company, index) =>
      this.portfolioCompanyRepository.create({
        portfolioId: savedPortfolio.id,
        companyProfileId: company.id,
        weight: 100 / realCompanies.length, // Peso igual para todas
        notes: `Empresa ${index + 1} del portfolio por defecto`,
      })
    );

    await this.portfolioCompanyRepository.save(portfolioCompanies);

    // Calcular KPIs
    await this.calculatePortfolioKPIs(savedPortfolio.id);

    return [await this.getPortfolioById(savedPortfolio.id)];
  }

  private async createDefaultPortfolioWithMockCompanies(
    userId: string
  ): Promise<Portfolio[]> {
    // Crear portfolio por defecto con empresas mock
    const defaultPortfolio = this.portfolioRepository.create({
      userId,
      name: "Portfolio Demo",
      description: "Portfolio de demostración con empresas mock",
      visibility: PortfolioVisibility.PRIVATE,
    });

    const savedPortfolio =
      await this.portfolioRepository.save(defaultPortfolio);

    // Usar las primeras 5 empresas mock
    const mockCompanies = this.getMockCompaniesForPortfolioBuilder().slice(
      0,
      5
    );

    // Agregar empresas mock al portfolio
    const portfolioCompanies = mockCompanies.map((company, index) =>
      this.portfolioCompanyRepository.create({
        portfolioId: savedPortfolio.id,
        companyProfileId: company.id,
        weight: 100 / mockCompanies.length,
        notes: `Empresa mock ${index + 1}`,
      })
    );

    await this.portfolioCompanyRepository.save(portfolioCompanies);

    // Calcular KPIs
    await this.calculatePortfolioKPIs(savedPortfolio.id);

    return [await this.getPortfolioById(savedPortfolio.id)];
  }

  async getPortfolioById(portfolioId: string): Promise<Portfolio> {
    const portfolio = await this.portfolioRepository.findOne({
      where: { id: portfolioId },
      relations: [
        "portfolioCompanies",
        "portfolioCompanies.companyProfile",
        "portfolioKPIs",
      ],
    });

    if (!portfolio) {
      throw new NotFoundException(`Portfolio with ID ${portfolioId} not found`);
    }

    return portfolio;
  }

  async updatePortfolio(
    portfolioId: string,
    updatePortfolioDto: UpdatePortfolioDto
  ): Promise<Portfolio> {
    const portfolio = await this.getPortfolioById(portfolioId);

    // Actualizar campos básicos
    if (updatePortfolioDto.name) portfolio.name = updatePortfolioDto.name;
    if (updatePortfolioDto.description)
      portfolio.description = updatePortfolioDto.description;
    if (updatePortfolioDto.visibility)
      portfolio.visibility = updatePortfolioDto.visibility;

    // Guardar cambios
    await this.portfolioRepository.save(portfolio);

    // Actualizar empresas si se proporcionan
    if (updatePortfolioDto.companies) {
      // Eliminar empresas existentes
      await this.portfolioCompanyRepository.delete({ portfolioId });

      // Agregar nuevas empresas
      const portfolioCompanies = updatePortfolioDto.companies.map((company) =>
        this.portfolioCompanyRepository.create({
          portfolioId,
          companyProfileId: company.companyProfileId,
          weight: company.weight,
          notes: company.notes,
        })
      );

      await this.portfolioCompanyRepository.save(portfolioCompanies);

      // Recalcular KPIs
      await this.calculatePortfolioKPIs(portfolioId);
    }

    return this.getPortfolioById(portfolioId);
  }

  async deletePortfolio(portfolioId: string): Promise<void> {
    const portfolio = await this.getPortfolioById(portfolioId);

    // Eliminar empresas del portfolio
    await this.portfolioCompanyRepository.delete({ portfolioId });

    // Eliminar KPIs del portfolio
    await this.portfolioKpiRepository.delete({ portfolioId });

    // Eliminar el portfolio
    await this.portfolioRepository.remove(portfolio);
  }

  async getAvailableCompanies(
    filters?: PortfolioFilters
  ): Promise<CompanyProfile[]> {
    try {
      this.logger.log("Getting available companies for Portfolio Builder");

      // Construir query para obtener empresas reales
      const queryBuilder = this.companyProfileRepository
        .createQueryBuilder("profile")
        .where("profile.visibilityStatus = :status", {
          status: ProfileVisibilityStatus.VISIBLE,
        }).andWhere(`
          (profile.sustainableTurnover IS NOT NULL AND profile.sustainableTurnover > 0) AND
          (profile.sustainableCapex IS NOT NULL AND profile.sustainableCapex > 0) AND
          (profile.sustainableOpex IS NOT NULL AND profile.sustainableOpex > 0) AND
          (profile.overallESGScore IS NOT NULL AND profile.overallESGScore > 0) AND
          (profile.taxonomyAlignmentPercentage IS NOT NULL AND profile.taxonomyAlignmentPercentage > 0)
        `);

      // Aplicar filtros si se proporcionan
      if (filters?.searchTerm) {
        queryBuilder.andWhere(
          "(profile.companyName ILIKE :searchTerm OR profile.industry ILIKE :searchTerm OR profile.country ILIKE :searchTerm)",
          { searchTerm: `%${filters.searchTerm}%` }
        );
      }

      if (filters?.countries && filters.countries.length > 0) {
        queryBuilder.andWhere("profile.country IN (:...countries)", {
          countries: filters.countries,
        });
      }

      if (filters?.sectors && filters.sectors.length > 0) {
        queryBuilder.andWhere("profile.industry IN (:...sectors)", {
          sectors: filters.sectors,
        });
      }

      if (filters?.minScore) {
        queryBuilder.andWhere(
          "profile.overallSustainabilityScore >= :minScore",
          {
            minScore: filters.minScore,
          }
        );
      }

      if (filters?.maxScore) {
        queryBuilder.andWhere(
          "profile.overallSustainabilityScore <= :maxScore",
          {
            maxScore: filters.maxScore,
          }
        );
      }

      if (filters?.minTaxonomyAlignment) {
        queryBuilder.andWhere(
          "profile.taxonomyAlignmentPercentage >= :minTaxonomyAlignment",
          {
            minTaxonomyAlignment: filters.minTaxonomyAlignment,
          }
        );
      }

      if (
        filters?.sustainabilityLevel &&
        filters.sustainabilityLevel.length > 0
      ) {
        queryBuilder.andWhere(
          "profile.sustainabilityMaturityLevel IN (:...sustainabilityLevel)",
          {
            sustainabilityLevel: filters.sustainabilityLevel,
          }
        );
      }

      if (filters?.minAnnualRevenue) {
        queryBuilder.andWhere("profile.annualRevenue >= :minAnnualRevenue", {
          minAnnualRevenue: filters.minAnnualRevenue,
        });
      }

      if (filters?.maxAnnualRevenue) {
        queryBuilder.andWhere("profile.annualRevenue <= :maxAnnualRevenue", {
          maxAnnualRevenue: filters.maxAnnualRevenue,
        });
      }

      if (filters?.minSustainableRevenueRatio) {
        queryBuilder.andWhere(
          "profile.sustainableRevenueRatio >= :minSustainableRevenueRatio",
          {
            minSustainableRevenueRatio: filters.minSustainableRevenueRatio,
          }
        );
      }

      if (filters?.maxSustainableRevenueRatio) {
        queryBuilder.andWhere(
          "profile.sustainableRevenueRatio <= :maxSustainableRevenueRatio",
          {
            maxSustainableRevenueRatio: filters.maxSustainableRevenueRatio,
          }
        );
      }

      if (filters?.hasGreenFinancing) {
        queryBuilder.andWhere("profile.totalGreenFinancing > 0");
      }

      if (filters?.minGreenFinancingRatio) {
        queryBuilder.andWhere(
          "profile.greenFinancingRatio >= :minGreenFinancingRatio",
          {
            minGreenFinancingRatio: filters.minGreenFinancingRatio,
          }
        );
      }

      if (filters?.maxEsgRiskScore) {
        queryBuilder.andWhere("profile.esgRiskScore <= :maxEsgRiskScore", {
          maxEsgRiskScore: filters.maxEsgRiskScore,
        });
      }

      if (filters?.hasEsgReport) {
        queryBuilder.andWhere("profile.hasEsgReport = :hasEsgReport", {
          hasEsgReport: filters.hasEsgReport,
        });
      }

      if (filters?.minOverallESGScore) {
        queryBuilder.andWhere(
          "profile.overallESGScore >= :minOverallESGScore",
          {
            minOverallESGScore: filters.minOverallESGScore,
          }
        );
      }

      // === NUEVOS FILTROS PARA CAMPOS FINANCIEROS ===

      // Filtros para Sustainable Turnover
      if (filters?.minSustainableTurnover) {
        queryBuilder.andWhere(
          "profile.sustainableTurnover >= :minSustainableTurnover",
          {
            minSustainableTurnover: filters.minSustainableTurnover,
          }
        );
      }

      if (filters?.maxSustainableTurnover) {
        queryBuilder.andWhere(
          "profile.sustainableTurnover <= :maxSustainableTurnover",
          {
            maxSustainableTurnover: filters.maxSustainableTurnover,
          }
        );
      }

      // Filtros para Sustainable CapEx
      if (filters?.minSustainableCapex) {
        queryBuilder.andWhere(
          "profile.sustainableCapex >= :minSustainableCapex",
          {
            minSustainableCapex: filters.minSustainableCapex,
          }
        );
      }

      if (filters?.maxSustainableCapex) {
        queryBuilder.andWhere(
          "profile.sustainableCapex <= :maxSustainableCapex",
          {
            maxSustainableCapex: filters.maxSustainableCapex,
          }
        );
      }

      // Filtros para Sustainable OpEx
      if (filters?.minSustainableOpex) {
        queryBuilder.andWhere(
          "profile.sustainableOpex >= :minSustainableOpex",
          {
            minSustainableOpex: filters.minSustainableOpex,
          }
        );
      }

      if (filters?.maxSustainableOpex) {
        queryBuilder.andWhere(
          "profile.sustainableOpex <= :maxSustainableOpex",
          {
            maxSustainableOpex: filters.maxSustainableOpex,
          }
        );
      }

      // Filtros para EBITDA
      if (filters?.minEbitda) {
        queryBuilder.andWhere("profile.ebitda >= :minEbitda", {
          minEbitda: filters.minEbitda,
        });
      }

      if (filters?.maxEbitda) {
        queryBuilder.andWhere("profile.ebitda <= :maxEbitda", {
          maxEbitda: filters.maxEbitda,
        });
      }

      // Ordenar por score de sostenibilidad descendente
      queryBuilder.orderBy("profile.overallSustainabilityScore", "DESC");

      // Limitar resultados
      const limit = 50; // Límite fijo para evitar sobrecarga
      queryBuilder.limit(limit);

      const companies = await queryBuilder.getMany();

      this.logger.log(`Returning ${companies.length} real companies`);

      // TEMPORAL: Usar empresas mock para pruebas
      // TODO: Cambiar a return companies; cuando esté listo para producción
      this.logger.log(
        "🔧 TEMPORAL: Usando empresas mock para pruebas del Portfolio Builder"
      );
      return this.getMockCompaniesForPortfolioBuilder();
    } catch (error) {
      this.logger.error("Error getting available companies:", error);
      // Fallback a datos mock básicos si hay error
      return this.getBasicMockCompanies();
    }
  }

  private addEntityMethods(mockCompany: any): CompanyProfile {
    // Agregar métodos de la entidad
    mockCompany.calculateProfileCompleteness = () => {
      const criticalFields = [
        "companyName",
        "industry",
        "country",
        "description",
        "contactEmail",
        "contactPerson",
        "overallSustainabilityScore",
        "totalGreenInvestment",
        "annualRevenue",
        "overallESGScore",
        "taxonomyAlignmentPercentage",
        "carbonFootprint",
        "sustainableTurnover",
        "sustainableCapex",
        "sustainableOpex",
        "ebitda",
      ];

      const completedFields = criticalFields.filter((field) => {
        const value = mockCompany[field as keyof CompanyProfile];
        if (typeof value === "number") {
          return value !== null && value !== undefined && value > 0;
        }
        if (typeof value === "string") {
          return value !== null && value !== undefined && value.trim() !== "";
        }
        return value !== null && value !== undefined;
      });

      return Math.round((completedFields.length / criticalFields.length) * 100);
    };

    mockCompany.hasPortfolioBuilderData = () => {
      const hasBasicInfo = !!(
        mockCompany.companyName &&
        mockCompany.industry &&
        mockCompany.country
      );
      const hasFinancialData = !!(
        mockCompany.sustainableTurnover &&
        mockCompany.sustainableCapex &&
        mockCompany.sustainableOpex
      );
      const hasESGData = !!(
        mockCompany.overallESGScore && mockCompany.taxonomyAlignmentPercentage
      );
      const isVisible = mockCompany.visibilityStatus === "visible";

      return hasBasicInfo && hasFinancialData && hasESGData && isVisible;
    };

    mockCompany.getPortfolioBuilderMetrics = () => {
      return {
        sustainableTurnover: mockCompany.sustainableTurnover || 0,
        sustainableCapex: mockCompany.sustainableCapex || 0,
        sustainableOpex: mockCompany.sustainableOpex || 0,
        ebitda: mockCompany.ebitda || 0,
        annualRevenue: mockCompany.annualRevenue || 0,
        overallESGScore: mockCompany.overallESGScore || 0,
        taxonomyAlignmentPercentage:
          mockCompany.taxonomyAlignmentPercentage || 0,
        esgRiskScore: mockCompany.esgRiskScore || 50,
        climateRiskScore: mockCompany.climateRiskScore || 50,
        totalGreenInvestment: mockCompany.totalGreenInvestment || 0,
        sustainableRevenueRatio: mockCompany.sustainableRevenueRatio || 0,
        greenFinancingRatio: mockCompany.greenFinancingRatio || 0,
        companyName: mockCompany.companyName,
        industry: mockCompany.industry,
        country: mockCompany.country,
        description: mockCompany.description,
        profileCompleteness: mockCompany.calculateProfileCompleteness(),
        hasPortfolioData: mockCompany.hasPortfolioBuilderData(),
      };
    };

    return mockCompany as CompanyProfile;
  }

  /**
   * Obtiene empresas mock específicamente diseñadas para Portfolio Builder
   * con todos los campos necesarios para pasar la validación
   */
  private getMockCompaniesForPortfolioBuilder(): CompanyProfile[] {
    this.logger.log(
      `🔧 Usando ${MOCK_COMPANIES_DATA.length} empresas mock para Portfolio Builder`
    );
    return MOCK_COMPANIES_DATA.map((company) => this.addEntityMethods(company));
  }

  private getBasicMockCompanies(): CompanyProfile[] {
    const mockData = [
      {
        id: "1",
        userId: "mock-user",
        user: null as any,
        visibilityStatus: "visible" as any,
        viewsCount: 0,
        inquiriesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        companyName: "EcoTech Solutions",
        industry: "Clean Energy",
        country: "Germany",
        overallSustainabilityScore: 88,
        taxonomyAlignmentPercentage: 85,
        totalGreenInvestment: 2500000,
        annualRevenue: 5000000,
        carbonFootprint: 150,
        energyConsumption: 800,
        waterConsumption: 1200,
        euTaxonomySectorNames: ["Energía", "Manufactura"],
        sustainabilityMaturityLevel: "advanced" as any,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Líder en soluciones de energía renovable",
        website: "https://ecotech-solutions.de",
        contactEmail: "contact@ecotech-solutions.de",
        contactPerson: "Dr. Anna Schmidt",
      },
      {
        id: "2",
        userId: "mock-user",
        user: null as any,
        visibilityStatus: "visible" as any,
        viewsCount: 0,
        inquiriesCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        companyName: "Nordic Wind Power",
        industry: "Clean Energy",
        country: "Denmark",
        overallSustainabilityScore: 93,
        taxonomyAlignmentPercentage: 91,
        totalGreenInvestment: 4500000,
        annualRevenue: 8500000,
        carbonFootprint: 80,
        energyConsumption: 1200,
        waterConsumption: 600,
        euTaxonomySectorNames: ["Energía", "Infraestructura"],
        sustainabilityMaturityLevel: "leader" as any,
        revenueRange: "10M-50M",
        fundingStage: "Series C",
        description: "Parques eólicos offshore",
        website: "https://nordic-wind.dk",
        contactEmail: "contact@nordic-wind.dk",
        contactPerson: "Lars Nielsen",
      },
    ];

    return mockData.map((company) => this.addEntityMethods(company));
  }

  async calculatePortfolioKPIs(portfolioId: string): Promise<void> {
    const portfolio = await this.getPortfolioById(portfolioId);

    if (
      !portfolio.portfolioCompanies ||
      portfolio.portfolioCompanies.length === 0
    ) {
      this.logger.warn(`No companies found in portfolio ${portfolioId}`);
      return;
    }

    // Calcular KPIs agregados del portfolio
    const kpis = await this.calculateAggregatedKPIs(portfolio);

    // Guardar o actualizar KPIs en la base de datos
    for (const kpi of kpis) {
      const existingKpi = await this.portfolioKpiRepository.findOne({
        where: { portfolioId, kpiType: kpi.kpiType },
      });

      if (existingKpi) {
        existingKpi.value = kpi.value;
        existingKpi.unit = kpi.metadata?.unit;
        existingKpi.explanation = kpi.metadata?.explanation;
        await this.portfolioKpiRepository.save(existingKpi);
      } else {
        const newKpi = this.portfolioKpiRepository.create({
          portfolioId,
          kpiType: kpi.kpiType,
          value: kpi.value,
          unit: kpi.metadata?.unit,
          explanation: kpi.metadata?.explanation,
        });
        await this.portfolioKpiRepository.save(newKpi);
      }
    }

    this.logger.log(
      `Calculated ${kpis.length} KPIs for portfolio ${portfolioId}`
    );
  }

  private async calculateAggregatedKPIs(portfolio: Portfolio): Promise<
    Array<{
      kpiType: KPIType;
      value: number;
      metadata?: any;
    }>
  > {
    const companies = portfolio.portfolioCompanies.map(
      (pc) => pc.companyProfile
    );
    const kpis: Array<{ kpiType: KPIType; value: number; metadata?: any }> = [];

    if (companies.length === 0) return kpis;

    // Calcular KPIs financieros agregados
    const totalSustainableTurnover = companies.reduce(
      (sum, company) => sum + (company.sustainableTurnover || 0),
      0
    );
    const totalSustainableCapex = companies.reduce(
      (sum, company) => sum + (company.sustainableCapex || 0),
      0
    );
    const totalSustainableOpex = companies.reduce(
      (sum, company) => sum + (company.sustainableOpex || 0),
      0
    );

    kpis.push({
      kpiType: KPIType.SUSTAINABLE_TURNOVER,
      value: totalSustainableTurnover,
      metadata: { currency: "EUR", companies: companies.length },
    });

    kpis.push({
      kpiType: KPIType.SUSTAINABLE_CAPEX,
      value: totalSustainableCapex,
      metadata: { currency: "EUR", companies: companies.length },
    });

    kpis.push({
      kpiType: KPIType.SUSTAINABLE_OPEX,
      value: totalSustainableOpex,
      metadata: { currency: "EUR", companies: companies.length },
    });

    // Calcular KPI de alineación con taxonomía (promedio ponderado)
    const totalWeight = portfolio.portfolioCompanies.reduce(
      (sum, pc) => sum + pc.weight,
      0
    );
    const weightedTaxonomyAlignment = portfolio.portfolioCompanies.reduce(
      (sum, pc) => {
        const company = pc.companyProfile;
        const weight = pc.weight / totalWeight;
        return sum + (company.taxonomyAlignmentPercentage || 0) * weight;
      },
      0
    );

    kpis.push({
      kpiType: KPIType.TAXONOMY_ALIGNMENT,
      value: weightedTaxonomyAlignment,
      metadata: { unit: "percentage", companies: companies.length },
    });

    // Calcular KPI de score ESG del portfolio (promedio ponderado)
    const weightedESGScore = portfolio.portfolioCompanies.reduce((sum, pc) => {
      const company = pc.companyProfile;
      const weight = pc.weight / totalWeight;
      return sum + (company.overallESGScore || 0) * weight;
    }, 0);

    kpis.push({
      kpiType: KPIType.PORTFOLIO_ESG_SCORE,
      value: weightedESGScore,
      metadata: { unit: "score", companies: companies.length },
    });

    // Calcular diversificación sectorial
    const sectors = new Set(companies.map((c) => c.industry).filter(Boolean));
    const sectorDiversification = (sectors.size / companies.length) * 100;

    kpis.push({
      kpiType: KPIType.SECTOR_DIVERSIFICATION,
      value: sectorDiversification,
      metadata: { sectors: Array.from(sectors), companies: companies.length },
    });

    // Calcular diversificación geográfica
    const countries = new Set(companies.map((c) => c.country).filter(Boolean));
    const geographicDiversification = (countries.size / companies.length) * 100;

    kpis.push({
      kpiType: KPIType.GEOGRAPHIC_DIVERSIFICATION,
      value: geographicDiversification,
      metadata: {
        countries: Array.from(countries),
        companies: companies.length,
      },
    });

    return kpis;
  }

  async getPortfolioBuilderReadyCompanies(): Promise<CompanyProfile[]> {
    try {
      const companies = await this.companyProfileRepository
        .createQueryBuilder("profile")
        .where("profile.visibilityStatus = :status", {
          status: ProfileVisibilityStatus.VISIBLE,
        })
        .andWhere(
          `
            (profile.sustainableTurnover IS NOT NULL AND profile.sustainableTurnover > 0) AND
            (profile.sustainableCapex IS NOT NULL AND profile.sustainableCapex > 0) AND
            (profile.sustainableOpex IS NOT NULL AND profile.sustainableOpex > 0) AND
            (profile.overallESGScore IS NOT NULL AND profile.overallESGScore > 0) AND
            (profile.taxonomyAlignmentPercentage IS NOT NULL AND profile.taxonomyAlignmentPercentage > 0)
          `
        )
        .orderBy("profile.overallESGScore", "DESC")
        .getMany();

      // Filtrar usando el servicio de validación para mayor precisión
      const readyCompanies = companies.filter((company) => {
        const validationResult = this.hasPortfolioBuilderData(company);
        return validationResult;
      });

      this.logger.log(
        `Found ${readyCompanies.length} companies with Portfolio Builder data`
      );
      return readyCompanies;
    } catch (error) {
      this.logger.error(
        "Error getting Portfolio Builder ready companies:",
        error
      );
      return [];
    }
  }

  private hasPortfolioBuilderData(company: CompanyProfile): boolean {
    const hasBasicInfo = !!(
      company.companyName &&
      company.industry &&
      company.country
    );
    const hasFinancialData = !!(
      company.sustainableTurnover &&
      company.sustainableCapex &&
      company.sustainableOpex
    );
    const hasESGData = !!(
      company.overallESGScore && company.taxonomyAlignmentPercentage
    );
    const isVisible =
      company.visibilityStatus === ProfileVisibilityStatus.VISIBLE;

    return hasBasicInfo && hasFinancialData && hasESGData && isVisible;
  }
}
