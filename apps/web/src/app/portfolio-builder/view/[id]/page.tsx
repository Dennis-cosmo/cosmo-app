"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Eye,
  Edit3,
  BarChart3,
  TrendingUp,
  Globe,
  ShieldCheckIcon,
  PieChart,
  MapPin,
  Building2,
  Users,
  Target,
  Calendar,
  DollarSign,
  Leaf,
  Activity,
  Zap,
  ExternalLink,
  Sparkles,
  Info,
  Award,
  Search,
  Filter,
  Clock,
} from "lucide-react";
import { useTranslation } from "../../../../hooks/useTranslation";

interface Portfolio {
  id: string;
  name: string;
  description?: string;
  visibility: "private" | "public";
  totalInvestment?: string;
  targetReturn?: string;
  investmentStrategy?: string;
  riskProfile?: string;
  targetDate?: string;
  benchmark?: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
  metadata?: {
    weightMethod?: string;
    weightStrategy?: string;
    lastRecalculation?: string;
  };
  portfolioCompanies: Array<{
    id: string;
    weight: string;
    investmentAmount?: string;
    entryDate?: string;
    exitDate?: string;
    entryReason?: string;
    exitReason?: string;
    isActive: boolean;
    performance?: string;
    notes?: string;
    companyProfile: {
      id: string;
      companyName: string;
      companyLegalName?: string;
      industry: string;
      country: string;
      companySize?: string;
      website?: string;
      description?: string;
      overallSustainabilityScore: string;
      taxonomyAlignmentPercentage: string;
      sustainableTurnover: string;
      sustainableCapex: string;
      sustainableOpex: string;
      annualRevenue: string;
      totalAssets?: string;
      ebitda?: string;
      sustainableRevenueRatio?: string;
      greenFinancingRatio?: string;
      esgRiskScore?: string;
      climateRiskScore?: string;
      overallESGScore?: string;
      profileCompletionPercentage?: string;
      hasEsgReport?: boolean;
      hasCarbonDisclosure?: boolean;
      hasSustainabilityAudit?: boolean;
      contactEmail?: string;
      contactPhone?: string;
      contactPerson?: string;
      contactPosition?: string;
      sustainabilityMaturityLevel?: string;
      totalGreenInvestment?: string;
      carbonFootprint?: string;
      energyConsumption?: string;
      waterConsumption?: string;
      viewsCount?: number;
      inquiriesCount?: number;
    };
  }>;
  portfolioKPIs: Array<{
    id: string;
    kpiType: string;
    value: string;
    targetValue?: string;
    previousValue?: string;
    period?: string;
    periodStart?: string;
    periodEnd?: string;
    trend?: string;
    isCustom: boolean;
    unit?: string;
    formula?: string;
    explanation?: string;
    calculatedAt: string;
    updatedAt: string;
  }>;
}

export default function PortfolioDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const portfolioId = params?.id as string;

  useEffect(() => {
    const fetchPortfolio = async () => {
      if (!session?.accessToken || !portfolioId) return;

      try {
        setLoading(true);
        const response = await fetch(`/api/portfolios/${portfolioId}`, {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error("Error al cargar el portfolio");
        }

        const data = await response.json();
        setPortfolio(data);
      } catch (error) {
        console.error("Error fetching portfolio:", error);
        setError("Error al cargar el portfolio");
      } finally {
        setLoading(false);
      }
    };

    fetchPortfolio();
  }, [session?.accessToken, portfolioId]);

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return "€0";

    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numAmount);
  };

  const formatPercentage = (value: string | number) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    if (isNaN(numValue)) return "0%";

    return `${numValue.toFixed(1)}%`;
  };

  const formatNumber = (value: string | number) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    if (isNaN(numValue)) return "0";

    return new Intl.NumberFormat("es-ES").format(numValue);
  };

  const getSustainabilityColor = (score: string | number) => {
    const numScore = typeof score === "string" ? parseFloat(score) : score;
    if (isNaN(numScore)) return "text-gray-400";

    if (numScore >= 85) return "text-emerald-400";
    if (numScore >= 70) return "text-green-400";
    if (numScore >= 55) return "text-yellow-400";
    if (numScore >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getInvestmentStrategyColor = (strategy: string) => {
    switch (strategy) {
      case "esg_focused":
        return "text-emerald-400";
      case "sustainable_growth":
        return "text-blue-400";
      case "impact_investing":
        return "text-purple-400";
      case "green_tech":
        return "text-green-400";
      case "diversified":
        return "text-orange-400";
      default:
        return "text-gray-400";
    }
  };

  const getRiskProfileColor = (profile: string) => {
    switch (profile) {
      case "conservative":
        return "text-green-400";
      case "moderate":
        return "text-yellow-400";
      case "aggressive":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const formatInvestmentStrategy = (strategy: string) => {
    switch (strategy) {
      case "esg_focused":
        return "ESG Focused";
      case "sustainable_growth":
        return "Sustainable Growth";
      case "impact_investing":
        return "Impact Investing";
      case "green_tech":
        return "Green Tech";
      case "diversified":
        return "Diversified";
      default:
        return strategy;
    }
  };

  const formatRiskProfile = (profile: string) => {
    switch (profile) {
      case "conservative":
        return "Conservative";
      case "moderate":
        return "Moderate";
      case "aggressive":
        return "Aggressive";
      default:
        return profile;
    }
  };

  // Helper functions to get KPIs
  const getKPI = (kpiType: string) => {
    return portfolio?.portfolioKPIs.find((kpi) => kpi.kpiType === kpiType);
  };

  const getKPIValue = (kpiType: string) => {
    const kpi = getKPI(kpiType);
    return kpi ? parseFloat(kpi.value) : 0;
  };

  const getKPIString = (kpiType: string) => {
    const kpi = getKPI(kpiType);
    return kpi ? kpi.value : "0";
  };

  const getKPISummary = () => {
    return {
      totalCompanies: getKPIValue("companies_count"),
      totalWeight: getKPIValue("total_weight"),
      esgScore: getKPIValue("portfolio_esg_score"),
      taxonomyAlignment: getKPIValue("taxonomy_alignment"),
      sustainableTurnover: getKPIValue("sustainable_turnover"),
      sustainableCapex: getKPIValue("sustainable_capex"),
      sustainableOpex: getKPIValue("sustainable_opex"),
      totalInvestment: getKPIValue("total_investment"),
      sectorDiversification: getKPIValue("sector_diversification"),
      geographicDiversification: getKPIValue("geographic_diversification"),
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-green mx-auto mb-6"></div>
            <div className="absolute inset-0 rounded-full border-2 border-primary-green/20"></div>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg"
          >
            Cargando portfolio...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Globe className="h-8 w-8 text-red-400" />
            </div>
          </div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg"
          >
            {error || "Portfolio no encontrado"}
          </motion.p>
        </motion.div>
      </div>
    );
  }

  const kpis = getKPISummary();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-950/95 via-gray-900/95 to-gray-950/95 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </motion.button>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {portfolio.name}
                </h1>
                <p className="text-gray-400">{portfolio.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Eye className="h-4 w-4" />
                <span>Vista</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() =>
                  router.push(`/portfolio-builder/configure?id=${portfolio.id}`)
                }
                className="px-4 py-2 bg-primary-green hover:bg-primary-green-dark text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Edit3 className="h-4 w-4" />
                <span>Editar</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Portfolio Overview Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/10 backdrop-blur-sm rounded-2xl p-6 border border-emerald-500/20"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <Building2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">
                  {portfolio.portfolioCompanies.length}
                </div>
                <div className="text-emerald-400 text-sm">Empresas</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/20"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <ShieldCheckIcon className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <div
                  className={`text-2xl font-bold ${getSustainabilityColor(kpis.esgScore)}`}
                >
                  {formatPercentage(kpis.esgScore)}
                </div>
                <div className="text-blue-400 text-sm">Score ESG</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Globe className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400">
                  {formatPercentage(kpis.taxonomyAlignment)}
                </div>
                <div className="text-purple-400 text-sm">Taxonomía EU</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-orange-500/10 to-orange-600/10 backdrop-blur-sm rounded-2xl p-6 border border-orange-500/20"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <DollarSign className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-400">
                  {formatCurrency(kpis.totalInvestment)}
                </div>
                <div className="text-orange-400 text-sm">Inversión Total</div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Companies List */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <Building2 className="h-5 w-5 text-primary-green" />
                <span>Empresas del Portfolio</span>
                <span className="text-sm text-gray-400">
                  ({portfolio.portfolioCompanies.length})
                </span>
              </h2>
              <div className="space-y-4">
                {portfolio.portfolioCompanies.map((company, index) => (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="bg-gray-800/50 rounded-xl p-4 border border-gray-700 hover:border-gray-600 transition-all duration-200 hover:bg-gray-800/70"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">
                          {company.companyProfile.companyName}
                        </h3>
                        <p className="text-gray-400 text-sm mb-2">
                          {company.companyProfile.industry} •{" "}
                          {company.companyProfile.country}
                        </p>
                        {company.companyProfile.description && (
                          <p className="text-gray-500 text-xs line-clamp-2">
                            {company.companyProfile.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-xl font-bold text-primary-green">
                          {formatPercentage(company.weight)}
                        </div>
                        <div className="text-xs text-gray-400">Peso</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="bg-gray-700/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">
                          ESG Score
                        </div>
                        <div
                          className={`font-semibold ${getSustainabilityColor(company.companyProfile.overallSustainabilityScore)}`}
                        >
                          {formatPercentage(
                            company.companyProfile.overallSustainabilityScore
                          )}
                        </div>
                      </div>
                      <div className="bg-gray-700/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">
                          Taxonomía
                        </div>
                        <div className="font-semibold text-blue-400">
                          {formatPercentage(
                            company.companyProfile.taxonomyAlignmentPercentage
                          )}
                        </div>
                      </div>
                      <div className="bg-gray-700/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">
                          Revenue
                        </div>
                        <div className="font-semibold text-white">
                          {formatCurrency(company.companyProfile.annualRevenue)}
                        </div>
                      </div>
                      <div className="bg-gray-700/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">
                          Turnover Sostenible
                        </div>
                        <div className="font-semibold text-green-400">
                          {formatCurrency(
                            company.companyProfile.sustainableTurnover
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Column - Portfolio Stats */}
          <div className="space-y-8">
            {/* Portfolio Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary-green" />
                <span>Información del Portfolio</span>
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Estrategia</span>
                  <span
                    className={`font-semibold ${getInvestmentStrategyColor(portfolio.investmentStrategy || "")}`}
                  >
                    {formatInvestmentStrategy(
                      portfolio.investmentStrategy || ""
                    )}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Perfil de Riesgo</span>
                  <span
                    className={`font-semibold ${getRiskProfileColor(portfolio.riskProfile || "")}`}
                  >
                    {formatRiskProfile(portfolio.riskProfile || "")}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Visibilidad</span>
                  <span className="font-semibold text-white capitalize">
                    {portfolio.visibility}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Creado</span>
                  <span className="font-semibold text-white">
                    {new Date(portfolio.createdAt).toLocaleDateString("es-ES")}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* KPIs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-primary-green" />
                <span>Métricas Clave</span>
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Score ESG Promedio</span>
                  <span
                    className={`font-bold ${getSustainabilityColor(kpis.esgScore)}`}
                  >
                    {formatPercentage(kpis.esgScore)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Alineación Taxonomía</span>
                  <span className="font-bold text-blue-400">
                    {formatPercentage(kpis.taxonomyAlignment)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">Turnover Sostenible</span>
                  <span className="font-bold text-green-400">
                    {formatCurrency(kpis.sustainableTurnover)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">CapEx Sostenible</span>
                  <span className="font-bold text-purple-400">
                    {formatCurrency(kpis.sustainableCapex)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-gray-400">OpEx Sostenible</span>
                  <span className="font-bold text-orange-400">
                    {formatCurrency(kpis.sustainableOpex)}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Diversification */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
                <PieChart className="h-5 w-5 text-primary-green" />
                <span>Diversificación</span>
              </h2>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-400">Sectorial</span>
                    <span className="font-bold text-white">
                      {formatPercentage((1 - kpis.sectorDiversification) * 100)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-primary-green to-emerald-400 h-3 rounded-full transition-all duration-500"
                      style={{
                        width: `${(1 - kpis.sectorDiversification) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-400">Geográfica</span>
                    <span className="font-bold text-white">
                      {formatPercentage(
                        (1 - kpis.geographicDiversification) * 100
                      )}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-cyan-400 h-3 rounded-full transition-all duration-500"
                      style={{
                        width: `${(1 - kpis.geographicDiversification) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
