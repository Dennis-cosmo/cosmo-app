"use client";

import React, { useState } from "react";
import { SavedAnalysisResult } from "../../hooks/useSustainabilityAnalysisByActivities";
import { BarChart3 } from "lucide-react";

interface SavedAnalysesListProps {
  analyses: SavedAnalysisResult[];
  isLoading?: boolean;
  onLoadAnalysis?: (analysisId: string) => void;
  onDeleteAnalysis?: (analysisId: string) => void;
  onRefresh?: () => void;
}

export const SavedAnalysesList: React.FC<SavedAnalysesListProps> = ({
  analyses,
  isLoading = false,
  onLoadAnalysis,
  onDeleteAnalysis,
  onRefresh,
}) => {
  const [expandedAnalysis, setExpandedAnalysis] = useState<string | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number, currency: string = "EUR") => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const calculateOverallSustainability = (activitiesAnalysis: any[]) => {
    if (!activitiesAnalysis.length) return 0;

    const totalSustainable = activitiesAnalysis.reduce(
      (sum, activity) => sum + (activity.sustainableTotal || 0),
      0
    );
    const totalAmount = activitiesAnalysis.reduce(
      (sum, activity) =>
        sum +
        (activity.sustainableTotal || 0) +
        (activity.nonSustainableTotal || 0),
      0
    );

    return totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
  };

  const getSustainabilityColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-400";
    if (percentage >= 50) return "text-yellow-400";
    if (percentage >= 30) return "text-orange-400";
    return "text-red-400";
  };

  const getSustainabilityBadgeColor = (percentage: number) => {
    if (percentage >= 70) return "bg-green-500/20 text-green-400";
    if (percentage >= 50) return "bg-yellow-500/20 text-yellow-400";
    if (percentage >= 30) return "bg-orange-500/20 text-orange-400";
    return "bg-red-500/20 text-red-400";
  };

  const toggleExpanded = (analysisId: string) => {
    setExpandedAnalysis(expandedAnalysis === analysisId ? null : analysisId);
  };

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] p-6 rounded-lg border border-[#3E9D0A]/20">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3E9D0A]"></div>
          <span className="ml-3 text-gray-400">
            Cargando análisis guardados...
          </span>
        </div>
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <div className="bg-[#1A1A1A] p-6 rounded-lg border border-[#3E9D0A]/20">
        <div className="text-center py-8">
          <svg
            className="mx-auto h-12 w-12 text-gray-500 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <h3 className="text-lg font-medium text-gray-300 mb-2">
            No hay análisis guardados
          </h3>
          <p className="text-gray-500">
            Realiza tu primer análisis de sostenibilidad para ver los resultados
            aquí.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A1A] p-6 rounded-lg border border-[#3E9D0A]/20">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary-green" />
          Análisis Guardados
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">
            {analyses.length} análisis disponibles
          </span>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              title="Actualizar lista"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {analyses.map((analysis) => {
          const overallSustainability = calculateOverallSustainability(
            analysis.activitiesAnalysis
          );
          const isExpanded = expandedAnalysis === analysis.id;

          return (
            <div
              key={analysis.id}
              className="bg-[#2A2A2A] rounded-lg border border-gray-600 overflow-hidden"
            >
              {/* Header del análisis */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm text-gray-400">
                        {formatDate(analysis.analysisDate)}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getSustainabilityBadgeColor(overallSustainability)}`}
                      >
                        {overallSustainability.toFixed(1)}% sostenible
                      </span>
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                        {analysis.activitiesAnalysis.length} actividades
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Gastos:</span>
                        <span className="text-white ml-2 font-medium">
                          {analysis.totalExpensesAnalyzed}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Importe:</span>
                        <span className="text-[#3E9D0A] ml-2 font-medium">
                          {formatCurrency(
                            analysis.totalAmountAnalyzed,
                            analysis.currency
                          )}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Modelo IA:</span>
                        <span className="text-white ml-2 font-medium">
                          {analysis.aiModel || "N/A"}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400">Tokens:</span>
                        <span className="text-white ml-2 font-medium">
                          {analysis.tokensUsed || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => toggleExpanded(analysis.id)}
                      className="p-2 text-gray-400 hover:text-white transition-colors"
                      title={isExpanded ? "Contraer" : "Expandir"}
                    >
                      <svg
                        className={`h-4 w-4 transform transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>

                    {onLoadAnalysis && (
                      <button
                        onClick={() => onLoadAnalysis(analysis.id)}
                        className="px-3 py-1 bg-[#3E9D0A]/20 text-[#3E9D0A] rounded-md hover:bg-[#3E9D0A]/30 transition-colors text-sm"
                      >
                        Ver
                      </button>
                    )}

                    {onDeleteAnalysis && (
                      <button
                        onClick={() => onDeleteAnalysis(analysis.id)}
                        className="p-2 text-red-400 hover:text-red-300 transition-colors"
                        title="Eliminar análisis"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Detalles expandidos */}
              {isExpanded && (
                <div className="border-t border-gray-600 p-4 bg-[#1A1A1A]">
                  <h4 className="text-lg font-semibold text-white mb-4">
                    Detalle por Actividades
                  </h4>
                  <div className="space-y-3">
                    {analysis.activitiesAnalysis.map((activity, index) => (
                      <div key={index} className="bg-[#2A2A2A] p-3 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-medium text-white">
                              {activity.activityName}
                            </h5>
                            {activity.activityCode && (
                              <p className="text-sm text-gray-400">
                                Código: {activity.activityCode}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <div
                              className={`font-bold ${getSustainabilityColor(activity.sustainablePercentage)}`}
                            >
                              {activity.sustainablePercentage?.toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-400">
                              sostenible
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 text-sm">
                          <div className="bg-blue-500/10 p-2 rounded">
                            <div className="text-blue-400 font-semibold">
                              {formatCurrency(activity.opex)}
                            </div>
                            <div className="text-gray-400">OpEx</div>
                          </div>
                          <div className="bg-green-500/10 p-2 rounded">
                            <div className="text-green-400 font-semibold">
                              {formatCurrency(activity.capex)}
                            </div>
                            <div className="text-gray-400">CapEx</div>
                          </div>
                          <div className="bg-purple-500/10 p-2 rounded">
                            <div className="text-purple-400 font-semibold">
                              {formatCurrency(activity.turnover)}
                            </div>
                            <div className="text-gray-400">Facturación</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
