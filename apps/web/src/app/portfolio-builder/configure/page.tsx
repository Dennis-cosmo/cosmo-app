"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  ArrowLeft,
  ArrowRight,
  Building2,
  BarChart3,
  Settings,
  Eye,
  EyeOff,
  Globe,
  Target,
  TrendingUp,
  Leaf,
  Zap,
  Shield,
  Users,
  MapPin,
  Briefcase,
  Star,
  Calculator,
  PieChart,
  Activity,
  Award,
  CheckCircle,
  AlertCircle,
  Info,
  Save,
  Plus,
  Minus,
  Percent,
  Euro,
  Gauge,
  Layers,
  Network,
  Database,
  FileText,
  Calendar,
  Clock,
  Filter,
  Search,
  Download,
  Share2,
  Lock,
  Unlock
} from "lucide-react";
import { useTranslation } from "../../../hooks/useTranslation";
import { CompanyProfile } from "@cosmo/shared";

interface SelectedCompany extends CompanyProfile {
  weight: number;
  notes?: string;
}

interface PortfolioMetrics {
  totalWeight: number;
  avgSustainabilityScore: number;
  avgTaxonomyAlignment: number;
  totalGreenInvestment: number;
  sectorDistribution: { [key: string]: number };
  countryDistribution: { [key: string]: number };
  esgBreakdown: {
    environmental: number;
    social: number;
    governance: number;
  };
  riskMetrics: {
    climateRisk: string;
    transitionRisk: string;
    physicalRisk: string;
  };
  calculatedKPIs: {
    taxonomyAlignment: number;
    sustainableTurnover: number;
    herfindahlIndex: number;
  };
}

export default function PortfolioConfigurationPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  
  // Estados principales
  const [selectedCompanies, setSelectedCompanies] = useState<SelectedCompany[]>([]);
  const [portfolioName, setPortfolioName] = useState("");
  const [portfolioDescription, setPortfolioDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "analysis" | "settings">("overview");
  const [showPreview, setShowPreview] = useState(false);

  // Cargar empresas seleccionadas
  useEffect(() => {
    const loadSelectedCompanies = () => {
      try {
        const stored = localStorage.getItem('selectedCompanies');
        if (stored) {
          const companies = JSON.parse(stored);
          setSelectedCompanies(companies);
          
          // Generar nombre automático del portfolio
          if (companies.length > 0) {
            const sectors = [...new Set(companies.map(c => c.industry))];
            const countries = [...new Set(companies.map(c => c.country))];
            setPortfolioName(`${sectors[0]} Portfolio - ${countries.join(', ')}`);
          }
        }
      } catch (error) {
        console.error("Error loading selected companies:", error);
        // Fallback a datos mock
        setSelectedCompanies(getMockSelectedCompanies());
      } finally {
        setLoading(false);
      }
    };

    loadSelectedCompanies();
  }, []);

  // Datos mock completos para desarrollo
  const getMockSelectedCompanies = (): SelectedCompany[] => [
    {
      id: "1",
      userId: "mock-user",
      user: null,
      visibilityStatus: "visible" as any,
      viewsCount: 156,
      inquiriesCount: 23,
      createdAt: new Date('2023-01-15'),
      updatedAt: new Date('2024-01-20'),
      companyName: "EcoTech Solutions GmbH",
      industry: "Clean Energy",
      country: "Germany",
      overallSustainabilityScore: 88,
      taxonomyAlignmentPercentage: 85,
      totalGreenInvestment: 2500000,
      annualRevenue: 5000000,
      carbonFootprint: 150,
      energyConsumption: 800,
      waterConsumption: 1200,
      euTaxonomySectorNames: ["Energía", "Manufactura", "Tecnología"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "1M-10M",
      fundingStage: "Series A",
      description: "Líder en soluciones de energía renovable y eficiencia energética. Especialistas en paneles solares de alta eficiencia y sistemas de almacenamiento de energía.",
      website: "https://ecotech-solutions.de",
      contactEmail: "contact@ecotech-solutions.de",
      contactPerson: "Dr. Anna Schmidt",
      weight: 30,
      notes: "Líder en el sector de energía renovable con tecnología patentada"
    },
    {
      id: "2",
      userId: "mock-user",
      user: null,
      visibilityStatus: "visible" as any,
      viewsCount: 89,
      inquiriesCount: 12,
      createdAt: new Date('2023-03-10'),
      updatedAt: new Date('2024-01-18'),
      companyName: "Nordic Wind Power A/S",
      industry: "Clean Energy",
      country: "Denmark",
      overallSustainabilityScore: 93,
      taxonomyAlignmentPercentage: 91,
      totalGreenInvestment: 4500000,
      annualRevenue: 8500000,
      carbonFootprint: 80,
      energyConsumption: 1200,
      waterConsumption: 600,
      euTaxonomySectorNames: ["Energía", "Infraestructura", "Marítimo"],
      sustainabilityMaturityLevel: "leader" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series C",
      description: "Parques eólicos offshore y soluciones de energía marina. Pioneros en tecnología de turbinas flotantes para aguas profundas.",
      website: "https://nordic-wind.dk",
      contactEmail: "contact@nordic-wind.dk",
      contactPerson: "Lars Nielsen",
      weight: 35,
      notes: "Excelente track record en energía eólica offshore con proyectos en el Mar del Norte"
    },
    {
      id: "3",
      userId: "mock-user",
      user: null,
      visibilityStatus: "visible" as any,
      viewsCount: 234,
      inquiriesCount: 45,
      createdAt: new Date('2023-02-20'),
      updatedAt: new Date('2024-01-22'),
      companyName: "Smart Grid Systems BV",
      industry: "Clean Energy",
      country: "Netherlands",
      overallSustainabilityScore: 86,
      taxonomyAlignmentPercentage: 88,
      totalGreenInvestment: 3200000,
      annualRevenue: 6800000,
      carbonFootprint: 120,
      energyConsumption: 950,
      waterConsumption: 800,
      euTaxonomySectorNames: ["Energía", "Tecnología", "Infraestructura"],
      sustainabilityMaturityLevel: "advanced" as any,
      revenueRange: "10M-50M",
      fundingStage: "Series A",
      description: "Redes inteligentes y almacenamiento de energía distribuida. Soluciones IoT para optimización de consumo energético.",
      website: "https://smart-grid.nl",
      contactEmail: "info@smart-grid.nl",
      contactPerson: "Jan van der Berg",
      weight: 25,
      notes: "Tecnología innovadora en smart grids con IA para predicción de demanda"
    },
    {
      id: "4",
      userId: "mock-user",
      user: null,
      visibilityStatus: "visible" as any,
      viewsCount: 67,
      inquiriesCount: 8,
      createdAt: new Date('2023-05-15'),
      updatedAt: new Date('2024-01-19'),
      companyName: "Green Transport Solutions",
      industry: "Transportation",
      country: "France",
      overallSustainabilityScore: 82,
      taxonomyAlignmentPercentage: 78,
      totalGreenInvestment: 1800000,
      annualRevenue: 3200000,
      carbonFootprint: 220,
      energyConsumption: 650,
      waterConsumption: 900,
      euTaxonomySectorNames: ["Transporte", "Logística", "Movilidad"],
      sustainabilityMaturityLevel: "intermediate" as any,
      revenueRange: "1M-10M",
      fundingStage: "Seed",
      description: "Movilidad sostenible y transporte eléctrico. Flota de vehículos eléctricos para última milla y soluciones de carga inteligente.",
      website: "https://green-transport.fr",
      contactEmail: "info@green-transport.fr",
      contactPerson: "Pierre Dubois",
      weight: 10,
      notes: "Diversificación sectorial - transporte sostenible urbano"
    }
  ];

  // Calcular métricas del portfolio
  const portfolioMetrics = useMemo((): PortfolioMetrics => {
    if (selectedCompanies.length === 0) {
      return {
        totalWeight: 0,
        avgSustainabilityScore: 0,
        avgTaxonomyAlignment: 0,
        totalGreenInvestment: 0,
        sectorDistribution: {},
        countryDistribution: {},
        esgBreakdown: { environmental: 0, social: 0, governance: 0 },
        riskMetrics: { climateRisk: "low", transitionRisk: "low", physicalRisk: "low" },
        calculatedKPIs: { taxonomyAlignment: 0, sustainableTurnover: 0, herfindahlIndex: 0 }
      };
    }

    const totalWeight = selectedCompanies.reduce((sum, c) => sum + c.weight, 0);
    
    // Distribución sectorial
    const sectorDistribution: { [key: string]: number } = {};
    selectedCompanies.forEach(company => {
      sectorDistribution[company.industry || "Unknown"] = 
        (sectorDistribution[company.industry || "Unknown"] || 0) + company.weight;
    });

    // Distribución por país
    const countryDistribution: { [key: string]: number } = {};
    selectedCompanies.forEach(company => {
      countryDistribution[company.country || "Unknown"] = 
        (countryDistribution[company.country || "Unknown"] || 0) + company.weight;
    });

    // Score ESG promedio ponderado
    const avgSustainabilityScore = selectedCompanies.reduce((sum, c) => 
      sum + ((c.overallSustainabilityScore || 0) * c.weight), 0) / totalWeight;

    // Alineación de taxonomía promedio ponderada
    const avgTaxonomyAlignment = selectedCompanies.reduce((sum, c) => 
      sum + ((c.taxonomyAlignmentPercentage || 0) * c.weight), 0) / totalWeight;

    // Inversión verde total ponderada
    const totalGreenInvestment = selectedCompanies.reduce((sum, c) => 
      sum + ((c.totalGreenInvestment || 0) * c.weight / 100), 0);

    // Breakdown ESG (mock data basado en scores)
    const environmental = avgSustainabilityScore * 0.4;
    const social = avgSustainabilityScore * 0.35;
    const governance = avgSustainabilityScore * 0.25;

    // Métricas de riesgo (mock data)
    const riskMetrics = {
      climateRisk: avgSustainabilityScore > 80 ? "low" : avgSustainabilityScore > 60 ? "medium" : "high",
      transitionRisk: avgTaxonomyAlignment > 80 ? "low" : avgTaxonomyAlignment > 60 ? "medium" : "high",
      physicalRisk: "medium"
    };

    // KPIs calculados
    const calculatedKPIs = {
      taxonomyAlignment: avgTaxonomyAlignment,
      sustainableTurnover: totalGreenInvestment,
      herfindahlIndex: Object.values(sectorDistribution).reduce((sum, weight) => 
        sum + Math.pow(weight / 100, 2), 0)
    };

    return {
      totalWeight,
      avgSustainabilityScore,
      avgTaxonomyAlignment,
      totalGreenInvestment,
      sectorDistribution,
      countryDistribution,
      esgBreakdown: { environmental, social, governance },
      riskMetrics,
      calculatedKPIs
    };
  }, [selectedCompanies]);

  // Funciones de UI
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 80) return "text-primary-green";
    if (score >= 60) return "text-warning-yellow";
    return "text-error-red";
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "low": return "text-primary-green";
      case "medium": return "text-warning-yellow";
      case "high": return "text-error-red";
      default: return "text-gray-400";
    }
  };

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case "low": return <CheckCircle className="w-4 h-4" />;
      case "medium": return <AlertCircle className="w-4 h-4" />;
      case "high": return <AlertCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const handleSavePortfolio = async () => {
    if (!portfolioName.trim()) {
      alert(t('portfolio_builder.portfolio_name_required'));
      return;
    }

    setSaving(true);
    try {
      // Mock API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simular éxito
      alert(t('portfolio_builder.portfolio_saved_successfully'));
      router.push('/portfolio-builder');
    } catch (error) {
      console.error("Error saving portfolio:", error);
      alert(t('portfolio_builder.error_saving_portfolio'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
          <p className="text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 p-8 rounded-2xl border border-border-subtle backdrop-blur-sm"
      >
                <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-primary-green mb-2">
              {t('portfolio_builder.configure_portfolio')}
            </h1>
            <p className="text-gray-400">
              {t('portfolio_builder.configure_portfolio_description')}
            </p>
          </div>
        </div>
        
        {/* Progress indicator */}
        <div className="flex items-center gap-2 mt-4">
          <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
          <div className="w-2 h-2 bg-primary-green rounded-full"></div>
          <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
        </div>
      </motion.div>

      <div className="px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Panel principal */}
          <div className="lg:col-span-3 space-y-6">
            {/* Tabs de navegación */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm"
            >
              <div className="flex space-x-1 bg-gray-900 p-1 rounded-lg">
                {[
                  { id: "overview", icon: BarChart3, label: t('portfolio_builder.overview') },
                  { id: "analysis", icon: Activity, label: t('portfolio_builder.analysis') },
                  { id: "settings", icon: Settings, label: t('portfolio_builder.settings') }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-primary-green text-white shadow-lg'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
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
                  className="space-y-6"
                >
                  {/* Portfolio Overview */}
                  <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                    <h2 className="text-xl font-bold text-primary-green mb-6 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      {t('portfolio_builder.portfolio_overview')}
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Building2 className="w-5 h-5 text-primary-green" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.companies')}</span>
                        </div>
                        <div className="text-2xl font-bold text-white">{selectedCompanies.length}</div>
                      </div>
                      
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="w-5 h-5 text-primary-green" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.avg_sustainability')}</span>
                        </div>
                        <div className={`text-2xl font-bold ${getSustainabilityColor(portfolioMetrics.avgSustainabilityScore)}`}>
                          {portfolioMetrics.avgSustainabilityScore.toFixed(1)}%
                        </div>
                      </div>
                      
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="w-5 h-5 text-primary-green" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.avg_taxonomy')}</span>
                        </div>
                        <div className="text-2xl font-bold text-primary-green">
                          {portfolioMetrics.avgTaxonomyAlignment.toFixed(1)}%
                        </div>
                      </div>
                      
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Euro className="w-5 h-5 text-primary-green" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.total_green_investment')}</span>
                        </div>
                        <div className="text-lg font-bold text-accent-blue">
                          {formatCurrency(portfolioMetrics.totalGreenInvestment)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Distribuciones */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                      <h3 className="text-lg font-bold text-primary-green mb-4 flex items-center gap-2">
                        <PieChart className="w-5 h-5" />
                        {t('portfolio_builder.sector_distribution')}
                      </h3>
                      <div className="space-y-3">
                        {Object.entries(portfolioMetrics.sectorDistribution).map(([sector, weight]) => (
                          <div key={sector} className="flex items-center justify-between">
                            <span className="text-gray-300">{sector}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-primary-green h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${weight}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-400 w-8 text-right">{weight.toFixed(1)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                      <h3 className="text-lg font-bold text-primary-green mb-4 flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        {t('portfolio_builder.country_distribution')}
                      </h3>
                      <div className="space-y-3">
                        {Object.entries(portfolioMetrics.countryDistribution).map(([country, weight]) => (
                          <div key={country} className="flex items-center justify-between">
                            <span className="text-gray-300">{country}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-accent-blue h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${weight}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-400 w-8 text-right">{weight.toFixed(1)}%</span>
                            </div>
                          </div>
                        ))}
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
                  className="space-y-6"
                >
                  {/* Análisis de Sostenibilidad */}
                  <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                    <h2 className="text-xl font-bold text-primary-green mb-6 flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      {t('portfolio_builder.sustainability_analysis')}
                    </h2>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* ESG Breakdown */}
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">{t('portfolio_builder.esg_breakdown')}</h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Leaf className="w-4 h-4 text-primary-green" />
                              <span className="text-gray-300">{t('portfolio_builder.environmental')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-primary-green h-2 rounded-full"
                                  style={{ width: `${portfolioMetrics.esgBreakdown.environmental}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-400 w-8">{portfolioMetrics.esgBreakdown.environmental.toFixed(1)}%</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-accent-blue" />
                              <span className="text-gray-300">{t('portfolio_builder.social')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-accent-blue h-2 rounded-full"
                                  style={{ width: `${portfolioMetrics.esgBreakdown.social}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-400 w-8">{portfolioMetrics.esgBreakdown.social.toFixed(1)}%</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Shield className="w-4 h-4 text-warning-yellow" />
                              <span className="text-gray-300">{t('portfolio_builder.governance')}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-gray-700 rounded-full h-2">
                                <div 
                                  className="bg-warning-yellow h-2 rounded-full"
                                  style={{ width: `${portfolioMetrics.esgBreakdown.governance}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-400 w-8">{portfolioMetrics.esgBreakdown.governance.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Risk Metrics */}
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">{t('portfolio_builder.risk_metrics')}</h3>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">{t('portfolio_builder.climate_risk')}</span>
                            <div className={`flex items-center gap-2 ${getRiskColor(portfolioMetrics.riskMetrics.climateRisk)}`}>
                              {getRiskIcon(portfolioMetrics.riskMetrics.climateRisk)}
                              <span className="capitalize">{portfolioMetrics.riskMetrics.climateRisk}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">{t('portfolio_builder.transition_risk')}</span>
                            <div className={`flex items-center gap-2 ${getRiskColor(portfolioMetrics.riskMetrics.transitionRisk)}`}>
                              {getRiskIcon(portfolioMetrics.riskMetrics.transitionRisk)}
                              <span className="capitalize">{portfolioMetrics.riskMetrics.transitionRisk}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-gray-300">{t('portfolio_builder.physical_risk')}</span>
                            <div className={`flex items-center gap-2 ${getRiskColor(portfolioMetrics.riskMetrics.physicalRisk)}`}>
                              {getRiskIcon(portfolioMetrics.riskMetrics.physicalRisk)}
                              <span className="capitalize">{portfolioMetrics.riskMetrics.physicalRisk}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KPIs Calculados */}
                  <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-primary-green mb-6 flex items-center gap-2">
                      <Calculator className="w-5 h-5" />
                      {t('portfolio_builder.calculated_kpis')}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Target className="w-5 h-5 text-primary-green" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.taxonomy_alignment')}</span>
                        </div>
                        <div className="text-2xl font-bold text-primary-green">
                          {portfolioMetrics.calculatedKPIs.taxonomyAlignment.toFixed(1)}%
                        </div>
                      </div>
                      
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Euro className="w-5 h-5 text-accent-blue" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.sustainable_turnover')}</span>
                        </div>
                        <div className="text-lg font-bold text-accent-blue">
                          {formatCurrency(portfolioMetrics.calculatedKPIs.sustainableTurnover)}
                        </div>
                      </div>
                      
                      <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <Gauge className="w-5 h-5 text-warning-yellow" />
                          <span className="text-sm text-gray-400">{t('portfolio_builder.herfindahl_index')}</span>
                        </div>
                        <div className="text-2xl font-bold text-warning-yellow">
                          {portfolioMetrics.calculatedKPIs.herfindahlIndex.toFixed(3)}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "settings" && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {/* Configuración del Portfolio */}
                  <div className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm">
                    <h2 className="text-xl font-bold text-primary-green mb-6 flex items-center gap-2">
                      <Settings className="w-5 h-5" />
                      {t('portfolio_builder.portfolio_settings')}
                    </h2>
                    
                    <div className="space-y-6">
                      {/* Nombre del Portfolio */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          {t('portfolio_builder.portfolio_name')} *
                        </label>
                        <input
                          type="text"
                          value={portfolioName}
                          onChange={(e) => setPortfolioName(e.target.value)}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-primary-green focus:outline-none"
                          placeholder={t('portfolio_builder.portfolio_name_placeholder')}
                        />
                      </div>

                      {/* Descripción */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          {t('portfolio_builder.portfolio_description')}
                        </label>
                        <textarea
                          value={portfolioDescription}
                          onChange={(e) => setPortfolioDescription(e.target.value)}
                          rows={4}
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:border-primary-green focus:outline-none resize-none"
                          placeholder={t('portfolio_builder.portfolio_description_placeholder')}
                        />
                      </div>

                      {/* Visibilidad */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-3">
                          {t('portfolio_builder.visibility')}
                        </label>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              value="private"
                              checked={visibility === "private"}
                              onChange={(e) => setVisibility(e.target.value as any)}
                              className="text-primary-green focus:ring-primary-green"
                            />
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-300">{t('portfolio_builder.private')}</span>
                            </div>
                          </label>
                          
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              value="public"
                              checked={visibility === "public"}
                              onChange={(e) => setVisibility(e.target.value as any)}
                              className="text-primary-green focus:ring-primary-green"
                            />
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-gray-400" />
                              <span className="text-gray-300">{t('portfolio_builder.public')}</span>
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

          {/* Panel lateral - Resumen y acciones */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-gray-950 rounded-2xl border border-border-subtle backdrop-blur-sm p-6 sticky top-8">
              <h3 className="text-lg font-bold text-primary-green mb-6">
                {t('portfolio_builder.portfolio_summary')}
              </h3>

              {/* Resumen de empresas */}
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t('portfolio_builder.total_companies')}</span>
                  <span className="text-white font-semibold">{selectedCompanies.length}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t('portfolio_builder.total_weight')}</span>
                  <span className="text-white font-semibold">{portfolioMetrics.totalWeight}%</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t('portfolio_builder.avg_esg_score')}</span>
                  <span className={`font-semibold ${getSustainabilityColor(portfolioMetrics.avgSustainabilityScore)}`}>
                    {portfolioMetrics.avgSustainabilityScore.toFixed(1)}%
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">{t('portfolio_builder.avg_taxonomy')}</span>
                  <span className="text-primary-green font-semibold">
                    {portfolioMetrics.avgTaxonomyAlignment.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Lista de empresas */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-300 mb-3">{t('portfolio_builder.selected_companies')}</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedCompanies.map((company) => (
                    <div key={company.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-400 truncate">{company.companyName}</span>
                      <span className="text-white font-medium">{company.weight}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Acciones */}
              <div className="space-y-3">
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="w-full bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showPreview ? t('portfolio_builder.hide_preview') : t('portfolio_builder.show_preview')}
                </button>

                <button
                  onClick={handleSavePortfolio}
                  disabled={saving || !portfolioName.trim()}
                  className="w-full bg-primary-green hover:bg-primary-green-light text-white py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      {t('portfolio_builder.saving')}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      {t('portfolio_builder.save_portfolio')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
} 