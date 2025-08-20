"use client";

import { useState, useEffect } from "react";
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
} from "lucide-react";
import { useSession } from "next-auth/react";
import BenchmarkCard from "./BenchmarkCard";
import { AnimatePresence } from "framer-motion";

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

interface BenchmarksSectionProps {
  onCompareWithBenchmark?: (benchmarkId: string) => void;
}

export default function BenchmarksSection({
  onCompareWithBenchmark,
}: BenchmarksSectionProps) {
  const { data: session } = useSession();
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadBenchmarks = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/portfolios/benchmarks", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setBenchmarks(data.data || []);
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      } catch (err) {
        console.warn("Error loading benchmarks:", err);
        setError("No se pudieron cargar los benchmarks");
      } finally {
        setLoading(false);
      }
    };

    // Solo cargar si tenemos sesión y token
    if (session && session.accessToken) {
      loadBenchmarks();
    } else if (session === null) {
      // Si no hay sesión, mostrar lista vacía
      setBenchmarks([]);
      setLoading(false);
    }
    // Si session es undefined, significa que aún se está cargando
  }, [session]);

  const handleCompareWithBenchmark = (benchmarkId: string) => {
    if (onCompareWithBenchmark) {
      onCompareWithBenchmark(benchmarkId);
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
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Globe className="h-8 w-8 text-red-400" />
            </div>
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Error al cargar benchmarks
          </h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => {
              setLoading(true);
              setError(null);
              // El useEffect se encargará de recargar cuando cambie el estado
            }}
            className="bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
          >
            Reintentar
          </button>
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
                  No hay benchmarks disponibles
                </h3>
                <p className="text-gray-400 mb-6 max-w-md mx-auto">
                  Los benchmarks de referencia aparecerán aquí cuando estén
                  disponibles.
                </p>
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
