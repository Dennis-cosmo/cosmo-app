"use client";

import { motion } from "framer-motion";
import {
  Globe,
  TrendingUp,
  Target,
  Leaf,
  Activity,
  Zap,
  BarChart3,
  ExternalLink,
  Award,
  Calendar,
  MapPin,
  Building,
} from "lucide-react";
import { useState } from "react";

interface Benchmark {
  id: string;
  name: string;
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

interface BenchmarkCardProps {
  benchmark: Benchmark;
  index: number;
  onCompare: (benchmarkId: string) => void;
}

export default function BenchmarkCard({
  benchmark,
  index,
  onCompare,
}: BenchmarkCardProps) {
  const [hovered, setHovered] = useState(false);

  const getMetricColor = (
    value: number,
    type: "positive" | "negative" = "positive"
  ) => {
    if (type === "negative") {
      return value <= 20
        ? "text-green-400"
        : value <= 40
          ? "text-yellow-400"
          : "text-red-400";
    }
    return value >= 80
      ? "text-green-400"
      : value >= 60
        ? "text-yellow-400"
        : "text-red-400";
  };

  const getMetricIcon = (metricName: string) => {
    switch (metricName) {
      case "esgScore":
        return <Leaf className="h-4 w-4" />;
      case "taxonomyAlignment":
        return <Target className="h-4 w-4" />;
      case "sharpeRatio":
        return <TrendingUp className="h-4 w-4" />;
      case "totalReturn":
        return <BarChart3 className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    return value.toFixed(2);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group relative bg-gradient-to-br from-gray-900/50 to-gray-800/30 border border-gray-700/50 rounded-2xl p-6 hover:border-primary-green/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary-green/10"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-8 h-8 bg-primary-green/20 rounded-lg flex items-center justify-center">
              <Award className="h-4 w-4 text-primary-green" />
            </div>
            <h3 className="text-lg font-semibold text-white group-hover:text-primary-green transition-colors">
              {benchmark.name}
            </h3>
          </div>

          {benchmark.description && (
            <p className="text-sm text-gray-400 mb-3 line-clamp-2">
              {benchmark.description}
            </p>
          )}

          {/* Metadata */}
          <div className="flex flex-wrap gap-3 mb-4">
            {benchmark.metadata?.region && (
              <div className="flex items-center space-x-1 text-xs text-gray-400">
                <MapPin className="h-3 w-3" />
                <span>{benchmark.metadata.region}</span>
              </div>
            )}
            {benchmark.metadata?.sector && (
              <div className="flex items-center space-x-1 text-xs text-gray-400">
                <Building className="h-3 w-3" />
                <span>{benchmark.metadata.sector}</span>
              </div>
            )}
            {benchmark.lastUpdated && (
              <div className="flex items-center space-x-1 text-xs text-gray-400">
                <Calendar className="h-3 w-3" />
                <span>
                  Actualizado{" "}
                  {new Date(benchmark.lastUpdated).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {benchmark.source && (
          <div className="flex-shrink-0">
            <div className="bg-gray-700/50 px-2 py-1 rounded-lg">
              <span className="text-xs text-gray-300">{benchmark.source}</span>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getMetricIcon("esgScore")}
              <span className="text-sm text-gray-400">ESG Score</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.esgScore)}`}
            >
              {formatNumber(benchmark.metrics.esgScore)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getMetricIcon("taxonomyAlignment")}
              <span className="text-sm text-gray-400">Taxonomía</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.taxonomyAlignment)}`}
            >
              {formatPercentage(benchmark.metrics.taxonomyAlignment)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span className="text-sm text-gray-400">Volatilidad</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.volatility, "negative")}`}
            >
              {formatPercentage(benchmark.metrics.volatility)}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getMetricIcon("sharpeRatio")}
              <span className="text-sm text-gray-400">Sharpe</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.sharpeRatio)}`}
            >
              {formatNumber(benchmark.metrics.sharpeRatio)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {getMetricIcon("totalReturn")}
              <span className="text-sm text-gray-400">Retorno</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.totalReturn)}`}
            >
              {formatPercentage(benchmark.metrics.totalReturn)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span className="text-sm text-gray-400">Carbono</span>
            </div>
            <span
              className={`text-sm font-semibold ${getMetricColor(benchmark.metrics.carbonIntensity, "negative")}`}
            >
              {formatNumber(benchmark.metrics.carbonIntensity)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
        <div className="flex items-center space-x-4 text-xs text-gray-400">
          {benchmark.metadata?.companiesCount && (
            <span>{benchmark.metadata.companiesCount} empresas</span>
          )}
          {benchmark.metadata?.marketCap && (
            <span>MC: {benchmark.metadata.marketCap}</span>
          )}
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onCompare(benchmark.id)}
          className="flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
        >
          <BarChart3 className="h-4 w-4" />
          <span>Comparar</span>
        </motion.button>
      </div>

      {/* Hover Effect */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-gradient-to-br from-primary-green/5 to-transparent rounded-2xl pointer-events-none"
        />
      )}
    </motion.div>
  );
}
