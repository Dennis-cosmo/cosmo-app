"use client";

import { useState } from "react";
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
  Sparkles,
  Info,
  Shield,
  Award,
  Search,
  Filter,
  Clock,
} from "lucide-react";
import BenchmarkCard from "./BenchmarkCard";
import { AnimatePresence } from "framer-motion";
import {
  useBenchmarks,
  BenchmarkData,
  BenchmarkSearchResult,
} from "../../hooks/useBenchmarks";
import BenchmarkSearch from "./BenchmarkSearch";

interface BenchmarksSectionProps {
  onCompareWithBenchmark?: (benchmarkId: string) => void;
}

export default function BenchmarksSection({
  onCompareWithBenchmark,
}: BenchmarksSectionProps) {
  const {
    benchmarks,
    searchResults,
    loading,
    error,
    loadPopularBenchmarks,
    loadESGBenchmarks,
    searchBenchmarks,
    getBenchmarkData,
    clearError,
  } = useBenchmarks();

  const [selectedBenchmark, setSelectedBenchmark] =
    useState<BenchmarkData | null>(null);

  const handleCompareWithBenchmark = (benchmarkId: string) => {
    if (onCompareWithBenchmark) {
      onCompareWithBenchmark(benchmarkId);
    }
  };

  const handleSelectBenchmark = async (benchmark: BenchmarkSearchResult) => {
    try {
      const benchmarkData = await getBenchmarkData(benchmark.symbol);
      if (benchmarkData) {
        setSelectedBenchmark(benchmarkData);
      }
    } catch (error) {
      console.error("Error obteniendo datos del benchmark:", error);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-16"
      >
        <div className="text-center py-12">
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
            Cargando benchmarks...
          </motion.p>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-16"
      >
        <div className="text-center py-12">
          <div className="relative">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
                error?.includes("Rate limit")
                  ? "bg-orange-500/20"
                  : "bg-red-500/20"
              }`}
            >
              {error?.includes("Rate limit") ? (
                <Clock className="h-8 w-8 text-orange-400" />
              ) : (
                <Globe className="h-8 w-8 text-red-400" />
              )}
            </div>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            {error?.includes("Rate limit")
              ? "Rate Limit Alcanzado"
              : "Error al cargar benchmarks"}
          </h3>
          <p className="text-gray-400 mb-4">{error}</p>
          {!error?.includes("Rate limit") && (
            <button
              onClick={() => {
                clearError();
                loadPopularBenchmarks();
              }}
              className="bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
            >
              Reintentar
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="mb-16"
    >
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
              className="inline-flex items-center space-x-3 bg-gradient-to-r from-primary-green/20 to-primary-green/10 border border-primary-green/30 rounded-full px-6 py-3 mb-4"
            >
              <Award className="h-5 w-5 text-primary-green" />
              <span className="text-primary-green font-medium">
                Benchmarks de Referencia
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-3xl font-bold text-white mb-2"
            >
              Compara con Estándares ESG
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="text-gray-400"
            >
              Analiza el rendimiento de tus portfolios contra benchmarks
              internacionales de sostenibilidad
            </motion.p>
          </div>
        </div>

        {/* Search and Filter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="mb-6"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            <div className="flex-1">
              <BenchmarkSearch
                onSearch={searchBenchmarks}
                searchResults={searchResults}
                loading={loading}
                onSelectBenchmark={handleSelectBenchmark}
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={loadPopularBenchmarks}
                disabled={loading}
                className="px-4 py-3 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-600 text-white rounded-xl font-medium transition-all duration-200 flex items-center space-x-2"
              >
                <TrendingUp className="h-4 w-4" />
                <span>Populares</span>
              </button>
              <button
                onClick={loadESGBenchmarks}
                disabled={loading}
                className="px-4 py-3 bg-primary-green hover:bg-primary-green-dark disabled:bg-gray-600 text-white rounded-xl font-medium transition-all duration-200 flex items-center space-x-2"
              >
                <Leaf className="h-4 w-4" />
                <span>ESG</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Benchmarks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {benchmarks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="col-span-full"
            >
              <div className="text-center py-16">
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-800/50 rounded-full flex items-center justify-center">
                  <Award className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {error
                    ? "Error al cargar benchmarks"
                    : "No hay benchmarks disponibles"}
                </h3>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                  {error
                    ? "Hubo un problema al cargar los benchmarks. Intenta de nuevo más tarde."
                    : "Los benchmarks de referencia aparecerán aquí cuando estén disponibles."}
                </p>
                {error && (
                  <button
                    onClick={() => {
                      clearError();
                      loadPopularBenchmarks();
                    }}
                    className="bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            benchmarks.map((benchmark, index) => (
              <BenchmarkCard
                key={benchmark.id}
                benchmark={benchmark}
                index={index}
                onCompare={handleCompareWithBenchmark}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Info Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="mt-12 bg-gradient-to-r from-gray-800/30 to-gray-700/30 border border-gray-600/30 rounded-2xl p-6"
      >
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
              <Info className="h-6 w-6 text-blue-400" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              ¿Qué son los Benchmarks ESG?
            </h3>
            <p className="text-gray-400 mb-4">
              Los benchmarks ESG son índices de referencia que miden el
              rendimiento de inversiones sostenibles. Incluyen criterios
              ambientales, sociales y de gobernanza para evaluar la
              sostenibilidad de las empresas.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Leaf className="h-4 w-4 text-green-400" />
                <span className="text-sm text-gray-300">
                  Criterios Ambientales
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-gray-300">
                  Criterios Sociales
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-purple-400" />
                <span className="text-sm text-gray-300">
                  Criterios de Gobernanza
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
