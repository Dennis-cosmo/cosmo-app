"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  Filter,
  Check,
  ArrowLeft,
  Building2,
  Globe,
  Target,
  BarChart3,
  MapPin,
  Briefcase,
  ArrowRight,
  Sparkles,
  Award,
  Activity,
  Coins,
  Factory,
  Scale,
  List,
  Users,
  Leaf,
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";
import SearchBar from "../../../components/investors/SearchBar";
import Filters from "../../../components/investors/Filters";
import { CompanyProfile } from "@cosmo/shared";
import CompanyDetailModal from "../../../components/portfolio-builder/CompanyDetailModal";

interface SelectedCompany extends CompanyProfile {
  weight: number;
  notes?: string;
}

// KPIs principales según la especificación
const getMainKPIs = (t: any) => [
  {
    id: "taxonomy_alignment",
    name: t("portfolio_builder.taxonomy_alignment"),
    description: t("portfolio_builder.taxonomy_alignment"),
    icon: Scale,
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    borderColor: "border-emerald-400/20",
  },
  {
    id: "sustainable_turnover",
    name: t("portfolio_builder.sustainable_turnover"),
    description: t("portfolio_builder.sustainable_turnover"),
    icon: Coins,
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
    borderColor: "border-blue-400/20",
  },
  {
    id: "sustainable_capex",
    name: t("portfolio_builder.sustainable_capex"),
    description: t("portfolio_builder.sustainable_capex"),
    icon: Factory,
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
    borderColor: "border-purple-400/20",
  },
  {
    id: "sustainable_opex",
    name: t("portfolio_builder.sustainable_opex"),
    description: t("portfolio_builder.sustainable_opex"),
    icon: Activity,
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
    borderColor: "border-orange-400/20",
  },
  {
    id: "labor_claims",
    name: t("portfolio_builder.labor_claims"),
    description: t("portfolio_builder.labor_claims"),
    icon: Users,
    color: "text-red-400",
    bgColor: "bg-red-400/10",
    borderColor: "border-red-400/20",
  },
  {
    id: "environmental_claims",
    name: t("portfolio_builder.environmental_claims"),
    description: t("portfolio_builder.environmental_claims"),
    icon: Leaf,
    color: "text-green-400",
    bgColor: "bg-green-400/10",
    borderColor: "border-green-400/20",
  },
];

export default function CompanySelectionPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();

  // Estados principales
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<CompanyProfile[]>(
    []
  );
  const [selectedCompanies, setSelectedCompanies] = useState<SelectedCompany[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedMinScore, setSelectedMinScore] = useState("all");
  const [selectedFundingStages, setSelectedFundingStages] = useState<string[]>(
    []
  );
  const [selectedRevenueRanges, setSelectedRevenueRanges] = useState<string[]>(
    []
  );
  const [
    selectedSustainableTurnoverRanges,
    setSelectedSustainableTurnoverRanges,
  ] = useState<string[]>([]);
  const [selectedSustainableCapexRanges, setSelectedSustainableCapexRanges] =
    useState<string[]>([]);
  const [selectedSustainableOpexRanges, setSelectedSustainableOpexRanges] =
    useState<string[]>([]);
  const [selectedEbitdaRanges, setSelectedEbitdaRanges] = useState<string[]>(
    []
  );
  const [selectedESGScoreRanges, setSelectedESGScoreRanges] = useState<
    string[]
  >([]);
  const [selectedTaxonomyAlignmentRanges, setSelectedTaxonomyAlignmentRanges] =
    useState<string[]>([]);

  // Estados de UI
  const [hoveredCompany, setHoveredCompany] = useState<string | null>(null);
  const [showWeightModal, setShowWeightModal] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedCompanyDetail, setSelectedCompanyDetail] =
    useState<CompanyProfile | null>(null);
  const [showCompanyDetail, setShowCompanyDetail] = useState(false);

  // Cargar empresas disponibles
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await fetch("/api/portfolios/available-companies");
        if (response.ok) {
          const data = await response.json();
          setCompanies(data);
          setFilteredCompanies(data);
        }
      } catch (error) {
        console.error("Error loading companies:", error);
        // Fallback a datos mock si la API falla
        setCompanies([]);
        setFilteredCompanies([]);
      } finally {
        setLoading(false);
      }
    };

    loadCompanies();
  }, []);

  // Filtrar empresas
  useEffect(() => {
    let filtered = companies;

    // Filtro por término de búsqueda
    if (searchTerm) {
      filtered = filtered.filter(
        (company) =>
          company.companyName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          company.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          company.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          company.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por países
    if (selectedCountries.length > 0) {
      filtered = filtered.filter((company) => {
        if (!company.country) return false;
        return selectedCountries.includes(company.country);
      });
    }

    // Filtro por sectores
    if (selectedSectors.length > 0) {
      filtered = filtered.filter(
        (company) =>
          company.industry && selectedSectors.includes(company.industry)
      );
    }

    // Filtro por puntuación ESG mínima
    if (selectedMinScore !== "all") {
      const minScore = parseInt(selectedMinScore);
      filtered = filtered.filter(
        (company) => (company.overallSustainabilityScore || 0) >= minScore
      );
    }

    // Filtro por etapas de financiación
    if (selectedFundingStages.length > 0) {
      filtered = filtered.filter((company) => {
        if (!company.fundingStage) return false;
        return selectedFundingStages.includes(company.fundingStage);
      });
    }

    // Filtro por rangos de facturación
    if (selectedRevenueRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const revenue = company.annualRevenue || 0;
        return selectedRevenueRanges.some((range) => {
          switch (range) {
            case "under_100k":
              return revenue < 100000;
            case "100k_500k":
              return revenue >= 100000 && revenue < 500000;
            case "500k_1m":
              return revenue >= 500000 && revenue < 1000000;
            case "1m_5m":
              return revenue >= 1000000 && revenue < 5000000;
            case "5m_10m":
              return revenue >= 5000000 && revenue < 10000000;
            case "10m_50m":
              return revenue >= 10000000 && revenue < 50000000;
            case "over_50m":
              return revenue >= 50000000;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por Sustainable Turnover
    if (selectedSustainableTurnoverRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const turnover = company.sustainableTurnover || 0;
        return selectedSustainableTurnoverRanges.some((range) => {
          switch (range) {
            case "under_500k":
              return turnover < 500000;
            case "500k_1m":
              return turnover >= 500000 && turnover < 1000000;
            case "1m_5m":
              return turnover >= 1000000 && turnover < 5000000;
            case "5m_10m":
              return turnover >= 5000000 && turnover < 10000000;
            case "10m_25m":
              return turnover >= 10000000 && turnover < 25000000;
            case "over_25m":
              return turnover >= 25000000;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por Sustainable CapEx
    if (selectedSustainableCapexRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const capex = company.sustainableCapex || 0;
        return selectedSustainableCapexRanges.some((range) => {
          switch (range) {
            case "under_100k":
              return capex < 100000;
            case "100k_500k":
              return capex >= 100000 && capex < 500000;
            case "500k_1m":
              return capex >= 500000 && capex < 1000000;
            case "1m_5m":
              return capex >= 1000000 && capex < 5000000;
            case "5m_10m":
              return capex >= 5000000 && capex < 10000000;
            case "over_10m":
              return capex >= 10000000;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por Sustainable OpEx
    if (selectedSustainableOpexRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const opex = company.sustainableOpex || 0;
        return selectedSustainableOpexRanges.some((range) => {
          switch (range) {
            case "under_200k":
              return opex < 200000;
            case "200k_1m":
              return opex >= 200000 && opex < 1000000;
            case "1m_5m":
              return opex >= 1000000 && opex < 5000000;
            case "5m_15m":
              return opex >= 5000000 && opex < 15000000;
            case "15m_30m":
              return opex >= 15000000 && opex < 30000000;
            case "over_30m":
              return opex >= 30000000;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por EBITDA
    if (selectedEbitdaRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const ebitda = company.ebitda || 0;
        return selectedEbitdaRanges.some((range) => {
          switch (range) {
            case "under_100k":
              return ebitda < 100000;
            case "100k_500k":
              return ebitda >= 100000 && ebitda < 500000;
            case "500k_1m":
              return ebitda >= 500000 && ebitda < 1000000;
            case "1m_3m":
              return ebitda >= 1000000 && ebitda < 3000000;
            case "3m_5m":
              return ebitda >= 3000000 && ebitda < 5000000;
            case "over_5m":
              return ebitda >= 5000000;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por ESG Score
    if (selectedESGScoreRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const esgScore = company.overallESGScore || 0;
        return selectedESGScoreRanges.some((range) => {
          switch (range) {
            case "under_40":
              return esgScore < 40;
            case "40_55":
              return esgScore >= 40 && esgScore < 55;
            case "55_70":
              return esgScore >= 55 && esgScore < 70;
            case "70_85":
              return esgScore >= 70 && esgScore < 85;
            case "over_85":
              return esgScore >= 85;
            default:
              return false;
          }
        });
      });
    }

    // Filtro por Taxonomy Alignment
    if (selectedTaxonomyAlignmentRanges.length > 0) {
      filtered = filtered.filter((company) => {
        const alignment = company.taxonomyAlignmentPercentage || 0;
        return selectedTaxonomyAlignmentRanges.some((range) => {
          switch (range) {
            case "under_30":
              return alignment < 30;
            case "30_50":
              return alignment >= 30 && alignment < 50;
            case "50_70":
              return alignment >= 50 && alignment < 70;
            case "70_85":
              return alignment >= 70 && alignment < 85;
            case "over_85":
              return alignment >= 85;
            default:
              return false;
          }
        });
      });
    }

    setFilteredCompanies(filtered);
  }, [
    companies,
    searchTerm,
    selectedCountries,
    selectedSectors,
    selectedMinScore,
    selectedFundingStages,
    selectedRevenueRanges,
    selectedSustainableTurnoverRanges,
    selectedSustainableCapexRanges,
    selectedSustainableOpexRanges,
    selectedEbitdaRanges,
    selectedESGScoreRanges,
    selectedTaxonomyAlignmentRanges,
  ]);

  // Funciones de manejo de empresas seleccionadas
  const addCompanyToSelection = (company: CompanyProfile) => {
    if (!isCompanySelected(company.id)) {
      const newSelectedCompany: SelectedCompany = {
        ...company,
        weight: 0,
        notes: "",
      };
      setSelectedCompanies((prev) => [...prev, newSelectedCompany]);
    }
  };

  const removeCompanyFromSelection = (companyId: string) => {
    setSelectedCompanies((prev) => prev.filter((c) => c.id !== companyId));
  };

  const toggleCompanySelection = (company: CompanyProfile) => {
    if (isCompanySelected(company.id)) {
      removeCompanyFromSelection(company.id);
    } else {
      addCompanyToSelection(company);
    }
  };

  const openCompanyDetail = (company: CompanyProfile) => {
    setSelectedCompanyDetail(company);
    setShowCompanyDetail(true);
  };

  const closeCompanyDetail = () => {
    setShowCompanyDetail(false);
    setSelectedCompanyDetail(null);
  };

  const updateCompanyWeight = (companyId: string, weight: number) => {
    setSelectedCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, weight } : c))
    );
  };

  const updateCompanyNotes = (companyId: string, notes: string) => {
    setSelectedCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, notes } : c))
    );
  };

  const calculateTotalWeight = () => {
    return selectedCompanies.reduce((sum, company) => sum + company.weight, 0);
  };

  const normalizeWeights = () => {
    const total = calculateTotalWeight();
    if (total > 0) {
      setSelectedCompanies((prev) =>
        prev.map((company) => ({
          ...company,
          weight: Math.round((company.weight / total) * 100),
        }))
      );
    }
  };

  const isCompanySelected = (companyId: string) => {
    return selectedCompanies.some((c) => c.id === companyId);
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleContinue = () => {
    if (selectedCompanies.length > 0) {
      // Normalizar pesos antes de continuar
      normalizeWeights();

      // Guardar en localStorage temporalmente
      localStorage.setItem(
        "selectedCompanies",
        JSON.stringify(selectedCompanies)
      );

      // Navegar a la página de configuración
      router.push("/portfolio-builder/configure");
    }
  };

  // Estadísticas calculadas
  const stats = useMemo(() => {
    if (filteredCompanies.length === 0) return null;

    const avgScore = Math.round(
      filteredCompanies.reduce(
        (sum, c) => sum + (c.overallSustainabilityScore || 0),
        0
      ) / filteredCompanies.length
    );

    const countries = new Set(
      filteredCompanies.map((c) => c.country).filter(Boolean)
    );
    const sectors = new Set(
      filteredCompanies.map((c) => c.industry).filter(Boolean)
    );

    return {
      totalCompanies: filteredCompanies.length,
      avgScore,
      countries: countries.size,
      sectors: sectors.size,
      totalInvestment: filteredCompanies.reduce(
        (sum, c) => sum + (c.totalGreenInvestment || 0),
        0
      ),
      avgTaxonomyAlignment: Math.round(
        filteredCompanies.reduce(
          (sum, c) => sum + (c.taxonomyAlignmentPercentage || 0),
          0
        ) / filteredCompanies.length
      ),
    };
  }, [filteredCompanies]);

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
            {t("portfolio_builder.available_companies")}...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white">
      {/* Header mejorado */}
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
                      {t("portfolio_builder.title")}
                    </h1>
                    <p className="text-gray-400 mt-1">
                      {t("portfolio_builder.select_companies_description")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                {/* Contador de empresas seleccionadas */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-center"
                >
                  <div className="text-2xl font-bold text-primary-green">
                    {selectedCompanies.length}
                  </div>
                  <div className="text-sm text-gray-400">
                    {t("portfolio_builder.selected_companies")}
                  </div>
                </motion.div>

                {/* Botón continuar */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleContinue}
                  disabled={selectedCompanies.length === 0}
                  className="flex items-center space-x-3 bg-gradient-to-r from-primary-green to-primary-green-dark hover:from-primary-green-dark hover:to-primary-green disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-green/25"
                >
                  <span>{t("portfolio_builder.continue_to_configure")}</span>
                  <ArrowRight className="h-5 w-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs principales destacados */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              {t("portfolio_builder.calculated_kpis")}
            </h2>
            <p className="text-gray-400">
              {t("portfolio_builder.features.automatic_kpis")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getMainKPIs(t).map((kpi, index) => (
              <motion.div
                key={kpi.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative p-6 rounded-2xl border ${kpi.borderColor} ${kpi.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-300`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-3 rounded-xl ${kpi.bgColor} ${kpi.borderColor} border`}
                  >
                    <kpi.icon className={`h-6 w-6 ${kpi.color}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-1">
                      {kpi.name}
                    </h3>
                    <p className="text-sm text-gray-400">{kpi.description}</p>
                  </div>
                </div>

                {/* Efecto de brillo en hover */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Filtros y búsqueda */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8 space-y-6"
        >
          <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center space-x-2 mb-4">
              <Filter className="h-5 w-5 text-primary-green" />
              <h3 className="text-lg font-semibold text-white">
                {t("portfolio_builder.filters")}
              </h3>
            </div>

            <SearchBar value={searchTerm} onChange={setSearchTerm} />

            <div className="mt-6">
              <Filters
                selectedCountries={selectedCountries}
                selectedSectors={selectedSectors}
                selectedMinScore={selectedMinScore}
                selectedFundingStages={selectedFundingStages}
                selectedRevenueRanges={selectedRevenueRanges}
                selectedSustainableTurnoverRanges={
                  selectedSustainableTurnoverRanges
                }
                selectedSustainableCapexRanges={selectedSustainableCapexRanges}
                selectedSustainableOpexRanges={selectedSustainableOpexRanges}
                selectedEbitdaRanges={selectedEbitdaRanges}
                selectedESGScoreRanges={selectedESGScoreRanges}
                selectedTaxonomyAlignmentRanges={
                  selectedTaxonomyAlignmentRanges
                }
                onCountriesChange={setSelectedCountries}
                onSectorsChange={setSelectedSectors}
                onMinScoreChange={setSelectedMinScore}
                onFundingStagesChange={setSelectedFundingStages}
                onRevenueRangesChange={setSelectedRevenueRanges}
                onSustainableTurnoverRangesChange={
                  setSelectedSustainableTurnoverRanges
                }
                onSustainableCapexRangesChange={
                  setSelectedSustainableCapexRanges
                }
                onSustainableOpexRangesChange={setSelectedSustainableOpexRanges}
                onEbitdaRangesChange={setSelectedEbitdaRanges}
                onESGScoreRangesChange={setSelectedESGScoreRanges}
                onTaxonomyAlignmentRangesChange={
                  setSelectedTaxonomyAlignmentRanges
                }
              />
            </div>
          </div>
        </motion.div>

        {/* Estadísticas */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-primary-green/20 rounded-xl">
                    <Building2 className="h-6 w-6 text-primary-green" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">
                      {t("portfolio_builder.total_companies")}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {stats.totalCompanies}
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-500/20 rounded-xl">
                    <Target className="h-6 w-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">
                      {t("portfolio_builder.avg_esg_score")}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {stats.avgScore}%
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-purple-500/20 rounded-xl">
                    <Globe className="h-6 w-6 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">
                      {t("portfolio_builder.country_distribution")}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {stats.countries}
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-orange-500/20 rounded-xl">
                    <BarChart3 className="h-6 w-6 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">
                      {t("portfolio_builder.sector_distribution")}
                    </p>
                    <p className="text-2xl font-bold text-white">
                      {stats.sectors}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Grid de empresas mejorado */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">
              {t("portfolio_builder.available_companies")} (
              {filteredCompanies.length})
            </h3>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-primary-green/20 text-primary-green"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <BarChart3 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === "list"
                    ? "bg-primary-green/20 text-primary-green"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>

          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredCompanies.map((company, index) => (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -8, scale: 1.02 }}
                    className={`relative group cursor-pointer transition-all duration-300 ${
                      isCompanySelected(company.id)
                        ? "ring-2 ring-primary-green/50 bg-primary-green/10"
                        : "bg-gray-900/50 hover:bg-gray-900/70"
                    } border border-border-subtle rounded-2xl p-6 backdrop-blur-sm`}
                    onClick={() => toggleCompanySelection(company)}
                  >
                    {/* Badge de seleccionado */}
                    {isCompanySelected(company.id) && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-4 right-4"
                      >
                        <div className="bg-primary-green text-white rounded-full p-2 shadow-lg">
                          <Check className="h-4 w-4" />
                        </div>
                      </motion.div>
                    )}

                    {/* Botón de detalles */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openCompanyDetail(company);
                      }}
                      className="absolute top-4 left-4 bg-gray-800/80 hover:bg-gray-700/80 text-gray-300 hover:text-white rounded-full p-2 shadow-lg backdrop-blur-sm transition-all duration-200"
                    >
                      <Search className="h-4 w-4" />
                    </motion.button>

                    {/* Header */}
                    <div className="mb-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-xl flex items-center justify-center mb-3">
                          <Building2 className="h-6 w-6 text-white" />
                        </div>
                        <div
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getSustainabilityLevelColor(
                            company.sustainabilityMaturityLevel || ""
                          )} bg-opacity-20`}
                        >
                          {company.sustainabilityMaturityLevel}
                        </div>
                      </div>

                      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-green transition-colors">
                        {company.companyName}
                      </h3>
                      <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                        {company.description}
                      </p>

                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{company.country}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Briefcase className="h-4 w-4" />
                          <span>{company.industry}</span>
                        </div>
                      </div>
                    </div>

                    {/* Score ESG con barra de progreso */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">
                          {t("portfolio_builder.avg_esg_score")}
                        </span>
                        <span
                          className={`font-semibold ${getSustainabilityColor(company.overallSustainabilityScore || 0)}`}
                        >
                          {company.overallSustainabilityScore || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${company.overallSustainabilityScore || 0}%`,
                          }}
                          transition={{ duration: 1, delay: 0.2 }}
                          className={`h-2 rounded-full ${getSustainabilityColor(company.overallSustainabilityScore || 0).replace("text-", "bg-")}`}
                        />
                      </div>
                    </div>

                    {/* Métricas clave en grid */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                        <div className="text-lg font-bold text-primary-green">
                          {formatCurrency(company.sustainableTurnover || 0)}
                        </div>
                        <div className="text-xs text-gray-400">
                          Sustainable Turnover
                        </div>
                      </div>

                      <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                        <div className="text-lg font-bold text-blue-400">
                          {company.taxonomyAlignmentPercentage || 0}%
                        </div>
                        <div className="text-xs text-gray-400">
                          {t("portfolio_builder.taxonomy_alignment")}
                        </div>
                      </div>
                    </div>

                    {/* Métricas financieras adicionales */}
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="text-center p-2 bg-gray-800/30 rounded-lg">
                        <div className="text-sm font-bold text-purple-400">
                          {formatCurrency(company.sustainableCapex || 0)}
                        </div>
                        <div className="text-xs text-gray-400">CapEx</div>
                      </div>

                      <div className="text-center p-2 bg-gray-800/30 rounded-lg">
                        <div className="text-sm font-bold text-orange-400">
                          {formatCurrency(company.sustainableOpex || 0)}
                        </div>
                        <div className="text-xs text-gray-400">OpEx</div>
                      </div>

                      <div className="text-center p-2 bg-gray-800/30 rounded-lg">
                        <div className="text-sm font-bold text-emerald-400">
                          {formatCurrency(company.ebitda || 0)}
                        </div>
                        <div className="text-xs text-gray-400">EBITDA</div>
                      </div>
                    </div>

                    {/* Etapa de financiación */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">
                        {company.fundingStage}
                      </span>
                      <span className="text-gray-400">
                        {formatCurrency(company.annualRevenue || 0)}
                      </span>
                    </div>

                    {/* Efecto de brillo en hover */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-primary-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {filteredCompanies.map((company, index) => (
                  <motion.div
                    key={company.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ x: 5 }}
                    className={`relative group cursor-pointer transition-all duration-300 ${
                      isCompanySelected(company.id)
                        ? "ring-2 ring-primary-green/50 bg-primary-green/10"
                        : "bg-gray-900/50 hover:bg-gray-900/70"
                    } border border-border-subtle rounded-xl p-6 backdrop-blur-sm`}
                    onClick={() => toggleCompanySelection(company)}
                  >
                    <div className="flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-xl flex items-center justify-center flex-shrink-0">
                        <Building2 className="h-8 w-8 text-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-white group-hover:text-primary-green transition-colors">
                            {company.companyName}
                          </h3>
                          {isCompanySelected(company.id) && (
                            <div className="bg-primary-green text-white rounded-full p-1">
                              <Check className="h-4 w-4" />
                            </div>
                          )}
                        </div>

                        <p className="text-sm text-gray-400 mb-3 line-clamp-1">
                          {company.description}
                        </p>

                        <div className="flex items-center space-x-6 text-sm text-gray-400">
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span>{company.country}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Briefcase className="h-4 w-4" />
                            <span>{company.industry}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Award className="h-4 w-4" />
                            <span>{company.sustainabilityMaturityLevel}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6 text-right">
                        <div>
                          <div
                            className={`text-xl font-bold ${getSustainabilityColor(company.overallSustainabilityScore || 0)}`}
                          >
                            {company.overallSustainabilityScore || 0}%
                          </div>
                          <div className="text-xs text-gray-400">
                            {t("portfolio_builder.avg_esg_score")}
                          </div>
                        </div>

                        <div>
                          <div className="text-lg font-bold text-primary-green">
                            {formatCurrency(company.sustainableTurnover || 0)}
                          </div>
                          <div className="text-xs text-gray-400">
                            Sustainable Turnover
                          </div>
                        </div>

                        <div>
                          <div className="text-lg font-bold text-blue-400">
                            {company.taxonomyAlignmentPercentage || 0}%
                          </div>
                          <div className="text-xs text-gray-400">
                            {t("portfolio_builder.taxonomy_alignment")}
                          </div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-purple-400">
                            {formatCurrency(company.sustainableCapex || 0)}
                          </div>
                          <div className="text-xs text-gray-400">CapEx</div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-orange-400">
                            {formatCurrency(company.sustainableOpex || 0)}
                          </div>
                          <div className="text-xs text-gray-400">OpEx</div>
                        </div>

                        <div>
                          <div className="text-sm font-bold text-emerald-400">
                            {formatCurrency(company.ebitda || 0)}
                          </div>
                          <div className="text-xs text-gray-400">EBITDA</div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Mensaje si no hay empresas */}
          {filteredCompanies.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-12 w-12 text-gray-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-400 mb-2">
                {t("portfolio_builder.no_companies_found")}
              </h3>
              <p className="text-gray-500 max-w-md mx-auto">
                {t("portfolio_builder.adjust_filters")}
              </p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Modal de detalle de empresa */}
      <CompanyDetailModal
        company={selectedCompanyDetail}
        isOpen={showCompanyDetail}
        onClose={closeCompanyDetail}
        onSelect={(company) => {
          toggleCompanySelection(company);
          closeCompanyDetail();
        }}
        isSelected={
          selectedCompanyDetail
            ? isCompanySelected(selectedCompanyDetail.id)
            : false
        }
      />
    </div>
  );
}
