"use client";

import { motion } from "framer-motion";

interface FiltersProps {
  selectedCountry: string;
  selectedSector: string;
  selectedMinScore: string;
  selectedFundingStage: string;
  selectedRevenueRange: string;
  onCountryChange: (value: string) => void;
  onSectorChange: (value: string) => void;
  onMinScoreChange: (value: string) => void;
  onFundingStageChange: (value: string) => void;
  onRevenueRangeChange: (value: string) => void;
}

// Países basados en los datos reales de la base de datos
const countries = [
  { value: "all", label: "Todos los países" },
  { value: "spain", label: "España" },
  { value: "germany", label: "Alemania" },
  { value: "france", label: "Francia" },
  { value: "italy", label: "Italia" },
  { value: "portugal", label: "Portugal" },
  { value: "netherlands", label: "Países Bajos" },
  { value: "belgium", label: "Bélgica" },
  { value: "austria", label: "Austria" },
  { value: "poland", label: "Polonia" },
  { value: "sweden", label: "Suecia" },
  { value: "norway", label: "Noruega" },
  { value: "denmark", label: "Dinamarca" },
  { value: "colombia", label: "Colombia" },
  { value: "costa_rica", label: "Costa Rica" },
  { value: "panama", label: "Panamá" },
  { value: "mexico", label: "México" },
];

// Sectores/industrias basados en actividades económicas reales
const sectors = [
  { value: "all", label: "Todos los sectores" },
  { value: "Technology", label: "Tecnología" },
  { value: "Clean Energy", label: "Energía Limpia" },
  { value: "Renewable Energy", label: "Energías Renovables" },
  { value: "Transportation", label: "Transporte" },
  { value: "Construction", label: "Construcción" },
  { value: "Manufacturing", label: "Manufactura" },
  { value: "Agriculture", label: "Agricultura" },
  { value: "Food & Beverage", label: "Alimentación y Bebidas" },
  { value: "Healthcare", label: "Salud" },
  { value: "Financial Services", label: "Servicios Financieros" },
  { value: "Recycling", label: "Reciclaje" },
  { value: "Waste Management", label: "Gestión de Residuos" },
  { value: "Water Management", label: "Gestión del Agua" },
  { value: "Biotechnology", label: "Biotecnología" },
  { value: "Consulting", label: "Consultoría" },
  { value: "Education", label: "Educación" },
  { value: "Real Estate", label: "Inmobiliaria" },
  { value: "Logistics", label: "Logística" },
  { value: "Retail", label: "Comercio Minorista" },
];

// Puntuaciones ESG mínimas
const minScores = [
  { value: "all", label: "Cualquier puntuación" },
  { value: "85", label: "85% o más (Líder ESG)" },
  { value: "70", label: "70% o más (Excelente)" },
  { value: "55", label: "55% o más (Bueno)" },
  { value: "40", label: "40% o más (En desarrollo)" },
];

// Etapas de financiación
const fundingStages = [
  { value: "all", label: "Todas las etapas" },
  { value: "bootstrap", label: "Bootstrap" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Serie A" },
  { value: "series-b", label: "Serie B" },
  { value: "series-c", label: "Serie C+" },
  { value: "ipo", label: "Cotizada" },
];

// Rangos de facturación
const revenueRanges = [
  { value: "all", label: "Todos los rangos" },
  { value: "under_100k", label: "< €100K" },
  { value: "100k_500k", label: "€100K - €500K" },
  { value: "500k_1m", label: "€500K - €1M" },
  { value: "1m_5m", label: "€1M - €5M" },
  { value: "5m_10m", label: "€5M - €10M" },
  { value: "10m_50m", label: "€10M - €50M" },
  { value: "over_50m", label: "> €50M" },
];

export default function Filters({
  selectedCountry,
  selectedSector,
  selectedMinScore,
  selectedFundingStage,
  selectedRevenueRange,
  onCountryChange,
  onSectorChange,
  onMinScoreChange,
  onFundingStageChange,
  onRevenueRangeChange,
}: FiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Primera fila de filtros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Filtro de países */}
        <div>
          <label className="block text-sm font-medium text-[#E1E1E1]/60 mb-2">
            País
          </label>
          <select
            value={selectedCountry}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded-xl px-4 py-2.5 text-[#E1E1E1]
                     focus:outline-none focus:border-[#3E9D0A]/40 focus:ring-1 focus:ring-[#3E9D0A]/40
                     transition-all duration-200"
          >
            {countries.map((country) => (
              <option key={country.value} value={country.value}>
                {country.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de sectores */}
        <div>
          <label className="block text-sm font-medium text-[#E1E1E1]/60 mb-2">
            Sector
          </label>
          <select
            value={selectedSector}
            onChange={(e) => onSectorChange(e.target.value)}
            className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded-xl px-4 py-2.5 text-[#E1E1E1]
                     focus:outline-none focus:border-[#3E9D0A]/40 focus:ring-1 focus:ring-[#3E9D0A]/40
                     transition-all duration-200"
          >
            {sectors.map((sector) => (
              <option key={sector.value} value={sector.value}>
                {sector.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de puntuación ESG */}
        <div>
          <label className="block text-sm font-medium text-[#E1E1E1]/60 mb-2">
            Puntuación ESG Mínima
          </label>
          <select
            value={selectedMinScore}
            onChange={(e) => onMinScoreChange(e.target.value)}
            className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded-xl px-4 py-2.5 text-[#E1E1E1]
                     focus:outline-none focus:border-[#3E9D0A]/40 focus:ring-1 focus:ring-[#3E9D0A]/40
                     transition-all duration-200"
          >
            {minScores.map((score) => (
              <option key={score.value} value={score.value}>
                {score.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Segunda fila de filtros */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Filtro de etapa de financiación */}
        <div>
          <label className="block text-sm font-medium text-[#E1E1E1]/60 mb-2">
            Etapa de Financiación
          </label>
          <select
            value={selectedFundingStage}
            onChange={(e) => onFundingStageChange(e.target.value)}
            className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded-xl px-4 py-2.5 text-[#E1E1E1]
                     focus:outline-none focus:border-[#3E9D0A]/40 focus:ring-1 focus:ring-[#3E9D0A]/40
                     transition-all duration-200"
          >
            {fundingStages.map((stage) => (
              <option key={stage.value} value={stage.value}>
                {stage.label}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de rango de facturación */}
        <div>
          <label className="block text-sm font-medium text-[#E1E1E1]/60 mb-2">
            Rango de Facturación
          </label>
          <select
            value={selectedRevenueRange}
            onChange={(e) => onRevenueRangeChange(e.target.value)}
            className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded-xl px-4 py-2.5 text-[#E1E1E1]
                     focus:outline-none focus:border-[#3E9D0A]/40 focus:ring-1 focus:ring-[#3E9D0A]/40
                     transition-all duration-200"
          >
            {revenueRanges.map((range) => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Indicador de filtros activos */}
      <div className="flex items-center gap-2 text-sm text-[#E1E1E1]/60">
        <span>Filtros activos:</span>
        {selectedCountry !== "all" && (
          <span className="px-2 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md">
            {countries.find((c) => c.value === selectedCountry)?.label}
          </span>
        )}
        {selectedSector !== "all" && (
          <span className="px-2 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md">
            {sectors.find((s) => s.value === selectedSector)?.label}
          </span>
        )}
        {selectedMinScore !== "all" && (
          <span className="px-2 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md">
            ESG ≥ {selectedMinScore}%
          </span>
        )}
        {selectedFundingStage !== "all" && (
          <span className="px-2 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md">
            {fundingStages.find((f) => f.value === selectedFundingStage)?.label}
          </span>
        )}
        {selectedRevenueRange !== "all" && (
          <span className="px-2 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md">
            {revenueRanges.find((r) => r.value === selectedRevenueRange)?.label}
          </span>
        )}
      </div>
    </motion.div>
  );
}
