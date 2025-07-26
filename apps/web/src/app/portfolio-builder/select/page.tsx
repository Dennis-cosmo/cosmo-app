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
  const [showSelectedPanel, setShowSelectedPanel] = useState(false);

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

  // Estados de UI
  const [hoveredCompany, setHoveredCompany] = useState<string | null>(null);
  const [showWeightModal, setShowWeightModal] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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
        const mockData = getMockCompanies();
        setCompanies(mockData);
        setFilteredCompanies(mockData);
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

        // Mapear los valores de los filtros a los valores de los datos
        const countryMapping: { [key: string]: string } = {
          germany: "Germany",
          denmark: "Denmark",
          netherlands: "Netherlands",
          spain: "Spain",
          france: "France",
          costa_rica: "Costa Rica",
          colombia: "Colombia",
          panama: "Panama",
        };

        return selectedCountries.some((selectedCountry) => {
          const mappedCountry = countryMapping[selectedCountry];
          return mappedCountry === company.country;
        });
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

        // Mapear los valores de los filtros a los valores de los datos
        const fundingStageMapping: { [key: string]: string } = {
          seed: "Seed",
          "series-a": "Series A",
          "series-b": "Series B",
          "series-c": "Series C",
        };

        return selectedFundingStages.some((selectedStage) => {
          const mappedStage = fundingStageMapping[selectedStage];
          return mappedStage === company.fundingStage;
        });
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

    setFilteredCompanies(filtered);
  }, [
    companies,
    searchTerm,
    selectedCountries,
    selectedSectors,
    selectedMinScore,
    selectedFundingStages,
    selectedRevenueRanges,
  ]);

  // Datos mock mejorados para desarrollo con taxonomías EU, CR, CO y PA
  const getMockCompanies = (): CompanyProfile[] => [
    // Empresas con taxonomía EU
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
      description:
        "Líder en soluciones de energía renovable y eficiencia energética",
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
      id: "3",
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
      id: "4",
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
    },
    {
      id: "5",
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
      description:
        "Movilidad sostenible y transporte eléctrico para ciudades inteligentes",
      website: "https://green-transport.fr",
      contactEmail: "info@green-transport.fr",
      contactPerson: "Pierre Dubois",
    },
    // Empresas con taxonomía CR (Costa Rica)
    {
      id: "6",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Tropical BioEnergy",
      industry: "Clean Energy",
      country: "Costa Rica",
      overallSustainabilityScore: 89,
      taxonomyAlignmentPercentage: 87,
      totalGreenInvestment: 1800000,
      annualRevenue: 3200000,
      carbonFootprint: 75,
      energyConsumption: 450,
      waterConsumption: 680,
      euTaxonomySectorNames: ["Energía", "Agricultura"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Energía renovable basada en biomasa tropical",
      website: "https://tropical-bioenergy.cr",
      contactEmail: "info@tropical-bioenergy.cr",
      contactPerson: "María Fernández",
    },
    {
      id: "7",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "EcoTourism Costa Rica",
      industry: "Tourism",
      country: "Costa Rica",
      overallSustainabilityScore: 91,
      taxonomyAlignmentPercentage: 89,
      totalGreenInvestment: 1200000,
      annualRevenue: 2800000,
      carbonFootprint: 45,
      energyConsumption: 320,
      waterConsumption: 420,
      euTaxonomySectorNames: ["Turismo", "Conservación"],
      sustainabilityMaturityLevel: "leader" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series B",
      description: "Turismo sostenible y conservación de biodiversidad",
      website: "https://ecotourism-cr.com",
      contactEmail: "hello@ecotourism-cr.com",
      contactPerson: "Carlos Mora",
    },
    // Empresas con taxonomía CO (Colombia)
    {
      id: "8",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Andean Solar Power",
      industry: "Clean Energy",
      country: "Colombia",
      overallSustainabilityScore: 84,
      taxonomyAlignmentPercentage: 82,
      totalGreenInvestment: 2800000,
      annualRevenue: 5200000,
      carbonFootprint: 110,
      energyConsumption: 720,
      waterConsumption: 850,
      euTaxonomySectorNames: ["Energía", "Infraestructura"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Energía solar en regiones andinas",
      website: "https://andean-solar.co",
      contactEmail: "contact@andean-solar.co",
      contactPerson: "Ana Rodríguez",
    },
    {
      id: "9",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Amazon Conservation Tech",
      industry: "Biotechnology",
      country: "Colombia",
      overallSustainabilityScore: 87,
      taxonomyAlignmentPercentage: 85,
      totalGreenInvestment: 950000,
      annualRevenue: 1800000,
      carbonFootprint: 65,
      energyConsumption: 280,
      waterConsumption: 380,
      euTaxonomySectorNames: ["Biotecnología", "Conservación"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Seed",
      description: "Tecnología para conservación de la Amazonía",
      website: "https://amazon-conservation.co",
      contactEmail: "info@amazon-conservation.co",
      contactPerson: "Luis Gómez",
    },
    // Empresas con taxonomía PA (Panamá)
    {
      id: "10",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Panama Canal Green",
      industry: "Water Management",
      country: "Panama",
      overallSustainabilityScore: 92,
      taxonomyAlignmentPercentage: 90,
      totalGreenInvestment: 3500000,
      annualRevenue: 7200000,
      carbonFootprint: 85,
      energyConsumption: 580,
      waterConsumption: 1200,
      euTaxonomySectorNames: ["Gestión del Agua", "Infraestructura"],
      sustainabilityMaturityLevel: "leader" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series B",
      description: "Gestión sostenible del agua del Canal de Panamá",
      website: "https://panama-canal-green.pa",
      contactEmail: "contact@panama-canal-green.pa",
      contactPerson: "Roberto Torres",
    },
    {
      id: "11",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Tropical Agriculture Solutions",
      industry: "Agriculture",
      country: "Panama",
      overallSustainabilityScore: 81,
      taxonomyAlignmentPercentage: 79,
      totalGreenInvestment: 1400000,
      annualRevenue: 3100000,
      carbonFootprint: 95,
      energyConsumption: 420,
      waterConsumption: 680,
      euTaxonomySectorNames: ["Agricultura", "Sostenibilidad"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Agricultura tropical sostenible y orgánica",
      website: "https://tropical-agriculture.pa",
      contactEmail: "hello@tropical-agriculture.pa",
      contactPerson: "Isabel Moreno",
    },
    {
      id: "12",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Ocean Energy Panama",
      industry: "Clean Energy",
      country: "Panama",
      overallSustainabilityScore: 94,
      taxonomyAlignmentPercentage: 92,
      totalGreenInvestment: 4200000,
      annualRevenue: 7800000,
      carbonFootprint: 55,
      energyConsumption: 850,
      waterConsumption: 320,
      euTaxonomySectorNames: ["Energía", "Marítimo"],
      sustainabilityMaturityLevel: "leader" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series C",
      description: "Energía marina y aprovechamiento de corrientes oceánicas",
      website: "https://ocean-energy.pa",
      contactEmail: "info@ocean-energy.pa",
      contactPerson: "Dr. Carlos Herrera",
    },
    {
      id: "13",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Sustainable Construction Panama",
      industry: "Construction",
      country: "Panama",
      overallSustainabilityScore: 76,
      taxonomyAlignmentPercentage: 74,
      totalGreenInvestment: 2100000,
      annualRevenue: 4500000,
      carbonFootprint: 180,
      energyConsumption: 650,
      waterConsumption: 850,
      euTaxonomySectorNames: ["Construcción", "Materiales"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Construcción sostenible con materiales locales",
      website: "https://sustainable-construction.pa",
      contactEmail: "contact@sustainable-construction.pa",
      contactPerson: "María González",
    },
    {
      id: "14",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Biodiversity Research Institute",
      industry: "Biotechnology",
      country: "Costa Rica",
      overallSustainabilityScore: 89,
      taxonomyAlignmentPercentage: 87,
      totalGreenInvestment: 1800000,
      annualRevenue: 3200000,
      carbonFootprint: 70,
      energyConsumption: 380,
      waterConsumption: 450,
      euTaxonomySectorNames: ["Biotecnología", "Investigación"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series B",
      description: "Investigación en biodiversidad y conservación",
      website: "https://biodiversity-research.cr",
      contactEmail: "info@biodiversity-research.cr",
      contactPerson: "Dr. Elena Vargas",
    },
    {
      id: "15",
      userId: "mock-user",
      visibilityStatus: "visible" as any,
      viewsCount: 0,
      inquiriesCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      companyName: "Colombian Green Finance",
      industry: "Financial Services",
      country: "Colombia",
      overallSustainabilityScore: 83,
      taxonomyAlignmentPercentage: 81,
      totalGreenInvestment: 1500000,
      annualRevenue: 2800000,
      carbonFootprint: 45,
      energyConsumption: 220,
      waterConsumption: 180,
      euTaxonomySectorNames: ["Servicios Financieros", "Sostenibilidad"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Servicios financieros verdes y sostenibles",
      website: "https://colombian-green-finance.co",
      contactEmail: "hello@colombian-green-finance.co",
      contactPerson: "Santiago Pérez",
    },
  ];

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

        {/* Filtros y búsqueda mejorados */}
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
                onCountriesChange={setSelectedCountries}
                onSectorsChange={setSelectedSectors}
                onMinScoreChange={setSelectedMinScore}
                onFundingStagesChange={setSelectedFundingStages}
                onRevenueRangesChange={setSelectedRevenueRanges}
              />
            </div>
          </div>
        </motion.div>

        {/* Estadísticas mejoradas */}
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
                    onClick={() => addCompanyToSelection(company)}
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
                          {formatCurrency(company.totalGreenInvestment || 0)}
                        </div>
                        <div className="text-xs text-gray-400">
                          {t("portfolio_builder.total_green_investment")}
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
                    onClick={() => addCompanyToSelection(company)}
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
                            {formatCurrency(company.totalGreenInvestment || 0)}
                          </div>
                          <div className="text-xs text-gray-400">
                            {t("portfolio_builder.total_green_investment")}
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
    </div>
  );
}
