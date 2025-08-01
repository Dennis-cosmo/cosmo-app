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
    // Por ahora, devolver datos mock
    // En la siguiente fase, esto se conectará con la base de datos real
    return this.getMockPortfolios(userId);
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

    // 2. Turnover Sostenible
    const sustainableTurnover = companies.reduce((sum, pc) => {
      const turnover = pc.companyProfile?.totalGreenInvestment || 0;
      return sum + (turnover * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_TURNOVER,
        value: Math.round(sustainableTurnover * 100) / 100,
        unit: "€",
        formula: "∑(totalGreenInvestment * weight / 100)",
        explanation: "Volumen total de ingresos sostenibles ponderado",
      })
    );

    // 3. CapEx Sostenible (Mock data por ahora)
    const sustainableCapex = companies.reduce((sum, pc) => {
      // Mock: 15% del turnover como CapEx
      const capex = (pc.companyProfile?.totalGreenInvestment || 0) * 0.15;
      return sum + (capex * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_CAPEX,
        value: Math.round(sustainableCapex * 100) / 100,
        unit: "€",
        formula: "∑(totalGreenInvestment * 0.15 * weight / 100)",
        explanation: "Gastos de capital sostenibles ponderados",
      })
    );

    // 4. OpEx Sostenible (Mock data por ahora)
    const sustainableOpex = companies.reduce((sum, pc) => {
      // Mock: 25% del turnover como OpEx
      const opex = (pc.companyProfile?.totalGreenInvestment || 0) * 0.25;
      return sum + (opex * pc.weight) / 100;
    }, 0);

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_OPEX,
        value: Math.round(sustainableOpex * 100) / 100,
        unit: "€",
        formula: "∑(totalGreenInvestment * 0.25 * weight / 100)",
        explanation: "Gastos operativos sostenibles ponderados",
      })
    );

    // 5. Score ESG del Portfolio (Promedio ponderado)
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

    // 6. Diversificación Sectorial (Índice de Herfindahl)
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

    // === NUEVOS KPIs FINANCIEROS ===

    // 7. Performance Financiera del Portfolio
    const portfolioFinancialPerformance =
      companies.reduce((sum, pc) => {
        const revenue = pc.companyProfile?.annualRevenue || 0;
        const ebitda = pc.companyProfile?.ebitda || 0;
        const ebitdaMargin = revenue > 0 ? (ebitda / revenue) * 100 : 0;
        return sum + ebitdaMargin * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_FINANCIAL_PERFORMANCE,
        value: Math.round(portfolioFinancialPerformance * 100) / 100,
        unit: "%",
        formula: "∑(ebitdaMargin * weight) / 100",
        explanation: "Margen EBITDA promedio ponderado del portfolio",
      })
    );

    // 8. Performance ESG del Portfolio
    const portfolioEsgPerformance =
      companies.reduce((sum, pc) => {
        const esgScore = pc.companyProfile?.esgRiskScore || 0;
        const normalizedEsgScore = Math.max(0, 100 - esgScore); // Invertir para que mayor = mejor
        return sum + normalizedEsgScore * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.PORTFOLIO_ESG_PERFORMANCE,
        value: Math.round(portfolioEsgPerformance * 100) / 100,
        unit: "%",
        formula: "∑((100 - esgRiskScore) * weight) / 100",
        explanation: "Score ESG normalizado promedio ponderado del portfolio",
      })
    );

    // 9. Exposición a Financiamiento Verde
    const portfolioGreenFinancingExposure =
      companies.reduce((sum, pc) => {
        const greenFinancingRatio = pc.companyProfile?.greenFinancingRatio || 0;
        return sum + greenFinancingRatio * pc.weight;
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

    // 10. Ratio de Ingresos Sostenibles del Portfolio
    const portfolioSustainableRevenueRatio =
      companies.reduce((sum, pc) => {
        const sustainableRatio =
          pc.companyProfile?.sustainableRevenueRatio || 0;
        return sum + sustainableRatio * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.SUSTAINABLE_REVENUE_RATIO,
        value: Math.round(portfolioSustainableRevenueRatio * 100) / 100,
        unit: "%",
        formula: "∑(sustainableRevenueRatio * weight) / 100",
        explanation:
          "Ratio de ingresos sostenibles promedio ponderado del portfolio",
      })
    );

    // 11. Ratio de Financiamiento Verde del Portfolio
    const portfolioGreenFinancingRatio =
      companies.reduce((sum, pc) => {
        const greenRatio = pc.companyProfile?.greenFinancingRatio || 0;
        return sum + greenRatio * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.GREEN_FINANCING_RATIO,
        value: Math.round(portfolioGreenFinancingRatio * 100) / 100,
        unit: "%",
        formula: "∑(greenFinancingRatio * weight) / 100",
        explanation:
          "Ratio de financiamiento verde promedio ponderado del portfolio",
      })
    );

    // 12. Score de Riesgo ESG del Portfolio
    const portfolioEsgRiskScore =
      companies.reduce((sum, pc) => {
        const esgRisk = pc.companyProfile?.esgRiskScore || 0;
        return sum + esgRisk * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.ESG_RISK_SCORE,
        value: Math.round(portfolioEsgRiskScore * 100) / 100,
        unit: "score",
        formula: "∑(esgRiskScore * weight) / 100",
        explanation: "Score de riesgo ESG promedio ponderado del portfolio",
      })
    );

    // 13. Score de Riesgo Climático del Portfolio
    const portfolioClimateRiskScore =
      companies.reduce((sum, pc) => {
        const climateRisk = pc.companyProfile?.climateRiskScore || 0;
        return sum + climateRisk * pc.weight;
      }, 0) / 100;

    kpis.push(
      this.portfolioKpiRepository.create({
        portfolioId,
        kpiType: KPIType.CLIMATE_RISK_SCORE,
        value: Math.round(portfolioClimateRiskScore * 100) / 100,
        unit: "score",
        formula: "∑(climateRiskScore * weight) / 100",
        explanation:
          "Score de riesgo climático promedio ponderado del portfolio",
      })
    );

    // Guardar todos los KPIs
    return this.portfolioKpiRepository.save(kpis);
  }

  async getAvailableCompanies(
    filters?: PortfolioFilters
  ): Promise<CompanyProfile[]> {
    try {
      // Por ahora, devolver datos mock
      // En la siguiente fase, esto se conectará con la base de datos real
      this.logger.log("Getting available companies with filters:", filters);
      const companies = this.getMockCompanies(filters);
      this.logger.log(`Returning ${companies.length} companies`);
      return companies;
    } catch (error) {
      this.logger.error("Error getting available companies:", error);
      // Fallback a datos mock básicos si hay error
      return this.getBasicMockCompanies();
    }
  }

  private getMockPortfolios(userId: string): Portfolio[] {
    const mockPortfolios: Portfolio[] = [
      {
        id: "1",
        userId,
        user: null as any,
        name: "Clean Energy Portfolio",
        description:
          "Portfolio enfocado en empresas de energía renovable y eficiencia energética",
        visibility: PortfolioVisibility.PRIVATE,
        createdAt: new Date("2024-01-15"),
        updatedAt: new Date("2024-01-20"),
        portfolioCompanies: [],
        portfolioKPIs: [],
      },
      {
        id: "2",
        userId,
        user: null as any,
        name: "Sustainable Infrastructure Fund",
        description:
          "Inversiones en infraestructura sostenible y proyectos de impacto ambiental",
        visibility: PortfolioVisibility.PUBLIC,
        createdAt: new Date("2024-01-10"),
        updatedAt: new Date("2024-01-18"),
        portfolioCompanies: [],
        portfolioKPIs: [],
      },
      {
        id: "3",
        userId,
        user: null as any,
        name: "Green Tech Innovation",
        description:
          "Portfolio de startups tecnológicas con enfoque en sostenibilidad",
        visibility: PortfolioVisibility.PRIVATE,
        createdAt: new Date("2024-01-05"),
        updatedAt: new Date("2024-01-15"),
        portfolioCompanies: [],
        portfolioKPIs: [],
      },
    ];

    return mockPortfolios;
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
        // === DATOS FINANCIEROS ===
        totalAssets: 15000000,
        totalLiabilities: 8000000,
        equity: 7000000,
        ebitda: 1200000,
        operatingCashFlow: 1400000,
        freeCashFlow: 900000,
        sustainableRevenueRatio: 75,
        sustainableTurnover: 3750000,
        sustainableCapex: 800000,
        sustainableOpex: 1200000,
        greenFinancingInstruments: [
          "green_bonds",
          "sustainability_linked_loans",
        ],
        totalGreenFinancing: 3000000,
        greenFinancingRatio: 60,
        investorTypes: ["venture_capital", "institutional_investors"],
        totalFundingRaised: 8000000,
        lastFundingRound: "series_a",
        lastFundingAmount: 3000000,
        esgRiskScore: 25,
        esgRiskFactors: ["climate_regulation", "energy_transition"],
        climateRiskScore: 20,
        reportingFrameworks: ["GRI", "TCFD", "CDP"],
        hasEsgReport: true,
        hasCarbonDisclosure: true,
        hasSustainabilityAudit: true,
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
        // === DATOS FINANCIEROS ===
        totalAssets: 25000000,
        totalLiabilities: 12000000,
        equity: 13000000,
        ebitda: 2100000,
        operatingCashFlow: 2400000,
        freeCashFlow: 1600000,
        sustainableRevenueRatio: 90,
        sustainableTurnover: 7650000,
        sustainableCapex: 1500000,
        sustainableOpex: 1800000,
        greenFinancingInstruments: [
          "green_bonds",
          "impact_investment",
          "climate_finance",
        ],
        totalGreenFinancing: 6000000,
        greenFinancingRatio: 70,
        investorTypes: [
          "private_equity",
          "institutional_investors",
          "sovereign_wealth_funds",
        ],
        totalFundingRaised: 15000000,
        lastFundingRound: "series_c",
        lastFundingAmount: 5000000,
        esgRiskScore: 15,
        esgRiskFactors: ["reputation_risk"],
        climateRiskScore: 10,
        reportingFrameworks: ["GRI", "SASB", "TCFD", "CDP"],
        hasEsgReport: true,
        hasCarbonDisclosure: true,
        hasSustainabilityAudit: true,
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

          // === NUEVOS FILTROS FINANCIEROS ===

          // Filtros de información financiera básica
          if (
            filters.minAnnualRevenue &&
            (company.annualRevenue || 0) < filters.minAnnualRevenue
          ) {
            return false;
          }
          if (
            filters.maxAnnualRevenue &&
            (company.annualRevenue || 0) > filters.maxAnnualRevenue
          ) {
            return false;
          }
          if (
            filters.minTotalAssets &&
            (company.totalAssets || 0) < filters.minTotalAssets
          ) {
            return false;
          }
          if (
            filters.maxTotalAssets &&
            (company.totalAssets || 0) > filters.maxTotalAssets
          ) {
            return false;
          }
          if (filters.minEbitda && (company.ebitda || 0) < filters.minEbitda) {
            return false;
          }
          if (filters.maxEbitda && (company.ebitda || 0) > filters.maxEbitda) {
            return false;
          }

          // Filtros de sostenibilidad financiera
          if (
            filters.minSustainableRevenueRatio &&
            (company.sustainableRevenueRatio || 0) <
              filters.minSustainableRevenueRatio
          ) {
            return false;
          }
          if (
            filters.maxSustainableRevenueRatio &&
            (company.sustainableRevenueRatio || 0) >
              filters.maxSustainableRevenueRatio
          ) {
            return false;
          }
          if (
            filters.minSustainableTurnover &&
            (company.sustainableTurnover || 0) < filters.minSustainableTurnover
          ) {
            return false;
          }
          if (
            filters.maxSustainableTurnover &&
            (company.sustainableTurnover || 0) > filters.maxSustainableTurnover
          ) {
            return false;
          }

          // Filtros de financiamiento verde
          if (filters.hasGreenFinancing !== undefined) {
            const hasGreenFinancing =
              (company.greenFinancingInstruments &&
                company.greenFinancingInstruments.length > 0) ||
              (company.totalGreenFinancing && company.totalGreenFinancing > 0);
            if (filters.hasGreenFinancing !== hasGreenFinancing) {
              return false;
            }
          }
          if (
            filters.greenFinancingInstruments &&
            filters.greenFinancingInstruments.length > 0
          ) {
            if (
              !company.greenFinancingInstruments ||
              !filters.greenFinancingInstruments.some((instrument) =>
                company.greenFinancingInstruments?.includes(instrument)
              )
            ) {
              return false;
            }
          }
          if (
            filters.minGreenFinancingRatio &&
            (company.greenFinancingRatio || 0) < filters.minGreenFinancingRatio
          ) {
            return false;
          }
          if (
            filters.maxGreenFinancingRatio &&
            (company.greenFinancingRatio || 0) > filters.maxGreenFinancingRatio
          ) {
            return false;
          }
          if (
            filters.minTotalGreenFinancing &&
            (company.totalGreenFinancing || 0) < filters.minTotalGreenFinancing
          ) {
            return false;
          }
          if (
            filters.maxTotalGreenFinancing &&
            (company.totalGreenFinancing || 0) > filters.maxTotalGreenFinancing
          ) {
            return false;
          }

          // Filtros de inversores
          if (filters.investorTypes && filters.investorTypes.length > 0) {
            if (
              !company.investorTypes ||
              !filters.investorTypes.some((type) =>
                company.investorTypes?.includes(type)
              )
            ) {
              return false;
            }
          }
          if (
            filters.minTotalFundingRaised &&
            (company.totalFundingRaised || 0) < filters.minTotalFundingRaised
          ) {
            return false;
          }
          if (
            filters.maxTotalFundingRaised &&
            (company.totalFundingRaised || 0) > filters.maxTotalFundingRaised
          ) {
            return false;
          }
          if (filters.fundingStages && filters.fundingStages.length > 0) {
            if (
              !company.fundingStage ||
              !filters.fundingStages.includes(company.fundingStage)
            ) {
              return false;
            }
          }

          // Filtros de riesgo ESG
          if (
            filters.maxEsgRiskScore &&
            (company.esgRiskScore || 0) > filters.maxEsgRiskScore
          ) {
            return false;
          }
          if (
            filters.maxClimateRiskScore &&
            (company.climateRiskScore || 0) > filters.maxClimateRiskScore
          ) {
            return false;
          }
          if (filters.esgRiskFactors && filters.esgRiskFactors.length > 0) {
            if (
              !company.esgRiskFactors ||
              !filters.esgRiskFactors.some((factor) =>
                company.esgRiskFactors?.includes(factor)
              )
            ) {
              return false;
            }
          }

          // Filtros de reporting y compliance
          if (
            filters.hasEsgReport !== undefined &&
            company.hasEsgReport !== filters.hasEsgReport
          ) {
            return false;
          }
          if (
            filters.hasCarbonDisclosure !== undefined &&
            company.hasCarbonDisclosure !== filters.hasCarbonDisclosure
          ) {
            return false;
          }
          if (
            filters.hasSustainabilityAudit !== undefined &&
            company.hasSustainabilityAudit !== filters.hasSustainabilityAudit
          ) {
            return false;
          }
          if (
            filters.reportingFrameworks &&
            filters.reportingFrameworks.length > 0
          ) {
            if (
              !company.reportingFrameworks ||
              !filters.reportingFrameworks.some((framework) =>
                company.reportingFrameworks?.includes(framework)
              )
            ) {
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
