"use client";

import React from "react";
import {
  ActivityAnalysisResult,
  ActivitiesAnalysisResult,
} from "../../hooks/useSustainabilityAnalysisByActivities";
import { Lightbulb } from "lucide-react";

interface ActivitiesAnalysisResultsProps {
  analysisResult: ActivitiesAnalysisResult;
  onSaveAnalysis?: () => void;
  isSaving?: boolean;
}

export const ActivitiesAnalysisResults: React.FC<
  ActivitiesAnalysisResultsProps
> = ({ analysisResult, onSaveAnalysis, isSaving = false }) => {
  const { activitiesResults, summary } = analysisResult;

  const formatCurrency = (amount: number, currency: string = "EUR") => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage.toFixed(1)}%`;
  };

  const getDNSHColor = (value: number) => {
    if (value >= 80) return "text-green-600 bg-green-100";
    if (value >= 60) return "text-yellow-600 bg-yellow-100";
    if (value >= 40) return "text-orange-600 bg-orange-100";
    return "text-red-600 bg-red-100";
  };

  const getSustainabilityColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-600";
    if (percentage >= 50) return "text-yellow-600";
    if (percentage >= 30) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      {/* Resumen General */}
      <div className="bg-[#1A1A1A] p-6 rounded-lg shadow-md border border-[#3E9D0A]/20">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-[#E1E1E1]">
            Análisis de Sostenibilidad por Actividades
          </h2>
          {onSaveAnalysis && (
            <button
              onClick={onSaveAnalysis}
              disabled={isSaving}
              className="px-4 py-2 bg-[#3E9D0A] text-black rounded-lg hover:bg-[#3E9D0A]/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Guardando...
                </>
              ) : (
                <>💾 Guardar Análisis</>
              )}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-[#3E9D0A]">
              {summary.totalActivities}
            </div>
            <div className="text-sm text-[#E1E1E1]">Actividades Analizadas</div>
          </div>
          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-[#3E9D0A]">
              {summary.totalExpensesAnalyzed}
            </div>
            <div className="text-sm text-[#E1E1E1]">Gastos Analizados</div>
          </div>
          <div className="bg-[#3E9D0A]/10 p-4 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-[#3E9D0A]">
              {formatCurrency(summary.totalAmountAnalyzed)}
            </div>
            <div className="text-sm text-[#E1E1E1]">Importe Total</div>
          </div>
          <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
            <div className="text-2xl font-bold text-blue-400">
              {formatPercentage(
                summary.alignmentPercentage ||
                  ((summary.assignedExpenses || 0) /
                    (summary.totalExpensesAnalyzed || 1)) *
                    100
              )}
            </div>
            <div className="text-sm text-[#E1E1E1]">% Alineación</div>
            <div className="text-xs text-[#E1E1E1]/60 mt-1">
              {summary.assignedExpenses || 0} de {summary.totalExpensesAnalyzed}{" "}
              gastos
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500/10 to-red-500/10 p-4 rounded-lg border border-yellow-500/20">
            <div
              className={`text-2xl font-bold ${getSustainabilityColor(summary.overallSustainablePercentage)}`}
            >
              {formatPercentage(summary.overallSustainablePercentage)}
            </div>
            <div className="text-sm text-[#E1E1E1]">Sostenibilidad Global</div>
            <div className="text-xs text-[#E1E1E1]/60 mt-1">
              Incluye gastos no alineados
            </div>
          </div>
        </div>

        {/* Explicación de Métricas NUEVA */}
        <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-500/30 rounded-lg p-4 mt-4">
          <h4 className="text-sm font-semibold text-blue-300 mb-2">
            📊 Entendiendo las Métricas
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-blue-400 font-medium">% Alineación:</span>
              <span className="text-[#E1E1E1]/80 ml-2">
                Porcentaje de gastos que pudieron asignarse a actividades
                económicas configuradas.
              </span>
            </div>
            <div>
              <span className="text-yellow-400 font-medium">
                Sostenibilidad Global:
              </span>
              <span className="text-[#E1E1E1]/80 ml-2">
                Porcentaje de sostenibilidad considerando TODOS los gastos
                (alineados + no alineados).
              </span>
            </div>
          </div>
          <div className="mt-2 text-xs text-[#E1E1E1]/60">
            💡 Para alcanzar 100% de sostenibilidad, todos los gastos deben
            estar alineados a actividades económicas Y ser sostenibles.
          </div>
        </div>
      </div>

      {/* Análisis por Actividad */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#E1E1E1]">
          Resultados por Actividad Económica
        </h3>

        {activitiesResults.map(
          (activity: ActivityAnalysisResult, index: number) => (
            <div
              key={activity.activityId || index}
              className="bg-[#1A1A1A] p-6 rounded-lg shadow-md border border-[#3E9D0A]/20"
            >
              {/* Header de la Actividad */}
              <div className="mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-semibold text-[#E1E1E1]">
                      {activity.activityName}
                    </h4>
                    {activity.activityCode && (
                      <p className="text-sm text-[#E1E1E1]/60">
                        Código: {activity.activityCode}
                      </p>
                    )}
                    {activity.sectorName && (
                      <p className="text-sm text-[#E1E1E1]/60">
                        Sector: {activity.sectorName}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-2xl font-bold ${getSustainabilityColor(activity.sustainablePercentage)}`}
                    >
                      {formatPercentage(activity.sustainablePercentage)}
                    </div>
                    <div className="text-sm text-[#E1E1E1]/60">Sostenible</div>
                  </div>
                </div>
              </div>

              {/* Métricas Financieras */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-lg font-semibold text-blue-600">
                    {formatCurrency(activity.opex)}
                  </div>
                  <div className="text-sm text-blue-700">OpEx</div>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-lg font-semibold text-green-600">
                    {formatCurrency(activity.capex)}
                  </div>
                  <div className="text-sm text-green-700">CapEx</div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-lg font-semibold text-purple-600">
                    {formatCurrency(activity.turnover)}
                  </div>
                  <div className="text-sm text-purple-700">Facturación</div>
                </div>
              </div>

              {/* Indicadores DNSH */}
              <div className="mb-6">
                <h5 className="text-md font-semibold text-gray-900 mb-3">
                  Indicadores DNSH (Do No Significant Harm)
                </h5>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.climateChangeMitigation)}`}
                  >
                    <div className="text-sm font-medium">
                      Mitigación Climática
                    </div>
                    <div className="text-lg font-bold">
                      {formatPercentage(
                        activity.dnshIndicators.climateChangeMitigation
                      )}
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.climateChangeAdaptation)}`}
                  >
                    <div className="text-sm font-medium">
                      Adaptación Climática
                    </div>
                    <div className="text-lg font-bold">
                      {formatPercentage(
                        activity.dnshIndicators.climateChangeAdaptation
                      )}
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.circularEconomy)}`}
                  >
                    <div className="text-sm font-medium">Economía Circular</div>
                    <div className="text-lg font-bold">
                      {formatPercentage(
                        activity.dnshIndicators.circularEconomy
                      )}
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.water)}`}
                  >
                    <div className="text-sm font-medium">Recursos Hídricos</div>
                    <div className="text-lg font-bold">
                      {formatPercentage(activity.dnshIndicators.water)}
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.pollution)}`}
                  >
                    <div className="text-sm font-medium">
                      Control Contaminación
                    </div>
                    <div className="text-lg font-bold">
                      {formatPercentage(activity.dnshIndicators.pollution)}
                    </div>
                  </div>
                  <div
                    className={`p-2 rounded-lg ${getDNSHColor(activity.dnshIndicators.biodiversity)}`}
                  >
                    <div className="text-sm font-medium">Biodiversidad</div>
                    <div className="text-lg font-bold">
                      {formatPercentage(activity.dnshIndicators.biodiversity)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Desglose de Gastos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h6 className="font-semibold text-green-800 mb-2">
                    Gastos Sostenibles ({activity.sustainableExpenses.length})
                  </h6>
                  <div className="text-2xl font-bold text-green-600 mb-2">
                    {formatCurrency(activity.sustainableTotal)}
                  </div>
                  <div className="text-sm text-green-700">
                    {formatPercentage(activity.sustainablePercentage)} del total
                  </div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <h6 className="font-semibold text-red-800 mb-2">
                    Gastos No Sostenibles (
                    {activity.nonSustainableExpenses.length})
                  </h6>
                  <div className="text-2xl font-bold text-red-600 mb-2">
                    {formatCurrency(activity.nonSustainableTotal)}
                  </div>
                  <div className="text-sm text-red-700">
                    {formatPercentage(100 - activity.sustainablePercentage)} del
                    total
                  </div>
                </div>
              </div>

              {/* Recomendaciones */}
              {activity.recommendations &&
                activity.recommendations.length > 0 && (
                  <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-500/30 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-yellow-400 flex items-center gap-2 mb-3">
                      <Lightbulb className="w-5 h-5" />
                      Recomendaciones
                    </h4>
                    <ul className="space-y-1">
                      {activity.recommendations.map(
                        (recommendation: string, idx: number) => (
                          <li
                            key={idx}
                            className="text-sm text-yellow-800 flex items-start gap-2"
                          >
                            <span className="text-yellow-600">•</span>
                            <span>{recommendation}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
            </div>
          )
        )}
      </div>

      {/* Gastos No Alineados */}
      {analysisResult.unassignedExpenses &&
        analysisResult.unassignedExpenses.length > 0 && (
          <div className="bg-[#1A1A1A] p-6 rounded-lg shadow-md border border-orange-500/20">
            <div className="mb-4">
              <h3 className="text-xl font-semibold text-[#E1E1E1] flex items-center gap-2">
                ⚠️ Gastos No Alineados con Actividades Económicas
              </h3>
              <p className="text-sm text-[#E1E1E1]/60 mt-1">
                Los siguientes gastos no pudieron ser asignados a ninguna de las
                actividades económicas configuradas
              </p>
            </div>

            {/* Resumen de gastos no alineados */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-orange-100 p-4 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">
                  {analysisResult.unassignedExpenses.length}
                </div>
                <div className="text-sm text-orange-700">
                  Gastos No Alineados
                </div>
              </div>
              <div className="bg-orange-100 p-4 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">
                  {formatCurrency(analysisResult.summary.unassignedAmount || 0)}
                </div>
                <div className="text-sm text-orange-700">
                  Importe No Asignado
                </div>
              </div>
              <div className="bg-orange-100 p-4 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">
                  {formatPercentage(
                    ((analysisResult.summary.unassignedAmount || 0) /
                      (analysisResult.summary.totalAmountAnalyzed || 1)) *
                      100
                  )}
                </div>
                <div className="text-sm text-orange-700">% del Total</div>
              </div>
            </div>

            {/* Lista de gastos no alineados */}
            <div className="space-y-3 mb-6">
              <h4 className="font-semibold text-[#E1E1E1]">
                Detalle de Gastos:
              </h4>
              <div className="grid gap-3">
                {analysisResult.unassignedExpenses.map(
                  (expense: any, index: number) => (
                    <div
                      key={expense.id || index}
                      className="bg-[#2A2A2A] p-4 rounded-lg border border-orange-500/30"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="font-medium text-[#E1E1E1]">
                            {expense.description}
                          </div>
                          <div className="text-sm text-[#E1E1E1]/60">
                            {formatCurrency(expense.amount, expense.currency)}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 space-y-1">
                        <div className="text-sm text-orange-300">
                          <span className="font-medium">Razón:</span>{" "}
                          {expense.reason}
                        </div>
                        {expense.suggestedActivity && (
                          <div className="text-sm text-blue-300">
                            <span className="font-medium">
                              Actividad sugerida:
                            </span>{" "}
                            {expense.suggestedActivity}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        )}

      {/* Recomendaciones Generales */}
      {analysisResult.recommendations && (
        <div className="bg-[#1A1A1A] p-6 rounded-lg shadow-md border border-blue-500/20">
          <h3 className="text-xl font-semibold text-[#E1E1E1] mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-400" />
            Recomendaciones Generales
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Recomendaciones para actividades */}
            {analysisResult.recommendations.forActivities &&
              analysisResult.recommendations.forActivities.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-blue-300">
                    Para Actividades Actuales:
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.recommendations.forActivities.map(
                      (rec: string, idx: number) => (
                        <li
                          key={idx}
                          className="text-sm text-[#E1E1E1]/80 flex items-start gap-2"
                        >
                          <span className="text-blue-400">•</span>
                          <span>{rec}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

            {/* Recomendaciones para gastos no alineados */}
            {analysisResult.recommendations.forUnassignedExpenses &&
              analysisResult.recommendations.forUnassignedExpenses.length >
                0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-orange-300">
                    Para Gastos No Alineados:
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.recommendations.forUnassignedExpenses.map(
                      (rec: string, idx: number) => (
                        <li
                          key={idx}
                          className="text-sm text-[#E1E1E1]/80 flex items-start gap-2"
                        >
                          <span className="text-orange-400">•</span>
                          <span>{rec}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

            {/* Nuevas actividades sugeridas */}
            {analysisResult.recommendations.suggestedNewActivities &&
              analysisResult.recommendations.suggestedNewActivities.length >
                0 && (
                <div className="space-y-3">
                  <h4 className="font-semibold text-green-300">
                    Actividades Económicas Sugeridas:
                  </h4>
                  <ul className="space-y-2">
                    {analysisResult.recommendations.suggestedNewActivities.map(
                      (activity: string, idx: number) => (
                        <li
                          key={idx}
                          className="text-sm text-[#E1E1E1]/80 flex items-start gap-2"
                        >
                          <span className="text-green-400">+</span>
                          <span>{activity}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};
