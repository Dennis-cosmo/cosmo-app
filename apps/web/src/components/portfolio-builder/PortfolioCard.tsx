"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  Globe,
  BarChart3,
  Eye,
  Edit3,
  MoreHorizontal,
  Trash2,
  Settings,
  Target,
} from "lucide-react";
import { ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { useRouter } from "next/navigation";

// Tipo para portfolios reales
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

interface PortfolioCardProps {
  portfolio: Portfolio;
  index: number;
  onDelete: (portfolio: Portfolio) => void;
  isSelected?: boolean;
  onSelect?: () => void;
  showSelection?: boolean;
}

export default function PortfolioCard({
  portfolio,
  index,
  onDelete,
  isSelected = false,
  onSelect,
  showSelection = false,
}: PortfolioCardProps) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const [showActions, setShowActions] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getVisibilityIcon = (visibility: string) => {
    return visibility === "public" ? (
      <Globe className="h-4 w-4" />
    ) : (
      <Eye className="h-4 w-4" />
    );
  };

  const getVisibilityColor = (visibility: string) => {
    return visibility === "public" ? "text-green-400" : "text-gray-400";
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

  // Helper para obtener KPIs de forma segura
  const getKPIValue = (type: string, defaultValue: number = 0) => {
    const kpi = portfolio.portfolioKPIs?.find(
      (k) => (k as any).kpiType === type
    );
    return kpi?.value ? parseFloat(kpi.value.toString()) : defaultValue;
  };

  const getKPIValueFormatted = (type: string, defaultValue: string = "0.0") => {
    const value = getKPIValue(type);
    return value ? value.toFixed(1) : defaultValue;
  };

  // Helper para calcular el riesgo ESG promedio desde las empresas
  const getAverageEsgRiskScore = () => {
    if (
      !portfolio.portfolioCompanies ||
      portfolio.portfolioCompanies.length === 0
    ) {
      return 0;
    }

    const totalRisk = portfolio.portfolioCompanies.reduce((sum, company) => {
      const riskScore = parseFloat(
        (company.companyProfile as any)?.esgRiskScore || "0"
      );
      return sum + riskScore;
    }, 0);

    return totalRisk / portfolio.portfolioCompanies.length;
  };

  const handleCardClick = () => {
    if (showSelection && onSelect) {
      onSelect();
    } else {
      router.push(`/portfolio-builder/view/${portfolio.id}`);
    }
  };

  const handleViewClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/portfolio-builder/view/${portfolio.id}`);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/portfolio-builder/configure?id=${portfolio.id}`);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(portfolio);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className={`relative group cursor-pointer transition-all duration-300 ${
        isSelected
          ? "ring-2 ring-blue-500 bg-blue-500/10"
          : hovered
            ? "ring-2 ring-primary-green/50 bg-primary-green/10"
            : "bg-gray-900/50 hover:bg-gray-900/70"
      } border border-border-subtle rounded-2xl p-6 backdrop-blur-sm`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleCardClick}
    >
      {/* Selection Indicator */}
      {showSelection && (
        <div className="absolute top-4 right-4 z-10">
          <div
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              isSelected
                ? "bg-blue-500 border-blue-500"
                : "bg-transparent border-gray-400"
            }`}
          >
            {isSelected && (
              <svg
                className="w-4 h-4 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-white group-hover:text-primary-green transition-colors">
              {portfolio.name}
            </h3>
            <div
              className={`p-1 rounded ${getVisibilityColor(portfolio.visibility)} bg-opacity-20`}
            >
              {getVisibilityIcon(portfolio.visibility)}
            </div>
          </div>
          <p className="text-sm text-gray-400 line-clamp-2">
            {portfolio.description}
          </p>
        </div>
      </div>

      {/* Información de Estrategia y Riesgo */}
      {(portfolio.investmentStrategy || portfolio.riskProfile) && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {portfolio.investmentStrategy && (
            <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div
                className={`text-sm font-bold ${getInvestmentStrategyColor(portfolio.investmentStrategy)}`}
              >
                {formatInvestmentStrategy(portfolio.investmentStrategy)}
              </div>
              <div className="text-xs text-gray-400">Estrategia</div>
            </div>
          )}
          {portfolio.riskProfile && (
            <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div
                className={`text-sm font-bold ${getRiskProfileColor(portfolio.riskProfile)}`}
              >
                {formatRiskProfile(portfolio.riskProfile)}
              </div>
              <div className="text-xs text-gray-400">Riesgo</div>
            </div>
          )}
        </div>
      )}

      {/* Métricas Principales */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-lg font-bold text-primary-green">
            {portfolio.portfolioCompanies?.length || 0}
          </div>
          <div className="text-xs text-gray-400">Empresas</div>
        </div>

        <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-lg font-bold text-blue-400">
            {portfolio.totalInvestment
              ? formatCurrency(parseFloat(portfolio.totalInvestment))
              : formatCurrency(getKPIValue("total_investment", 0).toString())}
          </div>
          <div className="text-xs text-gray-400">Inversión</div>
        </div>

        <div className="text-center p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="text-lg font-bold text-purple-400">
            {getKPIValueFormatted("portfolio_esg_score")}%
          </div>
          <div className="text-xs text-gray-400">ESG Score</div>
        </div>
      </div>

      {/* KPIs Destacados */}
      <div className="space-y-4 mb-6">
        {/* Taxonomía EU */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <Target className="h-3 w-3" />
              Taxonomía EU
            </span>
            <span className="font-semibold text-emerald-400">
              {getKPIValueFormatted("taxonomy_alignment")}%
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-emerald-400"
              style={{
                width: `${getKPIValue("taxonomy_alignment")}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Taxonomía */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <Globe className="h-3 w-3" />
              Taxonomía
            </span>
            <span className="font-semibold text-emerald-400">
              {getKPIValueFormatted("taxonomy_alignment")}%
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-emerald-400"
              style={{
                width: `${getKPIValue("taxonomy_alignment")}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Riesgo ESG */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <ShieldCheckIcon className="h-3 w-3" />
              Riesgo ESG
            </span>
            <span className="font-semibold text-orange-400">
              {getAverageEsgRiskScore().toFixed(1)}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-orange-400"
              style={{
                width: `${getAverageEsgRiskScore()}%`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Sectores y Países */}
      <div className="space-y-3">
        <div>
          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
            <BarChart3 className="h-3 w-3" />
            Sectores Principales
          </p>
          <div className="flex flex-wrap gap-1">
            {portfolio.portfolioCompanies &&
            portfolio.portfolioCompanies.length > 0 ? (
              <>
                {Array.from(
                  new Set(
                    portfolio.portfolioCompanies
                      .filter((company) => company.companyProfile?.industry)
                      .map((company) => company.companyProfile.industry)
                  )
                )
                  .slice(0, 3)
                  .map((industry, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-green/10 border border-primary-green/20 text-xs text-primary-green rounded-md"
                    >
                      {industry}
                    </span>
                  ))}
                {Array.from(
                  new Set(
                    portfolio.portfolioCompanies
                      .filter((company) => company.companyProfile?.industry)
                      .map((company) => company.companyProfile.industry)
                  )
                ).length > 3 && (
                  <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded-md">
                    +
                    {Array.from(
                      new Set(
                        portfolio.portfolioCompanies
                          .filter((company) => company.companyProfile?.industry)
                          .map((company) => company.companyProfile.industry)
                      )
                    ).length - 3}
                  </span>
                )}
              </>
            ) : (
              <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded-md">
                Sin sectores
              </span>
            )}
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
            <Globe className="h-3 w-3" />
            Países
          </p>
          <div className="flex flex-wrap gap-1">
            {portfolio.portfolioCompanies &&
            portfolio.portfolioCompanies.length > 0 ? (
              <>
                {Array.from(
                  new Set(
                    portfolio.portfolioCompanies
                      .filter((company) => company.companyProfile?.country)
                      .map((company) => company.companyProfile.country)
                  )
                )
                  .slice(0, 3)
                  .map((country, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 rounded-md"
                    >
                      {country?.replace("_", " ") || country}
                    </span>
                  ))}
                {Array.from(
                  new Set(
                    portfolio.portfolioCompanies
                      .filter((company) => company.companyProfile?.country)
                      .map((company) => company.companyProfile.country)
                  )
                ).length > 3 && (
                  <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded-md">
                    +
                    {Array.from(
                      new Set(
                        portfolio.portfolioCompanies
                          .filter((company) => company.companyProfile?.country)
                          .map((company) => company.companyProfile.country)
                      )
                    ).length - 3}
                  </span>
                )}
              </>
            ) : (
              <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded-md">
                Sin países
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-subtle">
        <div className="text-xs text-gray-400 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          Actualizado {new Date(portfolio.updatedAt).toLocaleDateString()}
        </div>

        <div className="flex items-center space-x-2">
          <button
            className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors group"
            onClick={handleViewClick}
            title="Ver detalles"
          >
            <Eye className="h-4 w-4 text-gray-400 group-hover:text-primary-green" />
          </button>
          <button
            className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors group"
            onClick={handleEditClick}
            title="Editar portfolio"
          >
            <Edit3 className="h-4 w-4 text-gray-400 group-hover:text-primary-green" />
          </button>
          <div className="relative">
            <button
              className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors group"
              onClick={(e) => {
                e.stopPropagation();
                setShowActions(!showActions);
              }}
              title="Más opciones"
            >
              <MoreHorizontal className="h-4 w-4 text-gray-400" />
            </button>

            {showActions && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10">
                <button
                  className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                  onClick={handleDeleteClick}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Eliminar</span>
                </button>
                <button
                  className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(
                      `/portfolio-builder/configure?id=${portfolio.id}`
                    );
                  }}
                >
                  <Settings className="h-4 w-4" />
                  <span>Configurar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Efecto de brillo en hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-primary-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    </motion.div>
  );
}
