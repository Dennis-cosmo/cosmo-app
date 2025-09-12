"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import SearchBar from "@cosmo/web/components/investors/SearchBar";
import Filters from "@cosmo/web/components/investors/Filters";
import CompanyCard from "@cosmo/web/components/investors/CompanyCard";
import { CompanyProfilesGrid } from "@cosmo/web/components/investors/CompanyProfilesGrid";
import {
  DollarSign,
  BarChart3,
  Building,
  ClipboardList,
  TrendingUp,
  Globe,
  Zap,
  Building2,
  Leaf,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

// Datos de ejemplo de empresas
const companies = [
  {
    id: 1,
    name: "EcoTech Solutions",
    country: "Germany",
    sector: "Clean Energy",
    alignedPercentage: 85,
    eligiblePercentage: 92,
    description: "Líder en soluciones de energía renovable",
    riskLevel: "Bajo",
    esgScore: 88,
  },
  {
    id: 2,
    name: "Green Transport Ltd",
    country: "France",
    sector: "Transportation",
    alignedPercentage: 78,
    eligiblePercentage: 88,
    description: "Movilidad sostenible y transporte eléctrico",
    riskLevel: "Medio",
    esgScore: 82,
  },
  {
    id: 3,
    name: "Sustainable Buildings Co",
    country: "Spain",
    sector: "Construction",
    alignedPercentage: 72,
    eligiblePercentage: 81,
    description: "Construcción sostenible y eficiencia energética",
    riskLevel: "Bajo",
    esgScore: 75,
  },
  {
    id: 4,
    name: "Nordic Wind Power",
    country: "Denmark",
    sector: "Clean Energy",
    alignedPercentage: 91,
    eligiblePercentage: 95,
    description: "Parques eólicos offshore",
    riskLevel: "Bajo",
    esgScore: 93,
  },
  {
    id: 5,
    name: "Smart Grid Systems",
    country: "Netherlands",
    sector: "Clean Energy",
    alignedPercentage: 88,
    eligiblePercentage: 93,
    description: "Redes inteligentes y almacenamiento de energía",
    riskLevel: "Medio",
    esgScore: 86,
  },
  {
    id: 6,
    name: "Circular Materials SA",
    country: "Spain",
    sector: "Recycling",
    alignedPercentage: 76,
    eligiblePercentage: 84,
    description: "Economía circular y reciclaje avanzado",
    riskLevel: "Alto",
    esgScore: 79,
  },
];

// Ordenar compañías por porcentaje de alineación
const sortedCompanies = companies.sort(
  (a, b) => b.alignedPercentage - a.alignedPercentage
);

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function InvestorsPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedMinScore, setSelectedMinScore] = useState("all");
  const [selectedFundingStages, setSelectedFundingStages] = useState<string[]>([]);
  const [selectedRevenueRanges, setSelectedRevenueRanges] = useState<string[]>([]);
  const [selectedSustainableTurnoverRanges, setSelectedSustainableTurnoverRanges] = useState<string[]>([]);
  const [selectedSustainableCapexRanges, setSelectedSustainableCapexRanges] = useState<string[]>([]);
  const [selectedSustainableOpexRanges, setSelectedSustainableOpexRanges] = useState<string[]>([]);
  const [selectedEbitdaRanges, setSelectedEbitdaRanges] = useState<string[]>([]);
  const [selectedESGScoreRanges, setSelectedESGScoreRanges] = useState<string[]>([]);
  const [selectedTaxonomyAlignmentRanges, setSelectedTaxonomyAlignmentRanges] = useState<string[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Check if we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  const userType = session?.user?.registrationType || "default";
  const organizationName = session?.user?.organizationName || "Organización";
  const userName = session?.user?.firstName || "Usuario";

  // Filtrar compañías basado en búsqueda y filtros
  const filteredCompanies = useMemo(() => {
    return sortedCompanies.filter((company) => {
      const matchesSearch = company.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCountry =
        selectedCountries.length === 0 || selectedCountries.includes(company.country);
      const matchesSector =
        selectedSectors.length === 0 || selectedSectors.includes(company.sector);
      return matchesSearch && matchesCountry && matchesSector;
    });
  }, [searchTerm, selectedCountries, selectedSectors]);

  // Función para obtener el mensaje de bienvenida según el tipo de usuario
  const getWelcomeMessage = () => {
    const defaultName = userName || "Usuario";
    const defaultOrg = organizationName || "Organización";
    
    switch (userType) {
      case "bank":
        return {
          title: t("investors.welcome.bank.title", { name: defaultName }),
          subtitle: t("investors.welcome.bank.subtitle", { organization: defaultOrg }),
          description: t("investors.welcome.bank.description"),
          icon: <Building2 className="w-8 h-8 text-accent-blue" />,
        };
      case "investment":
        return {
          title: t("investors.welcome.investment.title", { name: defaultName }),
          subtitle: t("investors.welcome.investment.subtitle", { organization: defaultOrg }),
          description: t("investors.welcome.investment.description"),
          icon: <TrendingUp className="w-8 h-8 text-primary-green" />,
        };
      default:
        return {
          title: t("investors.welcome.default.title"),
          subtitle: t("investors.welcome.default.subtitle"),
          description: t("investors.welcome.default.description"),
          icon: <Leaf className="w-4 h-4" />,
        };
    }
  };

  const welcomeData = getWelcomeMessage();

  // Métricas específicas según el tipo de usuario
  const getMetrics = () => {
    const baseMetrics = [
      {
        label: t("investors.metrics.companies_analyzed.label"),
        value: t("investors.metrics.companies_analyzed.value"),
        description: t("investors.metrics.companies_analyzed.description"),
      },
      {
        label: t("investors.metrics.sustainable_activities.label"),
        value: t("investors.metrics.sustainable_activities.value"),
        description: t("investors.metrics.sustainable_activities.description"),
      },
      {
        label: t("investors.metrics.countries_covered.label"),
        value: t("investors.metrics.countries_covered.value"),
        description: t("investors.metrics.countries_covered.description"),
      },
    ];

    if (userType === "bank") {
      return [
        ...baseMetrics,
        {
          label: t("investors.metrics.green_products.label"),
          value: t("investors.metrics.green_products.value"),
          description: t("investors.metrics.green_products.description"),
        },
        {
          label: t("investors.metrics.green_volume.label"),
          value: t("investors.metrics.green_volume.value"),
          description: t("investors.metrics.green_volume.description"),
        },
      ];
    } else if (userType === "investment") {
      return [
        ...baseMetrics,
        {
          label: t("investors.companies.roi_esg.label"),
          value: t("investors.companies.roi_esg.value"),
          description: t("investors.companies.roi_esg.description"),
        },
        {
          label: t("investors.companies.available_funds.label"),
          value: t("investors.companies.available_funds.value"),
          description: t("investors.companies.available_funds.description"),
        },
      ];
    }

    return baseMetrics;
  };

  const metrics = getMetrics();

  return (
    <div className="space-y-8">
      {/* Header personalizado según el tipo de usuario */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 p-8 rounded-2xl border border-border-subtle backdrop-blur-sm"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="text-4xl">{welcomeData.icon}</div>
          <div>
            <h1 className="text-3xl font-bold text-primary-green mb-2">
              {welcomeData.title}
            </h1>
            <h2 className="text-xl text-gray-300 mb-2">
              {welcomeData.subtitle}
            </h2>
            <p className="text-gray-400">{welcomeData.description}</p>
          </div>
        </div>

        {/* Información específica del tipo de usuario */}
        {userType === "bank" && (
          <div className="mt-6 p-4 bg-accent-blue-glow rounded-lg border border-accent-blue/30 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-accent-blue mb-2">
              {t("investors.tools.bank.specialized_tools")}
            </h3>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• {t("investors.tools.bank.credit_risk")}</li>
              <li>• {t("investors.tools.bank.green_products")}</li>
              <li>• {t("investors.tools.bank.eu_compliance")}</li>
              <li>• {t("investors.tools.bank.green_bonds")}</li>
            </ul>
          </div>
        )}

        {userType === "investment" && (
          <div className="mt-6 p-4 bg-primary-green-glow rounded-lg border border-primary-green/30 backdrop-blur-sm">
            <h3 className="text-lg font-semibold text-primary-green mb-2">
              {t("investors.tools.investment.esg_tools")}
            </h3>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• {t("investors.tools.investment.environmental_impact")}</li>
              <li>• {t("investors.tools.investment.sustainability_metrics")}</li>
              <li>• {t("investors.tools.investment.portfolio_transition")}</li>
              <li>• {t("investors.tools.investment.impact_reports")}</li>
            </ul>
          </div>
        )}
      </motion.div>

      {/* Sección de búsqueda y filtros */}
      <div className="space-y-4 bg-gray-950 p-6 rounded-2xl border border-border-subtle z-30">
        <SearchBar value={searchTerm} onChange={setSearchTerm} />
        <Filters
          selectedCountries={selectedCountries}
          selectedSectors={selectedSectors}
          selectedMinScore={selectedMinScore}
          selectedFundingStages={selectedFundingStages}
          selectedRevenueRanges={selectedRevenueRanges}
          selectedSustainableTurnoverRanges={selectedSustainableTurnoverRanges}
          selectedSustainableCapexRanges={selectedSustainableCapexRanges}
          selectedSustainableOpexRanges={selectedSustainableOpexRanges}
          selectedEbitdaRanges={selectedEbitdaRanges}
          selectedESGScoreRanges={selectedESGScoreRanges}
          selectedTaxonomyAlignmentRanges={selectedTaxonomyAlignmentRanges}
          onCountriesChange={setSelectedCountries}
          onSectorsChange={setSelectedSectors}
          onMinScoreChange={setSelectedMinScore}
          onFundingStagesChange={setSelectedFundingStages}
          onRevenueRangesChange={setSelectedRevenueRanges}
          onSustainableTurnoverRangesChange={setSelectedSustainableTurnoverRanges}
          onSustainableCapexRangesChange={setSelectedSustainableCapexRanges}
          onSustainableOpexRangesChange={setSelectedSustainableOpexRanges}
          onEbitdaRangesChange={setSelectedEbitdaRanges}
          onESGScoreRangesChange={setSelectedESGScoreRanges}
          onTaxonomyAlignmentRangesChange={setSelectedTaxonomyAlignmentRanges}
        />
      </div>

      {/* Lista de empresas */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="bg-gray-950 p-6 rounded-2xl border border-border-subtle backdrop-blur-sm"
      >
        <div className="mb-6">
          <h3 className="text-xl font-bold text-primary-green mb-2">
            {t("investors.companies.title")}
          </h3>
          <p className="text-gray-400">
            {t("investors.companies.description")}
          </p>
        </div>
        
        {/* Render CompanyProfilesGrid only on client side */}
        {isClient ? (
          <CompanyProfilesGrid
            filters={{
              search: searchTerm,
              country: selectedCountries.length > 0 ? selectedCountries : undefined,
              industry: selectedSectors.length > 0 ? selectedSectors : undefined,
              sustainabilityScoreMin:
                selectedMinScore !== "all"
                  ? parseInt(selectedMinScore)
                  : undefined,
              fundingStage:
                selectedFundingStages.length > 0 ? selectedFundingStages : undefined,
              revenueRange:
                selectedRevenueRanges.length > 0 ? selectedRevenueRanges : undefined,
              limit: 20,
              sortBy: "sustainability_score",
              sortOrder: "DESC",
            }}
          />
        ) : (
          /* Show mock data during build */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((company, index) => (
              <CompanyCard key={company.id} company={company} ranking={index + 1} />
            ))}
          </div>
        )}
      </motion.div>

      {/* Sección de estadísticas personalizada */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-12 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6"
      >
        {metrics.map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.02 }}
            className="bg-gray-950 rounded-2xl p-6 text-center border border-border-subtle backdrop-blur-sm hover:border-primary-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-green-glow"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="text-3xl font-bold text-primary-green mb-2"
            >
              {stat.value}
            </motion.div>
            <div className="text-white font-medium mb-1">{stat.label}</div>
            <div className="text-gray-400 text-sm">{stat.description}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Acciones rápidas según tipo de usuario */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gray-950 rounded-2xl p-6 border border-border-subtle backdrop-blur-sm"
      >
        <h3 className="text-xl font-bold text-primary-green mb-4">
          {userType === "bank"
            ? t("investors.tools.bank.title")
            : t("investors.tools.investment.title")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {userType === "bank" ? (
            <>
              <button className="bg-accent-blue-glow hover:bg-accent-blue/30 border border-accent-blue/30 text-accent-blue p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-accent-blue-glow">
                <div className="flex justify-center mb-2">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.green_loans")}</div>
              </button>
              <button className="bg-primary-green-glow hover:bg-primary-green/30 border border-primary-green/30 text-primary-green p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-primary-green-glow">
                <div className="flex justify-center mb-2">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.risk_assessment")}</div>
              </button>
              <button className="bg-warning-yellow/20 hover:bg-warning-yellow/30 border border-warning-yellow/30 text-warning-yellow p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-warning-yellow/50">
                <div className="flex justify-center mb-2">
                  <Building className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.sustainable_bonds")}</div>
              </button>
              <button className="bg-accent-blue-glow hover:bg-accent-blue/30 border border-accent-blue/30 text-accent-blue-light p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-accent-blue-glow">
                <div className="flex justify-center mb-2">
                  <ClipboardList className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.compliance_eu")}</div>
              </button>
            </>
          ) : (
            <>
              <button className="bg-primary-green-glow hover:bg-primary-green/30 border border-primary-green/30 text-primary-green p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-primary-green-glow">
                <div className="flex justify-center mb-2">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.portfolio_builder")}</div>
              </button>
              <button className="bg-accent-blue-glow hover:bg-accent-blue/30 border border-accent-blue/30 text-accent-blue p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-accent-blue-glow">
                <div className="flex justify-center mb-2">
                  <Globe className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.impact_analysis")}</div>
              </button>
              <button className="bg-warning-yellow/20 hover:bg-warning-yellow/30 border border-warning-yellow/30 text-warning-yellow p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-warning-yellow/50">
                <div className="flex justify-center mb-2">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.esg_screening")}</div>
              </button>
              <button className="bg-accent-blue-glow hover:bg-accent-blue/30 border border-accent-blue/30 text-accent-blue-light p-4 rounded-lg transition-all duration-200 backdrop-blur-sm hover:scale-105 hover:shadow-lg hover:shadow-accent-blue-glow">
                <div className="flex justify-center mb-2">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div className="font-medium">{t("investors.quick_actions.risk_monitor")}</div>
              </button>
            </>
          )}
        </div>
      </motion.div>

      {/* Estilos para ocultar la barra de scroll */}
      <style jsx global>{`
        /* Ocultar scrollbar para Chrome, Safari y Opera */
        .overflow-x-auto::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
