"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Users,
  MapPin,
  Briefcase,
  Target,
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart,
  LineChart,
  Settings,
  Eye,
  EyeOff,
  Lock,
  Globe,
  Edit3,
  Save,
  Download,
  Share2,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  Info,
  Sparkles,
  Coins,
  Factory,
  Activity,
  Scale,
  Leaf,
  Award,
  Star,
  Calendar,
  Clock,
  Filter,
  Search,
  Trash2,
  Plus,
  Minus,
  Percent,
  DollarSign,
  Euro,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RefreshCw,
  RotateCcw,
  Maximize2,
  Minimize2,
  Copy,
  ExternalLink,
  FileText,
  Database,
  Shield,
  Zap,
  Globe2,
  Layers,
  Grid,
  List,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";

// Mock data mejorado basado en las entidades
const mockSelectedCompanies = [
  {
    id: "1",
    companyName: "EcoTech Solutions",
    industry: "Clean Energy",
    country: "Germany",
    overallSustainabilityScore: 88,
    taxonomyAlignmentPercentage: 85,
    totalGreenInvestment: 2500000,
    annualRevenue: 5000000,
    sustainabilityMaturityLevel: "advanced",
    fundingStage: "Series A",
    description:
      "Líder en soluciones de energía renovable y eficiencia energética",
    weight: 25,
    notes: "Empresa líder en tecnología solar",
  },
  {
    id: "2",
    companyName: "Nordic Wind Power",
    industry: "Clean Energy",
    country: "Denmark",
    overallSustainabilityScore: 93,
    taxonomyAlignmentPercentage: 91,
    totalGreenInvestment: 4500000,
    annualRevenue: 8500000,
    sustainabilityMaturityLevel: "leader",
    fundingStage: "Series C",
    description: "Parques eólicos offshore y energía marina",
    weight: 30,
    notes: "Excelente track record en energía eólica",
  },
  {
    id: "3",
    companyName: "Smart Grid Systems",
    industry: "Clean Energy",
    country: "Netherlands",
    overallSustainabilityScore: 86,
    taxonomyAlignmentPercentage: 88,
    totalGreenInvestment: 3200000,
    annualRevenue: 6800000,
    sustainabilityMaturityLevel: "advanced",
    fundingStage: "Series A",
    description: "Redes inteligentes y almacenamiento de energía",
    weight: 20,
    notes: "Tecnología innovadora en smart grids",
  },
  {
    id: "4",
    companyName: "Green Transport Ltd",
    industry: "Transportation",
    country: "France",
    overallSustainabilityScore: 82,
    taxonomyAlignmentPercentage: 78,
    totalGreenInvestment: 1800000,
    annualRevenue: 3200000,
    sustainabilityMaturityLevel: "intermediate",
    fundingStage: "Seed",
    description: "Movilidad sostenible y transporte eléctrico",
    weight: 15,
    notes: "Potencial en movilidad urbana",
  },
  {
    id: "5",
    companyName: "Circular Materials SA",
    industry: "Recycling",
    country: "Spain",
    overallSustainabilityScore: 79,
    taxonomyAlignmentPercentage: 76,
    totalGreenInvestment: 950000,
    annualRevenue: 2100000,
    sustainabilityMaturityLevel: "intermediate",
    fundingStage: "Seed",
    description: "Economía circular y reciclaje avanzado",
    weight: 10,
    notes: "Enfoque innovador en economía circular",
  },
];

// KPIs calculados basados en las entidades
const mockPortfolioKPIs = {
  taxonomyAlignment: 85.2,
  sustainableTurnover: 18750000,
  sustainableCapex: 3750000,
  sustainableOpex: 6250000,
  portfolioEsgScore: 87.3,
  sectorDiversification: 0.28,
  totalWeight: 100,
  totalCompanies: 5,
  totalInvestment: 12950000,
  avgSustainabilityScore: 85.6,
  avgTaxonomyAlignment: 83.6,
};

function PortfolioConfigureContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { t } = useTranslation();

  const [selectedCompanies, setSelectedCompanies] = useState(
    mockSelectedCompanies
  );
  const [portfolioKPIs, setPortfolioKPIs] = useState(mockPortfolioKPIs);
  const [activeTab, setActiveTab] = useState("overview");
  const [portfolioName, setPortfolioName] = useState("Clean Energy Portfolio");
  const [portfolioDescription, setPortfolioDescription] = useState(
    "Portfolio enfocado en empresas de energía renovable y eficiencia energética"
  );
  const [portfolioVisibility, setPortfolioVisibility] = useState("private");
  const [loading, setLoading] = useState(false);
  const [editingWeight, setEditingWeight] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState("");

  // Cargar datos del localStorage o API
  useEffect(() => {
    const loadPortfolioData = () => {
      try {
        const savedCompanies = localStorage.getItem("selectedCompanies");
        if (savedCompanies) {
          const companies = JSON.parse(savedCompanies);
          setSelectedCompanies(companies);
          // Recalcular KPIs basado en las empresas
          calculatePortfolioKPIs(companies);
        }
      } catch (error) {
        console.error("Error loading portfolio data:", error);
      }
    };

    loadPortfolioData();
  }, []);

  const calculatePortfolioKPIs = (companies: any[]) => {
    if (companies.length === 0) return;

    const totalWeight = companies.reduce((sum, c) => sum + (c.weight || 0), 0);
    const avgSustainabilityScore =
      companies.reduce(
        (sum, c) => sum + (c.overallSustainabilityScore || 0),
        0
      ) / companies.length;
    const avgTaxonomyAlignment =
      companies.reduce(
        (sum, c) => sum + (c.taxonomyAlignmentPercentage || 0),
        0
      ) / companies.length;
    const totalInvestment = companies.reduce(
      (sum, c) => sum + (c.totalGreenInvestment || 0),
      0
    );

    // Calcular KPIs según las fórmulas de las entidades
    const sustainableTurnover = companies.reduce((sum, c) => {
      return sum + ((c.totalGreenInvestment || 0) * (c.weight || 0)) / 100;
    }, 0);

    const sustainableCapex = companies.reduce((sum, c) => {
      const capex = (c.totalGreenInvestment || 0) * 0.15; // 15% del turnover como CapEx
      return sum + (capex * (c.weight || 0)) / 100;
    }, 0);

    const sustainableOpex = companies.reduce((sum, c) => {
      const opex = (c.totalGreenInvestment || 0) * 0.25; // 25% del turnover como OpEx
      return sum + (opex * (c.weight || 0)) / 100;
    }, 0);

    const portfolioEsgScore =
      companies.reduce((sum, c) => {
        return sum + (c.overallSustainabilityScore || 0) * (c.weight || 0);
      }, 0) / 100;

    // Calcular diversificación sectorial (Índice de Herfindahl)
    const sectorWeights = new Map<string, number>();
    companies.forEach((c) => {
      const sector = c.industry || "Unknown";
      sectorWeights.set(
        sector,
        (sectorWeights.get(sector) || 0) + (c.weight || 0)
      );
    });

    const herfindahlIndex = Array.from(sectorWeights.values()).reduce(
      (sum, weight) => {
        return sum + Math.pow(weight / 100, 2);
      },
      0
    );

    setPortfolioKPIs({
      taxonomyAlignment: avgTaxonomyAlignment,
      sustainableTurnover,
      sustainableCapex,
      sustainableOpex,
      portfolioEsgScore,
      sectorDiversification: herfindahlIndex,
      totalWeight,
      totalCompanies: companies.length,
      totalInvestment,
      avgSustainabilityScore,
      avgTaxonomyAlignment,
    });
  };

  const updateCompanyWeight = (companyId: string, newWeight: number) => {
    const updatedCompanies = selectedCompanies.map((company) =>
      company.id === companyId ? { ...company, weight: newWeight } : company
    );
    setSelectedCompanies(updatedCompanies);
    calculatePortfolioKPIs(updatedCompanies);
  };

  const updateCompanyNotes = (companyId: string, notes: string) => {
    const updatedCompanies = selectedCompanies.map((company) =>
      company.id === companyId ? { ...company, notes } : company
    );
    setSelectedCompanies(updatedCompanies);
  };

  const removeCompany = (companyId: string) => {
    const updatedCompanies = selectedCompanies.filter(
      (company) => company.id !== companyId
    );
    setSelectedCompanies(updatedCompanies);
    calculatePortfolioKPIs(updatedCompanies);
  };

  const normalizeWeights = () => {
    const totalWeight = selectedCompanies.reduce(
      (sum, c) => sum + (c.weight || 0),
      0
    );
    if (totalWeight > 0) {
      const updatedCompanies = selectedCompanies.map((company) => ({
        ...company,
        weight: Math.round((company.weight / totalWeight) * 100),
      }));
      setSelectedCompanies(updatedCompanies);
      calculatePortfolioKPIs(updatedCompanies);
    }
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
    if (score >= 85) return "text-emerald-400";
    if (score >= 70) return "text-green-400";
    if (score >= 55) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getSustainabilityLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "leader":
        return "text-emerald-400";
      case "advanced":
        return "text-green-400";
      case "intermediate":
        return "text-yellow-400";
      case "developing":
        return "text-orange-400";
      case "beginner":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const handleSavePortfolio = async () => {
    setLoading(true);
    try {
      // Aquí iría la lógica para guardar el portfolio
      console.log("Saving portfolio:", {
        name: portfolioName,
        description: portfolioDescription,
        visibility: portfolioVisibility,
        companies: selectedCompanies,
        kpis: portfolioKPIs,
      });

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Navegar a la página principal
      router.push("/portfolio-builder");
    } catch (error) {
      console.error("Error saving portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "overview", name: "Resumen", icon: BarChart3 },
    { id: "analysis", name: "Análisis", icon: TrendingUp },
    { id: "settings", name: "Configuración", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green/5 via-transparent to-primary-green/5"></div>
        <div className="relative bg-gradient-to-r from-gray-950/95 via-gray-900/95 to-gray-950/95 backdrop-blur-sm border-b border-border-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-8">
              <div className="flex items-center space-x-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className="flex items-center space-x-2 text-gray-400 hover:text-white transition-all duration-200 group"
                >
                  <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                  <span>{t("back")}</span>
                </motion.button>

                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-xl flex items-center justify-center">
                    <Sparkles className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-green to-primary-green-light bg-clip-text text-transparent">
                      {t("portfolio_builder.configure_portfolio")}
                    </h1>
                    <p className="text-gray-400 mt-1">
                      {t("portfolio_builder.configure_portfolio_description")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSavePortfolio}
                  disabled={loading}
                  className="flex items-center space-x-3 bg-gradient-to-r from-primary-green to-primary-green-dark hover:from-primary-green-dark hover:to-primary-green disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-green/25"
                >
                  {loading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <Save className="h-5 w-5" />
                  )}
                  <span>{loading ? t("portfolio_builder.saving") : t("portfolio_builder.save_portfolio")}</span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs de navegación */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-2 backdrop-blur-sm">
            <div className="flex space-x-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-primary-green/20 text-primary-green border border-primary-green/30"
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Contenido de las tabs */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* KPIs Principales */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-emerald-500/20 rounded-xl">
                      <Scale className="h-6 w-6 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.taxonomy_alignment")}
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {portfolioKPIs.taxonomyAlignment.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-emerald-400"
                      style={{ width: `${portfolioKPIs.taxonomyAlignment}%` }}
                    ></div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-blue-500/20 rounded-xl">
                      <Coins className="h-6 w-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.sustainable_turnover")}
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {formatCurrency(portfolioKPIs.sustainableTurnover)}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {(
                      (portfolioKPIs.sustainableTurnover /
                        portfolioKPIs.totalInvestment) *
                      100
                    ).toFixed(1)}
                    {t("portfolio_builder.percentage_of_total")}
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-purple-500/20 rounded-xl">
                      <Factory className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{t("portfolio_builder.sustainable_capex")}</p>
                      <p className="text-2xl font-bold text-white">
                        {formatCurrency(portfolioKPIs.sustainableCapex)}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {(
                      (portfolioKPIs.sustainableCapex /
                        portfolioKPIs.totalInvestment) *
                      100
                    ).toFixed(1)}
                    {t("portfolio_builder.percentage_of_total")}
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-orange-500/20 rounded-xl">
                      <Activity className="h-6 w-6 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{t("portfolio_builder.sustainable_opex")}</p>
                      <p className="text-2xl font-bold text-white">
                        {formatCurrency(portfolioKPIs.sustainableOpex)}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {(
                      (portfolioKPIs.sustainableOpex /
                        portfolioKPIs.totalInvestment) *
                      100
                    ).toFixed(1)}
                    {t("portfolio_builder.percentage_of_total")}
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-yellow-500/20 rounded-xl">
                      <Target className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.avg_esg_score")}
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {portfolioKPIs.portfolioEsgScore.toFixed(1)}%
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
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-pink-500/20 rounded-xl">
                      <PieChart className="h-6 w-6 text-pink-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">{t("portfolio_builder.sector_distribution")}</p>
                      <p className="text-2xl font-bold text-white">
                        {portfolioKPIs.sectorDiversification.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {t("portfolio_builder.herfindahl_index")} (menor = más diversificado)
                  </div>
                </motion.div>
              </div>

              {/* Lista de empresas */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">
                    {t("portfolio_builder.companies")} ({selectedCompanies.length})
                  </h3>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={normalizeWeights}
                      className="px-4 py-2 bg-gray-800/50 hover:bg-gray-800/70 border border-border-subtle rounded-lg text-sm text-gray-300 transition-colors"
                    >
                      {t("portfolio_builder.normalize")}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedCompanies.map((company, index) => (
                    <motion.div
                      key={company.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-800/30 border border-border-subtle rounded-xl p-4 hover:bg-gray-800/50 transition-all duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-xl flex items-center justify-center">
                            <Building2 className="h-6 w-6 text-white" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-semibold text-white truncate">
                                {company.companyName}
                              </h4>
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${getSustainabilityLevelColor(company.sustainabilityMaturityLevel)} bg-opacity-20`}
                              >
                                {company.sustainabilityMaturityLevel}
                              </span>
                            </div>

                            <div className="flex items-center space-x-4 text-sm text-gray-400">
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-4 w-4" />
                                <span>{company.country}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Briefcase className="h-4 w-4" />
                                <span>{company.industry}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Target className="h-4 w-4" />
                                <span
                                  className={getSustainabilityColor(
                                    company.overallSustainabilityScore
                                  )}
                                >
                                  {company.overallSustainabilityScore}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          {/* Peso */}
                          <div className="text-center">
                            {editingWeight === company.id ? (
                              <input
                                type="number"
                                value={weightInput}
                                onChange={(e) => setWeightInput(e.target.value)}
                                onBlur={() => {
                                  const newWeight =
                                    parseFloat(weightInput) || 0;
                                  updateCompanyWeight(company.id, newWeight);
                                  setEditingWeight(null);
                                  setWeightInput("");
                                }}
                                onKeyPress={(e) => {
                                  if (e.key === "Enter") {
                                    const newWeight =
                                      parseFloat(weightInput) || 0;
                                    updateCompanyWeight(company.id, newWeight);
                                    setEditingWeight(null);
                                    setWeightInput("");
                                  }
                                }}
                                className="w-16 text-center bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:outline-none focus:border-primary-green"
                                autoFocus
                              />
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingWeight(company.id);
                                  setWeightInput(company.weight.toString());
                                }}
                                className="text-lg font-bold text-primary-green hover:text-primary-green-light transition-colors"
                              >
                                {company.weight}%
                              </button>
                            )}
                            <div className="text-xs text-gray-400">Peso</div>
                          </div>

                          {/* Acciones */}
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => removeCompany(company.id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="h-4 w-4 text-red-400" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Notas */}
                      {company.notes && (
                        <div className="mt-3 pt-3 border-t border-border-subtle">
                          <p className="text-sm text-gray-400 italic">
                            "{company.notes}"
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Total de pesos */}
                <div className="mt-6 pt-4 border-t border-border-subtle">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      Total de pesos:
                    </span>
                    <span
                      className={`text-lg font-bold ${portfolioKPIs.totalWeight === 100 ? "text-emerald-400" : "text-yellow-400"}`}
                    >
                      {portfolioKPIs.totalWeight}%
                    </span>
                  </div>
                  {portfolioKPIs.totalWeight !== 100 && (
                    <div className="mt-2 text-sm text-yellow-400">
                      ⚠️ Los pesos deben sumar 100%. Usa "Normalizar Pesos" para
                      ajustar automáticamente.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "analysis" && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <TrendingUp className="h-12 w-12 text-gray-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-400 mb-2">
                  Análisis Avanzado
                </h3>
                <p className="text-gray-500">
                  Próximamente: Análisis detallado de rendimiento, comparativas
                  y métricas avanzadas
                </p>
              </div>
            </motion.div>
          )}

          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h3 className="text-xl font-semibold text-white mb-6">
                  Configuración del Portfolio
                </h3>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Nombre del Portfolio
                    </label>
                    <input
                      type="text"
                      value={portfolioName}
                      onChange={(e) => setPortfolioName(e.target.value)}
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                      placeholder="Ingresa el nombre del portfolio"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Descripción
                    </label>
                    <textarea
                      value={portfolioDescription}
                      onChange={(e) => setPortfolioDescription(e.target.value)}
                      rows={3}
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors resize-none"
                      placeholder="Describe tu portfolio de inversión sostenible"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Visibilidad
                    </label>
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="private"
                          checked={portfolioVisibility === "private"}
                          onChange={(e) =>
                            setPortfolioVisibility(e.target.value)
                          }
                          className="text-primary-green focus:ring-primary-green"
                        />
                        <div className="flex items-center space-x-2">
                          <Lock className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-300">Privado</span>
                        </div>
                      </label>

                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="public"
                          checked={portfolioVisibility === "public"}
                          onChange={(e) =>
                            setPortfolioVisibility(e.target.value)
                          }
                          className="text-primary-green focus:ring-primary-green"
                        />
                        <div className="flex items-center space-x-2">
                          <Globe className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-300">Público</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function PortfolioConfigurePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto mb-6"></div>
          <p className="text-gray-400 text-lg">Loading portfolio configuration...</p>
        </div>
      </div>
    }>
      <PortfolioConfigureContent />
    </Suspense>
  );
}
