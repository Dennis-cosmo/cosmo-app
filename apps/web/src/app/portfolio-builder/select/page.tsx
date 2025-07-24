"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  Search, 
  Filter, 
  Check, 
  X, 
  ArrowLeft,
  Building2,
  Globe,
  Target,
  BarChart3,
  Plus,
  Minus,
  Percent,
  TrendingUp,
  Leaf,
  Zap,
  Shield,
  Users,
  MapPin,
  Briefcase,
  Star,
  ArrowRight,
  Calculator,
  Eye,
  EyeOff
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";
import SearchBar from "../../../components/investors/SearchBar";
import Filters from "../../../components/investors/Filters";
import { CompanyProfile } from "@cosmo/shared";

interface SelectedCompany extends CompanyProfile {
  weight: number;
  notes?: string;
}

export default function CompanySelectionPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  
  // Estados principales
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<CompanyProfile[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<SelectedCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSelectedPanel, setShowSelectedPanel] = useState(false);
  
  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedSector, setSelectedSector] = useState("all");
  const [selectedMinScore, setSelectedMinScore] = useState("all");
  const [selectedFundingStage, setSelectedFundingStage] = useState("all");
  const [selectedRevenueRange, setSelectedRevenueRange] = useState("all");
  
  // Estados de UI
  const [hoveredCompany, setHoveredCompany] = useState<string | null>(null);
  const [showWeightModal, setShowWeightModal] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState("");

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
        setCompanies(getMockCompanies());
        setFilteredCompanies(getMockCompanies());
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
      filtered = filtered.filter(company =>
        company.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.industry?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por país
    if (selectedCountry !== "all") {
      filtered = filtered.filter(company => 
        company.country?.toLowerCase() === selectedCountry.toLowerCase()
      );
    }

    // Filtro por sector
    if (selectedSector !== "all") {
      filtered = filtered.filter(company => 
        company.industry?.toLowerCase() === selectedSector.toLowerCase()
      );
    }

    // Filtro por puntuación ESG mínima
    if (selectedMinScore !== "all") {
      const minScore = parseInt(selectedMinScore);
      filtered = filtered.filter(company => 
        (company.overallSustainabilityScore || 0) >= minScore
      );
    }

    // Filtro por etapa de financiación
    if (selectedFundingStage !== "all") {
      filtered = filtered.filter(company => 
        company.fundingStage?.toLowerCase() === selectedFundingStage.toLowerCase()
      );
    }

    // Filtro por rango de facturación
    if (selectedRevenueRange !== "all") {
      filtered = filtered.filter(company => {
        const revenue = company.annualRevenue || 0;
        switch (selectedRevenueRange) {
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
            return true;
        }
      });
    }

    setFilteredCompanies(filtered);
  }, [companies, searchTerm, selectedCountry, selectedSector, selectedMinScore, selectedFundingStage, selectedRevenueRange]);

  // Datos mock mejorados para desarrollo
  const getMockCompanies = (): CompanyProfile[] => [
    {
      id: "1",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "EcoTech Solutions",
      industry: "Clean Energy",
      country: "Germany",
      overallSustainabilityScore: 88,
      taxonomyAlignmentPercentage: 85,
      totalGreenInvestment: 2500000,
      annualRevenue: 5000000,
      carbonFootprint: 150,
      energyConsumption: 800,
      waterConsumption: 1200,
      euTaxonomySectorNames: ["Energía", "Manufactura"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Líder en soluciones de energía renovable y eficiencia energética",
      website: "https://ecotech-solutions.de",
      contactEmail: "contact@ecotech-solutions.de",
      contactPerson: "Dr. Anna Schmidt",
    },
    {
      id: "2",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Green Transport Ltd",
      industry: "Transportation",
      country: "France",
      overallSustainabilityScore: 82,
      taxonomyAlignmentPercentage: 78,
      totalGreenInvestment: 1800000,
      annualRevenue: 3200000,
      carbonFootprint: 220,
      energyConsumption: 650,
      waterConsumption: 900,
      euTaxonomySectorNames: ["Transporte", "Logística"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Seed",
      description: "Movilidad sostenible y transporte eléctrico para ciudades inteligentes",
      website: "https://green-transport.fr",
      contactEmail: "info@green-transport.fr",
      contactPerson: "Pierre Dubois",
    },
    {
      id: "3",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Nordic Wind Power",
      industry: "Clean Energy",
      country: "Denmark",
      overallSustainabilityScore: 93,
      taxonomyAlignmentPercentage: 91,
      totalGreenInvestment: 4500000,
      annualRevenue: 8500000,
      carbonFootprint: 80,
      energyConsumption: 1200,
      waterConsumption: 600,
      euTaxonomySectorNames: ["Energía", "Infraestructura"],
      sustainabilityMaturityLevel: "leader" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series C",
      description: "Parques eólicos offshore y energía marina",
      website: "https://nordic-wind.dk",
      contactEmail: "contact@nordic-wind.dk",
      contactPerson: "Lars Nielsen",
    },
    {
      id: "4",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Smart Grid Systems",
      industry: "Clean Energy",
      country: "Netherlands",
      overallSustainabilityScore: 86,
      taxonomyAlignmentPercentage: 88,
      totalGreenInvestment: 3200000,
      annualRevenue: 6800000,
      carbonFootprint: 120,
      energyConsumption: 950,
      waterConsumption: 800,
      euTaxonomySectorNames: ["Energía", "Tecnología"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series A",
      description: "Redes inteligentes y almacenamiento de energía",
      website: "https://smart-grid.nl",
      contactEmail: "info@smart-grid.nl",
      contactPerson: "Jan van der Berg",
    },
    {
      id: "5",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Circular Materials SA",
      industry: "Recycling",
      country: "Spain",
      overallSustainabilityScore: 79,
      taxonomyAlignmentPercentage: 76,
      totalGreenInvestment: 950000,
      annualRevenue: 2100000,
      carbonFootprint: 95,
      energyConsumption: 380,
      waterConsumption: 550,
      euTaxonomySectorNames: ["Reciclaje", "Manufactura"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Seed",
      description: "Economía circular y reciclaje avanzado de materiales",
      website: "https://circular-materials.es",
      contactEmail: "hello@circular-materials.es",
      contactPerson: "Carlos Rodríguez",
    }
  ];

  // Funciones de manejo de empresas seleccionadas
  const addCompanyToSelection = (company: CompanyProfile) => {
    if (!isCompanySelected(company.id)) {
      const newSelectedCompany: SelectedCompany = {
        ...company,
        weight: 0,
        notes: "",
      };
      setSelectedCompanies(prev => [...prev, newSelectedCompany]);
    }
  };

  const removeCompanyFromSelection = (companyId: string) => {
    setSelectedCompanies(prev => prev.filter(c => c.id !== companyId));
  };

  const updateCompanyWeight = (companyId: string, weight: number) => {
    setSelectedCompanies(prev =>
      prev.map(c => c.id === companyId ? { ...c, weight } : c)
    );
  };

  const updateCompanyNotes = (companyId: string, notes: string) => {
    setSelectedCompanies(prev =>
      prev.map(c => c.id === companyId ? { ...c, notes } : c)
    );
  };

  const calculateTotalWeight = () => {
    return selectedCompanies.reduce((sum, company) => sum + company.weight, 0);
  };

  const normalizeWeights = () => {
    const total = calculateTotalWeight();
    if (total > 0) {
      setSelectedCompanies(prev =>
        prev.map(company => ({
          ...company,
          weight: Math.round((company.weight / total) * 100)
        }))
      );
    }
  };

  const isCompanySelected = (companyId: string) => {
    return selectedCompanies.some(c => c.id === companyId);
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
      case "leader": return "text-emerald-400";
      case "advanced": return "text-green-400";
      case "intermediate": return "text-yellow-400";
      case "developing": return "text-orange-400";
      case "beginner": return "text-red-400";
      default: return "text-gray-400";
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
      localStorage.setItem("selectedCompanies", JSON.stringify(selectedCompanies));
      
      // Navegar a la página de configuración
      router.push("/portfolio-builder/configure");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando empresas disponibles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
                <span>Volver</span>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-primary-green">
                  Seleccionar Empresas
                </h1>
                <p className="text-gray-400 mt-1">
                  Elige las empresas para tu portfolio sostenible
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-400">Empresas seleccionadas</p>
                <p className="text-xl font-bold text-primary-green">
                  {selectedCompanies.length}
                </p>
              </div>
              
              <button
                onClick={handleContinue}
                disabled={selectedCompanies.length === 0}
                className="flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
              >
                <span>Continuar</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filtros y búsqueda */}
        <div className="mb-8 space-y-6">
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
          
          <Filters
            selectedCountry={selectedCountry}
            selectedSector={selectedSector}
            selectedMinScore={selectedMinScore}
            selectedFundingStage={selectedFundingStage}
            selectedRevenueRange={selectedRevenueRange}
            onCountryChange={setSelectedCountry}
            onSectorChange={setSelectedSector}
            onMinScoreChange={setSelectedMinScore}
            onFundingStageChange={setSelectedFundingStage}
            onRevenueRangeChange={setSelectedRevenueRange}
          />
        </div>

        {/* Estadísticas */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-900/50 border border-border-subtle rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <Building2 className="h-6 w-6 text-primary-green" />
                <div>
                  <p className="text-sm text-gray-400">Total empresas</p>
                  <p className="text-xl font-bold text-white">{filteredCompanies.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900/50 border border-border-subtle rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <Target className="h-6 w-6 text-primary-green" />
                <div>
                  <p className="text-sm text-gray-400">Score promedio</p>
                  <p className="text-xl font-bold text-white">
                    {filteredCompanies.length > 0 
                      ? Math.round(filteredCompanies.reduce((sum, c) => sum + (c.overallSustainabilityScore || 0), 0) / filteredCompanies.length)
                      : 0}%
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900/50 border border-border-subtle rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <Globe className="h-6 w-6 text-primary-green" />
                <div>
                  <p className="text-sm text-gray-400">Países</p>
                  <p className="text-xl font-bold text-white">
                    {new Set(filteredCompanies.map(c => c.country).filter(Boolean)).size}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-900/50 border border-border-subtle rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-6 w-6 text-primary-green" />
                <div>
                  <p className="text-sm text-gray-400">Sectores</p>
                  <p className="text-xl font-bold text-white">
                    {new Set(filteredCompanies.map(c => c.industry).filter(Boolean)).size}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Grid de empresas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredCompanies.map((company) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                whileHover={{ y: -5 }}
                className={`relative bg-gray-900/50 border border-border-subtle rounded-xl p-6 cursor-pointer transition-all duration-200 ${
                  isCompanySelected(company.id) 
                    ? 'border-primary-green/50 bg-primary-green/10' 
                    : 'hover:border-primary-green/30 hover:bg-gray-900/70'
                }`}
                onClick={() => addCompanyToSelection(company)}
              >
                {/* Badge de seleccionado */}
                {isCompanySelected(company.id) && (
                  <div className="absolute top-4 right-4">
                    <div className="bg-primary-green text-white rounded-full p-1">
                      <Check className="h-4 w-4" />
                    </div>
                  </div>
                )}

                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {company.companyName}
                  </h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span>{company.country}</span>
                    <span>•</span>
                    <Briefcase className="h-4 w-4" />
                    <span>{company.industry}</span>
                  </div>
                </div>

                {/* Score ESG */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Score ESG</span>
                    <span className={`font-semibold ${getSustainabilityColor(company.overallSustainabilityScore || 0)}`}>
                      {company.overallSustainabilityScore || 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getSustainabilityColor(company.overallSustainabilityScore || 0).replace('text-', 'bg-')}`}
                      style={{ width: `${company.overallSustainabilityScore || 0}%` }}
                    ></div>
                  </div>
                </div>

                {/* Métricas clave */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Inversión verde</span>
                    <span className="text-white font-medium">
                      {formatCurrency(company.totalGreenInvestment || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Facturación anual</span>
                    <span className="text-white font-medium">
                      {formatCurrency(company.annualRevenue || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Alineación taxonomía</span>
                    <span className="text-white font-medium">
                      {company.taxonomyAlignmentPercentage || 0}%
                    </span>
                  </div>
                </div>

                {/* Etapa y nivel */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{company.fundingStage}</span>
                  <span className={`${getSustainabilityLevelColor(company.sustainabilityMaturityLevel || '')}`}>
                    {company.sustainabilityMaturityLevel}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Mensaje si no hay empresas */}
        {filteredCompanies.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="h-16 w-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              No se encontraron empresas
            </h3>
            <p className="text-gray-500">
              Intenta ajustar los filtros para encontrar más empresas
            </p>
          </div>
        )}
      </div>
    </div>
  );
} 