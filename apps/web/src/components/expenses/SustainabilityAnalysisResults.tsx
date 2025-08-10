"use client";

import { useState } from "react";
import { SustainabilityAnalysisResult } from "../../hooks/useSustainabilityAnalysis";

interface SustainabilityAnalysisResultsProps {
  result: SustainabilityAnalysisResult;
  onClose: () => void;
  isInline?: boolean;
}

export default function SustainabilityAnalysisResults({
  result,
  onClose,
  isInline = false,
}: SustainabilityAnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<
    "sustainable" | "nonSustainable" | "taxonomy" | "recommendations"
  >("taxonomy");

  // Formatear número como moneda
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  };

  // Utilidad para mostrar un campo o 'N/A' si no existe
  const safe = (val: any) => {
    if (val === undefined || val === null || val === "") {
      return "N/A";
    }

    // Si es un objeto, convertirlo a string JSON legible
    if (typeof val === "object") {
      try {
        return JSON.stringify(val, null, 2);
      } catch (error) {
        return "Objeto complejo";
      }
    }

    // Si es un array, convertirlo a string
    if (Array.isArray(val)) {
      return val.join(", ");
    }

    // Para otros tipos, convertir a string
    return String(val);
  };

  // Obtener todas las claves extra de los gastos (además de las estándar)
  const getExtraKeys = (expenses: any[], standardKeys: string[]) => {
    const extra = new Set<string>();
    expenses.forEach((exp) => {
      Object.keys(exp).forEach((key) => {
        if (!standardKeys.includes(key)) extra.add(key);
      });
    });
    return Array.from(extra);
  };

  const standardKeys = [
    "description",
    "date",
    "category",
    "amount",
    "supplier",
    "reason",
    "alternative",
  ];
  const extraSust = getExtraKeys(result.sustainableExpenses, standardKeys);
  const extraNonSust = getExtraKeys(
    result.nonSustainableExpenses,
    standardKeys
  );

  // Función para normalizar los campos de cada gasto
  function normalizeExpense(expense: any) {
    // Si viene 'reasons', lo pasamos a 'reason'
    if (expense.reasons && !expense.reason) {
      expense.reason = expense.reasons;
      delete expense.reasons;
    }
    // Si falta 'reason', lo ponemos como N/A
    if (!expense.reason) expense.reason = "N/A";
    // Si falta 'alternative', lo ponemos como N/A
    if (!expense.alternative) expense.alternative = "N/A";
    // Si falta 'supplier', lo ponemos como N/A
    if (!expense.supplier) expense.supplier = "N/A";
    // Si falta 'category', lo ponemos como N/A
    if (!expense.category) expense.category = "N/A";
    // Si falta 'description', lo ponemos como N/A
    if (!expense.description) expense.description = "N/A";
    // Si falta 'date', lo ponemos como N/A
    if (!expense.date) expense.date = "N/A";
    // Si falta 'amount', lo ponemos como N/A
    if (!expense.amount) expense.amount = "N/A";
    return expense;
  }

  const handleClick = () => {
    console.log("Botón de análisis clickeado");
    const event = new CustomEvent("analyze-sustainability");
    window.dispatchEvent(event);
    const container = document.getElementById(
      "sustainability-analysis-container"
    );
    if (container) {
      container.classList.remove("hidden");
      console.log("Contenedor del modal encontrado y mostrado");
    } else {
      console.error("Contenedor del modal no encontrado");
    }
  };

  return (
    <div className="bg-[#1A1A1A] shadow-lg rounded-lg overflow-hidden border border-[#3E9D0A]/20">
      {/* Encabezado con resumen */}
      <div className="px-6 py-4 bg-black/30 border-b border-[#3E9D0A]/20">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-[#E1E1E1]">
            Análisis de Sostenibilidad
          </h2>
          {!isInline && (
            <button
              onClick={onClose}
              className="text-[#E1E1E1]/60 hover:text-[#E1E1E1] transition-colors"
              aria-label="Cerrar"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Estadísticas EU Taxonomy */}
      <div className="p-6">
        {/* Resumen Principal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">Taxonomy-Aligned</h3>
            <p className="text-2xl font-bold text-[#3E9D0A] mt-1">
              {result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.opex + result.taxonomyAligned.capex) : formatCurrency(result.sustainableTotal)}
            </p>
            <p className="text-sm text-[#E1E1E1] mt-1">
              {result.sustainableExpenses.length} elementos ({result.sustainablePercentage.toFixed(1)}%)
            </p>
            <div className="text-xs text-[#E1E1E1]/60 mt-2">
              Cumple todos los criterios EU Taxonomy
            </div>
          </div>

          <div className="bg-[#3E9D0A]/5 p-4 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">Taxonomy-Eligible</h3>
            <p className="text-2xl font-bold text-[#a5ce3a] mt-1">
              {result.taxonomyEligible ? formatCurrency(result.taxonomyEligible.opex + result.taxonomyEligible.capex) : formatCurrency(result.nonSustainableTotal * 0.3)}
            </p>
            <p className="text-sm text-[#E1E1E1] mt-1">
              Incluido en taxonomía pero no alineado
            </p>
            <div className="text-xs text-[#E1E1E1]/60 mt-2">
              Potencial de mejora
            </div>
          </div>

          <div className="bg-[#444]/10 p-4 rounded-lg border border-[#444]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">Non-Eligible</h3>
            <p className="text-2xl font-bold text-[#666] mt-1">
              {result.nonEligible ? formatCurrency(result.nonEligible.opex + result.nonEligible.capex) : formatCurrency(result.nonSustainableTotal * 0.7)}
            </p>
            <p className="text-sm text-[#E1E1E1] mt-1">
              Fuera del alcance EU Taxonomy
            </p>
            <div className="text-xs text-[#E1E1E1]/60 mt-2">
              No cubierto por la regulación
            </div>
          </div>
        </div>

        {/* Métricas Financieras Detalladas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">CapEx</h3>
            <p className="text-xl font-bold text-[#3E9D0A] mt-1">
              {result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.capex) : formatCurrency(result.sustainableTotal * 0.4)}
            </p>
            <p className="text-xs text-[#E1E1E1]/60 mt-1">Gastos de capital</p>
          </div>

          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">OpEx</h3>
            <p className="text-xl font-bold text-[#3E9D0A] mt-1">
              {result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.opex) : formatCurrency(result.sustainableTotal * 0.6)}
            </p>
            <p className="text-xs text-[#E1E1E1]/60 mt-1">Gastos operacionales</p>
          </div>

          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-sm font-medium text-[#C6FF00]">Turnover</h3>
            <p className="text-xl font-bold text-[#3E9D0A] mt-1">
              {result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.turnover) : formatCurrency((result.sustainableTotal + result.nonSustainableTotal) * 2.5)}
            </p>
            <p className="text-xs text-[#E1E1E1]/60 mt-1">Facturación estimada</p>
          </div>
        </div>
      </div>

      {/* Indicadores DNSH */}
      <div className="px-6 pb-6">
        <h3 className="text-lg font-medium text-[#E1E1E1] mb-4">Indicadores DNSH (Do Not Significantly Harm)</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { key: "climateChangeMitigation", label: "Mitigación Climática", value: result.dnshIndicators?.climateChangeMitigation || 75 },
            { key: "climateChangeAdaptation", label: "Adaptación Climática", value: result.dnshIndicators?.climateChangeAdaptation || 65 },
            { key: "circularEconomy", label: "Economía Circular", value: result.dnshIndicators?.circularEconomy || 55 },
            { key: "water", label: "Recursos Hídricos", value: result.dnshIndicators?.water || 80 },
            { key: "pollution", label: "Control Contaminación", value: result.dnshIndicators?.pollution || 70 },
            { key: "biodiversity", label: "Biodiversidad", value: result.dnshIndicators?.biodiversity || 60 }
          ].map(indicator => (
            <div key={indicator.key} className="bg-[#3E9D0A]/5 p-3 rounded-lg border border-[#3E9D0A]/20">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-[#E1E1E1]">{indicator.label}</span>
                <span className="text-sm font-bold text-[#3E9D0A]">{indicator.value}%</span>
              </div>
              <div className="w-full bg-[#444] rounded-full h-2">
                <div 
                  className="bg-[#3E9D0A] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${indicator.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pestañas para navegar entre resultados */}
      <div className="px-6 border-b border-[#3E9D0A]/20">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("taxonomy")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "taxonomy"
                ? "border-[#C6FF00] text-[#C6FF00]"
                : "border-transparent text-[#E1E1E1]/60 hover:text-[#E1E1E1] hover:border-[#3E9D0A]/40"
            }`}
          >
            EU Taxonomy
          </button>
          <button
            onClick={() => setActiveTab("sustainable")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "sustainable"
                ? "border-[#C6FF00] text-[#C6FF00]"
                : "border-transparent text-[#E1E1E1]/60 hover:text-[#E1E1E1] hover:border-[#3E9D0A]/40"
            }`}
          >
            Sostenibles ({result.sustainableExpenses.length})
          </button>
          <button
            onClick={() => setActiveTab("nonSustainable")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "nonSustainable"
                ? "border-[#C6FF00] text-[#C6FF00]"
                : "border-transparent text-[#E1E1E1]/60 hover:text-[#E1E1E1] hover:border-[#3E9D0A]/40"
            }`}
          >
            No Sostenibles ({result.nonSustainableExpenses.length})
          </button>
          <button
            onClick={() => setActiveTab("recommendations")}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === "recommendations"
                ? "border-[#C6FF00] text-[#C6FF00]"
                : "border-transparent text-[#E1E1E1]/60 hover:text-[#E1E1E1] hover:border-[#3E9D0A]/40"
            }`}
          >
            Recomendaciones
          </button>
        </nav>
      </div>

      {/* Contenido de las pestañas */}
      <div className="p-6">
        {activeTab === "taxonomy" && (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-[#E1E1E1] mb-4">Desglose Completo EU Taxonomy</h3>
            
            {/* Resumen de Clasificaciones */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Taxonomy-Aligned */}
              <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
                <h4 className="text-lg font-semibold text-[#C6FF00] mb-3">Taxonomy-Aligned</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">OpEx:</span>
                    <span className="text-sm font-medium text-[#3E9D0A]">{result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.opex) : formatCurrency(result.sustainableTotal * 0.6)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">CapEx:</span>
                    <span className="text-sm font-medium text-[#3E9D0A]">{result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.capex) : formatCurrency(result.sustainableTotal * 0.4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Turnover:</span>
                    <span className="text-sm font-medium text-[#3E9D0A]">{result.taxonomyAligned ? formatCurrency(result.taxonomyAligned.turnover) : formatCurrency(result.sustainableTotal * 2.5)}</span>
                  </div>
                  <hr className="border-[#3E9D0A]/20" />
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Enabling Activities:</span>
                    <span className="text-sm font-medium text-[#C6FF00]">{result.taxonomyAligned?.enablingActivities ? formatCurrency(result.taxonomyAligned.enablingActivities) : formatCurrency(result.sustainableTotal * 0.2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Transitional Activities:</span>
                    <span className="text-sm font-medium text-[#C6FF00]">{result.taxonomyAligned?.transitionalActivities ? formatCurrency(result.taxonomyAligned.transitionalActivities) : formatCurrency(result.sustainableTotal * 0.1)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Substantial Contribution:</span>
                    <span className="text-sm font-medium text-[#C6FF00]">{result.taxonomyAligned?.substantialContribution ? formatCurrency(result.taxonomyAligned.substantialContribution) : formatCurrency(result.sustainableTotal * 0.7)}</span>
                  </div>
                </div>
              </div>

              {/* Taxonomy-Eligible */}
              <div className="bg-[#a5ce3a]/10 p-4 rounded-lg border border-[#a5ce3a]/20">
                <h4 className="text-lg font-semibold text-[#C6FF00] mb-3">Taxonomy-Eligible</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">OpEx:</span>
                    <span className="text-sm font-medium text-[#a5ce3a]">{result.taxonomyEligible ? formatCurrency(result.taxonomyEligible.opex) : formatCurrency(result.nonSustainableTotal * 0.18)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">CapEx:</span>
                    <span className="text-sm font-medium text-[#a5ce3a]">{result.taxonomyEligible ? formatCurrency(result.taxonomyEligible.capex) : formatCurrency(result.nonSustainableTotal * 0.12)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Turnover:</span>
                    <span className="text-sm font-medium text-[#a5ce3a]">{result.taxonomyEligible ? formatCurrency(result.taxonomyEligible.turnover) : formatCurrency(result.nonSustainableTotal * 0.75)}</span>
                  </div>
                  <hr className="border-[#a5ce3a]/20" />
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Substantial Contribution:</span>
                    <span className="text-sm font-medium text-[#C6FF00]">{result.taxonomyEligible?.substantialContribution ? formatCurrency(result.taxonomyEligible.substantialContribution) : formatCurrency(result.nonSustainableTotal * 0.15)}</span>
                  </div>
                  <div className="text-xs text-[#E1E1E1]/60 mt-2">
                    Requiere mejoras para ser taxonomy-aligned
                  </div>
                </div>
              </div>

              {/* Non-Eligible */}
              <div className="bg-[#444]/10 p-4 rounded-lg border border-[#444]/20">
                <h4 className="text-lg font-semibold text-[#C6FF00] mb-3">Non-Eligible</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">OpEx:</span>
                    <span className="text-sm font-medium text-[#666]">{result.nonEligible ? formatCurrency(result.nonEligible.opex) : formatCurrency(result.nonSustainableTotal * 0.42)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">CapEx:</span>
                    <span className="text-sm font-medium text-[#666]">{result.nonEligible ? formatCurrency(result.nonEligible.capex) : formatCurrency(result.nonSustainableTotal * 0.28)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#E1E1E1]">Turnover:</span>
                    <span className="text-sm font-medium text-[#666]">{result.nonEligible ? formatCurrency(result.nonEligible.turnover) : formatCurrency(result.nonSustainableTotal * 1.75)}</span>
                  </div>
                  <div className="text-xs text-[#E1E1E1]/60 mt-3">
                    No cubierto por EU Taxonomy
                  </div>
                </div>
              </div>
            </div>

            {/* Compliance DNSH Detallado */}
            <div className="bg-[#1A1A1A]/50 p-4 rounded-lg border border-[#3E9D0A]/20">
              <h4 className="text-lg font-semibold text-[#C6FF00] mb-4">Cumplimiento DNSH por Criterio</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "climateChangeMitigation", label: "Mitigación del Cambio Climático", compliance: result.dnshCompliance?.climateChangeMitigation || 85, indicator: result.dnshIndicators?.climateChangeMitigation || 75 },
                  { key: "climateChangeAdaptation", label: "Adaptación al Cambio Climático", compliance: result.dnshCompliance?.climateChangeAdaptation || 70, indicator: result.dnshIndicators?.climateChangeAdaptation || 65 },
                  { key: "circularEconomy", label: "Economía Circular", compliance: result.dnshCompliance?.circularEconomy || 65, indicator: result.dnshIndicators?.circularEconomy || 55 },
                  { key: "water", label: "Uso Sostenible del Agua", compliance: result.dnshCompliance?.water || 90, indicator: result.dnshIndicators?.water || 80 },
                  { key: "pollution", label: "Prevención y Control de la Contaminación", compliance: result.dnshCompliance?.pollution || 75, indicator: result.dnshIndicators?.pollution || 70 },
                  { key: "biodiversity", label: "Protección y Restauración de Biodiversidad", compliance: result.dnshCompliance?.biodiversity || 60, indicator: result.dnshIndicators?.biodiversity || 60 }
                ].map(item => (
                  <div key={item.key} className="bg-[#3E9D0A]/5 p-3 rounded border border-[#3E9D0A]/10">
                    <div className="text-sm font-medium text-[#E1E1E1] mb-2">{item.label}</div>
                    <div className="flex justify-between text-xs text-[#E1E1E1]/80 mb-1">
                      <span>Cumplimiento DNSH:</span>
                      <span className="font-semibold text-[#3E9D0A]">{item.compliance}%</span>
                    </div>
                    <div className="w-full bg-[#444] rounded-full h-1.5 mb-2">
                      <div className="bg-[#3E9D0A] h-1.5 rounded-full" style={{ width: `${item.compliance}%` }} />
                    </div>
                    <div className="flex justify-between text-xs text-[#E1E1E1]/80">
                      <span>Indicador DNSH:</span>
                      <span className="font-semibold text-[#a5ce3a]">{item.indicator}%</span>
                    </div>
                    <div className="w-full bg-[#444] rounded-full h-1.5">
                      <div className="bg-[#a5ce3a] h-1.5 rounded-full" style={{ width: `${item.indicator}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tipos de Actividades */}
            <div className="bg-[#1A1A1A]/50 p-4 rounded-lg border border-[#3E9D0A]/20">
              <h4 className="text-lg font-semibold text-[#C6FF00] mb-4">Clasificación por Tipo de Actividad</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-[#3E9D0A]/10 rounded border border-[#3E9D0A]/20">
                  <div className="text-2xl font-bold text-[#3E9D0A]">
                    {result.taxonomyAligned?.substantialContribution ? 
                      `${Math.round((result.taxonomyAligned.substantialContribution / (result.sustainableTotal + result.nonSustainableTotal)) * 100)}%` : 
                      '70%'}
                  </div>
                  <div className="text-sm text-[#E1E1E1]">Actividades Estándar</div>
                  <div className="text-xs text-[#E1E1E1]/60 mt-1">Actividades regulares alineadas</div>
                </div>
                <div className="text-center p-3 bg-[#C6FF00]/10 rounded border border-[#C6FF00]/20">
                  <div className="text-2xl font-bold text-[#C6FF00]">
                    {result.taxonomyAligned?.enablingActivities ? 
                      `${Math.round((result.taxonomyAligned.enablingActivities / (result.sustainableTotal + result.nonSustainableTotal)) * 100)}%` : 
                      '20%'}
                  </div>
                  <div className="text-sm text-[#E1E1E1]">Actividades Habilitadoras</div>
                  <div className="text-xs text-[#E1E1E1]/60 mt-1">Permiten otras actividades sostenibles</div>
                </div>
                <div className="text-center p-3 bg-[#a5ce3a]/10 rounded border border-[#a5ce3a]/20">
                  <div className="text-2xl font-bold text-[#a5ce3a]">
                    {result.taxonomyAligned?.transitionalActivities ? 
                      `${Math.round((result.taxonomyAligned.transitionalActivities / (result.sustainableTotal + result.nonSustainableTotal)) * 100)}%` : 
                      '10%'}
                  </div>
                  <div className="text-sm text-[#E1E1E1]">Actividades de Transición</div>
                  <div className="text-xs text-[#E1E1E1]/60 mt-1">Sin alternativas bajas en carbono</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "sustainable" && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-[#E1E1E1] mb-2">OpEx</h3>
            {result.sustainableExpenses.length === 0 ? (
              <p className="text-[#E1E1E1]/60">
                No se encontraron gastos sostenibles.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#3E9D0A]/20">
                  <thead className="bg-black/30">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Categoría
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Monto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Proveedor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Razón
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Alternativa
                      </th>
                      {extraSust.map((key) => (
                        <th
                          key={key}
                          className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3E9D0A]/20">
                    {result.sustainableExpenses.map((expense, index) => {
                      const normalizedExpense = normalizeExpense(expense);
                      return (
                        <tr
                          key={index}
                          className={index % 2 === 0 ? "bg-[#3E9D0A]/5" : ""}
                        >
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.description)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.date)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.category)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.amount)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.supplier)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.reason)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.alternative)}
                          </td>
                          {extraSust.map((key) => (
                            <td
                              key={key}
                              className="px-6 py-4 text-sm text-[#E1E1E1]"
                            >
                              {safe(normalizedExpense[key])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "nonSustainable" && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-[#E1E1E1] mb-2">OpEx</h3>
            {result.nonSustainableExpenses.length === 0 ? (
              <p className="text-[#E1E1E1]/60">
                No se encontraron gastos no sostenibles.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-[#3E9D0A]/20">
                  <thead className="bg-black/30">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Fecha
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Categoría
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Monto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Proveedor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Razón
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider">
                        Alternativa
                      </th>
                      {extraNonSust.map((key) => (
                        <th
                          key={key}
                          className="px-6 py-3 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase tracking-wider"
                        >
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#3E9D0A]/20">
                    {result.nonSustainableExpenses.map((expense, index) => {
                      const normalizedExpense = normalizeExpense(expense);
                      return (
                        <tr
                          key={index}
                          className={index % 2 === 0 ? "bg-[#3E9D0A]/5" : ""}
                        >
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.description)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.date)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.category)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.amount)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.supplier)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.reason)}
                          </td>
                          <td className="px-6 py-4 text-sm text-[#E1E1E1]">
                            {safe(normalizedExpense.alternative)}
                          </td>
                          {extraNonSust.map((key) => (
                            <td
                              key={key}
                              className="px-6 py-4 text-sm text-[#E1E1E1]"
                            >
                              {safe(normalizedExpense[key])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "recommendations" && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-[#E1E1E1] mb-2">
              Recomendaciones para mejorar
            </h3>
            <ul className="space-y-3">
              {result.recommendations.map((recommendation, index) => (
                <li
                  key={index}
                  className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20"
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-5 w-5 text-[#C6FF00]"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-[#E1E1E1]">{recommendation}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {!isInline && (
        <div className="px-6 py-4 bg-black/30 border-t border-[#3E9D0A]/20 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1A1A1A] border border-[#3E9D0A]/20 rounded-md shadow-sm text-sm font-medium 
                     text-[#E1E1E1] hover:bg-[#3E9D0A]/10 hover:border-[#3E9D0A]/40 
                     focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3E9D0A]"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
