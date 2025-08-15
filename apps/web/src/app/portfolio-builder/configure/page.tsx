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
  Mail,
  Phone,
  MessageSquare,
  Send,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";
import CompanyDetailModal from "../../../components/portfolio-builder/CompanyDetailModal";
import { CompanyProfile } from "@cosmo/shared";

// Tipo extendido para empresas con pesos
interface CompanyWithWeight extends CompanyProfile {
  weight?: number;
  notes?: string;
}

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

  const [selectedCompanies, setSelectedCompanies] = useState<
    CompanyWithWeight[]
  >([]);
  const [portfolioKPIs, setPortfolioKPIs] = useState({
    taxonomyAlignment: 0,
    sustainableTurnover: 0,
    sustainableCapex: 0,
    sustainableOpex: 0,
    portfolioEsgScore: 0,
    sectorDiversification: 0,
    totalWeight: 0,
    totalCompanies: 0,
    totalInvestment: 0,
    avgSustainabilityScore: 0,
    avgTaxonomyAlignment: 0,
  });
  const [activeTab, setActiveTab] = useState("overview");
  const [portfolioName, setPortfolioName] = useState("Mi Portfolio Sostenible");
  const [portfolioDescription, setPortfolioDescription] = useState(
    "Portfolio de inversión sostenible con empresas cuidadosamente seleccionadas"
  );
  const [portfolioVisibility, setPortfolioVisibility] = useState("private");
  const [loading, setLoading] = useState(false);
  const [editingWeight, setEditingWeight] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState("");
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [contactSubject, setContactSubject] = useState("Interés en Inversión");
  const [contactMethod, setContactMethod] = useState<
    "email" | "phone" | "message"
  >("email");
  const [showCompanyDetail, setShowCompanyDetail] = useState(false);
  const [selectedCompanyDetail, setSelectedCompanyDetail] = useState<any>(null);
  const [weightMethod, setWeightMethod] = useState<
    "all" | "equal" | "market_cap" | "risk_adjusted" | "esg_score"
  >("all");

  // === CAMPOS DE NEGOCIO DEL PORTFOLIO ===
  const [totalInvestment, setTotalInvestment] = useState<number>(0);
  const [targetReturn, setTargetReturn] = useState<number>(0);
  const [investmentStrategy, setInvestmentStrategy] =
    useState<string>("esg_focused");
  const [riskProfile, setRiskProfile] = useState<string>("moderate");
  const [targetDate, setTargetDate] = useState<string>("");
  const [benchmark, setBenchmark] = useState<string>("");

  // Cargar datos del localStorage o API
  useEffect(() => {
    const loadPortfolioData = () => {
      try {
        const savedCompanies = localStorage.getItem("selectedCompanies");
        if (savedCompanies) {
          const companies = JSON.parse(savedCompanies);
          // Asignar pesos iniciales si no existen
          const companiesWithWeights = companies.map(
            (company: CompanyProfile, index: number) => ({
              ...company,
              weight: company.weight || Math.round(100 / companies.length),
              notes: company.notes || "",
            })
          );
          setSelectedCompanies(companiesWithWeights);
          // Recalcular KPIs basado en las empresas
          calculatePortfolioKPIs(companiesWithWeights);
        } else {
          // Si no hay empresas seleccionadas, redirigir a la página de selección
          router.push("/portfolio-builder/select");
        }
      } catch (error) {
        console.error("Error loading portfolio data:", error);
        router.push("/portfolio-builder/select");
      }
    };

    loadPortfolioData();
  }, [router]);

  const calculatePortfolioKPIs = (companies: CompanyWithWeight[]) => {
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

    // Usar sustainableTurnover real de las empresas
    const sustainableTurnover = companies.reduce((sum, c) => {
      return sum + ((c.sustainableTurnover || 0) * (c.weight || 0)) / 100;
    }, 0);

    const sustainableCapex = companies.reduce((sum, c) => {
      return sum + ((c.sustainableCapex || 0) * (c.weight || 0)) / 100;
    }, 0);

    const sustainableOpex = companies.reduce((sum, c) => {
      return sum + ((c.sustainableOpex || 0) * (c.weight || 0)) / 100;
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

    // Calcular total investment basado en sustainableTurnover
    const totalInvestment = companies.reduce(
      (sum, c) => sum + (c.sustainableTurnover || 0),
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
      // Calcular pesos normalizados sin redondear primero
      const normalizedWeights = selectedCompanies.map((company) => ({
        ...company,
        normalizedWeight: (company.weight || 0) / totalWeight,
      }));

      // Aplicar redondeo inteligente para que la suma sea exactamente 100%
      const updatedCompanies = normalizedWeights.map((company, index) => {
        let weight: number;
        if (index === normalizedWeights.length - 1) {
          // Para la última empresa, calcular el peso restante para que sume exactamente 100%
          const previousWeights = normalizedWeights
            .slice(0, index)
            .reduce((sum, c) => sum + Math.round(c.normalizedWeight * 100), 0);
          weight = 100 - previousWeights;
        } else {
          weight = Math.round(company.normalizedWeight * 100);
        }
        return {
          ...company,
          weight,
        };
      });

      setSelectedCompanies(updatedCompanies);
      calculatePortfolioKPIs(updatedCompanies);
    }
  };

  // Nueva función para calcular pesos inteligentes
  // Función para calcular pesos usando todos los métodos combinados
  const calculateAllMethodsWeights = () => {
    if (selectedCompanies.length === 0) return;

    // 1. Calcular promedios
    const avgESGScore =
      selectedCompanies.reduce(
        (sum, c) => sum + (c.overallSustainabilityScore || 0),
        0
      ) / selectedCompanies.length;

    const totalSustainableTurnover = selectedCompanies.reduce(
      (sum, c) => sum + (c.sustainableTurnover || 0),
      0
    );

    // 2. Calcular pesos inteligentes
    const allMethodsWeights = selectedCompanies.map((company) => {
      // Peso base igual (50%)
      const equalWeight = 100 / selectedCompanies.length;

      // Ajuste por ESG Score (30%)
      const esgScore = company.overallSustainabilityScore || 0;
      const esgAdjustment = ((esgScore - avgESGScore) / 100) * 30;

      // Ajuste por Sustainable Turnover (20%)
      const sustainableRatio =
        totalSustainableTurnover > 0
          ? (company.sustainableTurnover || 0) / totalSustainableTurnover
          : 1 / selectedCompanies.length;
      const sustainableAdjustment =
        (sustainableRatio - 1 / selectedCompanies.length) * 20;

      // Peso final
      let finalWeight = equalWeight + esgAdjustment + sustainableAdjustment;

      // Asegurar que el peso no sea negativo
      finalWeight = Math.max(finalWeight, 5); // Mínimo 5%

      return {
        ...company,
        weight: finalWeight,
      };
    });

    // 3. Normalizar para que sumen 100%
    const totalCalculatedWeight = allMethodsWeights.reduce(
      (sum, c) => sum + c.weight,
      0
    );

    const normalizedCompanies = allMethodsWeights.map((company, index) => {
      let weight: number;
      if (index === allMethodsWeights.length - 1) {
        // Para la última empresa, calcular el peso restante
        const previousWeights = allMethodsWeights
          .slice(0, index)
          .reduce(
            (sum, c) =>
              sum + Math.round((c.weight / totalCalculatedWeight) * 100),
            0
          );
        weight = 100 - previousWeights;
      } else {
        weight = Math.round((company.weight / totalCalculatedWeight) * 100);
      }
      return {
        ...company,
        weight,
      };
    });

    setSelectedCompanies(normalizedCompanies);
    calculatePortfolioKPIs(normalizedCompanies);
  };

  // Función para calcular solo pesos base iguales
  const calculateEqualWeights = () => {
    if (selectedCompanies.length === 0) return;

    const equalWeight = 100 / selectedCompanies.length;
    const updatedCompanies = selectedCompanies.map((company) => ({
      ...company,
      weight: equalWeight,
    }));

    setSelectedCompanies(updatedCompanies);
    calculatePortfolioKPIs(updatedCompanies);
  };

  // Función para calcular pesos por Market Cap
  const calculateMarketCapWeights = () => {
    if (selectedCompanies.length === 0) return;

    // Usar annualRevenue como proxy de market cap (en un escenario real vendría de API externa)
    const totalMarketCap = selectedCompanies.reduce(
      (sum, c) => sum + (c.annualRevenue || 0),
      0
    );

    const marketCapWeights = selectedCompanies.map((company) => {
      const marketCapRatio =
        totalMarketCap > 0
          ? (company.annualRevenue || 0) / totalMarketCap
          : 1 / selectedCompanies.length;

      const weight = marketCapRatio * 100;

      return {
        ...company,
        weight: Math.max(weight, 5), // Mínimo 5%
      };
    });

    // Normalizar para que sumen 100%
    const totalCalculatedWeight = marketCapWeights.reduce(
      (sum, c) => sum + c.weight,
      0
    );

    const normalizedCompanies = marketCapWeights.map((company, index) => {
      let weight: number;
      if (index === marketCapWeights.length - 1) {
        const previousWeights = marketCapWeights
          .slice(0, index)
          .reduce(
            (sum, c) =>
              sum + Math.round((c.weight / totalCalculatedWeight) * 100),
            0
          );
        weight = 100 - previousWeights;
      } else {
        weight = Math.round((company.weight / totalCalculatedWeight) * 100);
      }
      return {
        ...company,
        weight,
      };
    });

    setSelectedCompanies(normalizedCompanies);
    calculatePortfolioKPIs(normalizedCompanies);
  };

  // Función para calcular pesos ajustados por riesgo
  const calculateRiskAdjustedWeights = () => {
    if (selectedCompanies.length === 0) return;

    const riskAdjustedWeights = selectedCompanies.map((company) => {
      // Calcular score de riesgo (menor = mejor)
      let riskScore = 0;

      // Riesgo ESG (inverso del ESG score)
      const esgRisk = 100 - (company.overallSustainabilityScore || 50);
      riskScore += esgRisk * 0.4; // 40% del peso

      // Riesgo geográfico (simplificado por país)
      const countryRisk = getCountryRisk(company.country);
      riskScore += countryRisk * 0.3; // 30% del peso

      // Riesgo de sector (simplificado)
      const sectorRisk = getSectorRisk(company.industry);
      riskScore += sectorRisk * 0.3; // 30% del peso

      // Convertir a peso (menor riesgo = mayor peso)
      const maxRiskScore = 100;
      const riskAdjustedWeight =
        ((maxRiskScore - riskScore) / maxRiskScore) * 100;

      return {
        ...company,
        weight: Math.max(riskAdjustedWeight, 5), // Mínimo 5%
      };
    });

    // Normalizar para que sumen 100%
    const totalCalculatedWeight = riskAdjustedWeights.reduce(
      (sum, c) => sum + c.weight,
      0
    );

    const normalizedCompanies = riskAdjustedWeights.map((company, index) => {
      let weight: number;
      if (index === riskAdjustedWeights.length - 1) {
        const previousWeights = riskAdjustedWeights
          .slice(0, index)
          .reduce(
            (sum, c) =>
              sum + Math.round((c.weight / totalCalculatedWeight) * 100),
            0
          );
        weight = 100 - previousWeights;
      } else {
        weight = Math.round((company.weight / totalCalculatedWeight) * 100);
      }
      return {
        ...company,
        weight,
      };
    });

    setSelectedCompanies(normalizedCompanies);
    calculatePortfolioKPIs(normalizedCompanies);
  };

  // Función para calcular pesos por ESG Score
  const calculateESGScoreWeights = () => {
    if (selectedCompanies.length === 0) return;

    const totalESGScore = selectedCompanies.reduce(
      (sum, c) => sum + (c.overallSustainabilityScore || 0),
      0
    );

    const esgScoreWeights = selectedCompanies.map((company) => {
      const esgScore = company.overallSustainabilityScore || 0;
      const esgRatio =
        totalESGScore > 0
          ? esgScore / totalESGScore
          : 1 / selectedCompanies.length;
      const weight = esgRatio * 100;

      return {
        ...company,
        weight: Math.max(weight, 5), // Mínimo 5%
      };
    });

    // Normalizar para que sumen 100%
    const totalCalculatedWeight = esgScoreWeights.reduce(
      (sum, c) => sum + c.weight,
      0
    );

    const normalizedCompanies = esgScoreWeights.map((company, index) => {
      let weight: number;
      if (index === esgScoreWeights.length - 1) {
        const previousWeights = esgScoreWeights
          .slice(0, index)
          .reduce(
            (sum, c) =>
              sum + Math.round((c.weight / totalCalculatedWeight) * 100),
            0
          );
        weight = 100 - previousWeights;
      } else {
        weight = Math.round((company.weight / totalCalculatedWeight) * 100);
      }
      return {
        ...company,
        weight,
      };
    });

    setSelectedCompanies(normalizedCompanies);
    calculatePortfolioKPIs(normalizedCompanies);
  };

  // Funciones auxiliares para cálculo de riesgo
  const getCountryRisk = (country: string): number => {
    // Mapeo simplificado de riesgo por país
    const countryRiskMap: { [key: string]: number } = {
      Germany: 10,
      Switzerland: 5,
      "United Kingdom": 15,
      "United States": 20,
      Colombia: 40,
      "Costa Rica": 35,
      Panama: 30,
      Spain: 25,
      France: 20,
      Netherlands: 15,
    };
    return countryRiskMap[country] || 30; // Default 30
  };

  const getSectorRisk = (industry: string): number => {
    // Mapeo simplificado de riesgo por sector
    const sectorRiskMap: { [key: string]: number } = {
      Technology: 25,
      Healthcare: 30,
      Finance: 35,
      Energy: 40,
      Manufacturing: 30,
      "Consumer Goods": 25,
      "Real Estate": 35,
      Transportation: 30,
    };
    return sectorRiskMap[industry] || 30; // Default 30
  };

  const handleContactCompanies = () => {
    setShowContactModal(true);
  };

  const sendContactRequests = async () => {
    setLoading(true);
    try {
      // Aquí iría la lógica para enviar las solicitudes de contacto
      console.log("Sending contact requests:", {
        companies: selectedCompanies,
        subject: contactSubject,
        message: contactMessage,
        method: contactMethod,
      });

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      setShowContactModal(false);
      setContactMessage("");
      setContactSubject("Interés en Inversión");

      // Mostrar mensaje de éxito y navegar
      alert("Solicitudes de contacto enviadas exitosamente");
      router.push("/portfolio-builder");
    } catch (error) {
      console.error("Error sending contact requests:", error);
      alert("Error al enviar las solicitudes de contacto");
    } finally {
      setLoading(false);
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
    // Validar que los pesos sumen 100%
    if (portfolioKPIs.totalWeight !== 100) {
      let shouldNormalize = false;

      shouldNormalize = window.confirm(
        `Los pesos actuales suman ${portfolioKPIs.totalWeight}%. ¿Te gustaría recalcular los pesos usando el método "${weightMethod === "all" ? "Todos los Métodos" : weightMethod === "equal" ? "Peso Igual" : weightMethod === "market_cap" ? "Capitalización de Mercado" : weightMethod === "risk_adjusted" ? "Ajustado por Riesgo" : "Score ESG"}"?`
      );

      if (shouldNormalize) {
        if (weightMethod === "all") {
          calculateAllMethodsWeights();
        } else if (weightMethod === "equal") {
          calculateEqualWeights();
        } else if (weightMethod === "market_cap") {
          calculateMarketCapWeights();
        } else if (weightMethod === "risk_adjusted") {
          calculateRiskAdjustedWeights();
        } else if (weightMethod === "esg_score") {
          calculateESGScoreWeights();
        } else {
          normalizeWeights();
        }
        return; // Salir para que el usuario pueda revisar los pesos normalizados
      } else {
        alert(
          "Por favor, ajusta los pesos para que sumen exactamente 100% antes de guardar el portfolio."
        );
        return;
      }
    }

    // Validar que el nombre del portfolio no esté vacío
    if (!portfolioName.trim()) {
      alert("Por favor, ingresa un nombre para el portfolio.");
      return;
    }

    setLoading(true);
    try {
      // Preparar datos del portfolio para enviar al backend
      const portfolioData = {
        name: portfolioName,
        description: portfolioDescription,
        visibility: portfolioVisibility,
        companies: selectedCompanies.map((company) => ({
          companyProfileId: company.id,
          weight: company.weight || 0,
          notes: company.notes || "",
        })),
        weightMethod,
        weightStrategy: "fixed" as const,
        totalInvestment,
        targetReturn,
        investmentStrategy,
        riskProfile,
        targetDate: targetDate ? new Date(targetDate) : undefined,
        benchmark,
      };

      console.log("Saving portfolio:", portfolioData);

      // Enviar al backend
      const response = await fetch("/api/portfolios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify(portfolioData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const savedPortfolio = await response.json();
      console.log("Portfolio saved successfully:", savedPortfolio);

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mostrar opción para contactar empresas
      const shouldContact = window.confirm(
        "¡Portfolio guardado exitosamente! ¿Te gustaría contactar a las empresas seleccionadas?"
      );

      if (shouldContact) {
        setShowContactModal(true);
      } else {
        // Navegar a la página principal
        router.push("/portfolio-builder");
      }
    } catch (error) {
      console.error("Error saving portfolio:", error);
      alert("Error al guardar el portfolio");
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
                  <span>
                    {loading
                      ? t("portfolio_builder.saving")
                      : t("portfolio_builder.save_portfolio")}
                  </span>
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
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.sustainable_capex")}
                      </p>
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
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.sustainable_opex")}
                      </p>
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
                      <p className="text-sm text-gray-400">
                        {t("portfolio_builder.sector_distribution")}
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {portfolioKPIs.sectorDiversification.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {t("portfolio_builder.herfindahl_index")} (menor = más
                    diversificado)
                  </div>
                </motion.div>
              </div>

              {/* Lista de empresas */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">
                    {t("portfolio_builder.companies")} (
                    {selectedCompanies.length})
                  </h3>
                </div>

                {/* Método de asignación de pesos */}
                <div className="mb-6 p-4 bg-gray-800/30 border border-border-subtle rounded-xl">
                  <h4 className="text-sm font-medium text-gray-400 mb-3">
                    {t("portfolio_builder.weight_methods.title")}
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
                    <button
                      onClick={() => {
                        setWeightMethod("all");
                        calculateAllMethodsWeights();
                      }}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        weightMethod === "all"
                          ? "bg-gradient-to-r from-primary-green/20 to-blue-600/20 text-primary-green border border-primary-green/30"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-700/70 border border-gray-600/30"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">
                          {t("portfolio_builder.weight_methods.all")}
                        </div>
                        <div className="text-xs opacity-75">
                          {t(
                            "portfolio_builder.weight_methods.all_description"
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setWeightMethod("equal");
                        calculateEqualWeights();
                      }}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        weightMethod === "equal"
                          ? "bg-primary-green/20 text-primary-green border border-primary-green/30"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-700/70 border border-gray-600/30"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">
                          {t("portfolio_builder.weight_methods.equal")}
                        </div>
                        <div className="text-xs opacity-75">
                          {t(
                            "portfolio_builder.weight_methods.equal_description"
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setWeightMethod("market_cap");
                        calculateMarketCapWeights();
                      }}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        weightMethod === "market_cap"
                          ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-700/70 border border-gray-600/30"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">
                          {t("portfolio_builder.weight_methods.market_cap")}
                        </div>
                        <div className="text-xs opacity-75">
                          {t(
                            "portfolio_builder.weight_methods.market_cap_description"
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setWeightMethod("risk_adjusted");
                        calculateRiskAdjustedWeights();
                      }}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        weightMethod === "risk_adjusted"
                          ? "bg-orange-600/20 text-orange-400 border border-orange-500/30"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-700/70 border border-gray-600/30"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">
                          {t("portfolio_builder.weight_methods.risk_adjusted")}
                        </div>
                        <div className="text-xs opacity-75">
                          {t(
                            "portfolio_builder.weight_methods.risk_adjusted_description"
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setWeightMethod("esg_score");
                        calculateESGScoreWeights();
                      }}
                      className={`px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        weightMethod === "esg_score"
                          ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-gray-700/50 text-gray-300 hover:bg-gray-700/70 border border-gray-600/30"
                      }`}
                    >
                      <div className="text-center">
                        <div className="font-semibold">
                          {t("portfolio_builder.weight_methods.esg_score")}
                        </div>
                        <div className="text-xs opacity-75">
                          {t(
                            "portfolio_builder.weight_methods.esg_score_description"
                          )}
                        </div>
                      </div>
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
                              <div className="flex items-center space-x-1">
                                <Scale className="h-4 w-4" />
                                <span className="text-blue-400">
                                  {company.taxonomyAlignmentPercentage}%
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
                                  setWeightInput(
                                    (company.weight || 0).toString()
                                  );
                                }}
                                className="text-lg font-bold text-primary-green hover:text-primary-green-light transition-colors"
                              >
                                {company.weight || 0}%
                              </button>
                            )}
                            <div className="text-xs text-gray-400">Peso</div>
                          </div>

                          {/* Acciones */}
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => openCompanyDetail(company)}
                              className="p-2 hover:bg-blue-500/20 rounded-lg transition-colors"
                              title="Ver detalles"
                            >
                              <Eye className="h-4 w-4 text-blue-400" />
                            </button>
                            <button
                              onClick={() => removeCompany(company.id)}
                              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                              title="Eliminar del portfolio"
                            >
                              <Trash2 className="h-4 w-4 text-red-400" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Información de contacto y notas */}
                      <div className="mt-3 pt-3 border-t border-border-subtle">
                        <div className="flex items-center space-x-4 text-sm text-gray-400">
                          {company.contactEmail && (
                            <div className="flex items-center space-x-1">
                              <Mail className="h-4 w-4" />
                              <span>{company.contactEmail}</span>
                            </div>
                          )}
                          {company.contactPhone && (
                            <div className="flex items-center space-x-1">
                              <Phone className="h-4 w-4" />
                              <span>{company.contactPhone}</span>
                            </div>
                          )}
                        </div>
                        {company.notes && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-400 italic">
                              "{company.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Total de pesos y método actual */}
                <div className="mt-6 pt-4 border-t border-border-subtle">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-400">
                        Total de pesos:
                      </span>
                      <span
                        className={`text-lg font-bold ${portfolioKPIs.totalWeight === 100 ? "text-emerald-400" : "text-yellow-400"}`}
                      >
                        {portfolioKPIs.totalWeight}%
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">Método:</span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          weightMethod === "all"
                            ? "bg-gradient-to-r from-primary-green/20 to-blue-600/20 text-primary-green"
                            : weightMethod === "equal"
                              ? "bg-primary-green/20 text-primary-green"
                              : weightMethod === "market_cap"
                                ? "bg-blue-600/20 text-blue-400"
                                : weightMethod === "risk_adjusted"
                                  ? "bg-orange-600/20 text-orange-400"
                                  : "bg-emerald-600/20 text-emerald-400"
                        }`}
                      >
                        {weightMethod === "all"
                          ? t("portfolio_builder.weight_methods.all")
                          : weightMethod === "equal"
                            ? t("portfolio_builder.weight_methods.equal")
                            : weightMethod === "market_cap"
                              ? t("portfolio_builder.weight_methods.market_cap")
                              : weightMethod === "risk_adjusted"
                                ? t(
                                    "portfolio_builder.weight_methods.risk_adjusted"
                                  )
                                : t(
                                    "portfolio_builder.weight_methods.esg_score"
                                  )}
                      </span>
                    </div>
                  </div>
                  {portfolioKPIs.totalWeight !== 100 && (
                    <div className="text-sm text-yellow-400">
                      ⚠️ Los pesos deben sumar 100%. Selecciona un método de
                      asignación para ajustar automáticamente.
                    </div>
                  )}
                  {weightMethod === "manual" && (
                    <div className="text-sm text-blue-400 mt-2">
                      💡 Modo manual: Puedes ajustar los pesos individualmente
                      haciendo clic en cada porcentaje.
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

                  {/* === CAMPOS DE NEGOCIO DEL PORTFOLIO === */}
                  <div className="border-t border-border-subtle pt-6">
                    <h4 className="text-lg font-semibold text-white mb-4">
                      Parámetros de Inversión
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Inversión Total (€)
                        </label>
                        <input
                          type="number"
                          value={totalInvestment}
                          onChange={(e) =>
                            setTotalInvestment(Number(e.target.value))
                          }
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Retorno Objetivo (%)
                        </label>
                        <input
                          type="number"
                          value={targetReturn}
                          onChange={(e) =>
                            setTargetReturn(Number(e.target.value))
                          }
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Estrategia de Inversión
                        </label>
                        <select
                          value={investmentStrategy}
                          onChange={(e) =>
                            setInvestmentStrategy(e.target.value)
                          }
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                        >
                          <option value="esg_focused">Enfoque ESG</option>
                          <option value="sustainable_growth">
                            Crecimiento Sostenible
                          </option>
                          <option value="impact_investing">
                            Inversión de Impacto
                          </option>
                          <option value="green_tech">Tecnología Verde</option>
                          <option value="diversified">Diversificado</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Perfil de Riesgo
                        </label>
                        <select
                          value={riskProfile}
                          onChange={(e) => setRiskProfile(e.target.value)}
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                        >
                          <option value="conservative">Conservador</option>
                          <option value="moderate">Moderado</option>
                          <option value="aggressive">Agresivo</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Fecha Objetivo
                        </label>
                        <input
                          type="date"
                          value={targetDate}
                          onChange={(e) => setTargetDate(e.target.value)}
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Benchmark
                        </label>
                        <input
                          type="text"
                          value={benchmark}
                          onChange={(e) => setBenchmark(e.target.value)}
                          className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                          placeholder="Ej: MSCI World ESG"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Modal de Contacto */}
      <AnimatePresence>
        {showContactModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowContactModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900/95 border border-border-subtle rounded-2xl p-6 w-full max-w-2xl backdrop-blur-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                  <MessageSquare className="h-6 w-6 text-blue-400" />
                  <span>Contactar Empresas Seleccionadas</span>
                </h3>
                <button
                  onClick={() => setShowContactModal(false)}
                  className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Empresas seleccionadas */}
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-3">
                    Empresas a contactar ({selectedCompanies.length})
                  </h4>
                  <div className="max-h-32 overflow-y-auto space-y-2">
                    {selectedCompanies.map((company) => (
                      <div
                        key={company.id}
                        className="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg"
                      >
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-lg flex items-center justify-center">
                          <Building2 className="h-4 w-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-white">
                            {company.companyName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {company.industry} • {company.country}
                          </p>
                        </div>
                        <div className="text-xs text-gray-400">
                          {company.contactEmail || company.contactPhone ? (
                            <div className="flex items-center space-x-1">
                              <CheckCircle2 className="h-3 w-3 text-green-400" />
                              <span>Contacto disponible</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-1">
                              <AlertTriangle className="h-3 w-3 text-yellow-400" />
                              <span>Sin contacto</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Método de contacto */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">
                    Método de contacto
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="email"
                        checked={contactMethod === "email"}
                        onChange={(e) =>
                          setContactMethod(
                            e.target.value as "email" | "phone" | "message"
                          )
                        }
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-300">Email</span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="phone"
                        checked={contactMethod === "phone"}
                        onChange={(e) =>
                          setContactMethod(
                            e.target.value as "email" | "phone" | "message"
                          )
                        }
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-300">Teléfono</span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="message"
                        checked={contactMethod === "message"}
                        onChange={(e) =>
                          setContactMethod(
                            e.target.value as "email" | "phone" | "message"
                          )
                        }
                        className="text-blue-500 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <MessageSquare className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-300">Mensaje interno</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Asunto */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Asunto
                  </label>
                  <input
                    type="text"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 transition-colors"
                    placeholder="Asunto del mensaje"
                  />
                </div>

                {/* Mensaje */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Mensaje
                  </label>
                  <textarea
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    rows={4}
                    className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 transition-colors resize-none"
                    placeholder="Escribe tu mensaje personalizado para las empresas..."
                  />
                </div>

                {/* Botones */}
                <div className="flex justify-end space-x-4 pt-4 border-t border-border-subtle">
                  <button
                    onClick={() => setShowContactModal(false)}
                    className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={sendContactRequests}
                    disabled={loading || !contactMessage.trim()}
                    className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all duration-200"
                  >
                    {loading ? (
                      <RefreshCw className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                    <span>
                      {loading ? "Enviando..." : "Enviar Solicitudes"}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de detalle de empresa */}
      <CompanyDetailModal
        company={selectedCompanyDetail}
        isOpen={showCompanyDetail}
        onClose={closeCompanyDetail}
        showContactButton={true}
        onContact={(company) => {
          setContactSubject(`Interés en ${company.companyName}`);
          setContactMessage(
            `Hola,\n\nMe interesa conocer más sobre ${company.companyName} y sus oportunidades de inversión.\n\nSaludos cordiales.`
          );
          closeCompanyDetail();
          setShowContactModal(true);
        }}
      />
    </div>
  );
}

export default function PortfolioConfigurePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-500 mx-auto mb-6"></div>
            <p className="text-gray-400 text-lg">
              Loading portfolio configuration...
            </p>
          </div>
        </div>
      }
    >
      <PortfolioConfigureContent />
    </Suspense>
  );
}
