"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  BarChart3,
  Sparkles,
  Shield,
  Target,
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Database,
  Zap,
  Play,
  RefreshCw,
  FileText,
  Building2,
  Leaf,
  Globe,
  Activity,
  Scale,
  Award,
  Star,
  TrendingDown,
  Info,
} from "lucide-react";

interface AnalysisData {
  metadata: {
    dataQuality: string;
    portfolioId: string;
    analysisDate: string;
    portfolioName: string;
    analysisVersion: string;
    confidenceLevel: number;
  };
  esgMetrics: {
    dnhsCompliance: number;
    avgEsgRiskScore: number;
    carbonIntensity: number;
    waterEfficiency: number;
    energyEfficiency: number;
    portfolioEsgScore: number;
    taxonomyAlignment: number;
    avgClimateRiskScore: number;
    greenFinancingRatio: number;
    sustainabilityMaturityScore: number;
  };
  impactMetrics: {
    socialImpactScore: number;
    totalGreenFinancing: number;
    totalSustainableOpex: number;
    totalSustainableCapex: number;
    carbonFootprintReduction: number;
    totalSustainableTurnover: number;
    renewableEnergyInvestment: number;
  };
  trendAnalysis: {
    esgScoreTrend: string;
    carbonIntensityTrend: string;
    taxonomyAlignmentTrend: string;
    financialPerformanceTrend: string;
  };
  financialMetrics: {
    totalValue: string;
    totalWeight: string;
    avgMarketCap: number;
    avgQuickRatio: number;
    avgPayoutRatio: number;
    companiesCount: number;
    avgCurrentRatio: number;
    avgDebtToEquity: number;
  };
  aiRecommendations:
    | string
    | {
        rebalancingSuggestions: Array<{
          companyId: string;
          companyName: string;
          currentWeight: number;
          suggestedWeight: number;
          reason: string;
          impact: string;
        }>;
        riskMitigation: Array<{
          riskType: string;
          description: string;
          severity: string;
          mitigationStrategy: string;
        }>;
        opportunityIdentification: Array<{
          opportunity: string;
          description: string;
          potentialImpact: string;
          implementationDifficulty: string;
        }>;
      };
  complianceMetrics: {
    sfdrCompliance: {
      article6: boolean;
      article8: boolean;
      article9: boolean;
      complianceScore: number;
    };
    tcfdCompliance: {
      strategy: number;
      governance: number;
      overallScore: number;
      riskManagement: number;
      metricsAndTargets: number;
    };
    taxonomyCompliance: {
      dnhsCompliance: number;
      minimumSafeguards: boolean;
      alignmentPercentage: number;
    };
  };
  benchmarkComparison: {
    beta: number;
    alpha: number;
    excessReturn: number;
    benchmarkName: string;
    trackingError: number;
    benchmarkReturn: number;
    portfolioReturn: number;
    informationRatio: number;
  };
  correlationAnalysis: {
    riskReturnCorrelation: number | null;
    esgFinancialCorrelation: number;
    sectorPerformanceCorrelation: number | null;
    geographicPerformanceCorrelation: number | null;
  };
  riskAdjustedMetrics: {
    beta: number;
    alpha: number;
    volatility: number;
    maxDrawdown: number;
    sharpeRatio: number;
    sortinoRatio: number;
    trackingError: number;
    informationRatio: number;
  };
  diversificationMetrics: {
    riskDiversification: number | null;
    sectorDiversification: number | null;
    esgScoreDiversification: number;
    marketCapDiversification: number | null;
    geographicDiversification: number | null;
  };
}

interface PortfolioAnalysisProps {
  analysisData: AnalysisData | null;
  onRunAnalysis: () => void;
  onGenerateReport: () => void;
  analysisLoading: boolean;
  reportLoading: boolean;
  portfolioId?: string;
}

export default function PortfolioAnalysis({
  analysisData,
  onRunAnalysis,
  onGenerateReport,
  analysisLoading,
  reportLoading,
  portfolioId,
}: PortfolioAnalysisProps) {
  // Helper function to parse AI recommendations
  const getParsedAIRecommendations = () => {
    if (!analysisData?.aiRecommendations) return null;

    if (typeof analysisData.aiRecommendations === "string") {
      try {
        // Remove the ```json and ``` markers if present
        const cleanJson = analysisData.aiRecommendations
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        return JSON.parse(cleanJson);
      } catch (error) {
        console.error("Error parsing AI recommendations:", error);
        return null;
      }
    }

    return analysisData.aiRecommendations;
  };

  const formatCurrency = (amount: number) => {
    if (isNaN(amount) || amount === null || amount === undefined) return "N/A";
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    if (isNaN(value) || value === null || value === undefined) return "N/A";
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    if (isNaN(value) || value === null || value === undefined) return "N/A";
    return new Intl.NumberFormat("es-ES").format(value);
  };

  const safeNumber = (value: any, defaultValue: number = 0) => {
    if (value === null || value === undefined || isNaN(value))
      return defaultValue;
    return Number(value);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "improving":
        return <TrendingUp className="h-4 w-4 text-green-400" />;
      case "declining":
        return <TrendingDown className="h-4 w-4 text-red-400" />;
      default:
        return <Activity className="h-4 w-4 text-gray-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "improving":
        return "text-green-400";
      case "declining":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-500/20 text-red-400";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400";
      case "low":
        return "bg-green-500/20 text-green-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "bg-green-500/20 text-green-400";
      case "medium":
        return "bg-yellow-500/20 text-yellow-400";
      case "low":
        return "bg-blue-500/20 text-blue-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  // Verificar si realmente hay datos de análisis válidos
  const hasValidAnalysisData =
    analysisData &&
    analysisData.metadata &&
    analysisData.esgMetrics &&
    analysisData.impactMetrics &&
    analysisData.riskAdjustedMetrics &&
    analysisData.benchmarkComparison;

  if (!hasValidAnalysisData) {
    return (
      <div className="space-y-8">
        {/* Header del Análisis */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Análisis Avanzado del Portfolio
            </h3>
            <p className="text-gray-400">
              Ejecuta un análisis completo con métricas financieras, ESG y
              recomendaciones de IA
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRunAnalysis}
              disabled={analysisLoading || !portfolioId}
              className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200"
            >
              {analysisLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span>Ejecutar Análisis</span>
            </motion.button>
          </div>
        </div>

        {/* Estado vacío */}
        <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-12 backdrop-blur-sm text-center">
          <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-8 w-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-semibold text-white mb-2">
            No hay análisis disponible
          </h4>
          <p className="text-gray-400 mb-6">
            Ejecuta el análisis para obtener métricas detalladas y
            recomendaciones de IA
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRunAnalysis}
            disabled={analysisLoading || !portfolioId}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
          >
            {analysisLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Play className="h-4 w-4 mr-2" />
            )}
            Iniciar Análisis
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header del Análisis */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Análisis Avanzado del Portfolio
          </h3>
          <p className="text-gray-400">
            Análisis completo con métricas financieras, ESG y recomendaciones de
            IA
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRunAnalysis}
            disabled={analysisLoading}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200"
          >
            {analysisLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>Re-ejecutar Análisis</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onGenerateReport}
            disabled={reportLoading}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200"
          >
            {reportLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            <span>Generar Reporte PDF</span>
          </motion.button>
        </div>
      </div>

      {/* Métricas de Confianza y Calidad */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          whileHover={{ y: -5 }}
          className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-green-500/20 rounded-xl">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Nivel de Confianza</p>
              <p className="text-2xl font-bold text-white">
                {analysisData.metadata.confidenceLevel}%
              </p>
            </div>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-green-400"
              style={{
                width: `${analysisData.metadata.confidenceLevel}%`,
              }}
            ></div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Database className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Calidad de Datos</p>
              <p className="text-2xl font-bold text-white">
                {analysisData.metadata.dataQuality.charAt(0).toUpperCase() +
                  analysisData.metadata.dataQuality.slice(1)}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            {analysisData.financialMetrics.companiesCount} empresas analizadas
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -5 }}
          className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center space-x-4 mb-4">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <Zap className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Análisis IA</p>
              <p className="text-2xl font-bold text-white">Disponible</p>
            </div>
          </div>
          <div className="text-sm text-gray-400">
            Recomendaciones inteligentes activas
          </div>
        </motion.div>
      </div>

      {/* Métricas ESG Principales */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Leaf className="h-5 w-5 text-green-400 mr-2" />
          Métricas ESG Principales
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Score ESG</span>
              <span className="text-lg font-semibold text-green-400">
                {formatPercentage(
                  safeNumber(analysisData.esgMetrics.portfolioEsgScore)
                )}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              {getTrendIcon(analysisData.trendAnalysis.esgScoreTrend)}
              <span
                className={`text-xs ${getTrendColor(analysisData.trendAnalysis.esgScoreTrend)}`}
              >
                {analysisData.trendAnalysis.esgScoreTrend === "improving"
                  ? "Mejorando"
                  : "Estable"}
              </span>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Taxonomía EU</span>
              <span className="text-lg font-semibold text-blue-400">
                {formatPercentage(
                  safeNumber(analysisData.esgMetrics.taxonomyAlignment)
                )}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              {getTrendIcon(analysisData.trendAnalysis.taxonomyAlignmentTrend)}
              <span
                className={`text-xs ${getTrendColor(analysisData.trendAnalysis.taxonomyAlignmentTrend)}`}
              >
                {analysisData.trendAnalysis.taxonomyAlignmentTrend ===
                "improving"
                  ? "Mejorando"
                  : "Estable"}
              </span>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Riesgo ESG</span>
              <span className="text-lg font-semibold text-orange-400">
                {safeNumber(analysisData.esgMetrics.avgEsgRiskScore).toFixed(1)}
              </span>
            </div>
            <div className="text-xs text-gray-400">
              {safeNumber(analysisData.esgMetrics.avgEsgRiskScore) < 10
                ? "Bajo"
                : safeNumber(analysisData.esgMetrics.avgEsgRiskScore) < 20
                  ? "Medio"
                  : "Alto"}
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Financiación Verde</span>
              <span className="text-lg font-semibold text-emerald-400">
                {formatPercentage(
                  safeNumber(analysisData.esgMetrics.greenFinancingRatio)
                )}
              </span>
            </div>
            <div className="text-xs text-gray-400">
              {formatCurrency(
                safeNumber(analysisData.impactMetrics.totalGreenFinancing)
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Métricas de Rendimiento Ajustado por Riesgo */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <TrendingUp className="h-5 w-5 text-green-400 mr-2" />
          Métricas de Rendimiento Ajustado por Riesgo
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Sharpe Ratio</span>
              <span className="text-lg font-semibold text-white">
                {safeNumber(
                  analysisData.riskAdjustedMetrics.sharpeRatio
                ).toFixed(3)}
              </span>
            </div>
            <div className="text-xs text-green-400">
              {safeNumber(analysisData.riskAdjustedMetrics.sharpeRatio) > 1.5
                ? "Excelente"
                : safeNumber(analysisData.riskAdjustedMetrics.sharpeRatio) > 1.0
                  ? "Muy Bueno"
                  : safeNumber(analysisData.riskAdjustedMetrics.sharpeRatio) >
                      0.5
                    ? "Bueno"
                    : "Regular"}
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Sortino Ratio</span>
              <span className="text-lg font-semibold text-white">
                {safeNumber(
                  analysisData.riskAdjustedMetrics.sortinoRatio
                ).toFixed(3)}
              </span>
            </div>
            <div className="text-xs text-green-400">
              {safeNumber(analysisData.riskAdjustedMetrics.sortinoRatio) > 2.0
                ? "Excelente"
                : safeNumber(analysisData.riskAdjustedMetrics.sortinoRatio) >
                    1.5
                  ? "Muy Bueno"
                  : safeNumber(analysisData.riskAdjustedMetrics.sortinoRatio) >
                      1.0
                    ? "Bueno"
                    : "Regular"}
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Information Ratio</span>
              <span className="text-lg font-semibold text-white">
                {safeNumber(
                  analysisData.riskAdjustedMetrics.informationRatio
                ).toFixed(3)}
              </span>
            </div>
            <div className="text-xs text-yellow-400">
              {safeNumber(analysisData.riskAdjustedMetrics.informationRatio) >
              0.8
                ? "Excelente"
                : safeNumber(
                      analysisData.riskAdjustedMetrics.informationRatio
                    ) > 0.5
                  ? "Muy Bueno"
                  : safeNumber(
                        analysisData.riskAdjustedMetrics.informationRatio
                      ) > 0.2
                    ? "Bueno"
                    : "Regular"}
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Beta</span>
              <span className="text-lg font-semibold text-white">
                {safeNumber(analysisData.riskAdjustedMetrics.beta).toFixed(3)}
              </span>
            </div>
            <div className="text-xs text-blue-400">
              {safeNumber(analysisData.riskAdjustedMetrics.beta) < 0.8
                ? "Defensivo"
                : safeNumber(analysisData.riskAdjustedMetrics.beta) < 1.2
                  ? "Neutral"
                  : "Agresivo"}
            </div>
          </div>
        </div>
      </div>

      {/* Análisis de Correlación */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <BarChart3 className="h-5 w-5 text-blue-400 mr-2" />
          Análisis de Correlación
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">ESG-Financiera</span>
                <span className="text-lg font-semibold text-white">
                  {safeNumber(
                    analysisData.correlationAnalysis.esgFinancialCorrelation
                  ).toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-blue-400"
                  style={{
                    width: `${(analysisData.correlationAnalysis.esgFinancialCorrelation || 0) * 100}%`,
                  }}
                ></div>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {safeNumber(
                  analysisData.correlationAnalysis.esgFinancialCorrelation
                ) > 0.5
                  ? "Correlación alta"
                  : safeNumber(
                        analysisData.correlationAnalysis.esgFinancialCorrelation
                      ) > 0.3
                    ? "Correlación moderada"
                    : safeNumber(
                          analysisData.correlationAnalysis
                            .esgFinancialCorrelation
                        ) > 0.1
                      ? "Correlación baja"
                      : "Sin correlación"}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-300">
                  Diversificación ESG
                </span>
                <span className="text-lg font-semibold text-white">
                  {formatPercentage(
                    safeNumber(
                      analysisData.diversificationMetrics
                        .esgScoreDiversification
                    ) * 100
                  )}
                </span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-purple-400"
                  style={{
                    width: `${(analysisData.diversificationMetrics.esgScoreDiversification || 0) * 100}%`,
                  }}
                ></div>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {safeNumber(
                  analysisData.diversificationMetrics.esgScoreDiversification
                ) > 0.8
                  ? "Excelente diversificación"
                  : safeNumber(
                        analysisData.diversificationMetrics
                          .esgScoreDiversification
                      ) > 0.5
                    ? "Buena diversificación"
                    : "Diversificación limitada"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recomendaciones de IA */}
      {(() => {
        const aiRecommendations = getParsedAIRecommendations();
        if (!aiRecommendations) return null;

        return (
          <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
            <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
              <Sparkles className="h-5 w-5 text-purple-400 mr-2" />
              Recomendaciones de IA
            </h4>

            {/* Sugerencias de Rebalanceo */}
            {aiRecommendations.rebalancingSuggestions?.length > 0 && (
              <div className="mb-6">
                <h5 className="text-md font-semibold text-white mb-4">
                  Sugerencias de Rebalanceo
                </h5>
                <div className="space-y-3">
                  {aiRecommendations.rebalancingSuggestions
                    .slice(0, 3)
                    .map((suggestion, index) => (
                      <div
                        key={index}
                        className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-white">
                            {suggestion.companyName}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(suggestion.impact)}`}
                          >
                            {suggestion.impact.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                          <span>
                            Actual: {suggestion.currentWeight.toFixed(1)}%
                          </span>
                          <span>→</span>
                          <span>
                            Sugerido: {suggestion.suggestedWeight.toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          {suggestion.reason}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Mitigación de Riesgos */}
            {aiRecommendations.riskMitigation?.length > 0 && (
              <div className="mb-6">
                <h5 className="text-md font-semibold text-white mb-4">
                  Mitigación de Riesgos
                </h5>
                <div className="space-y-3">
                  {aiRecommendations.riskMitigation
                    .slice(0, 2)
                    .map((risk, index) => (
                      <div
                        key={index}
                        className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-white">
                            {risk.riskType}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${getSeverityColor(risk.severity)}`}
                          >
                            {risk.severity.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">
                          {risk.description}
                        </p>
                        <p className="text-xs text-blue-400">
                          {risk.mitigationStrategy}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Oportunidades */}
            {aiRecommendations.opportunityIdentification?.length > 0 && (
              <div>
                <h5 className="text-md font-semibold text-white mb-4">
                  Oportunidades Identificadas
                </h5>
                <div className="space-y-3">
                  {aiRecommendations.opportunityIdentification
                    .slice(0, 2)
                    .map((opportunity, index) => (
                      <div
                        key={index}
                        className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-white">
                            {opportunity.opportunity}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${getImpactColor(opportunity.potentialImpact)}`}
                          >
                            {opportunity.potentialImpact.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">
                          {opportunity.description}
                        </p>
                        <p className="text-xs text-purple-400">
                          Dificultad: {opportunity.implementationDifficulty}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Análisis de Compliance */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Shield className="h-5 w-5 text-yellow-400 mr-2" />
          Análisis de Compliance Regulatorio
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* SFDR Compliance */}
          <div className="space-y-4">
            <h5 className="text-md font-semibold text-white">
              SFDR Compliance
            </h5>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Article 6</span>
                <div className="flex items-center space-x-2">
                  {analysisData.complianceMetrics.sfdrCompliance.article6 ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  )}
                  <span
                    className={`text-sm ${analysisData.complianceMetrics.sfdrCompliance.article6 ? "text-green-400" : "text-red-400"}`}
                  >
                    {analysisData.complianceMetrics.sfdrCompliance.article6
                      ? "Compliant"
                      : "Non-Compliant"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Article 8</span>
                <div className="flex items-center space-x-2">
                  {analysisData.complianceMetrics.sfdrCompliance.article8 ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  )}
                  <span
                    className={`text-sm ${analysisData.complianceMetrics.sfdrCompliance.article8 ? "text-green-400" : "text-red-400"}`}
                  >
                    {analysisData.complianceMetrics.sfdrCompliance.article8
                      ? "Compliant"
                      : "Non-Compliant"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Article 9</span>
                <div className="flex items-center space-x-2">
                  {analysisData.complianceMetrics.sfdrCompliance.article9 ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-yellow-400" />
                  )}
                  <span
                    className={`text-sm ${analysisData.complianceMetrics.sfdrCompliance.article9 ? "text-green-400" : "text-yellow-400"}`}
                  >
                    {analysisData.complianceMetrics.sfdrCompliance.article9
                      ? "Compliant"
                      : "Partial"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* EU Taxonomy */}
          <div className="space-y-4">
            <h5 className="text-md font-semibold text-white">EU Taxonomy</h5>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Alignment</span>
                <span className="text-lg font-semibold text-blue-400">
                  {formatPercentage(
                    analysisData.complianceMetrics.taxonomyCompliance
                      .alignmentPercentage
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">DNSH</span>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span className="text-sm text-green-400">Compliant</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Safeguards</span>
                <div className="flex items-center space-x-2">
                  {analysisData.complianceMetrics.taxonomyCompliance
                    .minimumSafeguards ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  )}
                  <span
                    className={`text-sm ${analysisData.complianceMetrics.taxonomyCompliance.minimumSafeguards ? "text-green-400" : "text-red-400"}`}
                  >
                    {analysisData.complianceMetrics.taxonomyCompliance
                      .minimumSafeguards
                      ? "Met"
                      : "Not Met"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TCFD */}
          <div className="space-y-4">
            <h5 className="text-md font-semibold text-white">TCFD Alignment</h5>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Governance</span>
                <span className="text-sm text-green-400">
                  {formatPercentage(
                    analysisData.complianceMetrics.tcfdCompliance.governance
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Strategy</span>
                <span className="text-sm text-green-400">
                  {formatPercentage(
                    analysisData.complianceMetrics.tcfdCompliance.strategy
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Risk Management</span>
                <span className="text-sm text-yellow-400">
                  {formatPercentage(
                    analysisData.complianceMetrics.tcfdCompliance.riskManagement
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Metrics & Targets</span>
                <span className="text-sm text-green-400">
                  {formatPercentage(
                    analysisData.complianceMetrics.tcfdCompliance
                      .metricsAndTargets
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comparación con Benchmark */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Target className="h-5 w-5 text-blue-400 mr-2" />
          Comparación con Benchmark (
          {analysisData.benchmarkComparison.benchmarkName})
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">
                Rendimiento Portfolio
              </p>
              <p className="text-2xl font-bold text-green-400">
                {formatPercentage(
                  safeNumber(analysisData.benchmarkComparison.portfolioReturn) *
                    100
                )}
              </p>
              <p className="text-xs text-green-400">
                +
                {formatPercentage(
                  safeNumber(analysisData.benchmarkComparison.excessReturn) *
                    100
                )}{" "}
                vs benchmark
              </p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Volatilidad</p>
              <p className="text-2xl font-bold text-blue-400">
                {formatPercentage(
                  safeNumber(analysisData.riskAdjustedMetrics.volatility) * 100
                )}
              </p>
              <p className="text-xs text-blue-400">
                {safeNumber(analysisData.riskAdjustedMetrics.volatility) < 0.15
                  ? "Baja"
                  : "Moderada"}
              </p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Sharpe Ratio</p>
              <p className="text-2xl font-bold text-purple-400">
                {safeNumber(
                  analysisData.riskAdjustedMetrics.sharpeRatio
                ).toFixed(2)}
              </p>
              <p className="text-xs text-purple-400">
                {safeNumber(analysisData.riskAdjustedMetrics.sharpeRatio) > 1.0
                  ? "Superior"
                  : "Estándar"}
              </p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Tracking Error</p>
              <p className="text-2xl font-bold text-orange-400">
                {formatPercentage(
                  safeNumber(analysisData.riskAdjustedMetrics.trackingError) *
                    100
                )}
              </p>
              <p className="text-xs text-orange-400">
                {safeNumber(analysisData.riskAdjustedMetrics.trackingError) <
                0.05
                  ? "Bajo"
                  : "Aceptable"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Métricas de Impacto */}
      <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
        <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
          <Award className="h-5 w-5 text-emerald-400 mr-2" />
          Métricas de Impacto Sostenible
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Reducción CO₂</p>
              <p className="text-2xl font-bold text-green-400">
                {formatPercentage(
                  safeNumber(
                    analysisData.impactMetrics.carbonFootprintReduction
                  )
                )}
              </p>
              <p className="text-xs text-green-400">vs benchmark</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Energía Renovable</p>
              <p className="text-2xl font-bold text-blue-400">
                {formatCurrency(
                  safeNumber(
                    analysisData.impactMetrics.renewableEnergyInvestment
                  )
                )}
              </p>
              <p className="text-xs text-blue-400">Inversión total</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Turnover Sostenible</p>
              <p className="text-2xl font-bold text-emerald-400">
                {formatCurrency(
                  safeNumber(
                    analysisData.impactMetrics.totalSustainableTurnover
                  )
                )}
              </p>
              <p className="text-xs text-emerald-400">Total anual</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300 mb-1">Impacto Social</p>
              <p className="text-2xl font-bold text-purple-400">
                {formatPercentage(
                  safeNumber(analysisData.impactMetrics.socialImpactScore)
                )}
              </p>
              <p className="text-xs text-purple-400">Score general</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
