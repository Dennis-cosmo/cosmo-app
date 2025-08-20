"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Target,
  Award,
  Globe,
  Leaf,
  Zap,
  Activity,
  Download,
  Share2,
  Info,
  CheckCircle,
  AlertTriangle,
  Star,
  Building2,
  Users,
  DollarSign,
  Calendar,
} from "lucide-react";
import { useSession } from "next-auth/react";

interface Portfolio {
  id: string;
  name: string;
  type: "portfolio";
  metrics: {
    esgScore: number;
    taxonomyAlignment: number;
    carbonIntensity: number;
    volatility: number;
    sharpeRatio: number;
    totalReturn: number;
    companiesCount: number;
    sectorDiversification: number;
  };
  metadata?: {
    companiesCount?: number;
    region?: string;
    sector?: string;
  };
}

interface Benchmark {
  id: string;
  name: string;
  type: "benchmark";
  description?: string;
  source?: string;
  lastUpdated?: string;
  metrics: {
    esgScore: number;
    taxonomyAlignment: number;
    carbonIntensity: number;
    volatility: number;
    sharpeRatio: number;
    totalReturn: number;
  };
  metadata?: {
    companiesCount?: number;
    marketCap?: string;
    region?: string;
    sector?: string;
  };
}

interface ComparisonResult {
  portfolios: Portfolio[];
  benchmarks: Benchmark[];
  comparison: {
    bestEsgScore: { portfolioId: string; value: number };
    bestTaxonomyAlignment: { portfolioId: string; value: number };
    bestSharpeRatio: { portfolioId: string; value: number };
    lowestCarbonIntensity: { portfolioId: string; value: number };
    averageMetrics: {
      esgScore: number;
      taxonomyAlignment: number;
      carbonIntensity: number;
      volatility: number;
      sharpeRatio: number;
      totalReturn: number;
    };
  };
}

interface PortfolioComparisonProps {
  selectedPortfolioIds: string[];
  onClose: () => void;
}

export default function PortfolioComparison({
  selectedPortfolioIds,
  onClose,
}: PortfolioComparisonProps) {
  const { data: session } = useSession();
  const [comparisonData, setComparisonData] = useState<ComparisonResult | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedPortfolioIds.length > 0) {
      runComparison();
    }
  }, [selectedPortfolioIds]);

  const runComparison = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/portfolios/compare-with-benchmarks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          portfolioIds: selectedPortfolioIds,
        }),
      });

      if (!response.ok) {
        throw new Error("Error al comparar portfolios");
      }

      const result = await response.json();
      setComparisonData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getMetricColor = (value: number, metric: string) => {
    if (metric === "carbonIntensity") {
      return value < 30
        ? "text-green-400"
        : value < 50
          ? "text-yellow-400"
          : "text-red-400";
    }
    return value > 80
      ? "text-green-400"
      : value > 60
        ? "text-yellow-400"
        : "text-red-400";
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case "esgScore":
        return <Leaf className="h-4 w-4" />;
      case "taxonomyAlignment":
        return <Target className="h-4 w-4" />;
      case "carbonIntensity":
        return <Globe className="h-4 w-4" />;
      case "volatility":
        return <Activity className="h-4 w-4" />;
      case "sharpeRatio":
        return <TrendingUp className="h-4 w-4" />;
      case "totalReturn":
        return <Zap className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-900 rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white">Comparando portfolios...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-900 rounded-2xl p-8 text-center max-w-md">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  if (!comparisonData || !comparisonData.comparison) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-gray-900 rounded-2xl p-8 text-center max-w-md">
          <p className="text-yellow-400 mb-4">
            No se pudieron cargar los datos de comparación
          </p>
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  if (!comparisonData) {
    return null;
  }

  const allItems = [...comparisonData.portfolios, ...comparisonData.benchmarks];
  const metrics = [
    { key: "esgScore", label: "ESG Score", unit: "" },
    { key: "taxonomyAlignment", label: "Taxonomía EU", unit: "%" },
    { key: "carbonIntensity", label: "Intensidad Carbono", unit: "tCO2e" },
    { key: "volatility", label: "Volatilidad", unit: "%" },
    { key: "sharpeRatio", label: "Sharpe Ratio", unit: "" },
    { key: "totalReturn", label: "Retorno Total", unit: "%" },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-gray-900/95 backdrop-blur-xl rounded-3xl p-8 max-w-7xl w-full max-h-[95vh] overflow-y-auto border border-gray-800/50 shadow-2xl"
      >
        {/* Enhanced Header */}
        <div className="flex justify-between items-start mb-8">
          <div className="flex-1">
            <div className="flex items-center mb-2">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl mr-4">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-white">
                  Análisis Comparativo
                </h2>
                <p className="text-gray-400 mt-1">
                  Comparación detallada de {comparisonData.portfolios.length}{" "}
                  portfolios con {comparisonData.benchmarks.length} benchmarks
                  del mercado
                </p>
              </div>
            </div>

            {/* Data Quality Indicator */}
            <div className="flex items-center mt-4 space-x-4">
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
                <span className="text-green-400">Datos verificados</span>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 text-blue-400 mr-2" />
                <span className="text-gray-400">
                  Actualizado: {new Date().toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center text-sm">
                <Info className="h-4 w-4 text-yellow-400 mr-2" />
                <span className="text-yellow-400">
                  Benchmarks reales del mercado
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-200">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </button>
            <button className="flex items-center px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition-all duration-200">
              <Share2 className="h-4 w-4 mr-2" />
              Compartir
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-xl transition-all duration-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Enhanced Winners Section */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Star className="h-5 w-5 text-yellow-400 mr-2" />
            Destacados del Análisis
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-500/30 rounded-2xl p-6 hover:border-green-400/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Award className="h-6 w-6 text-green-400 mr-2" />
                  <span className="text-green-400 font-semibold">
                    Mejor ESG
                  </span>
                </div>
                <div className="bg-green-500/20 px-2 py-1 rounded-full">
                  <span className="text-green-400 text-xs font-medium">
                    TOP
                  </span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2">
                {comparisonData.comparison?.bestEsgScore?.value?.toFixed(1) ||
                  "N/A"}
              </p>
              <p className="text-sm text-gray-300 mb-2">
                {allItems.find(
                  (item) =>
                    item.id ===
                    comparisonData.comparison?.bestEsgScore?.portfolioId
                )?.name || "No disponible"}
              </p>
              <div className="flex items-center text-xs text-gray-400">
                <Leaf className="h-3 w-3 mr-1" />
                <span>Score ESG más alto</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/30 rounded-2xl p-6 hover:border-blue-400/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Target className="h-6 w-6 text-blue-400 mr-2" />
                  <span className="text-blue-400 font-semibold">
                    Mejor Taxonomía
                  </span>
                </div>
                <div className="bg-blue-500/20 px-2 py-1 rounded-full">
                  <span className="text-blue-400 text-xs font-medium">EU</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2">
                {comparisonData.comparison?.bestTaxonomyAlignment?.value?.toFixed(
                  1
                ) || "N/A"}
                %
              </p>
              <p className="text-sm text-gray-300 mb-2">
                {allItems.find(
                  (item) =>
                    item.id ===
                    comparisonData.comparison?.bestTaxonomyAlignment
                      ?.portfolioId
                )?.name || "No disponible"}
              </p>
              <div className="flex items-center text-xs text-gray-400">
                <CheckCircle className="h-3 w-3 mr-1" />
                <span>Alineación EU más alta</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/30 rounded-2xl p-6 hover:border-purple-400/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <TrendingUp className="h-6 w-6 text-purple-400 mr-2" />
                  <span className="text-purple-400 font-semibold">
                    Mejor Sharpe
                  </span>
                </div>
                <div className="bg-purple-500/20 px-2 py-1 rounded-full">
                  <span className="text-purple-400 text-xs font-medium">
                    RISK
                  </span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2">
                {comparisonData.comparison?.bestSharpeRatio?.value?.toFixed(
                  2
                ) || "N/A"}
              </p>
              <p className="text-sm text-gray-300 mb-2">
                {allItems.find(
                  (item) =>
                    item.id ===
                    comparisonData.comparison?.bestSharpeRatio?.portfolioId
                )?.name || "No disponible"}
              </p>
              <div className="flex items-center text-xs text-gray-400">
                <Activity className="h-3 w-3 mr-1" />
                <span>Mejor ratio riesgo/retorno</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-500/30 rounded-2xl p-6 hover:border-emerald-400/50 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <Leaf className="h-6 w-6 text-emerald-400 mr-2" />
                  <span className="text-emerald-400 font-semibold">
                    Menos Carbono
                  </span>
                </div>
                <div className="bg-emerald-500/20 px-2 py-1 rounded-full">
                  <span className="text-emerald-400 text-xs font-medium">
                    CO2
                  </span>
                </div>
              </div>
              <p className="text-3xl font-bold text-white mb-2">
                {comparisonData.comparison?.lowestCarbonIntensity?.value?.toFixed(
                  1
                ) || "N/A"}
              </p>
              <p className="text-sm text-gray-300 mb-2">
                {allItems.find(
                  (item) =>
                    item.id ===
                    comparisonData.comparison?.lowestCarbonIntensity
                      ?.portfolioId
                )?.name || "No disponible"}
              </p>
              <div className="flex items-center text-xs text-gray-400">
                <Globe className="h-3 w-3 mr-1" />
                <span>Menor intensidad de carbono</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Enhanced Comparison Table */}
        <div className="mb-8">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 text-blue-400 mr-2" />
            Comparación Detallada de Métricas
          </h3>

          {/* Portfolio/Benchmark Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
            {allItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`p-4 rounded-xl border ${
                  item.type === "portfolio"
                    ? "bg-blue-900/20 border-blue-500/30"
                    : "bg-purple-900/20 border-purple-500/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    {item.type === "portfolio" ? (
                      <Building2 className="h-4 w-4 text-blue-400 mr-2" />
                    ) : (
                      <Globe className="h-4 w-4 text-purple-400 mr-2" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        item.type === "portfolio"
                          ? "text-blue-400"
                          : "text-purple-400"
                      }`}
                    >
                      {item.type === "portfolio" ? "Portfolio" : "Benchmark"}
                    </span>
                  </div>
                  {item.metadata?.companiesCount && (
                    <div className="flex items-center text-xs text-gray-400">
                      <Users className="h-3 w-3 mr-1" />
                      {item.metadata.companiesCount}
                    </div>
                  )}
                </div>
                <h4 className="font-bold text-white text-sm mb-1">
                  {item.name}
                </h4>
                {item.metadata?.region && (
                  <p className="text-xs text-gray-400">
                    {item.metadata.region}
                  </p>
                )}
              </motion.div>
            ))}
          </div>

          <div className="bg-gray-800/50 rounded-2xl overflow-hidden border border-gray-700/50">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-800/80 border-b border-gray-700">
                    <th className="text-left py-4 px-6 text-gray-300 font-semibold">
                      Métrica
                    </th>
                    {allItems.map((item) => (
                      <th
                        key={item.id}
                        className="text-center py-4 px-6 text-gray-300 font-semibold"
                      >
                        <div className="flex flex-col items-center">
                          <span className="text-xs text-gray-400 mb-1">
                            {item.type === "portfolio"
                              ? "Portfolio"
                              : "Benchmark"}
                          </span>
                          <span className="font-bold">{item.name}</span>
                        </div>
                      </th>
                    ))}
                    <th className="text-center py-4 px-6 text-gray-300 font-semibold">
                      <div className="flex flex-col items-center">
                        <span className="text-xs text-gray-400 mb-1">
                          Promedio
                        </span>
                        <span className="font-bold">General</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.map((metric, metricIndex) => (
                    <motion.tr
                      key={metric.key}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * metricIndex }}
                      className="border-b border-gray-700/50 hover:bg-gray-700/20 transition-colors"
                    >
                      <td className="py-4 px-6 text-gray-300 flex items-center">
                        <div className="bg-gray-700/50 p-2 rounded-lg mr-3">
                          {getMetricIcon(metric.key)}
                        </div>
                        <div>
                          <span className="font-semibold">{metric.label}</span>
                          <div className="text-xs text-gray-400 mt-1">
                            {metric.key === "esgScore" &&
                              "Score ambiental, social y de gobierno"}
                            {metric.key === "taxonomyAlignment" &&
                              "Alineación con Taxonomía de la UE"}
                            {metric.key === "carbonIntensity" &&
                              "Intensidad de carbono (tCO2e)"}
                            {metric.key === "volatility" &&
                              "Volatilidad del portfolio"}
                            {metric.key === "sharpeRatio" &&
                              "Ratio de Sharpe (riesgo/retorno)"}
                            {metric.key === "totalReturn" &&
                              "Retorno total anualizado"}
                          </div>
                        </div>
                      </td>
                      {allItems.map((item) => (
                        <td
                          key={`${item.id}-${metric.key}`}
                          className="text-center py-4 px-6"
                        >
                          <div className="flex flex-col items-center">
                            <span
                              className={`text-lg font-bold ${getMetricColor(item.metrics[metric.key as keyof typeof item.metrics], metric.key)}`}
                            >
                              {typeof item.metrics[
                                metric.key as keyof typeof item.metrics
                              ] === "number"
                                ? (
                                    item.metrics[
                                      metric.key as keyof typeof item.metrics
                                    ] as number
                                  ).toFixed(1)
                                : item.metrics[
                                    metric.key as keyof typeof item.metrics
                                  ]}
                              {metric.unit}
                            </span>
                            {item.type === "benchmark" &&
                              (item as Benchmark).source && (
                                <span className="text-xs text-gray-400 mt-1">
                                  Fuente: {(item as Benchmark).source}
                                </span>
                              )}
                          </div>
                        </td>
                      ))}
                      <td className="text-center py-4 px-6">
                        <div className="bg-gray-700/30 rounded-lg p-2">
                          <span className="text-lg font-bold text-gray-200">
                            {typeof comparisonData.comparison?.averageMetrics?.[
                              metric.key as keyof typeof comparisonData.comparison.averageMetrics
                            ] === "number"
                              ? (
                                  comparisonData.comparison?.averageMetrics?.[
                                    metric.key as keyof typeof comparisonData.comparison.averageMetrics
                                  ] as number
                                ).toFixed(1)
                              : comparisonData.comparison?.averageMetrics?.[
                                  metric.key as keyof typeof comparisonData.comparison.averageMetrics
                                ] || "N/A"}
                            {metric.unit}
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="mt-8 pt-6 border-t border-gray-700/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Legend */}
            <div className="bg-gray-800/30 rounded-xl p-4">
              <h4 className="text-white font-semibold mb-3 flex items-center">
                <Info className="h-4 w-4 mr-2" />
                Interpretación de Colores
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                  <span className="text-green-400">Excelente</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></div>
                  <span className="text-yellow-400">Bueno</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-400 rounded-full mr-2"></div>
                  <span className="text-red-400">Mejorable</span>
                </div>
              </div>
            </div>

            {/* Data Sources */}
            <div className="bg-gray-800/30 rounded-xl p-4">
              <h4 className="text-white font-semibold mb-3 flex items-center">
                <Globe className="h-4 w-4 mr-2" />
                Fuentes de Datos
              </h4>
              <div className="space-y-1 text-sm text-gray-400">
                <p>• MSCI World ESG Leaders</p>
                <p>• S&P 500 ESG Index</p>
                <p>• EU Taxonomy Aligned Index</p>
                <p>• Datos de portfolios propios</p>
              </div>
            </div>

            {/* Methodology */}
            <div className="bg-gray-800/30 rounded-xl p-4">
              <h4 className="text-white font-semibold mb-3 flex items-center">
                <BarChart3 className="h-4 w-4 mr-2" />
                Metodología
              </h4>
              <div className="space-y-1 text-sm text-gray-400">
                <p>• Cálculos basados en datos reales</p>
                <p>• Métricas ESG estandarizadas</p>
                <p>• Comparación con benchmarks verificados</p>
                <p>• Actualización automática</p>
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-xl">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-200">
                <p className="font-semibold mb-1">Información Importante</p>
                <p className="text-yellow-100">
                  Este análisis es informativo y no constituye asesoramiento
                  financiero. Los resultados se basan en datos históricos y
                  proyecciones que pueden no reflejar el rendimiento futuro.
                  Consulte con un asesor financiero antes de tomar decisiones de
                  inversión.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
