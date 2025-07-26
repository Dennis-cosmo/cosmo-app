"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface FiltersProps {
  selectedCountries?: string[];
  selectedSectors?: string[];
  selectedMinScore?: string;
  selectedFundingStages?: string[];
  selectedRevenueRanges?: string[];
  onCountriesChange: (values: string[]) => void;
  onSectorsChange: (values: string[]) => void;
  onMinScoreChange: (value: string) => void;
  onFundingStagesChange: (values: string[]) => void;
  onRevenueRangesChange: (values: string[]) => void;
}

// Países basados en los datos reales de la base de datos
const countries = [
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
  { value: "bootstrap", label: "Bootstrap" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Serie A" },
  { value: "series-b", label: "Serie B" },
  { value: "series-c", label: "Serie C+" },
  { value: "ipo", label: "Cotizada" },
];

// Rangos de facturación
const revenueRanges = [
  { value: "under_100k", label: "< €100K" },
  { value: "100k_500k", label: "€100K - €500K" },
  { value: "500k_1m", label: "€500K - €1M" },
  { value: "1m_5m", label: "€1M - €5M" },
  { value: "5m_10m", label: "€5M - €10M" },
  { value: "10m_50m", label: "€10M - €50M" },
  { value: "over_50m", label: "> €50M" },
];

export default function Filters({
  selectedCountries = [],
  selectedSectors = [],
  selectedMinScore = "all",
  selectedFundingStages = [],
  selectedRevenueRanges = [],
  onCountriesChange,
  onSectorsChange,
  onMinScoreChange,
  onFundingStagesChange,
  onRevenueRangesChange,
}: FiltersProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const getActiveFiltersCount = () => {
    return (
      selectedCountries.length +
      selectedSectors.length +
      (selectedMinScore !== "all" ? 1 : 0) +
      selectedFundingStages.length +
      selectedRevenueRanges.length
    );
  };

  const clearAllFilters = () => {
    onCountriesChange([]);
    onSectorsChange([]);
    onMinScoreChange("all");
    onFundingStagesChange([]);
    onRevenueRangesChange([]);
  };

  const MultiSelectDropdown = ({
    label,
    values,
    options,
    onChange,
    isOpen,
    onToggle,
  }: {
    label: string;
    values: string[];
    options: { value: string; label: string }[];
    onChange: (values: string[]) => void;
    isOpen: boolean;
    onToggle: () => void;
  }) => {
    // Ensure values is always an array
    const safeValues = values || [];

    const handleOptionToggle = (value: string) => {
      if (safeValues.includes(value)) {
        onChange(safeValues.filter((v) => v !== value));
      } else {
        onChange([...safeValues, value]);
      }
    };

    const getDisplayText = () => {
      if (!safeValues || safeValues.length === 0) return label;
      if (safeValues.length === 1) {
        const option = options.find((opt) => opt.value === safeValues[0]);
        return option?.label || safeValues[0];
      }
      return `${safeValues.length} seleccionados`;
    };

    return (
      <div className="relative">
        <button
          onClick={onToggle}
          className={`flex items-center justify-between w-full px-4 py-3 text-left bg-gray-800/50 border border-border-subtle rounded-xl hover:bg-gray-800/70 transition-all duration-200 ${
            safeValues.length > 0
              ? "border-primary-green/50 bg-primary-green/10"
              : ""
          }`}
        >
          <span
            className={`text-sm ${safeValues.length > 0 ? "text-primary-green" : "text-gray-300"}`}
          >
            {getDisplayText()}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            } ${safeValues.length > 0 ? "text-primary-green" : "text-gray-400"}`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 right-0 mt-2 bg-gray-900/95 border border-border-subtle rounded-xl shadow-xl backdrop-blur-sm z-50 max-h-64 overflow-y-auto"
            >
              <div className="p-2">
                {options.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center px-3 py-2 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={safeValues.includes(option.value)}
                      onChange={() => handleOptionToggle(option.value)}
                      className="h-4 w-4 text-primary-green bg-gray-800 border-gray-600 rounded focus:ring-primary-green focus:ring-2"
                    />
                    <span className="ml-3 text-sm text-white">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const SingleSelectDropdown = ({
    label,
    value,
    options,
    onChange,
    isOpen,
    onToggle,
  }: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    isOpen: boolean;
    onToggle: () => void;
  }) => {
    const selectedOption = options.find((opt) => opt.value === value);

    return (
      <div className="relative">
        <button
          onClick={onToggle}
          className={`flex items-center justify-between w-full px-4 py-3 text-left bg-gray-800/50 border border-border-subtle rounded-xl hover:bg-gray-800/70 transition-all duration-200 ${
            value !== "all" ? "border-primary-green/50 bg-primary-green/10" : ""
          }`}
        >
          <span
            className={`text-sm ${value !== "all" ? "text-primary-green" : "text-gray-300"}`}
          >
            {selectedOption?.label || label}
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            } ${value !== "all" ? "text-primary-green" : "text-gray-400"}`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full left-0 right-0 mt-2 bg-gray-900/95 border border-border-subtle rounded-xl shadow-xl backdrop-blur-sm z-50"
            >
              <div className="p-2">
                {options.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      onChange(option.value);
                      onToggle();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      value === option.value
                        ? "bg-primary-green/20 text-primary-green"
                        : "text-white hover:bg-gray-800/50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Filtros activos */}
      {getActiveFiltersCount() > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-2"
        >
          <span className="text-sm text-gray-400">Filtros activos:</span>
          <button
            onClick={clearAllFilters}
            className="text-xs text-primary-green hover:text-primary-green-light transition-colors"
          >
            Limpiar todos
          </button>
        </motion.div>
      )}

      {/* Grid de filtros */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Países */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Países
          </label>
          <MultiSelectDropdown
            label="Seleccionar países"
            values={selectedCountries}
            options={countries}
            onChange={onCountriesChange}
            isOpen={openDropdown === "countries"}
            onToggle={() =>
              setOpenDropdown(openDropdown === "countries" ? null : "countries")
            }
          />
        </div>

        {/* Sectores */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Sectores
          </label>
          <MultiSelectDropdown
            label="Seleccionar sectores"
            values={selectedSectors}
            options={sectors}
            onChange={onSectorsChange}
            isOpen={openDropdown === "sectors"}
            onToggle={() =>
              setOpenDropdown(openDropdown === "sectors" ? null : "sectors")
            }
          />
        </div>

        {/* Score mínimo */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Score ESG mínimo
          </label>
          <SingleSelectDropdown
            label="Seleccionar score mínimo"
            value={selectedMinScore}
            options={minScores}
            onChange={onMinScoreChange}
            isOpen={openDropdown === "minScore"}
            onToggle={() =>
              setOpenDropdown(openDropdown === "minScore" ? null : "minScore")
            }
          />
        </div>

        {/* Etapas de financiación */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Etapas de financiación
          </label>
          <MultiSelectDropdown
            label="Seleccionar etapas"
            values={selectedFundingStages}
            options={fundingStages}
            onChange={onFundingStagesChange}
            isOpen={openDropdown === "fundingStages"}
            onToggle={() =>
              setOpenDropdown(
                openDropdown === "fundingStages" ? null : "fundingStages"
              )
            }
          />
        </div>

        {/* Rangos de facturación */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Rangos de facturación
          </label>
          <MultiSelectDropdown
            label="Seleccionar rangos"
            values={selectedRevenueRanges}
            options={revenueRanges}
            onChange={onRevenueRangesChange}
            isOpen={openDropdown === "revenueRanges"}
            onToggle={() =>
              setOpenDropdown(
                openDropdown === "revenueRanges" ? null : "revenueRanges"
              )
            }
          />
        </div>
      </div>

      {/* Cerrar dropdown al hacer clic fuera */}
      {openDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpenDropdown(null)}
        />
      )}
    </div>
  );
}
