"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Globe,
  Leaf,
} from "lucide-react";

interface PortfolioChartsProps {
  portfolioKPIs: {
    portfolioEsgScore: number;
    taxonomyAlignment: number;
    sectorDiversification: number;
    geographicDiversification: number;
    sustainableTurnover: number;
    sustainableCapex: number;
    sustainableOpex: number;
    totalInvestment: number;
    totalCompanies: number;
  };
  selectedCompanies: Array<{
    id: string;
    companyName: string;
    weight?: number;
    industry?: string;
    country?: string;
    overallSustainabilityScore?: number;
    taxonomyAlignmentPercentage?: number;
  }>;
}

export default function PortfolioCharts({
  portfolioKPIs,
  selectedCompanies,
}: PortfolioChartsProps) {
  // Calcular distribución sectorial
  const sectorDistribution = selectedCompanies.reduce(
    (acc, company) => {
      const sector = company.industry || "Otros";
      acc[sector] = (acc[sector] || 0) + (company.weight || 0);
      return acc;
    },
    {} as Record<string, number>
  );

  // Calcular distribución geográfica
  const geographicDistribution = selectedCompanies.reduce(
    (acc, company) => {
      const country = company.country || "Otros";
      acc[country] = (acc[country] || 0) + (company.weight || 0);
      return acc;
    },
    {} as Record<string, number>
  );

  // Calcular distribución por ESG Score
  const esgDistribution = {
    "Excelente (80-100)": selectedCompanies
      .filter((c) => (c.overallSustainabilityScore || 0) >= 80)
      .reduce((sum, c) => sum + (c.weight || 0), 0),
    "Bueno (60-79)": selectedCompanies
      .filter(
        (c) =>
          (c.overallSustainabilityScore || 0) >= 60 &&
          (c.overallSustainabilityScore || 0) < 80
      )
      .reduce((sum, c) => sum + (c.weight || 0), 0),
    "Promedio (40-59)": selectedCompanies
      .filter(
        (c) =>
          (c.overallSustainabilityScore || 0) >= 40 &&
          (c.overallSustainabilityScore || 0) < 60
      )
      .reduce((sum, c) => sum + (c.weight || 0), 0),
    "Bajo (<40)": selectedCompanies
      .filter((c) => (c.overallSustainabilityScore || 0) < 40)
      .reduce((sum, c) => sum + (c.weight || 0), 0),
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-green-400";
    if (score >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="space-y-8">
      {/* Gráfico de Métricas Principales */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <BarChart3 className="h-5 w-5 text-blue-400 mr-2" />
          Métricas Principales del Portfolio
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Target className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">ESG Score</p>
                <p
                  className={`text-xl font-bold ${getSustainabilityColor(portfolioKPIs.portfolioEsgScore)}`}
                >
                  {portfolioKPIs.portfolioEsgScore.toFixed(1)}
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getSustainabilityColor(portfolioKPIs.portfolioEsgScore).replace("text-", "bg-")}`}
                style={{ width: `${portfolioKPIs.portfolioEsgScore}%` }}
              ></div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Globe className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Taxonomía EU</p>
                <p className="text-xl font-bold text-blue-400">
                  {portfolioKPIs.taxonomyAlignment.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-blue-400"
                style={{ width: `${portfolioKPIs.taxonomyAlignment}%` }}
              ></div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <PieChart className="h-4 w-4 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Diversificación</p>
                <p className="text-xl font-bold text-purple-400">
                  {((1 - portfolioKPIs.sectorDiversification) * 100).toFixed(1)}
                  %
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-purple-400"
                style={{
                  width: `${(1 - portfolioKPIs.sectorDiversification) * 100}%`,
                }}
              ></div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Activity className="h-4 w-4 text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Empresas</p>
                <p className="text-xl font-bold text-orange-400">
                  {portfolioKPIs.totalCompanies}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              Total: {formatCurrency(portfolioKPIs.totalInvestment)}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Distribución Sectorial */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <PieChart className="h-5 w-5 text-purple-400 mr-2" />
          Distribución Sectorial
        </h4>

        <div className="space-y-4">
          {Object.entries(sectorDistribution)
            .sort(([, a], [, b]) => Number(b || 0) - Number(a || 0))
            .map(([sector, weight], index) => (
              <motion.div
                key={sector}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-400 to-purple-600"></div>
                  <span className="text-sm font-medium text-white">
                    {sector}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-purple-600"
                      style={{ width: `${Number(weight || 0)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-purple-400 w-12 text-right">
                    {Number(weight || 0).toFixed(1)}%
                  </span>
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Distribución Geográfica */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Globe className="h-5 w-5 text-blue-400 mr-2" />
          Distribución Geográfica
        </h4>

        <div className="space-y-4">
          {Object.entries(geographicDistribution)
            .sort(([, a], [, b]) => Number(b || 0) - Number(a || 0))
            .map(([country, weight], index) => (
              <motion.div
                key={country}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600"></div>
                  <span className="text-sm font-medium text-white">
                    {country}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600"
                      style={{ width: `${Number(weight || 0)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-blue-400 w-12 text-right">
                    {Number(weight || 0).toFixed(1)}%
                  </span>
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Distribución por ESG Score */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Leaf className="h-5 w-5 text-green-400 mr-2" />
          Distribución por ESG Score
        </h4>

        <div className="space-y-4">
          {Object.entries(esgDistribution).map(([range, weight], index) => {
            const colors = {
              "Excelente (80-100)": "from-emerald-400 to-emerald-600",
              "Bueno (60-79)": "from-green-400 to-green-600",
              "Promedio (40-59)": "from-yellow-400 to-yellow-600",
              "Bajo (<40)": "from-red-400 to-red-600",
            };

            return (
              <motion.div
                key={range}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700/30"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-3 h-3 rounded-full bg-gradient-to-r ${colors[range as keyof typeof colors]}`}
                  ></div>
                  <span className="text-sm font-medium text-white">
                    {range}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full bg-gradient-to-r ${colors[range as keyof typeof colors]}`}
                      style={{ width: `${Number(weight || 0)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-semibold text-green-400 w-12 text-right">
                    {Number(weight || 0).toFixed(1)}%
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Métricas de Sostenibilidad */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <TrendingUp className="h-5 w-5 text-green-400 mr-2" />
          Métricas de Sostenibilidad
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Facturación Sostenible</p>
                <p className="text-lg font-bold text-green-400">
                  {formatCurrency(portfolioKPIs.sustainableTurnover)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {portfolioKPIs.totalInvestment > 0
                ? `${((portfolioKPIs.sustainableTurnover / portfolioKPIs.totalInvestment) * 100).toFixed(1)}% del total`
                : "N/A"}
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Activity className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Capex Sostenible</p>
                <p className="text-lg font-bold text-blue-400">
                  {formatCurrency(portfolioKPIs.sustainableCapex)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {portfolioKPIs.totalInvestment > 0
                ? `${((portfolioKPIs.sustainableCapex / portfolioKPIs.totalInvestment) * 100).toFixed(1)}% del total`
                : "N/A"}
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -5 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <TrendingDown className="h-4 w-4 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-300">Opex Sostenible</p>
                <p className="text-lg font-bold text-purple-400">
                  {formatCurrency(portfolioKPIs.sustainableOpex)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {portfolioKPIs.totalInvestment > 0
                ? `${((portfolioKPIs.sustainableOpex / portfolioKPIs.totalInvestment) * 100).toFixed(1)}% del total`
                : "N/A"}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
