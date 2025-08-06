"use client";

import React, { useState } from "react";
import {
  DollarSign,
  TrendingUp,
  Leaf,
  Shield,
  Users,
  FileText,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { PortfolioFilters } from "@cosmo/shared/src/types/portfolio.types";

interface FinancialFiltersSectionProps {
  filters: PortfolioFilters;
  onUpdateFilters: (newFilters: Partial<PortfolioFilters>) => void;
}

const greenFinancingInstrumentsOptions = [
  { value: "green_bonds", label: "Green Bonds" },
  {
    value: "sustainability_linked_loans",
    label: "Sustainability-Linked Loans",
  },
  { value: "green_credits", label: "Green Credits" },
  { value: "impact_investment", label: "Impact Investment" },
  { value: "climate_finance", label: "Climate Finance" },
  { value: "esg_funds", label: "ESG Funds" },
];

const investorTypesOptions = [
  { value: "venture_capital", label: "Venture Capital" },
  { value: "private_equity", label: "Private Equity" },
  { value: "angel_investors", label: "Angel Investors" },
  { value: "institutional_investors", label: "Institutional Investors" },
  { value: "sovereign_wealth_funds", label: "Sovereign Wealth Funds" },
  { value: "crowdfunding", label: "Crowdfunding" },
];

const fundingStagesOptions = [
  { value: "seed", label: "Seed" },
  { value: "series_a", label: "Series A" },
  { value: "series_b", label: "Series B" },
  { value: "series_c", label: "Series C" },
  { value: "series_d", label: "Series D" },
  { value: "ipo", label: "IPO" },
  { value: "acquired", label: "Acquired" },
];

const esgRiskFactorsOptions = [
  { value: "climate_regulation", label: "Climate Regulation" },
  { value: "energy_transition", label: "Energy Transition" },
  { value: "reputation_risk", label: "Reputation Risk" },
  { value: "supply_chain_risk", label: "Supply Chain Risk" },
  { value: "regulatory_compliance", label: "Regulatory Compliance" },
  { value: "social_impact", label: "Social Impact" },
];

const reportingFrameworksOptions = [
  { value: "GRI", label: "GRI" },
  { value: "SASB", label: "SASB" },
  { value: "TCFD", label: "TCFD" },
  { value: "CDP", label: "CDP" },
  { value: "UNPRI", label: "UNPRI" },
  { value: "ISO_14001", label: "ISO 14001" },
  { value: "B_Corp", label: "B Corp" },
];

export default function FinancialFiltersSection({
  filters,
  onUpdateFilters,
}: FinancialFiltersSectionProps) {
  const [expandedSections, setExpandedSections] = useState<{
    basic: boolean;
    sustainable: boolean;
    green: boolean;
    investors: boolean;
    risk: boolean;
    compliance: boolean;
  }>({
    basic: false,
    sustainable: false,
    green: false,
    investors: false,
    risk: false,
    compliance: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleRangeChange = (field: string, value: string, isMin: boolean) => {
    const numValue = value === "" ? undefined : Number(value);
    const updateField = isMin ? field : field.replace("min", "max");
    onUpdateFilters({ [updateField]: numValue });
  };

  const handleArrayChange = (
    field: string,
    value: string,
    checked: boolean
  ) => {
    const currentArray =
      (filters[field as keyof PortfolioFilters] as string[]) || [];
    const newArray = checked
      ? [...currentArray, value]
      : currentArray.filter((item) => item !== value);
    onUpdateFilters({ [field]: newArray });
  };

  const handleBooleanChange = (field: string, value: boolean | undefined) => {
    onUpdateFilters({ [field]: value });
  };

  const clearSection = (section: string) => {
    const fieldsToClear: Record<string, any> = {};

    switch (section) {
      case "basic":
        fieldsToClear.minAnnualRevenue = undefined;
        fieldsToClear.maxAnnualRevenue = undefined;
        fieldsToClear.minTotalAssets = undefined;
        fieldsToClear.maxTotalAssets = undefined;
        fieldsToClear.minEbitda = undefined;
        fieldsToClear.maxEbitda = undefined;
        break;
      case "sustainable":
        fieldsToClear.minSustainableRevenueRatio = undefined;
        fieldsToClear.maxSustainableRevenueRatio = undefined;
        fieldsToClear.minSustainableTurnover = undefined;
        fieldsToClear.maxSustainableTurnover = undefined;
        break;
      case "green":
        fieldsToClear.hasGreenFinancing = undefined;
        fieldsToClear.greenFinancingInstruments = [];
        fieldsToClear.minGreenFinancingRatio = undefined;
        fieldsToClear.maxGreenFinancingRatio = undefined;
        fieldsToClear.minTotalGreenFinancing = undefined;
        fieldsToClear.maxTotalGreenFinancing = undefined;
        break;
      case "investors":
        fieldsToClear.investorTypes = [];
        fieldsToClear.minTotalFundingRaised = undefined;
        fieldsToClear.maxTotalFundingRaised = undefined;
        fieldsToClear.fundingStages = [];
        break;
      case "risk":
        fieldsToClear.maxEsgRiskScore = undefined;
        fieldsToClear.maxClimateRiskScore = undefined;
        fieldsToClear.esgRiskFactors = [];
        break;
      case "compliance":
        fieldsToClear.hasEsgReport = undefined;
        fieldsToClear.hasCarbonDisclosure = undefined;
        fieldsToClear.hasSustainabilityAudit = undefined;
        fieldsToClear.reportingFrameworks = [];
        break;
    }

    onUpdateFilters(fieldsToClear);
  };

  const formatCurrency = (value: number | undefined) => {
    if (!value) return "";
    return (value / 1000000).toFixed(1);
  };

  const parseCurrency = (value: string) => {
    if (!value) return "";
    return (parseFloat(value) * 1000000).toString();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
        <DollarSign className="w-5 h-5 text-green-600" />
        Filtros Financieros Avanzados
      </h3>

      {/* Información Financiera Básica */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("basic")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="font-medium">Información Financiera Básica</span>
          </div>
          {expandedSections.basic ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.basic && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("basic")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ingresos Anuales (M USD)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.minAnnualRevenue)}
                    onChange={(e) =>
                      handleRangeChange(
                        "minAnnualRevenue",
                        parseCurrency(e.target.value),
                        true
                      )
                    }
                    placeholder="Mín"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.maxAnnualRevenue)}
                    onChange={(e) =>
                      handleRangeChange(
                        "maxAnnualRevenue",
                        parseCurrency(e.target.value),
                        false
                      )
                    }
                    placeholder="Máx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EBITDA (M USD)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.minEbitda)}
                    onChange={(e) =>
                      handleRangeChange(
                        "minEbitda",
                        parseCurrency(e.target.value),
                        true
                      )
                    }
                    placeholder="Mín"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.maxEbitda)}
                    onChange={(e) =>
                      handleRangeChange(
                        "maxEbitda",
                        parseCurrency(e.target.value),
                        false
                      )
                    }
                    placeholder="Máx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Métricas de Sostenibilidad Financiera */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("sustainable")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-green-600" />
            <span className="font-medium">
              Métricas de Sostenibilidad Financiera
            </span>
          </div>
          {expandedSections.sustainable ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.sustainable && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("sustainable")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ratio de Ingresos Sostenibles (%)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={filters.minSustainableRevenueRatio || ""}
                    onChange={(e) =>
                      handleRangeChange(
                        "minSustainableRevenueRatio",
                        e.target.value,
                        true
                      )
                    }
                    placeholder="Mín"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={filters.maxSustainableRevenueRatio || ""}
                    onChange={(e) =>
                      handleRangeChange(
                        "maxSustainableRevenueRatio",
                        e.target.value,
                        false
                      )
                    }
                    placeholder="Máx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Financiamiento Verde */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("green")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-green-600" />
            <span className="font-medium">Financiamiento Verde</span>
          </div>
          {expandedSections.green ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.green && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("green")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tiene Financiamiento Verde
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hasGreenFinancing"
                      checked={filters.hasGreenFinancing === true}
                      onChange={() =>
                        handleBooleanChange("hasGreenFinancing", true)
                      }
                      className="mr-2"
                    />
                    Sí
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hasGreenFinancing"
                      checked={filters.hasGreenFinancing === false}
                      onChange={() =>
                        handleBooleanChange("hasGreenFinancing", false)
                      }
                      className="mr-2"
                    />
                    No
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hasGreenFinancing"
                      checked={filters.hasGreenFinancing === undefined}
                      onChange={() =>
                        handleBooleanChange("hasGreenFinancing", undefined)
                      }
                      className="mr-2"
                    />
                    Cualquiera
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instrumentos de Financiamiento Verde
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {greenFinancingInstrumentsOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          filters.greenFinancingInstruments?.includes(
                            option.value
                          ) || false
                        }
                        onChange={(e) =>
                          handleArrayChange(
                            "greenFinancingInstruments",
                            option.value,
                            e.target.checked
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ratio de Financiamiento Verde (%)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={filters.minGreenFinancingRatio || ""}
                    onChange={(e) =>
                      handleRangeChange(
                        "minGreenFinancingRatio",
                        e.target.value,
                        true
                      )
                    }
                    placeholder="Mín"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={filters.maxGreenFinancingRatio || ""}
                    onChange={(e) =>
                      handleRangeChange(
                        "maxGreenFinancingRatio",
                        e.target.value,
                        false
                      )
                    }
                    placeholder="Máx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Información de Inversores */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("investors")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <span className="font-medium">Información de Inversores</span>
          </div>
          {expandedSections.investors ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.investors && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("investors")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipos de Inversores
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {investorTypesOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          filters.investorTypes?.includes(option.value) || false
                        }
                        onChange={(e) =>
                          handleArrayChange(
                            "investorTypes",
                            option.value,
                            e.target.checked
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Etapas de Financiamiento
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {fundingStagesOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          filters.fundingStages?.includes(option.value) || false
                        }
                        onChange={(e) =>
                          handleArrayChange(
                            "fundingStages",
                            option.value,
                            e.target.checked
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total de Financiamiento (M USD)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.minTotalFundingRaised)}
                    onChange={(e) =>
                      handleRangeChange(
                        "minTotalFundingRaised",
                        parseCurrency(e.target.value),
                        true
                      )
                    }
                    placeholder="Mín"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={formatCurrency(filters.maxTotalFundingRaised)}
                    onChange={(e) =>
                      handleRangeChange(
                        "maxTotalFundingRaised",
                        parseCurrency(e.target.value),
                        false
                      )
                    }
                    placeholder="Máx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Riesgo ESG */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("risk")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-orange-600" />
            <span className="font-medium">Riesgo ESG</span>
          </div>
          {expandedSections.risk ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.risk && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("risk")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Score Máximo de Riesgo ESG (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.maxEsgRiskScore || ""}
                  onChange={(e) =>
                    handleRangeChange("maxEsgRiskScore", e.target.value, false)
                  }
                  placeholder="Máximo"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Score Máximo de Riesgo Climático (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters.maxClimateRiskScore || ""}
                  onChange={(e) =>
                    handleRangeChange(
                      "maxClimateRiskScore",
                      e.target.value,
                      false
                    )
                  }
                  placeholder="Máximo"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Factores de Riesgo ESG
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {esgRiskFactorsOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          filters.esgRiskFactors?.includes(option.value) ||
                          false
                        }
                        onChange={(e) =>
                          handleArrayChange(
                            "esgRiskFactors",
                            option.value,
                            e.target.checked
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reporting y Compliance */}
      <div className="border border-gray-200 rounded-lg">
        <button
          onClick={() => toggleSection("compliance")}
          className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
        >
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-600" />
            <span className="font-medium">Reporting y Compliance</span>
          </div>
          {expandedSections.compliance ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {expandedSections.compliance && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Filtros Activos</span>
              <button
                onClick={() => clearSection("compliance")}
                className="text-xs text-red-600 hover:text-red-800"
              >
                Limpiar
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reportes y Certificaciones
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.hasEsgReport === true}
                        onChange={(e) =>
                          handleBooleanChange(
                            "hasEsgReport",
                            e.target.checked ? true : undefined
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">Con Reporte ESG</span>
                    </label>
                  </div>
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.hasCarbonDisclosure === true}
                        onChange={(e) =>
                          handleBooleanChange(
                            "hasCarbonDisclosure",
                            e.target.checked ? true : undefined
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">
                        Con Divulgación de Carbono
                      </span>
                    </label>
                  </div>
                  <div>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.hasSustainabilityAudit === true}
                        onChange={(e) =>
                          handleBooleanChange(
                            "hasSustainabilityAudit",
                            e.target.checked ? true : undefined
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">
                        Con Auditoría de Sostenibilidad
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frameworks de Reporting
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {reportingFrameworksOptions.map((option) => (
                    <label key={option.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          filters.reportingFrameworks?.includes(option.value) ||
                          false
                        }
                        onChange={(e) =>
                          handleArrayChange(
                            "reportingFrameworks",
                            option.value,
                            e.target.checked
                          )
                        }
                        className="mr-2"
                      />
                      <span className="text-sm">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
