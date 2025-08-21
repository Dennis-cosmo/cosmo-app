import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  Portfolio,
  PortfolioVisibility,
  PortfolioCompany,
  PortfolioKPI,
  KPIType,
  CompanyProfile,
  ProfileVisibilityStatus,
} from "@cosmo/database";
import {
  CreatePortfolioDto,
  UpdatePortfolioDto,
  PortfolioFilters,
  WeightCalculationStrategy,
} from "@cosmo/shared/src/types/portfolio.types";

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
    const { name, description, companies, weightMethod, weightStrategy } =
      createPortfolioDto;

    // Validar que el total de pesos sea 100%
    const totalWeight = companies.reduce(
      (sum, company) => sum + (company.weight || 0),
      0
    );
    if (Math.abs(totalWeight - 100) > 0.01) {
      throw new BadRequestException("El total de pesos debe ser 100%");
    }

    // Crear el portfolio con los nuevos campos de negocio
    const portfolio = this.portfolioRepository.create({
      userId,
      name,
      description,
      visibility: PortfolioVisibility.PRIVATE,
      totalInvestment: createPortfolioDto.totalInvestment,
      targetReturn: createPortfolioDto.targetReturn,
      investmentStrategy: createPortfolioDto.investmentStrategy,
      riskProfile: createPortfolioDto.riskProfile,
      targetDate: createPortfolioDto.targetDate,
      isActive: true,
      benchmark: createPortfolioDto.benchmark,
      createdBy: userId,
      updatedBy: userId,
      version: 1,
      metadata: {
        weightMethod,
        weightStrategy,
        lastRecalculation: new Date().toISOString(),
      },
    });

    const savedPortfolio = await this.portfolioRepository.save(portfolio);

    // Crear las relaciones con las empresas
    const portfolioCompanies = companies.map((company) =>
      this.portfolioCompanyRepository.create({
        portfolioId: savedPortfolio.id,
        companyProfileId: company.companyProfileId,
        weight: company.weight,
        investmentAmount: company.investmentAmount,
        entryDate: new Date(),
        entryReason: "Portfolio inicial",
        isActive: true,
        notes: company.notes,
      })
    );

    await this.portfolioCompanyRepository.save(portfolioCompanies);

    // Calcular KPIs del portfolio
    await this.calculatePortfolioKPIs(savedPortfolio.id);

    return this.getPortfolioById(savedPortfolio.id);
  }

  async recalculatePortfolioWeights(
    portfolioId: string,
    weightMethod: "all" | "equal" | "market_cap" | "risk_adjusted" | "esg_score"
  ): Promise<Portfolio> {
    const portfolio = await this.getPortfolioById(portfolioId);
    if (!portfolio) {
      throw new NotFoundException("Portfolio no encontrado");
    }

    const companies = portfolio.portfolioCompanies.map(
      (pc) => pc.companyProfile
    );
    let newWeights: { companyId: string; weight: number }[] = [];

    switch (weightMethod) {
      case "equal":
        newWeights = this.calculateEqualWeights(companies);
        break;
      case "market_cap":
        newWeights = this.calculateMarketCapWeights(companies);
        break;
      case "esg_score":
        newWeights = this.calculateESGScoreWeights(companies);
        break;
      case "risk_adjusted":
        newWeights = this.calculateRiskAdjustedWeights(companies);
        break;
      case "all":
        newWeights = this.calculateAllMethodsWeights(companies);
        break;
      default:
        throw new BadRequestException("Método de peso no válido");
    }

    // Normalizar pesos a 100%
    const totalWeight = newWeights.reduce((sum, item) => sum + item.weight, 0);
    newWeights = newWeights.map((item) => ({
      ...item,
      weight: (item.weight / totalWeight) * 100,
    }));

    // Actualizar pesos en la base de datos
    for (const weightData of newWeights) {
      await this.portfolioCompanyRepository.update(
        { portfolioId, companyProfileId: weightData.companyId },
        { weight: weightData.weight }
      );
    }

    // Actualizar metadata del portfolio
    await this.portfolioRepository.update(portfolioId, {
      metadata: {
        ...portfolio.metadata,
        weightMethod,
        lastRecalculation: new Date().toISOString(),
      },
      updatedBy: portfolio.userId,
      version: (portfolio.version || 1) + 1,
    });

    // Recalcular KPIs
    await this.calculatePortfolioKPIs(portfolioId);

    return this.getPortfolioById(portfolioId);
  }

  private calculateEqualWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    const equalWeight = 100 / companies.length;
    return companies.map((company) => ({
      companyId: company.id,
      weight: equalWeight,
    }));
  }

  private calculateMarketCapWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    const totalRevenue = companies.reduce(
      (sum, company) => sum + (company.annualRevenue || 0),
      0
    );

    return companies.map((company) => ({
      companyId: company.id,
      weight:
        totalRevenue > 0
          ? ((company.annualRevenue || 0) / totalRevenue) * 100
          : 0,
    }));
  }

  private calculateESGScoreWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    const totalESGScore = companies.reduce(
      (sum, company) => sum + (company.overallESGScore || 0),
      0
    );

    return companies.map((company) => ({
      companyId: company.id,
      weight:
        totalESGScore > 0
          ? ((company.overallESGScore || 0) / totalESGScore) * 100
          : 0,
    }));
  }

  private calculateRiskAdjustedWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    return companies.map((company) => {
      const countryRisk = this.getCountryRisk(company.country);
      const sectorRisk = this.getSectorRisk(company.industry);
      const esgRisk = 1 - (company.overallESGScore || 50) / 100;

      const totalRisk = (countryRisk + sectorRisk + esgRisk) / 3;
      const riskAdjustedWeight = 1 / totalRisk;

      return {
        companyId: company.id,
        weight: riskAdjustedWeight,
      };
    });
  }

  private calculateAllMethodsWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    const equalWeights = this.calculateEqualWeights(companies);
    const esgWeights = this.calculateESGScoreWeights(companies);
    const sustainableWeights =
      this.calculateSustainableTurnoverWeights(companies);

    return companies.map((company) => {
      const equalWeight =
        equalWeights.find((w) => w.companyId === company.id)?.weight || 0;
      const esgWeight =
        esgWeights.find((w) => w.companyId === company.id)?.weight || 0;
      const sustainableWeight =
        sustainableWeights.find((w) => w.companyId === company.id)?.weight || 0;

      // 50% peso igual + 30% ajuste ESG + 20% turnover sostenible
      const finalWeight =
        equalWeight * 0.5 + esgWeight * 0.3 + sustainableWeight * 0.2;

      return {
        companyId: company.id,
        weight: finalWeight,
      };
    });
  }

  private calculateSustainableTurnoverWeights(
    companies: CompanyProfile[]
  ): { companyId: string; weight: number }[] {
    const totalSustainableTurnover = companies.reduce(
      (sum, company) => sum + (company.sustainableTurnover || 0),
      0
    );

    return companies.map((company) => ({
      companyId: company.id,
      weight:
        totalSustainableTurnover > 0
          ? ((company.sustainableTurnover || 0) / totalSustainableTurnover) *
            100
          : 0,
    }));
  }

  private getCountryRisk(country: string | undefined): number {
    if (!country) return 0.5; // Default risk for unknown countries

    const riskMap: { [key: string]: number } = {
      Germany: 0.2,
      France: 0.25,
      Spain: 0.3,
      Italy: 0.35,
      Netherlands: 0.2,
      Belgium: 0.25,
      Austria: 0.2,
      Switzerland: 0.15,
      "United Kingdom": 0.25,
      "United States": 0.3,
      Colombia: 0.4,
      "Costa Rica": 0.35,
      Panama: 0.4,
    };
    return riskMap[country] || 0.5;
  }

  private getSectorRisk(industry: string | undefined): number {
    if (!industry) return 0.5; // Default risk for unknown industries

    const riskMap: { [key: string]: number } = {
      "Renewable Energy": 0.3,
      Technology: 0.4,
      Manufacturing: 0.5,
      Finance: 0.2,
      Healthcare: 0.3,
      Transportation: 0.4,
      Agriculture: 0.6,
      Construction: 0.5,
      Retail: 0.4,
      Services: 0.3,
    };
    return riskMap[industry] || 0.5;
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

    return portfolios;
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

      this.logger.log(
        `Found ${companies.length} real companies with Portfolio Builder data`
      );

      // Si no hay empresas reales con datos completos, devolver array vacío
      if (companies.length === 0) {
        this.logger.log(
          "⚠️ No se encontraron empresas reales con datos completos"
        );
        return [];
      }

      // Agregar métodos de entidad a las empresas reales y filtrar las que tienen datos completos
      const readyCompanies = companies
        .map((company) => this.addPortfolioBuilderMethods(company))
        .filter((company) => company.hasPortfolioBuilderData());

      this.logger.log(
        `Returning ${readyCompanies.length} companies ready for Portfolio Builder`
      );

      return readyCompanies;
    } catch (error) {
      this.logger.error("Error getting available companies:", error);
      // En caso de error, devolver array vacío
      return [];
    }
  }

  private addPortfolioBuilderMethods(company: any): CompanyProfile {
    // Agregar métodos de la entidad
    company.calculateProfileCompleteness = () => {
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
        const value = company[field as keyof CompanyProfile];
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

    company.hasPortfolioBuilderData = () => {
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
        (company.overallESGScore || company.overall_esg_score) &&
        company.taxonomyAlignmentPercentage
      );
      const isVisible = company.visibilityStatus === "visible";

      return hasBasicInfo && hasFinancialData && hasESGData && isVisible;
    };

    company.getPortfolioBuilderMetrics = () => {
      return {
        sustainableTurnover: company.sustainableTurnover || 0,
        sustainableCapex: company.sustainableCapex || 0,
        sustainableOpex: company.sustainableOpex || 0,
        ebitda: company.ebitda || 0,
        annualRevenue: company.annualRevenue || 0,
        overallESGScore:
          company.overallESGScore || company.overall_esg_score || 0,
        taxonomyAlignmentPercentage: company.taxonomyAlignmentPercentage || 0,
        esgRiskScore: company.esgRiskScore || 50,
        climateRiskScore: company.climateRiskScore || 50,
        totalGreenInvestment: company.totalGreenInvestment || 0,
        sustainableRevenueRatio: company.sustainableRevenueRatio || 0,
        greenFinancingRatio: company.greenFinancingRatio || 0,
        companyName: company.companyName,
        industry: company.industry,
        country: company.country,
        description: company.description,
        profileCompleteness: company.calculateProfileCompleteness(),
        hasPortfolioData: company.hasPortfolioBuilderData(),
      };
    };

    return company as CompanyProfile;
  }

  private async calculatePortfolioKPIs(portfolioId: string): Promise<void> {
    // Obtener el portfolio con todas las relaciones
    const portfolio = await this.portfolioRepository.findOne({
      where: { id: portfolioId },
      relations: [
        "portfolioCompanies",
        "portfolioCompanies.companyProfile",
        "portfolioKPIs",
      ],
    });

    if (!portfolio) {
      throw new Error("Portfolio not found");
    }

    const companies = portfolio.portfolioCompanies.map(
      (pc) => pc.companyProfile
    );
    const weights = portfolio.portfolioCompanies.map((pc) =>
      parseFloat(pc.weight?.toString() || "0")
    );

    if (companies.length === 0) {
      return;
    }

    // Calcular KPIs básicos
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    const kpis = [
      // Número total de empresas
      {
        type: "companies_count" as KPIType,
        value: companies.length,
        unit: "companies",
        explanation: "Total number of companies in the portfolio",
      },

      // Peso total (siempre debe ser 100%)
      {
        type: "total_weight" as KPIType,
        value: totalWeight,
        unit: "%",
        explanation: "Total weight distribution across all companies",
      },

      // Score ESG promedio ponderado
      {
        type: KPIType.PORTFOLIO_ESG_SCORE,
        value: companies.reduce(
          (sum, company, index) =>
            sum +
            ((company.overallSustainabilityScore || 0) * weights[index]) / 100,
          0
        ),
        unit: "%",
        explanation: "Weighted average ESG score across all companies",
      },

      // Alineación de taxonomía promedio ponderada
      {
        type: KPIType.TAXONOMY_ALIGNMENT,
        value: companies.reduce(
          (sum, company, index) =>
            sum +
            ((company.taxonomyAlignmentPercentage || 0) * weights[index]) / 100,
          0
        ),
        unit: "%",
        explanation: "Weighted average taxonomy alignment percentage",
      },

      // Turnover sostenible total ponderado
      {
        type: KPIType.SUSTAINABLE_TURNOVER,
        value: companies.reduce(
          (sum, company, index) =>
            sum + ((company.sustainableTurnover || 0) * weights[index]) / 100,
          0
        ),
        unit: "EUR",
        explanation: "Total weighted sustainable turnover across all companies",
      },

      // CapEx sostenible total ponderado
      {
        type: KPIType.SUSTAINABLE_CAPEX,
        value: companies.reduce(
          (sum, company, index) =>
            sum + ((company.sustainableCapex || 0) * weights[index]) / 100,
          0
        ),
        unit: "EUR",
        explanation: "Total weighted sustainable CapEx across all companies",
      },

      // OpEx sostenible total ponderado
      {
        type: KPIType.SUSTAINABLE_OPEX,
        value: companies.reduce(
          (sum, company, index) =>
            sum + ((company.sustainableOpex || 0) * weights[index]) / 100,
          0
        ),
        unit: "EUR",
        explanation: "Total weighted sustainable OpEx across all companies",
      },

      // Inversión total (basada en revenue anual)
      {
        type: "total_investment" as KPIType,
        value: companies.reduce(
          (sum, company, index) =>
            sum + ((company.annualRevenue || 0) * weights[index]) / 100,
          0
        ),
        unit: "EUR",
        explanation: "Total weighted investment based on annual revenue",
      },

      // Diversificación por sectores (Índice de Herfindahl)
      {
        type: KPIType.SECTOR_DIVERSIFICATION,
        value: this.calculateHerfindahlIndex(
          companies.map((c) => c.industry || "").filter(Boolean)
        ),
        unit: "index",
        explanation:
          "Sector diversification measured by Herfindahl index (lower = more diversified)",
      },

      // Diversificación geográfica (Índice de Herfindahl)
      {
        type: KPIType.GEOGRAPHIC_DIVERSIFICATION,
        value: this.calculateHerfindahlIndex(
          companies.map((c) => c.country || "").filter(Boolean)
        ),
        unit: "index",
        explanation:
          "Geographic diversification measured by Herfindahl index (lower = more diversified)",
      },
    ];

    // Eliminar KPIs existentes
    await this.portfolioKpiRepository.delete({ portfolioId });

    // Crear nuevos KPIs
    const portfolioKPIs = kpis.map((kpi) =>
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: kpi.type,
        value: kpi.value,
        unit: kpi.unit,
        explanation: kpi.explanation,
      })
    );

    await this.portfolioKpiRepository.save(portfolioKPIs);
  }

  // Función auxiliar para calcular el Índice de Herfindahl
  private calculateHerfindahlIndex(items: string[]): number {
    const total = items.length;
    if (total === 0) return 0;

    const counts: { [key: string]: number } = {};
    items.forEach((item) => {
      counts[item] = (counts[item] || 0) + 1;
    });

    const shares = Object.values(counts).map((count) => count / total);
    return shares.reduce((sum, share) => sum + share * share, 0);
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
