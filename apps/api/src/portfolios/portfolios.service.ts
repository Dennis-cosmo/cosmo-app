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
      // Si no hay empresas públicas, crear portfolio vacío
      const emptyPortfolio = this.portfolioRepository.create({
        userId,
        name: "Mi Portfolio Sostenible",
        description: "Portfolio de empresas con alto impacto en sostenibilidad",
        visibility: PortfolioVisibility.PRIVATE,
      });

      return [await this.portfolioRepository.save(emptyPortfolio)];
    }

    // Crear portfolio con empresas reales
    const portfolio = this.portfolioRepository.create({
      userId,
      name: "Portfolio Sostenible",
      description: "Portfolio de empresas con alto impacto en sostenibilidad",
      visibility: PortfolioVisibility.PRIVATE,
    });

    const savedPortfolio = await this.portfolioRepository.save(portfolio);

    // Agregar empresas reales al portfolio con pesos basados en su score
    const totalScore = realCompanies.reduce(
      (sum, company) => sum + (company.overallSustainabilityScore || 0),
      0
    );

    const portfolioCompanies = realCompanies.map((company, index) => {
      const weight =
        totalScore > 0
          ? ((company.overallSustainabilityScore || 0) / totalScore) * 100
          : 100 / realCompanies.length;

      return this.portfolioCompanyRepository.create({
        portfolioId: savedPortfolio.id,
        companyProfileId: company.id,
        weight: Math.round(weight * 100) / 100, // Redondear a 2 decimales
        notes: `Score de sostenibilidad: ${company.overallSustainabilityScore || 0}%`,
      });
    });

    await this.portfolioCompanyRepository.save(portfolioCompanies);

    // Calcular KPIs del portfolio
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
    if (updatePortfolioDto.description !== undefined)
      portfolio.description = updatePortfolioDto.description;
    if (updatePortfolioDto.visibility)
      portfolio.visibility = updatePortfolioDto.visibility;

    await this.portfolioRepository.save(portfolio);

    // Actualizar empresas si se proporcionan
    if (updatePortfolioDto.companies) {
      // Eliminar empresas existentes
      await this.portfolioCompanyRepository.delete({ portfolioId });

      // Crear nuevas relaciones
      const portfolioCompanies = updatePortfolioDto.companies.map((company) =>
        this.portfolioCompanyRepository.create({
          portfolioId,
          companyProfileId: company.companyProfileId,
          weight: company.weight,
          notes: company.notes,
        })
      );

      await this.portfolioCompanyRepository.save(portfolioCompanies);
    }

    // Recalcular KPIs
    await this.calculatePortfolioKPIs(portfolioId);

    return this.getPortfolioById(portfolioId);
  }

  async deletePortfolio(portfolioId: string): Promise<void> {
    const portfolio = await this.getPortfolioById(portfolioId);
    await this.portfolioRepository.remove(portfolio);
  }

  async calculatePortfolioKPIs(portfolioId: string): Promise<PortfolioKPI[]> {
    const portfolio = await this.getPortfolioById(portfolioId);

    // Eliminar KPIs existentes
    await this.portfolioKpiRepository.delete({ portfolioId });

    const kpis: PortfolioKPI[] = [];

    // Calcular KPIs basados en las empresas del portfolio
    const companies = portfolio.portfolioCompanies;
    if (companies.length === 0) {
      return kpis;
    }

    // 1. Alineación de Taxonomía (Promedio ponderado)
    const taxonomyAlignment =
      companies.reduce((sum, pc) => {
        const alignment = pc.companyProfile?.taxonomyAlignmentPercentage || 0;
        return sum + alignment * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.TAXONOMY_ALIGNMENT,
        value: Math.round(taxonomyAlignment * 100) / 100,
        unit: "%",
        formula: "∑(taxonomyAlignment * weight) / 100",
        explanation:
          "Porcentaje promedio ponderado de alineación con taxonomía EU",
      })
    );

    // 2. Turnover Sostenible (usar datos reales cuando estén disponibles)
    const sustainableTurnover = companies.reduce((sum, pc) => {
      const turnover =
        pc.companyProfile?.sustainableTurnover ||
        pc.companyProfile?.totalGreenInvestment ||
        0;
      return sum + (turnover * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_TURNOVER,
        value: Math.round(sustainableTurnover * 100) / 100,
        unit: "€",
        formula: "∑(sustainableTurnover * weight / 100)",
        explanation: "Volumen total de ingresos sostenibles ponderado",
      })
    );

    // 3. CapEx Sostenible (usar datos reales cuando estén disponibles)
    const sustainableCapex = companies.reduce((sum, pc) => {
      const capex =
        pc.companyProfile?.sustainableCapex ||
        (pc.companyProfile?.totalGreenInvestment || 0) * 0.15;
      return sum + (capex * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_CAPEX,
        value: Math.round(sustainableCapex * 100) / 100,
        unit: "€",
        formula: "∑(sustainableCapex * weight / 100)",
        explanation: "Gastos de capital sostenibles ponderados",
      })
    );

    // 4. OpEx Sostenible (usar datos reales cuando estén disponibles)
    const sustainableOpex = companies.reduce((sum, pc) => {
      const opex =
        pc.companyProfile?.sustainableOpex ||
        (pc.companyProfile?.totalGreenInvestment || 0) * 0.25;
      return sum + (opex * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_OPEX,
        value: Math.round(sustainableOpex * 100) / 100,
        unit: "€",
        formula: "∑(sustainableOpex * weight / 100)",
        explanation: "Gastos operativos sostenibles ponderados",
      })
    );

    // 5. Ratio de Ingresos Sostenibles
    const sustainableRevenueRatio =
      companies.reduce((sum, pc) => {
        const ratio = pc.companyProfile?.sustainableRevenueRatio || 0;
        return sum + ratio * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_REVENUE_RATIO,
        value: Math.round(sustainableRevenueRatio * 100) / 100,
        unit: "%",
        formula: "∑(sustainableRevenueRatio * weight) / 100",
        explanation: "Ratio promedio ponderado de ingresos sostenibles",
      })
    );

    // 6. Ratio de Financiamiento Verde
    const greenFinancingRatio =
      companies.reduce((sum, pc) => {
        const ratio = pc.companyProfile?.greenFinancingRatio || 0;
        return sum + ratio * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.GREEN_FINANCING_RATIO,
        value: Math.round(greenFinancingRatio * 100) / 100,
        unit: "%",
        formula: "∑(greenFinancingRatio * weight) / 100",
        explanation: "Ratio promedio ponderado de financiamiento verde",
      })
    );

    // 7. Score de Riesgo ESG
    const esgRiskScore =
      companies.reduce((sum, pc) => {
        const score = pc.companyProfile?.esgRiskScore || 50; // Default 50 si no hay datos
        return sum + score * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.ESG_RISK_SCORE,
        value: Math.round(esgRiskScore * 100) / 100,
        unit: "score",
        formula: "∑(esgRiskScore * weight) / 100",
        explanation: "Score promedio ponderado de riesgo ESG (menor es mejor)",
      })
    );

    // 8. Score de Riesgo Climático
    const climateRiskScore =
      companies.reduce((sum, pc) => {
        const score = pc.companyProfile?.climateRiskScore || 50; // Default 50 si no hay datos
        return sum + score * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.CLIMATE_RISK_SCORE,
        value: Math.round(climateRiskScore * 100) / 100,
        unit: "score",
        formula: "∑(climateRiskScore * weight) / 100",
        explanation:
          "Score promedio ponderado de riesgo climático (menor es mejor)",
      })
    );

    // 9. Score ESG del Portfolio (Promedio ponderado)
    const portfolioEsgScore =
      companies.reduce((sum, pc) => {
        const score = pc.companyProfile?.overallSustainabilityScore || 0;
        return sum + score * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_ESG_SCORE,
        value: Math.round(portfolioEsgScore * 100) / 100,
        unit: "%",
        formula: "∑(overallSustainabilityScore * weight) / 100",
        explanation: "Score ESG promedio ponderado del portfolio",
      })
    );

    // 10. Diversificación Sectorial (Índice de Herfindahl)
    const sectorWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const sector = pc.companyProfile?.industry || "Unknown";
      sectorWeights.set(sector, (sectorWeights.get(sector) || 0) + pc.weight);
    });

    const herfindahlIndex = Array.from(sectorWeights.values()).reduce(
      (sum, weight) => {
        return sum + Math.pow(weight / 100, 2);
      },
      0
    );

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SECTOR_DIVERSIFICATION,
        value: Math.round(herfindahlIndex * 100) / 100,
        unit: "index",
        formula: "∑(sectorWeight/100)²",
        explanation:
          "Índice de concentración sectorial (menor = más diversificado)",
      })
    );

    // 11. Diversificación Geográfica
    const countryWeights = new Map<string, number>();
    companies.forEach((pc) => {
      const country = pc.companyProfile?.country || "Unknown";
      countryWeights.set(
        country,
        (countryWeights.get(country) || 0) + pc.weight
      );
    });

    const geographicDiversification = Array.from(
      countryWeights.values()
    ).reduce((sum, weight) => {
      return sum + Math.pow(weight / 100, 2);
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.GEOGRAPHIC_DIVERSIFICATION,
        value: Math.round(geographicDiversification * 100) / 100,
        unit: "index",
        formula: "∑(countryWeight/100)²",
        explanation:
          "Índice de concentración geográfica (menor = más diversificado)",
      })
    );

    // 12. Performance Financiera del Portfolio (EBITDA promedio ponderado)
    const portfolioFinancialPerformance =
      companies.reduce((sum, pc) => {
        const ebitda = pc.companyProfile?.ebitda || 0;
        const revenue = pc.companyProfile?.annualRevenue || 1; // Evitar división por cero
        const margin = revenue > 0 ? (ebitda / revenue) * 100 : 0;
        return sum + margin * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_FINANCIAL_PERFORMANCE,
        value: Math.round(portfolioFinancialPerformance * 100) / 100,
        unit: "%",
        formula: "∑((ebitda/annualRevenue)*100 * weight) / 100",
        explanation: "Margen EBITDA promedio ponderado del portfolio",
      })
    );

    // 13. Performance ESG del Portfolio
    const portfolioEsgPerformance =
      companies.reduce((sum, pc) => {
        const esgScore =
          pc.companyProfile?.overallESGScore ||
          pc.companyProfile?.overallSustainabilityScore ||
          0;
        return sum + esgScore * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_ESG_PERFORMANCE,
        value: Math.round(portfolioEsgPerformance * 100) / 100,
        unit: "%",
        formula: "∑(overallESGScore * weight) / 100",
        explanation: "Score ESG normalizado promedio ponderado del portfolio",
      })
    );

    // 14. Exposición a Financiamiento Verde del Portfolio
    const portfolioGreenFinancingExposure =
      companies.reduce((sum, pc) => {
        const greenFinancing = pc.companyProfile?.greenFinancingRatio || 0;
        return sum + greenFinancing * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_GREEN_FINANCING_EXPOSURE,
        value: Math.round(portfolioGreenFinancingExposure * 100) / 100,
        unit: "%",
        formula: "∑(greenFinancingRatio * weight) / 100",
        explanation: "Exposición promedio ponderada a financiamiento verde",
      })
    );

    // Guardar todos los KPIs
    return this.portfolioKpiRepository.save(kpis);
  }

  async getAvailableCompanies(
    filters?: PortfolioFilters
  ): Promise<CompanyProfile[]> {
    try {
      this.logger.log("Getting available companies with filters:", filters);

      // Construir query para obtener empresas públicas reales
      const queryBuilder =
        this.companyProfileRepository.createQueryBuilder("profile");

      // Solo empresas visibles
      queryBuilder.where("profile.visibilityStatus = :status", {
        status: ProfileVisibilityStatus.VISIBLE,
      });

      // Aplicar filtros si existen
      if (filters?.searchTerm) {
        queryBuilder.andWhere(
          "(profile.companyName ILIKE :searchTerm OR profile.description ILIKE :searchTerm)",
          {
            searchTerm: `%${filters.searchTerm}%`,
          }
        );
      }

      if (filters?.countries && filters.countries.length > 0) {
        queryBuilder.andWhere("profile.country IN (:...countries)", {
          countries: filters.countries,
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

      // Ordenar por score de sostenibilidad descendente
      queryBuilder.orderBy("profile.overallSustainabilityScore", "DESC");

      // Limitar resultados
      const limit = 50; // Límite fijo para evitar sobrecarga
      queryBuilder.limit(limit);

      const companies = await queryBuilder.getMany();

      this.logger.log(`Returning ${companies.length} real companies`);
      return companies;
    } catch (error) {
      this.logger.error("Error getting available companies:", error);
      // Fallback a datos mock básicos si hay error
      return this.getBasicMockCompanies();
    }
  }

  private getBasicMockCompanies(): CompanyProfile[] {
    return [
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
  }

  private getMockCompanies(filters?: PortfolioFilters): CompanyProfile[] {
    const createMockCompany = (
      data: Partial<CompanyProfile> & { companyName: string }
    ): CompanyProfile => ({
      id: data.id || "",
      userId: data.userId || "mock-user",
      user: null,
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      sustainabilityMaturityLevel: SustainabilityMaturityLevel.BEGINNER,
      ...data,
    });

    const mockCompanies: CompanyProfile[] = [
      // Empresas con taxonomía EU
      createMockCompany({
        id: "1",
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
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Líder en soluciones de energía renovable",
        website: "https://ecotech-solutions.de",
        contactEmail: "contact@ecotech-solutions.de",
        contactPerson: "Dr. Anna Schmidt",
      }),
      createMockCompany({
        id: "2",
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
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.LEADER,
        revenueRange: "10M-50M",
        fundingStage: "Series C",
        description: "Parques eólicos offshore",
        website: "https://nordic-wind.dk",
        contactEmail: "contact@nordic-wind.dk",
        contactPerson: "Lars Nielsen",
      }),
      createMockCompany({
        id: "3",
        companyName: "Smart Grid Systems",
        industry: "Clean Energy",
        country: "Netherlands",
        overallSustainabilityScore: 86,
        taxonomyAlignmentPercentage: 88,
        totalGreenInvestment: 3200000,
        annualRevenue: 6800000,
        carbonFootprint: 120,
        energyConsumption: 950,
        waterConsumption: 800,
        euTaxonomySectorNames: ["Energía", "Tecnología"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "10M-50M",
        fundingStage: "Series A",
        description: "Redes inteligentes y almacenamiento de energía",
        website: "https://smart-grid.nl",
        contactEmail: "info@smart-grid.nl",
        contactPerson: "Jan van der Berg",
      }),
      createMockCompany({
        id: "4",
        companyName: "Circular Materials SA",
        industry: "Recycling",
        country: "Spain",
        overallSustainabilityScore: 79,
        taxonomyAlignmentPercentage: 76,
        totalGreenInvestment: 950000,
        annualRevenue: 2100000,
        carbonFootprint: 95,
        energyConsumption: 380,
        waterConsumption: 550,
        euTaxonomySectorNames: ["Reciclaje", "Manufactura"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.INTERMEDIATE,
        revenueRange: "1M-10M",
        fundingStage: "Seed",
        description: "Economía circular y reciclaje avanzado",
        website: "https://circular-materials.es",
        contactEmail: "hello@circular-materials.es",
        contactPerson: "Carlos Rodríguez",
      }),
      createMockCompany({
        id: "5",
        companyName: "Green Transport Ltd",
        industry: "Transportation",
        country: "France",
        overallSustainabilityScore: 82,
        taxonomyAlignmentPercentage: 78,
        totalGreenInvestment: 1800000,
        annualRevenue: 3200000,
        carbonFootprint: 220,
        energyConsumption: 650,
        waterConsumption: 900,
        euTaxonomySectorNames: ["Transporte", "Logística"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.INTERMEDIATE,
        revenueRange: "1M-10M",
        fundingStage: "Seed",
        description: "Movilidad sostenible y transporte eléctrico",
        website: "https://green-transport.fr",
        contactEmail: "info@green-transport.fr",
        contactPerson: "Pierre Dubois",
      }),
      // Empresas con taxonomía CR (Costa Rica)
      createMockCompany({
        id: "6",
        companyName: "Tropical BioEnergy",
        industry: "Clean Energy",
        country: "Costa Rica",
        overallSustainabilityScore: 89,
        taxonomyAlignmentPercentage: 87,
        totalGreenInvestment: 1800000,
        annualRevenue: 3200000,
        carbonFootprint: 75,
        energyConsumption: 450,
        waterConsumption: 680,
        euTaxonomySectorNames: ["Energía", "Agricultura"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Energía renovable basada en biomasa tropical",
        website: "https://tropical-bioenergy.cr",
        contactEmail: "info@tropical-bioenergy.cr",
        contactPerson: "María Fernández",
      }),
      createMockCompany({
        id: "7",
        companyName: "EcoTourism Costa Rica",
        industry: "Tourism",
        country: "Costa Rica",
        overallSustainabilityScore: 91,
        taxonomyAlignmentPercentage: 89,
        totalGreenInvestment: 1200000,
        annualRevenue: 2800000,
        carbonFootprint: 45,
        energyConsumption: 320,
        waterConsumption: 420,
        euTaxonomySectorNames: ["Turismo", "Conservación"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.LEADER,
        revenueRange: "1M-10M",
        fundingStage: "Series B",
        description: "Turismo sostenible y conservación de biodiversidad",
        website: "https://ecotourism-cr.com",
        contactEmail: "hello@ecotourism-cr.com",
        contactPerson: "Carlos Mora",
      }),
      // Empresas con taxonomía CO (Colombia)
      createMockCompany({
        id: "8",
        companyName: "Andean Solar Power",
        industry: "Clean Energy",
        country: "Colombia",
        overallSustainabilityScore: 84,
        taxonomyAlignmentPercentage: 82,
        totalGreenInvestment: 2800000,
        annualRevenue: 5200000,
        carbonFootprint: 110,
        energyConsumption: 720,
        waterConsumption: 850,
        euTaxonomySectorNames: ["Energía", "Infraestructura"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Energía solar en regiones andinas",
        website: "https://andean-solar.co",
        contactEmail: "contact@andean-solar.co",
        contactPerson: "Ana Rodríguez",
      }),
      createMockCompany({
        id: "9",
        companyName: "Amazon Conservation Tech",
        industry: "Biotechnology",
        country: "Colombia",
        overallSustainabilityScore: 87,
        taxonomyAlignmentPercentage: 85,
        totalGreenInvestment: 950000,
        annualRevenue: 1800000,
        carbonFootprint: 65,
        energyConsumption: 280,
        waterConsumption: 380,
        euTaxonomySectorNames: ["Biotecnología", "Conservación"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.INTERMEDIATE,
        revenueRange: "1M-10M",
        fundingStage: "Seed",
        description: "Tecnología para conservación de la Amazonía",
        website: "https://amazon-conservation.co",
        contactEmail: "info@amazon-conservation.co",
        contactPerson: "Luis Gómez",
      }),
      // Empresas con taxonomía PA (Panamá)
      createMockCompany({
        id: "10",
        companyName: "Panama Canal Green",
        industry: "Water Management",
        country: "Panama",
        overallSustainabilityScore: 92,
        taxonomyAlignmentPercentage: 90,
        totalGreenInvestment: 3500000,
        annualRevenue: 7200000,
        carbonFootprint: 85,
        energyConsumption: 580,
        waterConsumption: 1200,
        euTaxonomySectorNames: ["Gestión del Agua", "Infraestructura"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.LEADER,
        revenueRange: "10M-50M",
        fundingStage: "Series B",
        description: "Gestión sostenible del agua del Canal de Panamá",
        website: "https://panama-canal-green.pa",
        contactEmail: "contact@panama-canal-green.pa",
        contactPerson: "Roberto Torres",
      }),
      createMockCompany({
        id: "11",
        companyName: "Ocean Energy Panama",
        industry: "Clean Energy",
        country: "Panama",
        overallSustainabilityScore: 94,
        taxonomyAlignmentPercentage: 92,
        totalGreenInvestment: 4200000,
        annualRevenue: 7800000,
        carbonFootprint: 55,
        energyConsumption: 850,
        waterConsumption: 320,
        euTaxonomySectorNames: ["Energía", "Marítimo"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.LEADER,
        revenueRange: "10M-50M",
        fundingStage: "Series C",
        description: "Energía marina y aprovechamiento de corrientes oceánicas",
        website: "https://ocean-energy.pa",
        contactEmail: "info@ocean-energy.pa",
        contactPerson: "Dr. Carlos Herrera",
      }),
      createMockCompany({
        id: "12",
        companyName: "Tropical Agriculture Solutions",
        industry: "Agriculture",
        country: "Panama",
        overallSustainabilityScore: 81,
        taxonomyAlignmentPercentage: 79,
        totalGreenInvestment: 1400000,
        annualRevenue: 3100000,
        carbonFootprint: 95,
        energyConsumption: 420,
        waterConsumption: 680,
        euTaxonomySectorNames: ["Agricultura", "Sostenibilidad"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.INTERMEDIATE,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Agricultura tropical sostenible y orgánica",
        website: "https://tropical-agriculture.pa",
        contactEmail: "hello@tropical-agriculture.pa",
        contactPerson: "Isabel Moreno",
      }),
      createMockCompany({
        id: "13",
        companyName: "Sustainable Construction Panama",
        industry: "Construction",
        country: "Panama",
        overallSustainabilityScore: 76,
        taxonomyAlignmentPercentage: 74,
        totalGreenInvestment: 2100000,
        annualRevenue: 4500000,
        carbonFootprint: 180,
        energyConsumption: 650,
        waterConsumption: 850,
        euTaxonomySectorNames: ["Construcción", "Materiales"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.INTERMEDIATE,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Construcción sostenible con materiales locales",
        website: "https://sustainable-construction.pa",
        contactEmail: "contact@sustainable-construction.pa",
        contactPerson: "María González",
      }),
      createMockCompany({
        id: "14",
        companyName: "Biodiversity Research Institute",
        industry: "Biotechnology",
        country: "Costa Rica",
        overallSustainabilityScore: 89,
        taxonomyAlignmentPercentage: 87,
        totalGreenInvestment: 1800000,
        annualRevenue: 3200000,
        carbonFootprint: 70,
        energyConsumption: 380,
        waterConsumption: 450,
        euTaxonomySectorNames: ["Biotecnología", "Investigación"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "1M-10M",
        fundingStage: "Series B",
        description: "Investigación en biodiversidad y conservación",
        website: "https://biodiversity-research.cr",
        contactEmail: "info@biodiversity-research.cr",
        contactPerson: "Dr. Elena Vargas",
      }),
      createMockCompany({
        id: "15",
        companyName: "Colombian Green Finance",
        industry: "Financial Services",
        country: "Colombia",
        overallSustainabilityScore: 83,
        taxonomyAlignmentPercentage: 81,
        totalGreenInvestment: 1500000,
        annualRevenue: 2800000,
        carbonFootprint: 45,
        energyConsumption: 220,
        waterConsumption: 180,
        euTaxonomySectorNames: ["Servicios Financieros", "Sostenibilidad"],
        sustainabilityMaturityLevel: SustainabilityMaturityLevel.ADVANCED,
        revenueRange: "1M-10M",
        fundingStage: "Series A",
        description: "Servicios financieros verdes y sostenibles",
        website: "https://colombian-green-finance.co",
        contactEmail: "hello@colombian-green-finance.co",
        contactPerson: "Santiago Pérez",
      }),
    ];

    // Aplicar filtros si se proporcionan
    if (filters) {
      try {
        return mockCompanies.filter((company) => {
          // Filtro por países
          if (filters.countries && filters.countries.length > 0) {
            if (
              !company.country ||
              !filters.countries.includes(company.country)
            ) {
              return false;
            }
          }

          // Filtro por sectores (usando industry como string)
          if (filters.sectors && filters.sectors.length > 0) {
            // Convertir números a strings para comparar con industry
            const sectorStrings = filters.sectors.map((s) => s.toString());
            if (
              !company.industry ||
              !sectorStrings.includes(company.industry)
            ) {
              return false;
            }
          }

          // Filtro por score mínimo
          if (
            filters.minScore &&
            (company.overallSustainabilityScore || 0) < filters.minScore
          ) {
            return false;
          }

          // Filtro por score máximo
          if (
            filters.maxScore &&
            (company.overallSustainabilityScore || 0) > filters.maxScore
          ) {
            return false;
          }

          // Filtro por alineación de taxonomía mínima
          if (
            filters.minTaxonomyAlignment &&
            (company.taxonomyAlignmentPercentage || 0) <
              filters.minTaxonomyAlignment
          ) {
            return false;
          }

          // Filtro por nivel de sostenibilidad
          if (
            filters.sustainabilityLevel &&
            filters.sustainabilityLevel.length > 0
          ) {
            if (
              !company.sustainabilityMaturityLevel ||
              !filters.sustainabilityLevel.includes(
                company.sustainabilityMaturityLevel
              )
            ) {
              return false;
            }
          }

          // Filtro por término de búsqueda
          if (filters.searchTerm) {
            const searchLower = filters.searchTerm.toLowerCase();
            const matchesSearch =
              company.companyName.toLowerCase().includes(searchLower) ||
              company.industry?.toLowerCase().includes(searchLower) ||
              company.country?.toLowerCase().includes(searchLower) ||
              company.description?.toLowerCase().includes(searchLower);

            if (!matchesSearch) {
              return false;
            }
          }

          return true;
        });
      } catch (error) {
        this.logger.error("Error applying filters:", error);
        // Si hay error en el filtrado, devolver todas las empresas
        return mockCompanies;
      }
    }

    return mockCompanies;
  }
}
