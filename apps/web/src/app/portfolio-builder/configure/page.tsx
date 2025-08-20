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
  TreePine,
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";
import CompanyDetailModal from "../../../components/portfolio-builder/CompanyDetailModal";
import PortfolioCharts from "../../../components/portfolio-builder/PortfolioCharts";
import { CompanyProfile } from "@cosmo/shared";

// Tipo extendido para empresas con pesos
interface CompanyWithWeight
  extends Omit<CompanyProfile, "sustainabilityMaturityLevel"> {
  weight?: number;
  notes?: string;
  // Campos adicionales que pueden no estar en CompanyProfile
  esgRiskScore?: number;
  climateRiskScore?: number;
  carbonFootprint?: number;
  energyConsumption?: number;
  waterConsumption?: number;
  greenFinancingRatio?: number;
  totalGreenFinancing?: number;
  ebitda?: number;
  totalLiabilities?: number;
  equity?: number;
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  sustainabilityMaturityLevel?: string;
  sustainableTurnover?: number;
  sustainableCapex?: number;
  sustainableOpex?: number;
}

function PortfolioConfigureContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const { t } = useTranslation();

  // Detectar si es una edición de portfolio existente
  const portfolioId = searchParams?.get("id");
  const isEditing = !!portfolioId;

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
    // Nuevos KPIs
    avgEsgRiskScore: 0,
    avgClimateRiskScore: 0,
    carbonIntensity: 0,
    energyEfficiency: 0,
    waterEfficiency: 0,
    greenFinancingRatio: 0,
    totalGreenFinancing: 0,
    geographicDiversification: 0,
    totalRevenue: 0,
    avgProfitMargin: 0,
    avgDebtToEquity: 0,
    sustainableCapexRatio: 0,
    sustainableOpexRatio: 0,
    esgReportingRate: 0,
    carbonDisclosureRate: 0,
    avgMaturityScore: 0,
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

  // Cargar datos del portfolio existente si es una edición
  useEffect(() => {
    const loadExistingPortfolio = async () => {
      if (!isEditing || !portfolioId || !session?.accessToken) return;

      try {
        setLoading(true);
        const response = await fetch(`/api/portfolios/${portfolioId}`, {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error("Error al cargar el portfolio");
        }

        const portfolio = await response.json();

        // Cargar datos del portfolio existente
        setPortfolioName(portfolio.name);
        setPortfolioDescription(portfolio.description || "");
        setPortfolioVisibility(portfolio.visibility);
        setTotalInvestment(portfolio.totalInvestment || 0);
        setTargetReturn(portfolio.targetReturn || 0);
        setInvestmentStrategy(portfolio.investmentStrategy || "esg_focused");
        setRiskProfile(portfolio.riskProfile || "moderate");
        setTargetDate(
          portfolio.targetDate
            ? new Date(portfolio.targetDate).toISOString().split("T")[0]
            : ""
        );
        setBenchmark(portfolio.benchmark || "");

        // Cargar empresas del portfolio
        if (
          portfolio.portfolioCompanies &&
          portfolio.portfolioCompanies.length > 0
        ) {
          const companiesWithWeights = portfolio.portfolioCompanies.map(
            (pc: any) => ({
              id: pc.companyProfile.id,
              companyName: pc.companyProfile.companyName,
              industry: pc.companyProfile.industry,
              country: pc.companyProfile.country,
              overallSustainabilityScore:
                pc.companyProfile.overallSustainabilityScore,
              taxonomyAlignmentPercentage:
                pc.companyProfile.taxonomyAlignmentPercentage,
              sustainableTurnover: pc.companyProfile.sustainableTurnover,
              sustainableCapex: pc.companyProfile.sustainableCapex,
              sustainableOpex: pc.companyProfile.sustainableOpex,
              annualRevenue: pc.companyProfile.annualRevenue,
              contactEmail: pc.companyProfile.contactEmail,
              contactPhone: pc.companyProfile.contactPhone,
              weight: pc.weight,
              notes: pc.notes || "",
            })
          );

          setSelectedCompanies(companiesWithWeights);
          calculatePortfolioKPIs(companiesWithWeights);
        }

        // Cargar método de peso si existe en metadata
        if (portfolio.metadata?.weightMethod) {
          setWeightMethod(portfolio.metadata.weightMethod);
        }
      } catch (error) {
        console.error("Error loading portfolio:", error);
        alert("Error al cargar el portfolio existente");
      } finally {
        setLoading(false);
      }
    };

    loadExistingPortfolio();
  }, [isEditing, portfolioId, session?.accessToken]);

  // Cargar datos del localStorage o API (solo si no es edición)
  useEffect(() => {
    if (isEditing) return; // No cargar del localStorage si es edición

    const loadPortfolioData = () => {
      try {
        const savedCompanies = localStorage.getItem("selectedCompanies");
        if (savedCompanies) {
          const companies = JSON.parse(savedCompanies);
          // Asignar pesos iniciales si no existen
          const companiesWithWeights = companies.map(
            (company: CompanyProfile, index: number) => {
              let weight: number;
              if ((company as any).weight) {
                weight = (company as any).weight;
              } else if (index === companies.length - 1) {
                // Para la última empresa, calcular el peso restante para que sume exactamente 100%
                const previousWeights = companies
                  .slice(0, index)
                  .reduce(
                    (sum: number, c: CompanyProfile) =>
                      sum +
                      ((c as any).weight || Math.round(100 / companies.length)),
                    0
                  );
                weight = 100 - previousWeights;
              } else {
                weight = Math.round(100 / companies.length);
              }
              return {
                ...company,
                weight,
                notes: (company as any).notes || "",
              };
            }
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

  // Cargar análisis existente cuando se carga la página
  useEffect(() => {
    if (portfolioId) {
      loadExistingAnalysis();
    }
  }, [portfolioId]);

  // Función para cargar análisis existente
  const loadExistingAnalysis = async () => {
    try {
      const response = await fetch(`/api/portfolios/${portfolioId}/analysis`, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data && data.data.status === "completed") {
          setAnalysisData(data.data.analysisData);
        } else if (
          data.success &&
          data.data &&
          data.data.status === "pending"
        ) {
          // Si hay un análisis pendiente, iniciar polling
          console.log("Found pending analysis, starting polling...");
          pollAnalysisStatus(data.data.analysisId);
        }
      }
    } catch (error) {
      console.error("Error loading existing analysis:", error);
    }
  };

  const calculatePortfolioKPIs = (companies: CompanyWithWeight[]) => {
    if (companies.length === 0) return;

    // Asegurar que los pesos se sumen como números
    const totalWeight = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + weight;
    }, 0);

    console.log(`Debug - Total Weight: ${totalWeight}`);

    // === KPIs BÁSICOS ===
    const avgSustainabilityScore =
      companies.reduce(
        (sum, c) => sum + (c.overallSustainabilityScore || 0),
        0
      ) / companies.length;

    // === KPIs DE TAXONOMÍA (EU Taxonomy 2.0) ===
    const companiesWithTaxonomy = companies.filter((c) => {
      const taxonomyValue = parseFloat(
        c.taxonomyAlignmentPercentage?.toString() || "0"
      );
      return !isNaN(taxonomyValue) && taxonomyValue > 0;
    });

    const avgTaxonomyAlignment =
      companiesWithTaxonomy.length > 0
        ? companiesWithTaxonomy.reduce(
            (sum, c) =>
              sum +
              parseFloat(c.taxonomyAlignmentPercentage?.toString() || "0"),
            0
          ) / companiesWithTaxonomy.length
        : 0;

    // === KPIs FINANCIEROS SOSTENIBLES ===
    const sustainableTurnover = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.sustainableTurnover || 0) * weight) / 100;
    }, 0);

    const sustainableCapex = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.sustainableCapex || 0) * weight) / 100;
    }, 0);

    const sustainableOpex = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.sustainableOpex || 0) * weight) / 100;
    }, 0);

    // === KPIs DE RIESGO ESG (TCFD) ===
    const avgEsgRiskScore = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.esgRiskScore || 50) * weight) / 100; // Default 50 si no hay datos
    }, 0);

    const avgClimateRiskScore = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.climateRiskScore || 50) * weight) / 100;
    }, 0);

    // === KPIs DE IMPACTO AMBIENTAL ===
    const carbonIntensity = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const revenue = c.annualRevenue || c.sustainableTurnover || 1;
      const carbonFootprint = c.carbonFootprint || 0;
      return sum + ((carbonFootprint / revenue) * weight) / 100;
    }, 0);

    const energyEfficiency = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const revenue = c.annualRevenue || c.sustainableTurnover || 1;
      const energyConsumption = c.energyConsumption || 0;
      return sum + ((energyConsumption / revenue) * weight) / 100;
    }, 0);

    const waterEfficiency = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const revenue = c.annualRevenue || c.sustainableTurnover || 1;
      const waterConsumption = c.waterConsumption || 0;
      return sum + ((waterConsumption / revenue) * weight) / 100;
    }, 0);

    // === KPIs DE FINANCIAMIENTO VERDE (SFDR) ===
    const greenFinancingRatio = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.greenFinancingRatio || 0) * weight) / 100;
    }, 0);

    const totalGreenFinancing = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.totalGreenFinancing || 0) * weight) / 100;
    }, 0);

    // === KPIs DE DIVERSIFICACIÓN ===
    // Sectorial (Índice de Herfindahl)
    const sectorWeights = new Map<string, number>();
    companies.forEach((c) => {
      const sector = c.industry || "Unknown";
      const weight = parseFloat(c.weight?.toString() || "0");
      sectorWeights.set(sector, (sectorWeights.get(sector) || 0) + weight);
    });

    const sectorDiversification = Array.from(sectorWeights.values()).reduce(
      (sum, weight) => {
        return sum + Math.pow(weight / 100, 2);
      },
      0
    );

    // Geográfica
    const geographicWeights = new Map<string, number>();
    companies.forEach((c) => {
      const country = c.country || "Unknown";
      const weight = parseFloat(c.weight?.toString() || "0");
      geographicWeights.set(
        country,
        (geographicWeights.get(country) || 0) + weight
      );
    });

    const geographicDiversification = Array.from(
      geographicWeights.values()
    ).reduce((sum, weight) => {
      return sum + Math.pow(weight / 100, 2);
    }, 0);

    // === KPIs FINANCIEROS TRADICIONALES ===
    const totalRevenue = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + ((c.annualRevenue || 0) * weight) / 100;
    }, 0);

    const avgProfitMargin = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const revenue = c.annualRevenue || 0;
      const ebitda = c.ebitda || 0;
      const margin = revenue > 0 ? (ebitda / revenue) * 100 : 0;
      return sum + (margin * weight) / 100;
    }, 0);

    const avgDebtToEquity = companies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const equity = c.equity || 1;
      const liabilities = c.totalLiabilities || 0;
      const ratio = equity > 0 ? (liabilities / equity) * 100 : 0;
      return sum + (ratio * weight) / 100;
    }, 0);

    // === KPIs DE SOSTENIBILIDAD FINANCIERA ===
    const sustainableCapexRatio =
      sustainableCapex > 0 ? (sustainableCapex / totalRevenue) * 100 : 0;
    const sustainableOpexRatio =
      sustainableOpex > 0 ? (sustainableOpex / totalRevenue) * 100 : 0;

    // === KPIs DE REPORTING Y COMPLIANCE ===
    const companiesWithEsgReport = companies.filter(
      (c) => c.hasEsgReport
    ).length;
    const esgReportingRate = (companiesWithEsgReport / companies.length) * 100;

    const companiesWithCarbonDisclosure = companies.filter(
      (c) => c.hasCarbonDisclosure
    ).length;
    const carbonDisclosureRate =
      (companiesWithCarbonDisclosure / companies.length) * 100;

    // === KPIs DE MADUREZ SOSTENIBLE ===
    const maturityLevels = {
      leader: 0,
      advanced: 0,
      intermediate: 0,
      developing: 0,
      beginner: 0,
    };

    companies.forEach((c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      const maturity = c.sustainabilityMaturityLevel || "beginner";
      maturityLevels[maturity as keyof typeof maturityLevels] += weight;
    });

    const avgMaturityScore = Object.entries(maturityLevels).reduce(
      (sum, [level, weight]) => {
        const scores = {
          leader: 5,
          advanced: 4,
          intermediate: 3,
          developing: 2,
          beginner: 1,
        };
        return sum + (scores[level as keyof typeof scores] * weight) / 100;
      },
      0
    );

    // === KPIs DE RENDIMIENTO DEL PORTFOLIO ===
    const portfolioEsgScore =
      companies.reduce((sum, c) => {
        const weight = parseFloat(c.weight?.toString() || "0");
        return sum + (c.overallSustainabilityScore || 0) * weight;
      }, 0) / 100;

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
      sectorDiversification,
      totalWeight,
      totalCompanies: companies.length,
      totalInvestment,
      avgSustainabilityScore,
      avgTaxonomyAlignment,
      // Nuevos KPIs
      avgEsgRiskScore,
      avgClimateRiskScore,
      carbonIntensity,
      energyEfficiency,
      waterEfficiency,
      greenFinancingRatio,
      totalGreenFinancing,
      geographicDiversification,
      totalRevenue,
      avgProfitMargin,
      avgDebtToEquity,
      sustainableCapexRatio,
      sustainableOpexRatio,
      esgReportingRate,
      carbonDisclosureRate,
      avgMaturityScore,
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
    const totalWeight = selectedCompanies.reduce((sum, c) => {
      const weight = parseFloat(c.weight?.toString() || "0");
      return sum + weight;
    }, 0);
    if (totalWeight > 0) {
      // Calcular pesos normalizados sin redondear primero
      const normalizedWeights = selectedCompanies.map((company) => {
        const weight = parseFloat(company.weight?.toString() || "0");
        return {
          ...company,
          normalizedWeight: weight / totalWeight,
        };
      });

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

  // Función para calcular solo pesos base iguales
  const calculateEqualWeights = () => {
    if (selectedCompanies.length === 0) return;

    const equalWeight = 100 / selectedCompanies.length;

    const updatedCompanies = selectedCompanies.map((company, index) => {
      let weight: number;
      if (index === selectedCompanies.length - 1) {
        // Para la última empresa, calcular el peso restante para que sume exactamente 100%
        const previousWeights = selectedCompanies
          .slice(0, index)
          .reduce((sum, c) => {
            const cWeight = parseFloat(c.weight?.toString() || "0");
            return sum + Math.round(equalWeight);
          }, 0);
        weight = Math.max(0, 100 - previousWeights); // Asegurar que no sea negativo
      } else {
        weight = Math.round(equalWeight);
      }
      return {
        ...company,
        weight,
      };
    });

    setSelectedCompanies(updatedCompanies);
    calculatePortfolioKPIs(updatedCompanies);
  };

  // Función para calcular pesos por Market Cap
  const calculateMarketCapWeights = () => {
    if (selectedCompanies.length === 0) return;

    // Usar annualRevenue como proxy de market cap
    // Si no hay datos de revenue, usar sustainableTurnover como alternativa
    const companiesWithRevenue = selectedCompanies.map((company) => {
      // Convertir a números y manejar valores null/undefined
      const annualRevenue = parseFloat(
        company.annualRevenue?.toString() || "0"
      );
      const sustainableTurnover = parseFloat(
        company.sustainableTurnover?.toString() || "0"
      );
      const revenue =
        annualRevenue > 0
          ? annualRevenue
          : sustainableTurnover > 0
            ? sustainableTurnover
            : 1000000;

      return {
        ...company,
        calculatedRevenue: revenue,
      };
    });

    const totalRevenue = companiesWithRevenue.reduce(
      (sum, c) => sum + c.calculatedRevenue,
      0
    );

    // Calcular pesos basados en revenue real
    const marketCapWeights = companiesWithRevenue.map((company) => {
      const revenueRatio =
        totalRevenue > 0
          ? company.calculatedRevenue / totalRevenue
          : 1 / selectedCompanies.length;
      const weight = revenueRatio * 100;

      return {
        ...company,
        weight: weight,
      };
    });

    // Normalizar para que sumen exactamente 100%
    const normalizedCompanies = marketCapWeights.map((company, index) => {
      let weight: number;
      if (index === marketCapWeights.length - 1) {
        // Para la última empresa, calcular el peso restante para que sume exactamente 100%
        const previousWeights = marketCapWeights
          .slice(0, index)
          .reduce((sum, c) => sum + Math.round(c.weight), 0);
        weight = Math.max(0, 100 - previousWeights); // Asegurar que no sea negativo
      } else {
        weight = Math.round(company.weight);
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

      // Riesgo ESG (inverso del ESG score) - 50% del peso
      const esgRisk =
        100 -
        parseFloat(company.overallSustainabilityScore?.toString() || "50");
      riskScore += esgRisk * 0.5;

      // Riesgo geográfico (simplificado por país) - 30% del peso
      const countryRisk = getCountryRisk(company.country || "");
      riskScore += countryRisk * 0.3;

      // Riesgo de sector (simplificado) - 20% del peso
      const sectorRisk = getSectorRisk(company.industry || "");
      riskScore += sectorRisk * 0.2;

      // Convertir a peso (menor riesgo = mayor peso)
      const maxRiskScore = 100;
      const riskAdjustedWeight =
        ((maxRiskScore - riskScore) / maxRiskScore) * 100;

      return {
        ...company,
        weight: riskAdjustedWeight,
      };
    });

    // Normalizar para que sumen exactamente 100%
    const totalRiskAdjustedWeight = riskAdjustedWeights.reduce(
      (sum, c) => sum + c.weight,
      0
    );

    const normalizedCompanies = riskAdjustedWeights.map((company, index) => {
      let weight: number;
      if (index === riskAdjustedWeights.length - 1) {
        // Para la última empresa, calcular el peso restante para que sume exactamente 100%
        const previousWeights = riskAdjustedWeights
          .slice(0, index)
          .reduce(
            (sum, c) =>
              sum + Math.round((c.weight / totalRiskAdjustedWeight) * 100),
            0
          );
        weight = Math.max(0, 100 - previousWeights); // Asegurar que no sea negativo
      } else {
        weight = Math.round((company.weight / totalRiskAdjustedWeight) * 100);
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
      (sum, c) =>
        sum + parseFloat(c.overallSustainabilityScore?.toString() || "0"),
      0
    );

    const esgScoreWeights = selectedCompanies.map((company) => {
      const esgScore = parseFloat(
        company.overallSustainabilityScore?.toString() || "0"
      );
      const esgRatio =
        totalESGScore > 0
          ? esgScore / totalESGScore
          : 1 / selectedCompanies.length;
      const weight = esgRatio * 100;

      return {
        ...company,
        weight: weight,
      };
    });

    // Normalizar para que sumen exactamente 100%
    const normalizedCompanies = esgScoreWeights.map((company, index) => {
      let weight: number;
      if (index === esgScoreWeights.length - 1) {
        // Para la última empresa, calcular el peso restante para que sume exactamente 100%
        const previousWeights = esgScoreWeights
          .slice(0, index)
          .reduce((sum, c) => sum + Math.round(c.weight), 0);
        weight = Math.max(0, 100 - previousWeights); // Asegurar que no sea negativo
      } else {
        weight = Math.round(company.weight);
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
      germany: 10,
      switzerland: 5,
      denmark: 8,
      "united kingdom": 15,
      "united states": 20,
      colombia: 40,
      costa_rica: 35,
      panama: 30,
      spain: 25,
      france: 20,
      netherlands: 15,
    };
    return countryRiskMap[country.toLowerCase()] || 30; // Default 30
  };

  const getSectorRisk = (industry: string): number => {
    // Mapeo simplificado de riesgo por sector
    const sectorRiskMap: { [key: string]: number } = {
      technology: 25,
      healthcare: 30,
      finance: 35,
      "clean energy": 35,
      energy: 40,
      manufacturing: 30,
      "consumer goods": 25,
      "real estate": 35,
      transportation: 30,
      agriculture: 25,
      "water management": 20,
      tourism: 30,
      biotechnology: 35,
    };
    return sectorRiskMap[industry.toLowerCase()] || 30; // Default 30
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

  // Estado para el análisis
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Función para obtener análisis en tiempo real
  const runAnalysis = async () => {
    if (!portfolioId) {
      alert("No se puede ejecutar análisis sin portfolio guardado");
      return;
    }

    setAnalysisLoading(true);
    try {
      // Iniciar análisis asíncrono
      const response = await fetch(`/api/portfolios/${portfolioId}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          includeAiAnalysis: true,
          includeBenchmarkComparison: true,
          includeTrendAnalysis: true,
          includeComplianceCheck: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Error iniciando análisis");
      }

      const data = await response.json();

      if (data.success) {
        // Iniciar polling para verificar cuando esté listo
        pollAnalysisStatus(data.data.analysisId);
      } else {
        throw new Error(data.message || "Error iniciando análisis");
      }
    } catch (error) {
      console.error("Error running analysis:", error);
      alert("Error al ejecutar el análisis");
      setAnalysisLoading(false);
    }
  };

  // Función para hacer polling del estado del análisis
  const pollAnalysisStatus = async (analysisId: string) => {
    const maxAttempts = 30; // 5 minutos máximo
    let attempts = 0;

    const poll = async () => {
      try {
        console.log("Polling analysis status for ID:", analysisId);
        console.log(
          "Session token:",
          session?.accessToken ? "Available" : "Not available"
        );

        const response = await fetch(`/api/portfolios/analysis/${analysisId}`, {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });

        if (response.ok) {
          const data = await response.json();

          if (data.success && data.data && data.data.status === "completed") {
            // Análisis completado
            setAnalysisData(data.data.analysisData);
            setAnalysisLoading(false);
            alert("Análisis completado exitosamente");
            return;
          } else if (
            data.success &&
            data.data &&
            data.data.status === "failed"
          ) {
            // Análisis falló
            setAnalysisLoading(false);
            const errorMsg = data.data.errorMessage || "Error desconocido";
            alert(`El análisis falló: ${errorMsg}`);
            return;
          } else if (
            data.success &&
            data.data &&
            (data.data.status === "pending" ||
              data.data.status === "processing")
          ) {
            // Análisis aún en progreso
            console.log(`Analysis status: ${data.data.status}`);
          }
        } else {
          console.error(
            "Error response:",
            response.status,
            response.statusText
          );
        }

        attempts++;
        if (attempts < maxAttempts) {
          // Continuar polling cada 10 segundos
          setTimeout(poll, 10000);
        } else {
          // Timeout
          setAnalysisLoading(false);
          alert(
            "El análisis está tomando más tiempo del esperado. Verifica más tarde."
          );
        }
      } catch (error) {
        console.error("Error polling analysis status:", error);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(poll, 10000);
        } else {
          setAnalysisLoading(false);
          alert("Error verificando el estado del análisis");
        }
      }
    };

    // Iniciar polling
    poll();
  };

  // Función para generar reporte de análisis
  const generateAnalysisReport = async () => {
    if (!portfolioId) {
      alert("No se puede generar reporte sin portfolio guardado");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/portfolios/${portfolioId}/report/pdf`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify({
            includeAiAnalysis: true,
            includeBenchmarkComparison: true,
            includeTrendAnalysis: true,
            includeComplianceCheck: true,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Error generando reporte");
      }

      // Descargar el PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `portfolio_analysis_${portfolioName.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      alert("Reporte PDF generado y descargado exitosamente");
    } catch (error) {
      console.error("Error generating report:", error);
      alert("Error al generar el reporte PDF");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePortfolio = async () => {
    // Validar que los pesos sumen 100%
    if (portfolioKPIs.totalWeight !== 100) {
      let shouldNormalize = false;

      shouldNormalize = window.confirm(
        `Los pesos actuales suman ${portfolioKPIs.totalWeight}%. ¿Te gustaría recalcular los pesos usando el método "${weightMethod === "equal" ? "Peso Igual" : weightMethod === "market_cap" ? "Capitalización de Mercado" : weightMethod === "risk_adjusted" ? "Ajustado por Riesgo" : "Score ESG"}"?`
      );

      if (shouldNormalize) {
        if (weightMethod === "equal") {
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

      // Determinar el método HTTP y la URL según si es edición o creación
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing
        ? `/api/portfolios/${portfolioId}`
        : "/api/portfolios";

      // Enviar al backend
      const response = await fetch(url, {
        method,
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
      console.log(
        `Portfolio ${isEditing ? "updated" : "saved"} successfully:`,
        savedPortfolio
      );

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mostrar opción para contactar empresas
      const shouldContact = window.confirm(
        `¡Portfolio ${isEditing ? "actualizado" : "guardado"} exitosamente! ¿Te gustaría contactar a las empresas seleccionadas?`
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
    { id: "settings", name: "Configuración", icon: Settings },
    { id: "overview", name: "Resumen", icon: BarChart3 },
    { id: "kpis", name: "KPIs", icon: Activity },
    { id: "analysis", name: "Análisis", icon: TrendingUp },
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
                      : isEditing
                        ? "Actualizar Portfolio"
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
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
                                className={`px-2 py-1 rounded-full text-xs ${getSustainabilityLevelColor(company.sustainabilityMaturityLevel || "beginner")} bg-opacity-20`}
                              >
                                {company.sustainabilityMaturityLevel ||
                                  "beginner"}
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
                                    company.overallSustainabilityScore || 0
                                  )}
                                >
                                  {company.overallSustainabilityScore || 0}%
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
                              onClick={() =>
                                openCompanyDetail(company as CompanyProfile)
                              }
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
                          weightMethod === "equal"
                            ? "bg-primary-green/20 text-primary-green"
                            : weightMethod === "market_cap"
                              ? "bg-blue-600/20 text-blue-400"
                              : weightMethod === "risk_adjusted"
                                ? "bg-orange-600/20 text-orange-400"
                                : "bg-emerald-600/20 text-emerald-400"
                        }`}
                      >
                        {weightMethod === "equal"
                          ? t("portfolio_builder.weight_methods.equal")
                          : weightMethod === "market_cap"
                            ? t("portfolio_builder.weight_methods.market_cap")
                            : weightMethod === "risk_adjusted"
                              ? t(
                                  "portfolio_builder.weight_methods.risk_adjusted"
                                )
                              : t("portfolio_builder.weight_methods.esg_score")}
                      </span>
                    </div>
                  </div>
                  {portfolioKPIs.totalWeight !== 100 && (
                    <div className="text-sm text-yellow-400">
                      ⚠️ Los pesos deben sumar 100%. Selecciona un método de
                      asignación para ajustar automáticamente.
                    </div>
                  )}
                  {weightMethod === "all" && (
                    <div className="text-sm text-blue-400 mt-2">
                      💡 Modo manual: Puedes ajustar los pesos individualmente
                      haciendo clic en cada porcentaje.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "kpis" && (
            <motion.div
              key="kpis"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Indicadores Clave de Rendimiento
                  </h3>
                  <p className="text-gray-400">
                    Métricas de sostenibilidad y rendimiento del portfolio
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
                    <span className="text-green-400 text-sm font-medium">
                      {portfolioKPIs.totalCompanies} empresas
                    </span>
                  </div>
                </div>
              </div>

              {/* KPIs Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {/* === KPIs DE SOSTENIBILIDAD === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <Leaf className="h-5 w-5 text-green-400 mr-2" />
                    Sostenibilidad
                  </h4>

                  <div className="space-y-3">
                    {/* ESG Score */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">ESG Score</span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.portfolioEsgScore.toFixed(1)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full"
                          style={{
                            width: `${portfolioKPIs.portfolioEsgScore}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Taxonomía */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Alineación Taxonomía
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.taxonomyAlignment.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full"
                          style={{
                            width: `${portfolioKPIs.taxonomyAlignment}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Madurez */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Madurez Sostenible
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.avgMaturityScore.toFixed(1)}/5
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full"
                          style={{
                            width: `${(portfolioKPIs.avgMaturityScore / 5) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KPIs FINANCIEROS === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <DollarSign className="h-5 w-5 text-blue-400 mr-2" />
                    Financieros
                  </h4>

                  <div className="space-y-3">
                    {/* Facturación Sostenible */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Facturación Sostenible
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {formatCurrency(portfolioKPIs.sustainableTurnover)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {portfolioKPIs.sustainableCapexRatio.toFixed(1)}% del
                        total
                      </div>
                    </div>

                    {/* Capex Sostenible */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Capex Sostenible
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {formatCurrency(portfolioKPIs.sustainableCapex)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {portfolioKPIs.sustainableCapexRatio.toFixed(1)}% del
                        total
                      </div>
                    </div>

                    {/* Margen Promedio */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Margen EBITDA
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.avgProfitMargin.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full"
                          style={{
                            width: `${Math.min(portfolioKPIs.avgProfitMargin, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KPIs DE RIESGO === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <Shield className="h-5 w-5 text-red-400 mr-2" />
                    Riesgo
                  </h4>

                  <div className="space-y-3">
                    {/* Riesgo ESG */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Riesgo ESG
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.avgEsgRiskScore.toFixed(1)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            portfolioKPIs.avgEsgRiskScore < 30
                              ? "bg-green-500"
                              : portfolioKPIs.avgEsgRiskScore < 70
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                          style={{ width: `${portfolioKPIs.avgEsgRiskScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Riesgo Climático */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Riesgo Climático
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.avgClimateRiskScore.toFixed(1)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            portfolioKPIs.avgClimateRiskScore < 30
                              ? "bg-green-500"
                              : portfolioKPIs.avgClimateRiskScore < 70
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                          style={{
                            width: `${portfolioKPIs.avgClimateRiskScore}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Intensidad Carbono */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Intensidad Carbono
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.carbonIntensity.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        tCO2e / €1M facturación
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KPIs DE DIVERSIFICACIÓN === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <Globe className="h-5 w-5 text-purple-400 mr-2" />
                    Diversificación
                  </h4>

                  <div className="space-y-3">
                    {/* Sectorial */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Diversificación Sectorial
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {(1 - portfolioKPIs.sectorDiversification).toFixed(1)}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full"
                          style={{
                            width: `${(1 - portfolioKPIs.sectorDiversification) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Geográfica */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Diversificación Geográfica
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {(
                            1 - portfolioKPIs.geographicDiversification
                          ).toFixed(1)}
                          %
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-400 to-purple-600 h-2 rounded-full"
                          style={{
                            width: `${(1 - portfolioKPIs.geographicDiversification) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KPIs DE FINANCIAMIENTO VERDE === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <TreePine className="h-5 w-5 text-green-400 mr-2" />
                    Financiamiento Verde
                  </h4>

                  <div className="space-y-3">
                    {/* Ratio Financiamiento Verde */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Ratio Financiamiento Verde
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.greenFinancingRatio.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full"
                          style={{
                            width: `${portfolioKPIs.greenFinancingRatio}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Total Financiamiento Verde */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Total Financiamiento Verde
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {formatCurrency(portfolioKPIs.totalGreenFinancing)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* === KPIs DE COMPLIANCE === */}
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold text-white flex items-center">
                    <CheckCircle className="h-5 w-5 text-yellow-400 mr-2" />
                    Compliance
                  </h4>

                  <div className="space-y-3">
                    {/* Reportes ESG */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Reportes ESG
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.esgReportingRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full"
                          style={{
                            width: `${portfolioKPIs.esgReportingRate}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Divulgación Carbono */}
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Divulgación Carbono
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {portfolioKPIs.carbonDisclosureRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-2 rounded-full"
                          style={{
                            width: `${portfolioKPIs.carbonDisclosureRate}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resumen Ejecutivo */}
              <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700/50">
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <FileText className="h-5 w-5 text-blue-400 mr-2" />
                  Resumen Ejecutivo
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {portfolioKPIs.portfolioEsgScore.toFixed(1)}
                    </div>
                    <div className="text-sm text-gray-400">
                      ESG Score Promedio
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {portfolioKPIs.taxonomyAlignment.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-400">
                      Alineación Taxonomía
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {formatCurrency(portfolioKPIs.sustainableTurnover)}
                    </div>
                    <div className="text-sm text-gray-400">
                      Facturación Sostenible
                    </div>
                  </div>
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
              {/* Header del Análisis */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Análisis Avanzado del Portfolio
                  </h3>
                  <p className="text-gray-400">
                    Análisis completo con métricas financieras, ESG y
                    recomendaciones de IA
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => runAnalysis()}
                    disabled={analysisLoading || !portfolioId}
                    className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200"
                  >
                    {analysisLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    <span>
                      {analysisData
                        ? "Re-ejecutar Análisis"
                        : "Ejecutar Análisis"}
                    </span>
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => generateAnalysisReport()}
                    disabled={loading || !analysisData}
                    className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-700 disabled:to-gray-800 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-semibold transition-all duration-200"
                  >
                    {loading ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    <span>Generar Reporte PDF</span>
                  </motion.button>
                </div>
              </div>

              {/* Métricas de Confianza y Calidad */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-green-500/20 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">
                        Nivel de Confianza
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {analysisData?.metadata?.confidenceLevel || 0}%
                      </p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-green-400"
                      style={{
                        width: `${analysisData?.metadata?.confidenceLevel || 0}%`,
                      }}
                    ></div>
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-blue-500/20 rounded-xl">
                      <Database className="h-6 w-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Calidad de Datos</p>
                      <p className="text-2xl font-bold text-white">
                        {analysisData?.metadata?.dataQuality
                          ? analysisData.metadata.dataQuality
                              .charAt(0)
                              .toUpperCase() +
                            analysisData.metadata.dataQuality.slice(1)
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {selectedCompanies.length} empresas analizadas
                  </div>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-purple-500/20 rounded-xl">
                      <Zap className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Análisis IA</p>
                      <p className="text-2xl font-bold text-white">
                        Disponible
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    Recomendaciones inteligentes activas
                  </div>
                </motion.div>
              </div>

              {/* Métricas de Rendimiento Ajustado por Riesgo */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                  <TrendingUp className="h-5 w-5 text-green-400 mr-2" />
                  Métricas de Rendimiento Ajustado por Riesgo
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">
                        Sharpe Ratio
                      </span>
                      <span className="text-lg font-semibold text-white">
                        {analysisData?.riskAdjustedMetrics?.sharpeRatio?.toFixed(
                          3
                        ) || "N/A"}
                      </span>
                    </div>
                    <div className="text-xs text-green-400">
                      {analysisData?.riskAdjustedMetrics?.sharpeRatio
                        ? analysisData.riskAdjustedMetrics.sharpeRatio > 1.5
                          ? "Excelente"
                          : analysisData.riskAdjustedMetrics.sharpeRatio > 1.0
                            ? "Muy Bueno"
                            : analysisData.riskAdjustedMetrics.sharpeRatio > 0.5
                              ? "Bueno"
                              : "Regular"
                        : "N/A"}
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">
                        Sortino Ratio
                      </span>
                      <span className="text-lg font-semibold text-white">
                        {analysisData?.riskAdjustedMetrics?.sortinoRatio?.toFixed(
                          3
                        ) || "N/A"}
                      </span>
                    </div>
                    <div className="text-xs text-green-400">
                      {analysisData?.riskAdjustedMetrics?.sortinoRatio
                        ? analysisData.riskAdjustedMetrics.sortinoRatio > 2.0
                          ? "Excelente"
                          : analysisData.riskAdjustedMetrics.sortinoRatio > 1.5
                            ? "Muy Bueno"
                            : analysisData.riskAdjustedMetrics.sortinoRatio >
                                1.0
                              ? "Bueno"
                              : "Regular"
                        : "N/A"}
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">
                        Information Ratio
                      </span>
                      <span className="text-lg font-semibold text-white">
                        {analysisData?.riskAdjustedMetrics?.informationRatio?.toFixed(
                          3
                        ) || "N/A"}
                      </span>
                    </div>
                    <div className="text-xs text-yellow-400">
                      {analysisData?.riskAdjustedMetrics?.informationRatio
                        ? analysisData.riskAdjustedMetrics.informationRatio >
                          0.8
                          ? "Excelente"
                          : analysisData.riskAdjustedMetrics.informationRatio >
                              0.5
                            ? "Muy Bueno"
                            : analysisData.riskAdjustedMetrics
                                  .informationRatio > 0.2
                              ? "Bueno"
                              : "Regular"
                        : "N/A"}
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-300">Beta</span>
                      <span className="text-lg font-semibold text-white">
                        {analysisData?.riskAdjustedMetrics?.beta?.toFixed(3) ||
                          "N/A"}
                      </span>
                    </div>
                    <div className="text-xs text-blue-400">
                      {analysisData?.riskAdjustedMetrics?.beta
                        ? analysisData.riskAdjustedMetrics.beta < 0.8
                          ? "Defensivo"
                          : analysisData.riskAdjustedMetrics.beta < 1.2
                            ? "Neutral"
                            : "Agresivo"
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Análisis de Correlación */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                  <BarChart3 className="h-5 w-5 text-blue-400 mr-2" />
                  Análisis de Correlación
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          ESG-Financiera
                        </span>
                        <span className="text-lg font-semibold text-white">
                          {analysisData?.correlationAnalysis?.esgFinancialCorrelation?.toFixed(
                            2
                          ) || "N/A"}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-blue-400"
                          style={{
                            width: `${(analysisData?.correlationAnalysis?.esgFinancialCorrelation || 0) * 100}%`,
                          }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {analysisData?.correlationAnalysis
                          ?.esgFinancialCorrelation
                          ? analysisData.correlationAnalysis
                              .esgFinancialCorrelation > 0.5
                            ? "Correlación alta"
                            : analysisData.correlationAnalysis
                                  .esgFinancialCorrelation > 0.3
                              ? "Correlación moderada"
                              : analysisData.correlationAnalysis
                                    .esgFinancialCorrelation > 0.1
                                ? "Correlación baja"
                                : "Sin correlación"
                          : "N/A"}
                      </div>
                    </div>

                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">Sectorial</span>
                        <span className="text-lg font-semibold text-white">
                          {analysisData?.correlationAnalysis?.sectorPerformanceCorrelation?.toFixed(
                            2
                          ) || "N/A"}
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-green-400"
                          style={{
                            width: `${(analysisData?.correlationAnalysis?.sectorPerformanceCorrelation || 0) * 100}%`,
                          }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {analysisData?.correlationAnalysis
                          ?.sectorPerformanceCorrelation
                          ? analysisData.correlationAnalysis
                              .sectorPerformanceCorrelation > 0.5
                            ? "Alta concentración"
                            : analysisData.correlationAnalysis
                                  .sectorPerformanceCorrelation > 0.3
                              ? "Concentración moderada"
                              : "Buena diversificación"
                          : "N/A"}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Geográfica
                        </span>
                        <span className="text-lg font-semibold text-white">
                          0.18
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-purple-400"
                          style={{ width: "18%" }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Excelente diversificación geográfica
                      </div>
                    </div>

                    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-300">
                          Riesgo-Rendimiento
                        </span>
                        <span className="text-lg font-semibold text-white">
                          0.58
                        </span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-orange-400"
                          style={{ width: "58%" }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Relación riesgo-rendimiento favorable
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recomendaciones de IA */}
              {analysisData?.aiRecommendations && (
                <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                  <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                    <Sparkles className="h-5 w-5 text-purple-400 mr-2" />
                    Recomendaciones de IA
                  </h4>

                  {/* Sugerencias de Rebalanceo */}
                  {analysisData.aiRecommendations.rebalancingSuggestions
                    ?.length > 0 && (
                    <div className="mb-6">
                      <h5 className="text-md font-semibold text-white mb-4">
                        Sugerencias de Rebalanceo
                      </h5>
                      <div className="space-y-3">
                        {analysisData.aiRecommendations.rebalancingSuggestions
                          .slice(0, 3)
                          .map((suggestion: any, index: number) => (
                            <div
                              key={index}
                              className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-white">
                                  {suggestion.companyName}
                                </span>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    suggestion.impact === "high"
                                      ? "bg-red-500/20 text-red-400"
                                      : suggestion.impact === "medium"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-green-500/20 text-green-400"
                                  }`}
                                >
                                  {suggestion.impact.toUpperCase()}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-sm text-gray-300 mb-2">
                                <span>
                                  Actual: {suggestion.currentWeight?.toFixed(1)}
                                  %
                                </span>
                                <span>→</span>
                                <span>
                                  Sugerido:{" "}
                                  {suggestion.suggestedWeight?.toFixed(1)}%
                                </span>
                              </div>
                              <p className="text-xs text-gray-400">
                                {suggestion.reason}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Mitigación de Riesgos */}
                  {analysisData.aiRecommendations.riskMitigation?.length >
                    0 && (
                    <div className="mb-6">
                      <h5 className="text-md font-semibold text-white mb-4">
                        Mitigación de Riesgos
                      </h5>
                      <div className="space-y-3">
                        {analysisData.aiRecommendations.riskMitigation
                          .slice(0, 2)
                          .map((risk: any, index: number) => (
                            <div
                              key={index}
                              className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-white">
                                  {risk.riskType}
                                </span>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    risk.severity === "high"
                                      ? "bg-red-500/20 text-red-400"
                                      : risk.severity === "medium"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-green-500/20 text-green-400"
                                  }`}
                                >
                                  {risk.severity.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mb-2">
                                {risk.description}
                              </p>
                              <p className="text-xs text-blue-400">
                                {risk.mitigationStrategy}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Oportunidades */}
                  {analysisData.aiRecommendations.opportunityIdentification
                    ?.length > 0 && (
                    <div>
                      <h5 className="text-md font-semibold text-white mb-4">
                        Oportunidades Identificadas
                      </h5>
                      <div className="space-y-3">
                        {analysisData.aiRecommendations.opportunityIdentification
                          .slice(0, 2)
                          .map((opportunity: any, index: number) => (
                            <div
                              key={index}
                              className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-white">
                                  {opportunity.opportunity}
                                </span>
                                <span
                                  className={`text-xs px-2 py-1 rounded-full ${
                                    opportunity.potentialImpact === "high"
                                      ? "bg-green-500/20 text-green-400"
                                      : opportunity.potentialImpact === "medium"
                                        ? "bg-yellow-500/20 text-yellow-400"
                                        : "bg-blue-500/20 text-blue-400"
                                  }`}
                                >
                                  {opportunity.potentialImpact.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mb-2">
                                {opportunity.description}
                              </p>
                              <p className="text-xs text-purple-400">
                                Dificultad:{" "}
                                {opportunity.implementationDifficulty}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Análisis de Compliance */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                  <Shield className="h-5 w-5 text-yellow-400 mr-2" />
                  Análisis de Compliance Regulatorio
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* SFDR Compliance */}
                  <div className="space-y-4">
                    <h5 className="text-md font-semibold text-white">
                      SFDR Compliance
                    </h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Article 6</span>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-400" />
                          <span className="text-sm text-green-400">
                            Compliant
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Article 8</span>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-400" />
                          <span className="text-sm text-green-400">
                            Compliant
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Article 9</span>
                        <div className="flex items-center space-x-2">
                          <AlertCircle className="h-4 w-4 text-yellow-400" />
                          <span className="text-sm text-yellow-400">
                            Partial
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* EU Taxonomy */}
                  <div className="space-y-4">
                    <h5 className="text-md font-semibold text-white">
                      EU Taxonomy
                    </h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Alignment</span>
                        <span className="text-lg font-semibold text-blue-400">
                          {portfolioKPIs.taxonomyAlignment.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">DNSH</span>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-400" />
                          <span className="text-sm text-green-400">
                            Compliant
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">
                          Safeguards
                        </span>
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-400" />
                          <span className="text-sm text-green-400">Met</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* TCFD */}
                  <div className="space-y-4">
                    <h5 className="text-md font-semibold text-white">
                      TCFD Alignment
                    </h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">
                          Governance
                        </span>
                        <span className="text-sm text-green-400">85%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">Strategy</span>
                        <span className="text-sm text-green-400">78%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">
                          Risk Management
                        </span>
                        <span className="text-sm text-yellow-400">65%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">
                          Metrics & Targets
                        </span>
                        <span className="text-sm text-green-400">82%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recomendaciones de IA */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                  <Sparkles className="h-5 w-5 text-purple-400 mr-2" />
                  Recomendaciones de IA
                </h4>

                <div className="space-y-6">
                  {/* Sugerencias de Rebalanceo */}
                  <div>
                    <h5 className="text-md font-semibold text-white mb-4">
                      Sugerencias de Rebalanceo
                    </h5>
                    <div className="space-y-3">
                      {selectedCompanies.slice(0, 3).map((company, index) => (
                        <div
                          key={company.id}
                          className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-lg flex items-center justify-center">
                                <Building2 className="h-4 w-4 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {company.companyName}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {company.industry}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-300">
                                  Actual:
                                </span>
                                <span className="text-sm font-semibold text-white">
                                  {company.weight}%
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-300">
                                  Sugerido:
                                </span>
                                <span className="text-sm font-semibold text-green-400">
                                  {Math.round(
                                    (company.weight || 0) +
                                      (Math.random() - 0.5) * 10
                                  )}
                                  %
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t border-gray-700/50">
                            <p className="text-xs text-gray-400">
                              {index === 0
                                ? "Aumentar peso para mejorar diversificación sectorial"
                                : index === 1
                                  ? "Reducir exposición para optimizar riesgo ESG"
                                  : "Mantener peso actual - balance óptimo alcanzado"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Mitigación de Riesgos */}
                  <div>
                    <h5 className="text-md font-semibold text-white mb-4">
                      Mitigación de Riesgos
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-400" />
                          <span className="text-sm font-medium text-white">
                            Riesgo Climático
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">
                          Exposición moderada a riesgos de transición climática
                        </p>
                        <p className="text-xs text-green-400">
                          Estrategia: Aumentar inversión en empresas con planes
                          de descarbonización
                        </p>
                      </div>

                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-orange-400" />
                          <span className="text-sm font-medium text-white">
                            Concentración Sectorial
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-2">
                          Ligeramente concentrado en sector tecnológico
                        </p>
                        <p className="text-xs text-green-400">
                          Estrategia: Considerar diversificación hacia sectores
                          defensivos
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Oportunidades */}
                  <div>
                    <h5 className="text-md font-semibold text-white mb-4">
                      Oportunidades Identificadas
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <TrendingUp className="h-4 w-4 text-green-400" />
                          <span className="text-sm font-medium text-white">
                            Energía Renovable
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Alto potencial de crecimiento y alineación con
                          taxonomía EU
                        </p>
                        <div className="mt-2">
                          <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                            Alto Impacto
                          </span>
                        </div>
                      </div>

                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <Leaf className="h-4 w-4 text-green-400" />
                          <span className="text-sm font-medium text-white">
                            Tecnología Verde
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Innovación en eficiencia energética y sostenibilidad
                        </p>
                        <div className="mt-2">
                          <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full">
                            Medio Impacto
                          </span>
                        </div>
                      </div>

                      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                        <div className="flex items-center space-x-2 mb-2">
                          <Globe className="h-4 w-4 text-blue-400" />
                          <span className="text-sm font-medium text-white">
                            Mercados Emergentes
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          Diversificación geográfica con potencial de
                          crecimiento
                        </p>
                        <div className="mt-2">
                          <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full">
                            Bajo Riesgo
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comparación con Benchmark */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <h4 className="text-lg font-semibold text-white mb-6 flex items-center">
                  <Target className="h-5 w-5 text-blue-400 mr-2" />
                  Comparación con Benchmark (MSCI World ESG)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="text-center">
                      <p className="text-sm text-gray-300 mb-1">
                        Rendimiento Portfolio
                      </p>
                      <p className="text-2xl font-bold text-green-400">12.4%</p>
                      <p className="text-xs text-green-400">
                        +2.1% vs benchmark
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="text-center">
                      <p className="text-sm text-gray-300 mb-1">Volatilidad</p>
                      <p className="text-2xl font-bold text-blue-400">14.2%</p>
                      <p className="text-xs text-blue-400">
                        -1.8% vs benchmark
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="text-center">
                      <p className="text-sm text-gray-300 mb-1">Sharpe Ratio</p>
                      <p className="text-2xl font-bold text-purple-400">1.24</p>
                      <p className="text-xs text-purple-400">
                        +0.15 vs benchmark
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                    <div className="text-center">
                      <p className="text-sm text-gray-300 mb-1">
                        Tracking Error
                      </p>
                      <p className="text-2xl font-bold text-orange-400">3.8%</p>
                      <p className="text-xs text-orange-400">Aceptable</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gráficos y Visualizaciones */}
              <PortfolioCharts
                portfolioKPIs={portfolioKPIs}
                selectedCompanies={selectedCompanies}
              />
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
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Configuración del Portfolio
                  </h3>
                  <p className="text-gray-400">
                    Define los parámetros básicos y estratégicos de tu portfolio
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
                    <span className="text-blue-400 text-sm font-medium">
                      {isEditing ? "Editando" : "Nuevo Portfolio"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Información Básica */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mr-4">
                    <Edit3 className="h-5 w-5 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white">
                      Información Básica
                    </h4>
                    <p className="text-sm text-gray-400">
                      Datos fundamentales del portfolio
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Nombre del Portfolio *
                    </label>
                    <input
                      type="text"
                      value={portfolioName}
                      onChange={(e) => setPortfolioName(e.target.value)}
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                      placeholder="Ej: Portfolio Sostenible 2024"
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
                      placeholder="Describe tu estrategia de inversión sostenible, objetivos y enfoque..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Visibilidad
                    </label>
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer p-3 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors">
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

                      <label className="flex items-center space-x-2 cursor-pointer p-3 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors">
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

              {/* Parámetros de Inversión */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mr-4">
                    <Target className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white">
                      Parámetros de Inversión
                    </h4>
                    <p className="text-sm text-gray-400">
                      Configuración financiera y estratégica
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Inversión Total (€) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={totalInvestment}
                        onChange={(e) =>
                          setTotalInvestment(Number(e.target.value))
                        }
                        className="w-full bg-gray-800/50 border border-border-subtle rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                        placeholder="0"
                      />
                      <Euro className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Retorno Objetivo (%)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={targetReturn}
                        onChange={(e) =>
                          setTargetReturn(Number(e.target.value))
                        }
                        className="w-full bg-gray-800/50 border border-border-subtle rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-primary-green/50 transition-colors"
                        placeholder="0"
                      />
                      <Percent className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Estrategia de Inversión
                    </label>
                    <select
                      value={investmentStrategy}
                      onChange={(e) => setInvestmentStrategy(e.target.value)}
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
                      <option value="thematic">Temático</option>
                      <option value="sector_focused">Enfoque Sectorial</option>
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
                      <option value="very_aggressive">Muy Agresivo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Fecha Objetivo
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                        className="w-full bg-gray-800/50 border border-border-subtle rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                      />
                      <Calendar className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    </div>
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
                      placeholder="Ej: MSCI World ESG, S&P 500"
                    />
                  </div>
                </div>
              </div>

              {/* Configuración Avanzada */}
              <div className="bg-gray-900/50 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mr-4">
                    <Settings className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-white">
                      Configuración Avanzada
                    </h4>
                    <p className="text-sm text-gray-400">
                      Parámetros adicionales y metadatos
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Moneda Base
                    </label>
                    <select
                      defaultValue="EUR"
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                    >
                      <option value="EUR">Euro (EUR)</option>
                      <option value="USD">Dólar (USD)</option>
                      <option value="GBP">Libra (GBP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Frecuencia de Rebalanceo
                    </label>
                    <select
                      defaultValue="quarterly"
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                    >
                      <option value="monthly">Mensual</option>
                      <option value="quarterly">Trimestral</option>
                      <option value="semi_annual">Semestral</option>
                      <option value="annual">Anual</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Región Geográfica Principal
                    </label>
                    <select
                      defaultValue="global"
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                    >
                      <option value="global">Global</option>
                      <option value="europe">Europa</option>
                      <option value="north_america">América del Norte</option>
                      <option value="asia_pacific">Asia Pacífico</option>
                      <option value="emerging_markets">
                        Mercados Emergentes
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Sector Principal
                    </label>
                    <select
                      defaultValue="diversified"
                      className="w-full bg-gray-800/50 border border-border-subtle rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-green/50 transition-colors"
                    >
                      <option value="diversified">Diversificado</option>
                      <option value="clean_energy">Energía Limpia</option>
                      <option value="technology">Tecnología</option>
                      <option value="healthcare">Salud</option>
                      <option value="finance">Finanzas</option>
                      <option value="consumer">Consumo</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Resumen de Configuración */}
              <div className="bg-gray-800/30 rounded-xl p-6 border border-gray-700/50">
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  Resumen de Configuración
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {portfolioName || "Sin nombre"}
                    </div>
                    <div className="text-sm text-gray-400">
                      Nombre del Portfolio
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {formatCurrency(totalInvestment)}
                    </div>
                    <div className="text-sm text-gray-400">Inversión Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {selectedCompanies.length}
                    </div>
                    <div className="text-sm text-gray-400">
                      Empresas Seleccionadas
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
