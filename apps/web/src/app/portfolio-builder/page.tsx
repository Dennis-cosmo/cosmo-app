"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Plus,
  BarChart3,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Zap,
  Scale,
  PieChart,
  Filter,
  Trash2,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import PortfolioCard from "../../components/portfolio-builder/PortfolioCard";
import PortfolioComparison from "../../components/portfolio-builder/PortfolioComparison";
import BenchmarksSection from "../../components/portfolio-builder/BenchmarksSection";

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

// Datos mock de respaldo (solo si no hay datos reales)
const fallbackPortfolios: Portfolio[] = [
  {
    id: "1",
    name: "Clean Energy Portfolio",
    description:
      "Portfolio enfocado en empresas de energía renovable y eficiencia energética",
    visibility: "private",
    createdAt: "2024-01-15T00:00:00Z",
    updatedAt: "2024-01-20T00:00:00Z",
    portfolioCompanies: [],
    portfolioKPIs: [],
  },
  {
    id: "2",
    name: "Sustainable Infrastructure Fund",
    description:
      "Inversiones en infraestructura sostenible y proyectos de impacto ambiental",
    visibility: "public",
    createdAt: "2024-01-10T00:00:00Z",
    updatedAt: "2024-01-18T00:00:00Z",
    portfolioCompanies: [],
    portfolioKPIs: [],
  },
];

const getFeatures = (t: any) => [
  {
    icon: Filter,
    title: t("portfolio_builder.features.advanced_filters"),
    description: t("portfolio_builder.features.advanced_filters_description"),
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
    borderColor: "border-blue-400/20",
  },
  {
    icon: BarChart3,
    title: t("portfolio_builder.features.automatic_kpis"),
    description: t("portfolio_builder.features.automatic_kpis_description"),
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    borderColor: "border-emerald-400/20",
  },
  {
    icon: Scale,
    title: t("portfolio_builder.features.weight_assignment"),
    description: t("portfolio_builder.features.weight_assignment_description"),
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
    borderColor: "border-purple-400/20",
  },
  {
    icon: TrendingUp,
    title: t("portfolio_builder.features.portfolio_comparison"),
    description: t(
      "portfolio_builder.features.portfolio_comparison_description"
    ),
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
    borderColor: "border-orange-400/20",
  },
  {
    icon: Zap,
    title: t("portfolio_builder.features.automated_contact"),
    description: t("portfolio_builder.features.automated_contact_description"),
    color: "text-yellow-400",
    bgColor: "bg-yellow-400/10",
    borderColor: "border-yellow-400/20",
  },
  {
    icon: PieChart,
    title: t("portfolio_builder.features.sector_diversification"),
    description: t(
      "portfolio_builder.features.sector_diversification_description"
    ),
    color: "text-pink-400",
    bgColor: "bg-pink-400/10",
    borderColor: "border-pink-400/20",
  },
];

export default function PortfolioBuilderPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();

  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredPortfolio, setHoveredPortfolio] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [portfolioToDelete, setPortfolioToDelete] = useState<Portfolio | null>(
    null
  );
  const [deletingPortfolio, setDeletingPortfolio] = useState(false);
  const [selectedPortfolios, setSelectedPortfolios] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);

  // Cargar datos reales cuando esté disponible
  useEffect(() => {
    const loadPortfolios = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/portfolios", {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });
        if (response.ok) {
          const data: Portfolio[] = await response.json();
          setPortfolios(data);
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      } catch (err) {
        console.error("Error loading portfolios:", err);
        setError("Failed to load portfolios. Please try again later.");
        // Mantener datos mock si hay error
        setPortfolios(fallbackPortfolios);
      } finally {
        setLoading(false);
      }
    };

    // Solo cargar si tenemos sesión y token
    if (session && session.accessToken) {
      loadPortfolios();
    } else if (session === null) {
      // Si no hay sesión, usar datos mock
      setPortfolios(fallbackPortfolios);
      setLoading(false);
    }
    // Si session es undefined, significa que aún se está cargando
  }, [session]);

  const handleDeletePortfolio = async (portfolio: Portfolio) => {
    setPortfolioToDelete(portfolio);
    setShowDeleteModal(true);
  };

  const confirmDeletePortfolio = async () => {
    if (!portfolioToDelete) return;

    setDeletingPortfolio(true);
    try {
      const response = await fetch(`/api/portfolios/${portfolioToDelete.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Error al eliminar el portfolio");
      }

      // Actualizar la lista de portfolios
      setPortfolios(portfolios.filter((p) => p.id !== portfolioToDelete.id));
      setShowDeleteModal(false);
      setPortfolioToDelete(null);
    } catch (error) {
      console.error("Error deleting portfolio:", error);
      alert("Error al eliminar el portfolio");
    } finally {
      setDeletingPortfolio(false);
    }
  };

  const handlePortfolioSelection = (portfolioId: string) => {
    setSelectedPortfolios((prev) =>
      prev.includes(portfolioId)
        ? prev.filter((id) => id !== portfolioId)
        : [...prev, portfolioId]
    );
  };

  const handleComparePortfolios = () => {
    if (selectedPortfolios.length >= 2) {
      setShowComparison(true);
    } else {
      alert("Selecciona al menos 2 portfolios para comparar");
    }
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    if (selectionMode) {
      setSelectedPortfolios([]);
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
            Cargando portfolios...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  if (error) {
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
            {error}
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green/5 via-transparent to-primary-green/5"></div>
        <div className="relative bg-gradient-to-r from-gray-950/95 via-gray-900/95 to-gray-950/95 backdrop-blur-sm border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center space-x-3 bg-gradient-to-r from-primary-green/20 to-primary-green/10 border border-primary-green/30 rounded-full px-6 py-3 mb-8"
              >
                <Sparkles className="h-5 w-5 text-primary-green" />
                <span className="text-primary-green font-medium">
                  {t("portfolio_builder.title")}
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl md:text-6xl font-bold mb-6"
              >
                <span className="bg-gradient-to-r from-primary-green via-primary-green-light to-primary-green bg-clip-text text-transparent">
                  {t("portfolio_builder.create_portfolio")}
                </span>
                <br />
                <span className="text-white">
                  {t("portfolio_builder.description")}
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto"
              >
                {t("portfolio_builder.create_description")}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push("/portfolio-builder/select")}
                  className="flex items-center justify-center space-x-3 bg-gradient-to-r from-primary-green to-primary-green-dark hover:from-primary-green-dark hover:to-primary-green text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-green/25"
                >
                  <Plus className="h-5 w-5" />
                  <span>{t("portfolio_builder.create_portfolio")}</span>
                  <ArrowRight className="h-5 w-5" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center justify-center space-x-3 bg-gray-800/50 hover:bg-gray-800/70 border border-border-subtle text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200"
                >
                  <BarChart3 className="h-5 w-5" />
                  <span>Ver Tutorial</span>
                </motion.button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Portfolios Existentes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-16"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">
                {t("portfolio_builder.my_portfolios")}
                {selectionMode && (
                  <span className="ml-3 text-sm bg-blue-600 text-white px-3 py-1 rounded-full">
                    Modo Selección
                  </span>
                )}
              </h2>
              <p className="text-gray-400">
                {selectionMode
                  ? "Selecciona los portfolios que quieres comparar"
                  : t("portfolio_builder.my_portfolios_description")}
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleSelectionMode}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  selectionMode
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-700 hover:bg-gray-600 text-gray-300"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span>
                  {selectionMode ? "Cancelar Selección" : "Comparar Portfolios"}
                </span>
              </motion.button>

              {selectionMode && selectedPortfolios.length >= 2 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleComparePortfolios}
                  className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Comparar ({selectedPortfolios.length})</span>
                </motion.button>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push("/portfolio-builder/select")}
                className="flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>{t("portfolio_builder.new_portfolio")}</span>
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {portfolios.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="col-span-full"
                >
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-800/50 rounded-full flex items-center justify-center">
                      <PieChart className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      No tienes portfolios aún
                    </h3>
                    <p className="text-gray-400 mb-6 max-w-md mx-auto">
                      Crea tu primer portfolio de inversión sostenible y
                      comienza a construir tu estrategia ESG.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => router.push("/portfolio-builder/select")}
                      className="inline-flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Crear mi primer portfolio</span>
                    </motion.button>
                  </div>
                </motion.div>
              ) : (
                portfolios.map((portfolio, index) => (
                  <PortfolioCard
                    key={portfolio.id}
                    portfolio={portfolio}
                    index={index}
                    onDelete={handleDeletePortfolio}
                    isSelected={selectedPortfolios.includes(portfolio.id)}
                    onSelect={() => handlePortfolioSelection(portfolio.id)}
                    showSelection={selectionMode}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Benchmarks Section */}
        <BenchmarksSection
          onCompareWithBenchmark={(benchmarkId) => {
            // Aquí podrías implementar la lógica para comparar con benchmarks
            console.log("Comparar con benchmark:", benchmarkId);
          }}
        />

        {/* Características Principales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-16"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              {t("portfolio_builder.features.title")}
            </h2>
            <p className="text-gray-400">
              {t("portfolio_builder.features.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getFeatures(t).map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative p-6 rounded-2xl border ${feature.borderColor} ${feature.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-300`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-3 rounded-xl ${feature.bgColor} ${feature.borderColor} border`}
                  >
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-400">
                      {feature.description}
                    </p>
                  </div>
                </div>

                {/* Efecto de brillo en hover */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Final */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-12 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.1 }}
              className="w-20 h-20 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Sparkles className="h-10 w-10 text-white" />
            </motion.div>

            <h3 className="text-2xl font-bold text-white mb-4">
              {t("portfolio_builder.cta.title")}
            </h3>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              {t("portfolio_builder.cta.subtitle")}
            </p>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/portfolio-builder/select")}
              className="flex items-center justify-center space-x-3 bg-gradient-to-r from-primary-green to-primary-green-dark hover:from-primary-green-dark hover:to-primary-green text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-green/25 mx-auto"
            >
              <Plus className="h-5 w-5" />
              <span>{t("portfolio_builder.cta.button")}</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Modal de Confirmación de Eliminación */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full"
          >
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-red-500/20 rounded-full flex items-center justify-center">
                <Trash2 className="h-8 w-8 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Eliminar Portfolio
              </h3>
              <p className="text-gray-400 mb-6">
                ¿Estás seguro de que quieres eliminar el portfolio{" "}
                <span className="text-white font-medium">
                  "{portfolioToDelete?.name}"
                </span>
                ? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setPortfolioToDelete(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  disabled={deletingPortfolio}
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDeletePortfolio}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors disabled:opacity-50"
                  disabled={deletingPortfolio}
                >
                  {deletingPortfolio ? "Eliminando..." : "Eliminar"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Modal de Comparación */}
      {showComparison && (
        <PortfolioComparison
          selectedPortfolioIds={selectedPortfolios}
          onClose={() => {
            setShowComparison(false);
            setSelectedPortfolios([]);
          }}
        />
      )}
    </div>
  );
}
