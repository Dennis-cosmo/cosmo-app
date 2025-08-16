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
} from "lucide-react";
import { useTranslation } from "../../../../hooks/useTranslation";

interface Portfolio {
  id: string;
  name: string;
  description?: string;
  visibility: "private" | "public";
  totalInvestment?: number;
  targetReturn?: number;
  investmentStrategy?: string;
  riskProfile?: string;
  targetDate?: string;
  benchmark?: string;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
  portfolioCompanies: Array<{
    id: string;
    weight: number;
    notes?: string;
    companyProfile: {
      id: string;
      companyName: string;
      industry: string;
      country: string;
      overallSustainabilityScore: number;
      taxonomyAlignmentPercentage: number;
      sustainableTurnover: number;
      sustainableCapex: number;
      sustainableOpex: number;
      annualRevenue: number;
      contactEmail: string;
      contactPhone: string;
    };
  }>;
  portfolioKPIs: Array<{
    id: string;
    type: string;
    value: number;
    unit?: string;
    explanation?: string;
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

  const portfolioId = params.id as string;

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 85) return "text-emerald-400";
    if (score >= 70) return "text-green-400";
    if (score >= 55) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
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
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-red-400 mx-auto mb-6"></div>
            <div className="absolute inset-0 rounded-full border-2 border-red-400/20"></div>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-950/95 via-gray-900/95 to-gray-950/95 backdrop-blur-sm border-b border-border-subtle">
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
                <p className="text-gray-400">Detalle del Portfolio</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() =>
                router.push(`/portfolio-builder/configure?id=${portfolio.id}`)
              }
              className="flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark text-white px-4 py-2 rounded-lg font-medium transition-all duration-200"
            >
              <Edit3 className="h-4 w-4" />
              <span>Editar</span>
            </motion.button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Información Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Descripción */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                Descripción
              </h2>
              <p className="text-gray-400">
                {portfolio.description || "Sin descripción disponible"}
              </p>
            </motion.div>

            {/* KPIs Principales */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6">
                KPIs Principales
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Score ESG */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      Score ESG
                    </span>
                    <span
                      className={`font-semibold text-lg ${getSustainabilityColor(portfolio.portfolioKPIs.find((kpi) => kpi.type === "avgSustainabilityScore")?.value || 0)}`}
                    >
                      {portfolio.portfolioKPIs.find(
                        (kpi) => kpi.type === "avgSustainabilityScore"
                      )?.value || 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${getSustainabilityColor(portfolio.portfolioKPIs.find((kpi) => kpi.type === "avgSustainabilityScore")?.value || 0).replace("text-", "bg-")}`}
                      style={{
                        width: `${portfolio.portfolioKPIs.find((kpi) => kpi.type === "avgSustainabilityScore")?.value || 0}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Taxonomía */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Taxonomía
                    </span>
                    <span className="font-semibold text-lg text-emerald-400">
                      {portfolio.portfolioKPIs.find(
                        (kpi) => kpi.type === "avgTaxonomyAlignment"
                      )?.value || 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-emerald-400"
                      style={{
                        width: `${
                          portfolio.portfolioKPIs.find(
                            (kpi) => kpi.type === "avgTaxonomyAlignment"
                          )?.value || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Riesgo ESG */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      <ShieldCheckIcon className="h-4 w-4" />
                      Riesgo ESG
                    </span>
                    <span className="font-semibold text-lg text-orange-400">
                      {portfolio.portfolioKPIs.find(
                        (kpi) => kpi.type === "avgEsgRiskScore"
                      )?.value || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-orange-400"
                      style={{
                        width: `${
                          portfolio.portfolioKPIs.find(
                            (kpi) => kpi.type === "avgEsgRiskScore"
                          )?.value || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Diversificación Sectorial */}
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-400 flex items-center gap-2">
                      <PieChart className="h-4 w-4" />
                      Diversificación
                    </span>
                    <span className="font-semibold text-lg text-blue-400">
                      {portfolio.portfolioKPIs.find(
                        (kpi) => kpi.type === "sector_diversification"
                      )?.value || 0}
                      %
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-blue-400"
                      style={{
                        width: `${
                          portfolio.portfolioKPIs.find(
                            (kpi) => kpi.type === "sector_diversification"
                          )?.value || 0
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Empresas del Portfolio */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6">
                Empresas ({portfolio.portfolioCompanies.length})
              </h2>
              <div className="space-y-4">
                {portfolio.portfolioCompanies.map((company, index) => (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-white">
                          {company.companyProfile.companyName}
                        </h3>
                        <p className="text-sm text-gray-400">
                          {company.companyProfile.industry}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary-green">
                          {company.weight}%
                        </div>
                        <div className="text-xs text-gray-400">Peso</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">País:</span>
                        <div className="text-white">
                          {company.companyProfile.country.replace("_", " ")}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400">Score ESG:</span>
                        <div
                          className={`font-semibold ${getSustainabilityColor(company.companyProfile.overallSustainabilityScore)}`}
                        >
                          {company.companyProfile.overallSustainabilityScore}%
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400">Taxonomía:</span>
                        <div className="text-emerald-400 font-semibold">
                          {company.companyProfile.taxonomyAlignmentPercentage}%
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400">Ingresos:</span>
                        <div className="text-white">
                          {formatCurrency(company.companyProfile.annualRevenue)}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Información del Portfolio */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6">
                Información del Portfolio
              </h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <DollarSign className="h-5 w-5 text-blue-400" />
                  <div>
                    <div className="text-sm text-gray-400">Inversión Total</div>
                    <div className="text-white font-semibold">
                      {portfolio.totalInvestment
                        ? formatCurrency(portfolio.totalInvestment)
                        : "No especificado"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Target className="h-5 w-5 text-purple-400" />
                  <div>
                    <div className="text-sm text-gray-400">
                      Retorno Objetivo
                    </div>
                    <div className="text-white font-semibold">
                      {portfolio.targetReturn
                        ? `${portfolio.targetReturn}%`
                        : "No especificado"}
                    </div>
                  </div>
                </div>

                {portfolio.investmentStrategy && (
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="h-5 w-5 text-emerald-400" />
                    <div>
                      <div className="text-sm text-gray-400">Estrategia</div>
                      <div
                        className={`font-semibold ${getInvestmentStrategyColor(portfolio.investmentStrategy)}`}
                      >
                        {formatInvestmentStrategy(portfolio.investmentStrategy)}
                      </div>
                    </div>
                  </div>
                )}

                {portfolio.riskProfile && (
                  <div className="flex items-center space-x-3">
                    <ShieldCheckIcon className="h-5 w-5 text-orange-400" />
                    <div>
                      <div className="text-sm text-gray-400">
                        Perfil de Riesgo
                      </div>
                      <div
                        className={`font-semibold ${getRiskProfileColor(portfolio.riskProfile)}`}
                      >
                        {formatRiskProfile(portfolio.riskProfile)}
                      </div>
                    </div>
                  </div>
                )}

                {portfolio.targetDate && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-green-400" />
                    <div>
                      <div className="text-sm text-gray-400">
                        Fecha Objetivo
                      </div>
                      <div className="text-white font-semibold">
                        {new Date(portfolio.targetDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                )}

                {portfolio.benchmark && (
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-5 w-5 text-yellow-400" />
                    <div>
                      <div className="text-sm text-gray-400">Benchmark</div>
                      <div className="text-white font-semibold">
                        {portfolio.benchmark}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Estadísticas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6">
                Estadísticas
              </h2>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Building2 className="h-5 w-5 text-primary-green" />
                  <div>
                    <div className="text-sm text-gray-400">Empresas</div>
                    <div className="text-white font-semibold">
                      {portfolio.portfolioCompanies.length}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-blue-400" />
                  <div>
                    <div className="text-sm text-gray-400">Países</div>
                    <div className="text-white font-semibold">
                      {
                        Array.from(
                          new Set(
                            portfolio.portfolioCompanies.map(
                              (company) => company.companyProfile.country
                            )
                          )
                        ).length
                      }
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <BarChart3 className="h-5 w-5 text-purple-400" />
                  <div>
                    <div className="text-sm text-gray-400">Sectores</div>
                    <div className="text-white font-semibold">
                      {
                        Array.from(
                          new Set(
                            portfolio.portfolioCompanies.map(
                              (company) => company.companyProfile.industry
                            )
                          )
                        ).length
                      }
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Fechas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6"
            >
              <h2 className="text-xl font-semibold text-white mb-6">Fechas</h2>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-400">Creado</div>
                  <div className="text-white font-semibold">
                    {new Date(portfolio.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Actualizado</div>
                  <div className="text-white font-semibold">
                    {new Date(portfolio.updatedAt).toLocaleDateString()}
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
