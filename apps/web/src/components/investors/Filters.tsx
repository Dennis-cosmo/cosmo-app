"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  DollarSign,
  Leaf,
  Target,
  Building2,
  Globe,
  Users,
  BarChart3,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import { OPERATING_COUNTRIES } from "../auth/constants";

interface FiltersProps {
  selectedCountries?: string[];
  selectedSectors?: string[];
  selectedMinScore?: string;
  selectedFundingStages?: string[];
  selectedRevenueRanges?: string[];
  selectedSustainableTurnoverRanges?: string[];
  selectedSustainableCapexRanges?: string[];
  selectedSustainableOpexRanges?: string[];
  selectedEbitdaRanges?: string[];
  selectedESGScoreRanges?: string[];
  selectedTaxonomyAlignmentRanges?: string[];
  onCountriesChange: (values: string[]) => void;
  onSectorsChange: (values: string[]) => void;
  onMinScoreChange: (value: string) => void;
  onFundingStagesChange: (values: string[]) => void;
  onRevenueRangesChange: (values: string[]) => void;
  onSustainableTurnoverRangesChange: (values: string[]) => void;
  onSustainableCapexRangesChange: (values: string[]) => void;
  onSustainableOpexRangesChange: (values: string[]) => void;
  onEbitdaRangesChange: (values: string[]) => void;
  onESGScoreRangesChange: (values: string[]) => void;
  onTaxonomyAlignmentRangesChange: (values: string[]) => void;
}

export default function Filters({
  selectedCountries = [],
  selectedSectors = [],
  selectedMinScore = "all",
  selectedFundingStages = [],
  selectedRevenueRanges = [],
  selectedSustainableTurnoverRanges = [],
  selectedSustainableCapexRanges = [],
  selectedSustainableOpexRanges = [],
  selectedEbitdaRanges = [],
  selectedESGScoreRanges = [],
  selectedTaxonomyAlignmentRanges = [],
  onCountriesChange,
  onSectorsChange,
  onMinScoreChange,
  onFundingStagesChange,
  onRevenueRangesChange,
  onSustainableTurnoverRangesChange,
  onSustainableCapexRangesChange,
  onSustainableOpexRangesChange,
  onEbitdaRangesChange,
  onESGScoreRangesChange,
  onTaxonomyAlignmentRangesChange,
}: FiltersProps) {
  const { t } = useTranslation();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"basic" | "financial" | "esg">(
    "basic"
  );

  // Obtener países con traducciones dinámicas (igual que en RegisterForm)
  const getCountryOptions = () =>
    OPERATING_COUNTRIES.map((country: { value: string; key: string }) => ({
      value: country.value,
      label: t(`auth.register_form.options.countries.${country.key}`),
    }));

  // Sectores/industrias basados en actividades económicas reales
  const sectors = [
    { value: "Clean Energy", label: "Energía Limpia" },
    { value: "Biotechnology", label: "Biotecnología" },
    { value: "Transportation", label: "Transporte" },
    { value: "Construction", label: "Construcción" },
    { value: "Recycling", label: "Reciclaje" },
    { value: "Water Management", label: "Gestión del Agua" },
    { value: "Tourism", label: "Turismo" },
    { value: "Agriculture", label: "Agricultura" },
    { value: "Financial Services", label: "Servicios Financieros" },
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
    { value: "Seed", label: "Seed" },
    { value: "Series A", label: "Serie A" },
    { value: "Series B", label: "Serie B" },
    { value: "Series C", label: "Serie C+" },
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

  // Rangos de Sustainable Turnover
  const sustainableTurnoverRanges = [
    { value: "under_500k", label: "< €500K" },
    { value: "500k_1m", label: "€500K - €1M" },
    { value: "1m_5m", label: "€1M - €5M" },
    { value: "5m_10m", label: "€5M - €10M" },
    { value: "10m_25m", label: "€10M - €25M" },
    { value: "over_25m", label: "> €25M" },
  ];

  // Rangos de Sustainable CapEx
  const sustainableCapexRanges = [
    { value: "under_100k", label: "< €100K" },
    { value: "100k_500k", label: "€100K - €500K" },
    { value: "500k_1m", label: "€500K - €1M" },
    { value: "1m_5m", label: "€1M - €5M" },
    { value: "5m_10m", label: "€5M - €10M" },
    { value: "over_10m", label: "> €10M" },
  ];

  // Rangos de Sustainable OpEx
  const sustainableOpexRanges = [
    { value: "under_200k", label: "< €200K" },
    { value: "200k_1m", label: "€200K - €1M" },
    { value: "1m_5m", label: "€1M - €5M" },
    { value: "5m_15m", label: "€5M - €15M" },
    { value: "15m_30m", label: "€15M - €30M" },
    { value: "over_30m", label: "> €30M" },
  ];

  // Rangos de EBITDA
  const ebitdaRanges = [
    { value: "under_100k", label: "< €100K" },
    { value: "100k_500k", label: "€100K - €500K" },
    { value: "500k_1m", label: "€500K - €1M" },
    { value: "1m_3m", label: "€1M - €3M" },
    { value: "3m_5m", label: "€3M - €5M" },
    { value: "over_5m", label: "> €5M" },
  ];

  // Rangos de ESG Score
  const esgScoreRanges = [
    { value: "under_40", label: "< 40% (Bajo)" },
    { value: "40_55", label: "40% - 55% (En desarrollo)" },
    { value: "55_70", label: "55% - 70% (Bueno)" },
    { value: "70_85", label: "70% - 85% (Excelente)" },
    { value: "over_85", label: "> 85% (Líder)" },
  ];

  // Rangos de Taxonomy Alignment
  const taxonomyAlignmentRanges = [
    { value: "under_30", label: "< 30% (Baja alineación)" },
    { value: "30_50", label: "30% - 50% (Alineación media)" },
    { value: "50_70", label: "50% - 70% (Buena alineación)" },
    { value: "70_85", label: "70% - 85% (Excelente alineación)" },
    { value: "over_85", label: "> 85% (Alineación líder)" },
  ];

  const getActiveFiltersCount = () => {
    return (
      selectedCountries.length +
      selectedSectors.length +
      (selectedMinScore !== "all" ? 1 : 0) +
      selectedFundingStages.length +
      selectedRevenueRanges.length +
      selectedSustainableTurnoverRanges.length +
      selectedSustainableCapexRanges.length +
      selectedSustainableOpexRanges.length +
      selectedEbitdaRanges.length +
      selectedESGScoreRanges.length +
      selectedTaxonomyAlignmentRanges.length
    );
  };

  const clearAllFilters = () => {
    onCountriesChange([]);
    onSectorsChange([]);
    onMinScoreChange("all");
    onFundingStagesChange([]);
    onRevenueRangesChange([]);
    onSustainableTurnoverRangesChange([]);
    onSustainableCapexRangesChange([]);
    onSustainableOpexRangesChange([]);
    onEbitdaRangesChange([]);
    onESGScoreRangesChange([]);
    onTaxonomyAlignmentRangesChange([]);
  };

  const MultiSelectDropdown = ({
    label,
    values,
    options,
    onChange,
    isOpen,
    onToggle,
    icon: Icon,
  }: {
    label: string;
    values: string[];
    options: { value: string; label: string }[];
    onChange: (values: string[]) => void;
    isOpen: boolean;
    onToggle: () => void;
    icon?: any;
  }) => {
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
          <div className="flex items-center space-x-2">
            {Icon && <Icon className="h-4 w-4 text-gray-400" />}
            <span
              className={`text-sm ${safeValues.length > 0 ? "text-primary-green" : "text-gray-300"}`}
            >
              {getDisplayText()}
            </span>
          </div>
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
    icon: Icon,
  }: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    isOpen: boolean;
    onToggle: () => void;
    icon?: any;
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
          <div className="flex items-center space-x-2">
            {Icon && <Icon className="h-4 w-4 text-gray-400" />}
            <span
              className={`text-sm ${value !== "all" ? "text-primary-green" : "text-gray-300"}`}
            >
              {selectedOption?.label || label}
            </span>
          </div>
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
          <span className="text-sm text-gray-400">
            Filtros activos: {getActiveFiltersCount()}
          </span>
          <button
            onClick={clearAllFilters}
            className="text-xs text-primary-green hover:text-primary-green-light transition-colors"
          >
            Limpiar todos
          </button>
        </motion.div>
      )}

      {/* Tabs de filtros */}
      <div className="flex space-x-1 bg-gray-800/50 rounded-xl p-1">
        <button
          onClick={() => setActiveTab("basic")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "basic"
              ? "bg-primary-green/20 text-primary-green"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Básicos</span>
        </button>
        <button
          onClick={() => setActiveTab("financial")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "financial"
              ? "bg-primary-green/20 text-primary-green"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>Financieros</span>
        </button>
        <button
          onClick={() => setActiveTab("esg")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "esg"
              ? "bg-primary-green/20 text-primary-green"
              : "text-gray-400 hover:text-white"
          }`}
        >
          <Leaf className="h-4 w-4" />
          <span>ESG</span>
        </button>
      </div>

      {/* Contenido de los tabs */}
      <AnimatePresence mode="wait">
        {activeTab === "basic" && (
          <motion.div
            key="basic"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {/* Países */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Países
              </label>
              <MultiSelectDropdown
                label="Seleccionar países"
                values={selectedCountries}
                options={getCountryOptions()}
                onChange={onCountriesChange}
                isOpen={openDropdown === "countries"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "countries" ? null : "countries"
                  )
                }
                icon={Globe}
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
                icon={Building2}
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
                  setOpenDropdown(
                    openDropdown === "minScore" ? null : "minScore"
                  )
                }
                icon={Target}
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
                icon={Users}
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
                icon={DollarSign}
              />
            </div>
          </motion.div>
        )}

        {activeTab === "financial" && (
          <motion.div
            key="financial"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {/* Sustainable Turnover */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sustainable Turnover
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedSustainableTurnoverRanges}
                options={sustainableTurnoverRanges}
                onChange={onSustainableTurnoverRangesChange}
                isOpen={openDropdown === "sustainableTurnover"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "sustainableTurnover"
                      ? null
                      : "sustainableTurnover"
                  )
                }
                icon={DollarSign}
              />
            </div>

            {/* Sustainable CapEx */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sustainable CapEx
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedSustainableCapexRanges}
                options={sustainableCapexRanges}
                onChange={onSustainableCapexRangesChange}
                isOpen={openDropdown === "sustainableCapex"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "sustainableCapex"
                      ? null
                      : "sustainableCapex"
                  )
                }
                icon={Building2}
              />
            </div>

            {/* Sustainable OpEx */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Sustainable OpEx
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedSustainableOpexRanges}
                options={sustainableOpexRanges}
                onChange={onSustainableOpexRangesChange}
                isOpen={openDropdown === "sustainableOpex"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "sustainableOpex"
                      ? null
                      : "sustainableOpex"
                  )
                }
                icon={BarChart3}
              />
            </div>

            {/* EBITDA */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                EBITDA
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedEbitdaRanges}
                options={ebitdaRanges}
                onChange={onEbitdaRangesChange}
                isOpen={openDropdown === "ebitda"}
                onToggle={() =>
                  setOpenDropdown(openDropdown === "ebitda" ? null : "ebitda")
                }
                icon={DollarSign}
              />
            </div>
          </motion.div>
        )}

        {activeTab === "esg" && (
          <motion.div
            key="esg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {/* ESG Score */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Score ESG General
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedESGScoreRanges}
                options={esgScoreRanges}
                onChange={onESGScoreRangesChange}
                isOpen={openDropdown === "esgScore"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "esgScore" ? null : "esgScore"
                  )
                }
                icon={Target}
              />
            </div>

            {/* Taxonomy Alignment */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Alineación con Taxonomía
              </label>
              <MultiSelectDropdown
                label="Seleccionar rangos"
                values={selectedTaxonomyAlignmentRanges}
                options={taxonomyAlignmentRanges}
                onChange={onTaxonomyAlignmentRangesChange}
                isOpen={openDropdown === "taxonomyAlignment"}
                onToggle={() =>
                  setOpenDropdown(
                    openDropdown === "taxonomyAlignment"
                      ? null
                      : "taxonomyAlignment"
                  )
                }
                icon={Leaf}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
