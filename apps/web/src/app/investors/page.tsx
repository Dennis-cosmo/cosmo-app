"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import SearchBar from "@cosmo/web/components/investors/SearchBar";
import Filters from "@cosmo/web/components/investors/Filters";
import CompanyCard from "@cosmo/web/components/investors/CompanyCard";
import { CompanyProfilesGrid } from "@cosmo/web/components/investors/CompanyProfilesGrid";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [selectedSector, setSelectedSector] = useState("all");
  const [selectedMinScore, setSelectedMinScore] = useState("all");
  const [selectedFundingStage, setSelectedFundingStage] = useState("all");
  const [selectedRevenueRange, setSelectedRevenueRange] = useState("all");

  const userType = session?.user?.registrationType;
  const organizationName = session?.user?.organizationName;
  const userName = session?.user?.firstName;

  // Filtrar compañías basado en búsqueda y filtros
  const filteredCompanies = useMemo(() => {
    return sortedCompanies.filter((company) => {
      const matchesSearch = company.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesCountry =
        selectedCountry === "all" || company.country === selectedCountry;
      const matchesSector =
        selectedSector === "all" || company.sector === selectedSector;
      return matchesSearch && matchesCountry && matchesSector;
    });
  }, [searchTerm, selectedCountry, selectedSector]);

  // Función para obtener el mensaje de bienvenida según el tipo de usuario
  const getWelcomeMessage = () => {
    switch (userType) {
      case "bank":
        return {
          title: `Bienvenido, ${userName}`,
          subtitle: `${organizationName} - Dashboard Bancario`,
          description:
            "Explora oportunidades de financiación verde y productos estructurados sostenibles para tu cartera bancaria.",
          icon: "🏦",
        };
      case "investment":
        return {
          title: `Bienvenido, ${userName}`,
          subtitle: `${organizationName} - Portfolio de Inversión`,
          description:
            "Descubre empresas alineadas con los objetivos ESG para construir un portfolio de inversión sostenible.",
          icon: "📈",
        };
      default:
        return {
          title: "Portfolio de Inversión",
          subtitle: "Dashboard de Sostenibilidad",
          description: "Explora oportunidades de inversión sostenible",
          icon: "🌱",
        };
    }
  };

  const welcomeData = getWelcomeMessage();

  // Métricas específicas según el tipo de usuario
  const getMetrics = () => {
    const baseMetrics = [
      {
        label: "Compañías Analizadas",
        value: "500+",
        description: "Empresas evaluadas",
      },
      {
        label: "Actividades Sostenibles",
        value: "150+",
        description: "Según taxonomía EU",
      },
      {
        label: "Países Cubiertos",
        value: "30+",
        description: "Mercados europeos",
      },
    ];

    if (userType === "bank") {
      return [
        ...baseMetrics,
        {
          label: "Productos Verdes",
          value: "25+",
          description: "Instrumentos financieros",
        },
        {
          label: "Volumen Verde",
          value: "€2.5B+",
          description: "Financiación total",
        },
      ];
    } else if (userType === "investment") {
      return [
        ...baseMetrics,
        {
          label: "ROI Promedio ESG",
          value: "12.5%",
          description: "Retorno anual",
        },
        {
          label: "Fondos Disponibles",
          value: "45+",
          description: "Opciones de inversión",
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
        className="bg-gradient-to-r from-[#1A1A1A] via-[#2A2A2A] to-[#1A1A1A] p-8 rounded-2xl border border-[#3E9D0A]/20"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="text-4xl">{welcomeData.icon}</div>
          <div>
            <h1 className="text-3xl font-bold text-[#C6FF00] mb-2">
              {welcomeData.title}
            </h1>
            <h2 className="text-xl text-[#E1E1E1]/80 mb-2">
              {welcomeData.subtitle}
            </h2>
            <p className="text-[#E1E1E1]/60">{welcomeData.description}</p>
          </div>
        </div>

        {/* Información específica del tipo de usuario */}
        {userType === "bank" && (
          <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <h3 className="text-lg font-semibold text-blue-400 mb-2">
              Herramientas Bancarias Especializadas
            </h3>
            <ul className="text-[#E1E1E1]/70 text-sm space-y-1">
              <li>• Evaluación de riesgo crediticio ESG</li>
              <li>• Productos de financiación verde</li>
              <li>• Cumplimiento regulatorio EU Taxonomy</li>
              <li>• Bonos verdes y préstamos sostenibles</li>
            </ul>
          </div>
        )}

        {userType === "investment" && (
          <div className="mt-6 p-4 bg-green-500/10 rounded-lg border border-green-500/20">
            <h3 className="text-lg font-semibold text-green-400 mb-2">
              Herramientas de Inversión ESG
            </h3>
            <ul className="text-[#E1E1E1]/70 text-sm space-y-1">
              <li>• Análisis de impacto ambiental</li>
              <li>• Métricas de sostenibilidad en tiempo real</li>
              <li>• Portfolio de transición energética</li>
              <li>• Reportes de impacto para inversores</li>
            </ul>
          </div>
        )}
      </motion.div>

      {/* Sección de búsqueda y filtros */}
      <div className="space-y-4 bg-[#1A1A1A] p-6 rounded-2xl border border-[#3E9D0A]/20">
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

      {/* Lista de empresas reales */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="bg-[#1A1A1A] p-6 rounded-2xl border border-[#3E9D0A]/20"
      >
        <div className="mb-6">
          <h3 className="text-xl font-bold text-[#C6FF00] mb-2">
            Empresas Sostenibles Disponibles
          </h3>
          <p className="text-[#E1E1E1]/60">
            Empresas que han compartido su perfil de sostenibilidad con
            inversionistas
          </p>
        </div>
        <CompanyProfilesGrid
          filters={{
            search: searchTerm,
            country: selectedCountry !== "all" ? selectedCountry : undefined,
            industry: selectedSector !== "all" ? selectedSector : undefined,
            sustainabilityScoreMin:
              selectedMinScore !== "all"
                ? parseInt(selectedMinScore)
                : undefined,
            fundingStage:
              selectedFundingStage !== "all" ? selectedFundingStage : undefined,
            revenueRange:
              selectedRevenueRange !== "all" ? selectedRevenueRange : undefined,
            limit: 20,
            sortBy: "sustainability_score",
            sortOrder: "DESC",
          }}
        />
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
            className="bg-[#1A1A1A] rounded-2xl p-6 text-center border border-[#3E9D0A]/20"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="text-3xl font-bold text-[#C6FF00] mb-2"
            >
              {stat.value}
            </motion.div>
            <div className="text-[#E1E1E1] font-medium mb-1">{stat.label}</div>
            <div className="text-[#E1E1E1]/60 text-sm">{stat.description}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Acciones rápidas según tipo de usuario */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-[#1A1A1A] rounded-2xl p-6 border border-[#3E9D0A]/20"
      >
        <h3 className="text-xl font-bold text-[#C6FF00] mb-4">
          {userType === "bank"
            ? "Herramientas Bancarias"
            : "Herramientas de Inversión"}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {userType === "bank" ? (
            <>
              <button className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">💰</div>
                <div className="font-medium">Préstamos Verdes</div>
              </button>
              <button className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">📊</div>
                <div className="font-medium">Risk Assessment</div>
              </button>
              <button className="bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">🏛️</div>
                <div className="font-medium">Bonos Sostenibles</div>
              </button>
              <button className="bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">📋</div>
                <div className="font-medium">Compliance EU</div>
              </button>
            </>
          ) : (
            <>
              <button className="bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">📈</div>
                <div className="font-medium">Portfolio Builder</div>
              </button>
              <button className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">🌍</div>
                <div className="font-medium">Impact Analysis</div>
              </button>
              <button className="bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">⚡</div>
                <div className="font-medium">ESG Screening</div>
              </button>
              <button className="bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-400 p-4 rounded-lg transition-all duration-200">
                <div className="text-2xl mb-2">📊</div>
                <div className="font-medium">Risk Monitor</div>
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
