"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  Plus, 
  BarChart3, 
  TrendingUp, 
  Users, 
  Globe, 
  Target,
  ArrowRight,
  Sparkles,
  Award,
  Shield,
  Zap,
  Leaf,
  Coins,
  Building2,
  Activity,
  Factory,
  Scale,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Star,
  Calendar,
  PieChart,
  LineChart,
  ArrowUpRight,
  CheckCircle,
  Clock,
  Filter,
  Search,
  Settings,
  Download,
  Share2,
  Edit3,
  Trash2,
  MoreHorizontal,
  ChevronRight,
  Play,
  Pause,
  RefreshCw
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

// Mock data mejorado basado en las entidades
const mockPortfolios = [
  {
    id: "1",
    name: "Clean Energy Portfolio",
    description: "Portfolio enfocado en empresas de energía renovable y eficiencia energética",
    visibility: "private",
    createdAt: "2024-01-15",
    updatedAt: "2024-01-20",
    companiesCount: 8,
    totalInvestment: 25000000,
    avgSustainabilityScore: 87,
    avgTaxonomyAlignment: 82,
    sectors: ["Clean Energy", "Technology", "Infrastructure"],
    countries: ["Germany", "Denmark", "Netherlands"],
    kpis: {
      taxonomyAlignment: 85.2,
      sustainableTurnover: 18750000,
      sustainableCapex: 3750000,
      sustainableOpex: 6250000,
      portfolioEsgScore: 87.3,
      sectorDiversification: 0.28
    }
  },
  {
    id: "2",
    name: "Sustainable Infrastructure Fund",
    description: "Inversiones en infraestructura sostenible y proyectos de impacto ambiental",
    visibility: "public",
    createdAt: "2024-01-10",
    updatedAt: "2024-01-18",
    companiesCount: 12,
    totalInvestment: 45000000,
    avgSustainabilityScore: 84,
    avgTaxonomyAlignment: 79,
    sectors: ["Construction", "Transportation", "Waste Management"],
    countries: ["France", "Spain", "Italy"],
    kpis: {
      taxonomyAlignment: 79.1,
      sustainableTurnover: 33750000,
      sustainableCapex: 6750000,
      sustainableOpex: 11250000,
      portfolioEsgScore: 84.2,
      sectorDiversification: 0.31
    }
  },
  {
    id: "3",
    name: "Green Tech Innovation",
    description: "Portfolio de startups tecnológicas con enfoque en sostenibilidad",
    visibility: "private",
    createdAt: "2024-01-05",
    updatedAt: "2024-01-15",
    companiesCount: 6,
    totalInvestment: 18000000,
    avgSustainabilityScore: 91,
    avgTaxonomyAlignment: 88,
    sectors: ["Technology", "Biotechnology", "Clean Energy"],
    countries: ["Germany", "Switzerland", "Netherlands"],
    kpis: {
      taxonomyAlignment: 88.5,
      sustainableTurnover: 13500000,
      sustainableCapex: 2700000,
      sustainableOpex: 4500000,
      portfolioEsgScore: 91.1,
      sectorDiversification: 0.22
    }
  }
];

const mockStats = {
  totalPortfolios: 3,
  totalCompanies: 26,
  totalInvestment: 88000000,
  avgSustainabilityScore: 87.3,
  avgTaxonomyAlignment: 83.1,
  sectorsCovered: 8,
  countriesCovered: 6
};

const features = [
  {
    icon: Filter,
    title: "Filtros Avanzados",
    description: "Filtra por países, sectores, scores ESG y más",
    color: "text-blue-400",
    bgColor: "bg-blue-400/10",
    borderColor: "border-blue-400/20"
  },
  {
    icon: BarChart3,
    title: "KPIs Automáticos",
    description: "Cálculo automático de indicadores de sostenibilidad",
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10",
    borderColor: "border-emerald-400/20"
  },
  {
    icon: Scale,
    title: "Asignación de Pesos",
    description: "Distribuye el peso de cada empresa en el portfolio",
    color: "text-purple-400",
    bgColor: "bg-purple-400/10",
    borderColor: "border-purple-400/20"
  },
  {
    icon: TrendingUp,
    title: "Comparación de Portfolios",
    description: "Compara rendimiento y métricas entre portfolios",
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
    borderColor: "border-orange-400/20"
  },
  {
    icon: Zap,
    title: "Contacto Automatizado",
    description: "Conecta directamente con las empresas seleccionadas",
    color: "text-yellow-400",
    bgColor: "bg-yellow-400/10",
    borderColor: "border-yellow-400/20"
  },
  {
    icon: PieChart,
    title: "Diversificación Sectorial",
    description: "Análisis de concentración y diversificación",
    color: "text-pink-400",
    bgColor: "bg-pink-400/10",
    borderColor: "border-pink-400/20"
  }
];

export default function PortfolioBuilderPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { t } = useTranslation();
  
  const [portfolios, setPortfolios] = useState(mockPortfolios);
  const [stats, setStats] = useState(mockStats);
  const [loading, setLoading] = useState(false);
  const [hoveredPortfolio, setHoveredPortfolio] = useState<string | null>(null);

  // Cargar datos reales cuando esté disponible
  useEffect(() => {
    const loadPortfolios = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/portfolios");
        if (response.ok) {
          const data = await response.json();
          setPortfolios(data);
        }
      } catch (error) {
        console.error("Error loading portfolios:", error);
        // Mantener datos mock si hay error
      } finally {
        setLoading(false);
      }
    };

    loadPortfolios();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getVisibilityIcon = (visibility: string) => {
    return visibility === "public" ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />;
  };

  const getVisibilityColor = (visibility: string) => {
    return visibility === "public" ? "text-green-400" : "text-gray-400";
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 85) return "text-emerald-400";
    if (score >= 70) return "text-green-400";
    if (score >= 55) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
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
                <span className="text-primary-green font-medium">Portfolio Builder</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-5xl md:text-6xl font-bold mb-6"
              >
                <span className="bg-gradient-to-r from-primary-green via-primary-green-light to-primary-green bg-clip-text text-transparent">
                  Construye Portfolios
                </span>
                <br />
                <span className="text-white">Sostenibles</span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl text-gray-400 mb-8 max-w-3xl mx-auto"
              >
                Crea y gestiona portfolios de inversión sostenible con empresas cuidadosamente seleccionadas. 
                Analiza KPIs automáticamente y optimiza tu estrategia de inversión ESG.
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
                  <span>Crear Nuevo Portfolio</span>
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
        {/* Estadísticas Principales */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-16"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Resumen de Portfolios
            </h2>
            <p className="text-gray-400">
              Estadísticas generales de tus portfolios de inversión sostenible
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-primary-green/20 rounded-xl">
                  <BarChart3 className="h-6 w-6 text-primary-green" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Portfolios</p>
                  <p className="text-2xl font-bold text-white">{stats.totalPortfolios}</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-500/20 rounded-xl">
                  <Building2 className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Empresas</p>
                  <p className="text-2xl font-bold text-white">{stats.totalCompanies}</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-purple-500/20 rounded-xl">
                  <Coins className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Inversión Total</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(stats.totalInvestment)}</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 border border-border-subtle rounded-2xl p-6 backdrop-blur-sm"
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-emerald-500/20 rounded-xl">
                  <Target className="h-6 w-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Score Promedio</p>
                  <p className="text-2xl font-bold text-white">{stats.avgSustainabilityScore}%</p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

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
                Mis Portfolios
              </h2>
              <p className="text-gray-400">
                Gestiona y analiza tus portfolios de inversión sostenible
              </p>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/portfolio-builder/select")}
              className="flex items-center space-x-2 bg-primary-green hover:bg-primary-green-dark text-white px-6 py-3 rounded-xl font-medium transition-all duration-200"
            >
              <Plus className="h-4 w-4" />
              <span>Nuevo Portfolio</span>
            </motion.button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            <AnimatePresence>
              {portfolios.map((portfolio, index) => (
                <motion.div
                  key={portfolio.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className={`relative group cursor-pointer transition-all duration-300 ${
                    hoveredPortfolio === portfolio.id 
                      ? 'ring-2 ring-primary-green/50 bg-primary-green/10' 
                      : 'bg-gray-900/50 hover:bg-gray-900/70'
                  } border border-border-subtle rounded-2xl p-6 backdrop-blur-sm`}
                  onMouseEnter={() => setHoveredPortfolio(portfolio.id)}
                  onMouseLeave={() => setHoveredPortfolio(null)}
                  onClick={() => router.push(`/portfolio-builder/configure?id=${portfolio.id}`)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-white group-hover:text-primary-green transition-colors">
                          {portfolio.name}
                        </h3>
                        <div className={`p-1 rounded ${getVisibilityColor(portfolio.visibility)} bg-opacity-20`}>
                          {getVisibilityIcon(portfolio.visibility)}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {portfolio.description}
                      </p>
                    </div>
                  </div>

                  {/* Métricas Principales */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                      <div className="text-lg font-bold text-primary-green">
                        {portfolio.companiesCount}
                      </div>
                      <div className="text-xs text-gray-400">Empresas</div>
                    </div>
                    
                    <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                      <div className="text-lg font-bold text-blue-400">
                        {formatCurrency(portfolio.totalInvestment)}
                      </div>
                      <div className="text-xs text-gray-400">Inversión</div>
                    </div>
                  </div>

                  {/* KPIs Destacados */}
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Score ESG</span>
                      <span className={`font-semibold ${getSustainabilityColor(portfolio.avgSustainabilityScore)}`}>
                        {portfolio.avgSustainabilityScore}%
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getSustainabilityColor(portfolio.avgSustainabilityScore).replace('text-', 'bg-')}`}
                        style={{ width: `${portfolio.avgSustainabilityScore}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Taxonomía</span>
                      <span className="font-semibold text-emerald-400">
                        {portfolio.avgTaxonomyAlignment}%
                      </span>
                    </div>
                  </div>

                  {/* Sectores y Países */}
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Sectores</p>
                      <div className="flex flex-wrap gap-1">
                        {portfolio.sectors.slice(0, 3).map((sector, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-800/50 text-xs text-gray-300 rounded">
                            {sector}
                          </span>
                        ))}
                        {portfolio.sectors.length > 3 && (
                          <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded">
                            +{portfolio.sectors.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Países</p>
                      <div className="flex flex-wrap gap-1">
                        {portfolio.countries.slice(0, 2).map((country, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-800/50 text-xs text-gray-300 rounded">
                            {country}
                          </span>
                        ))}
                        {portfolio.countries.length > 2 && (
                          <span className="px-2 py-1 bg-gray-800/50 text-xs text-gray-400 rounded">
                            +{portfolio.countries.length - 2}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-border-subtle">
                    <div className="text-xs text-gray-400">
                      Actualizado {portfolio.updatedAt}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors">
                        <Eye className="h-4 w-4 text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors">
                        <Edit3 className="h-4 w-4 text-gray-400" />
                      </button>
                      <button className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors">
                        <MoreHorizontal className="h-4 w-4 text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Efecto de brillo en hover */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-primary-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Características Principales */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-16"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Características Principales
            </h2>
            <p className="text-gray-400">
              Herramientas avanzadas para construir portfolios sostenibles
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative p-6 rounded-2xl border ${feature.borderColor} ${feature.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-300`}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-xl ${feature.bgColor} ${feature.borderColor} border`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-sm text-gray-400">{feature.description}</p>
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
              ¿Listo para crear tu primer portfolio sostenible?
            </h3>
            <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
              Únete a la revolución de la inversión sostenible. Crea portfolios que no solo generen retornos, 
              sino que también tengan un impacto positivo en el planeta.
            </p>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push("/portfolio-builder/select")}
              className="flex items-center justify-center space-x-3 bg-gradient-to-r from-primary-green to-primary-green-dark hover:from-primary-green-dark hover:to-primary-green text-white px-8 py-4 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-primary-green/25 mx-auto"
            >
              <Plus className="h-5 w-5" />
              <span>Comenzar Ahora</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
} 