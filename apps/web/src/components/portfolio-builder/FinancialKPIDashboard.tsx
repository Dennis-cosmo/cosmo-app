"use client";

import React from "react";
import {
  DollarSign,
  TrendingUp,
  Leaf,
  Shield,
  BarChart3,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { PortfolioKPI, KPIType } from "@cosmo/shared/src/types/portfolio.types";

interface FinancialKPIDashboardProps {
  kpis: PortfolioKPI[];
}

const kpiConfig = {
  [KPIType.PORTFOLIO_FINANCIAL_PERFORMANCE]: {
    title: "Performance Financiera",
    description: "Margen EBITDA promedio ponderado",
    icon: DollarSign,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 15,
    warningThreshold: 10,
  },
  [KPIType.PORTFOLIO_ESG_PERFORMANCE]: {
    title: "Performance ESG",
    description: "Score ESG normalizado promedio",
    icon: Leaf,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 80,
    warningThreshold: 60,
  },
  [KPIType.PORTFOLIO_GREEN_FINANCING_EXPOSURE]: {
    title: "Exposición Verde",
    description: "Exposición a financiamiento verde",
    icon: Leaf,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 50,
    warningThreshold: 25,
  },
  [KPIType.SUSTAINABLE_REVENUE_RATIO]: {
    title: "Ratio Sostenible",
    description: "Ratio de ingresos sostenibles",
    icon: TrendingUp,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 60,
    warningThreshold: 30,
  },
  [KPIType.GREEN_FINANCING_RATIO]: {
    title: "Ratio Verde",
    description: "Ratio de financiamiento verde",
    icon: Leaf,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 40,
    warningThreshold: 20,
  },
  [KPIType.ESG_RISK_SCORE]: {
    title: "Riesgo ESG",
    description: "Score de riesgo ESG promedio",
    icon: Shield,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    unit: "score",
    format: (value: number) => value.toFixed(1),
    goodThreshold: 30,
    warningThreshold: 50,
    inverse: true, // Menor es mejor
  },
  [KPIType.CLIMATE_RISK_SCORE]: {
    title: "Riesgo Climático",
    description: "Score de riesgo climático promedio",
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    unit: "score",
    format: (value: number) => value.toFixed(1),
    goodThreshold: 25,
    warningThreshold: 40,
    inverse: true, // Menor es mejor
  },
  [KPIType.TAXONOMY_ALIGNMENT]: {
    title: "Alineación Taxonomía",
    description: "Alineación con taxonomía EU",
    icon: Target,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 70,
    warningThreshold: 50,
  },
  [KPIType.SUSTAINABLE_TURNOVER]: {
    title: "Facturación Sostenible",
    description: "Volumen de ingresos sostenibles",
    icon: BarChart3,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    unit: "€",
    format: (value: number) => `€${(value / 1000000).toFixed(1)}M`,
    goodThreshold: 1000000,
    warningThreshold: 500000,
  },
  [KPIType.SUSTAINABLE_CAPEX]: {
    title: "CapEx Sostenible",
    description: "Gastos de capital sostenibles",
    icon: Award,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "€",
    format: (value: number) => `€${(value / 1000000).toFixed(1)}M`,
    goodThreshold: 500000,
    warningThreshold: 200000,
  },
  [KPIType.SUSTAINABLE_OPEX]: {
    title: "OpEx Sostenible",
    description: "Gastos operativos sostenibles",
    icon: TrendingUp,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "€",
    format: (value: number) => `€${(value / 1000000).toFixed(1)}M`,
    goodThreshold: 800000,
    warningThreshold: 400000,
  },
  [KPIType.PORTFOLIO_ESG_SCORE]: {
    title: "Score ESG Portfolio",
    description: "Score ESG promedio ponderado",
    icon: Leaf,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    unit: "%",
    format: (value: number) => `${value.toFixed(1)}%`,
    goodThreshold: 80,
    warningThreshold: 60,
  },
  [KPIType.SECTOR_DIVERSIFICATION]: {
    title: "Diversificación Sectorial",
    description: "Índice de concentración sectorial",
    icon: BarChart3,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    unit: "index",
    format: (value: number) => value.toFixed(2),
    goodThreshold: 0.3,
    warningThreshold: 0.5,
    inverse: true, // Menor es mejor
  },
};

export default function FinancialKPIDashboard({
  kpis,
}: FinancialKPIDashboardProps) {
  const getStatusIcon = (kpi: PortfolioKPI) => {
    const config = kpiConfig[kpi.kpiType];
    if (!config) return null;

    const { goodThreshold, warningThreshold, inverse } = config;
    let isGood = false;
    let isWarning = false;

    if (inverse) {
      isGood = kpi.value <= goodThreshold;
      isWarning = kpi.value <= warningThreshold && kpi.value > goodThreshold;
    } else {
      isGood = kpi.value >= goodThreshold;
      isWarning = kpi.value >= warningThreshold && kpi.value < goodThreshold;
    }

    if (isGood) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    } else if (isWarning) {
      return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
    } else {
      return <XCircle className="w-4 h-4 text-red-600" />;
    }
  };

  const getStatusColor = (kpi: PortfolioKPI) => {
    const config = kpiConfig[kpi.kpiType];
    if (!config) return "text-gray-600";

    const { goodThreshold, warningThreshold, inverse } = config;
    let isGood = false;
    let isWarning = false;

    if (inverse) {
      isGood = kpi.value <= goodThreshold;
      isWarning = kpi.value <= warningThreshold && kpi.value > goodThreshold;
    } else {
      isGood = kpi.value >= goodThreshold;
      isWarning = kpi.value >= warningThreshold && kpi.value < goodThreshold;
    }

    if (isGood) return "text-green-600";
    if (isWarning) return "text-yellow-600";
    return "text-red-600";
  };

  const renderKPI = (kpi: PortfolioKPI) => {
    const config = kpiConfig[kpi.kpiType];
    if (!config) return null;

    const IconComponent = config.icon;

    return (
      <div
        key={kpi.id}
        className={`p-4 rounded-lg border ${config.bgColor} ${config.borderColor}`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <IconComponent className={`w-5 h-5 ${config.color}`} />
            <h4 className="font-semibold text-gray-900">{config.title}</h4>
          </div>
          {getStatusIcon(kpi)}
        </div>

        <div className="mb-2">
          <div className={`text-2xl font-bold ${getStatusColor(kpi)}`}>
            {config.format(kpi.value)}
          </div>
          <div className="text-sm text-gray-600">{config.description}</div>
        </div>

        {kpi.formula && (
          <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
            <strong>Fórmula:</strong> {kpi.formula}
          </div>
        )}

        {kpi.explanation && (
          <div className="text-xs text-gray-500 mt-1">{kpi.explanation}</div>
        )}
      </div>
    );
  };

  // Agrupar KPIs por categorías
  const financialKPIs = kpis.filter(
    (kpi) =>
      kpi.kpiType === KPIType.PORTFOLIO_FINANCIAL_PERFORMANCE ||
      kpi.kpiType === KPIType.SUSTAINABLE_TURNOVER ||
      kpi.kpiType === KPIType.SUSTAINABLE_CAPEX ||
      kpi.kpiType === KPIType.SUSTAINABLE_OPEX
  );

  const sustainabilityKPIs = kpis.filter(
    (kpi) =>
      kpi.kpiType === KPIType.PORTFOLIO_ESG_PERFORMANCE ||
      kpi.kpiType === KPIType.PORTFOLIO_ESG_SCORE ||
      kpi.kpiType === KPIType.TAXONOMY_ALIGNMENT ||
      kpi.kpiType === KPIType.SUSTAINABLE_REVENUE_RATIO
  );

  const greenFinanceKPIs = kpis.filter(
    (kpi) =>
      kpi.kpiType === KPIType.PORTFOLIO_GREEN_FINANCING_EXPOSURE ||
      kpi.kpiType === KPIType.GREEN_FINANCING_RATIO
  );

  const riskKPIs = kpis.filter(
    (kpi) =>
      kpi.kpiType === KPIType.ESG_RISK_SCORE ||
      kpi.kpiType === KPIType.CLIMATE_RISK_SCORE
  );

  const diversificationKPIs = kpis.filter(
    (kpi) => kpi.kpiType === KPIType.SECTOR_DIVERSIFICATION
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-6 h-6 text-green-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Dashboard de KPIs Financieros
        </h2>
      </div>

      {/* Performance Financiera */}
      {financialKPIs.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            Performance Financiera
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {financialKPIs.map(renderKPI)}
          </div>
        </div>
      )}

      {/* Sostenibilidad */}
      {sustainabilityKPIs.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-green-600" />
            Sostenibilidad
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {sustainabilityKPIs.map(renderKPI)}
          </div>
        </div>
      )}

      {/* Financiamiento Verde */}
      {greenFinanceKPIs.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-green-600" />
            Financiamiento Verde
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {greenFinanceKPIs.map(renderKPI)}
          </div>
        </div>
      )}

      {/* Riesgos */}
      {riskKPIs.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-orange-600" />
            Riesgos ESG
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {riskKPIs.map(renderKPI)}
          </div>
        </div>
      )}

      {/* Diversificación */}
      {diversificationKPIs.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            Diversificación
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {diversificationKPIs.map(renderKPI)}
          </div>
        </div>
      )}

      {/* Resumen de Estado */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">
          Resumen del Portfolio
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span>
              Óptimos:{" "}
              {
                kpis.filter((kpi) => getStatusIcon(kpi)?.type === CheckCircle)
                  .length
              }
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600" />
            <span>
              Advertencia:{" "}
              {
                kpis.filter((kpi) => getStatusIcon(kpi)?.type === AlertTriangle)
                  .length
              }
            </span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600" />
            <span>
              Críticos:{" "}
              {
                kpis.filter((kpi) => getStatusIcon(kpi)?.type === XCircle)
                  .length
              }
            </span>
          </div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <span>Total: {kpis.length} KPIs</span>
          </div>
        </div>
      </div>
    </div>
  );
}
