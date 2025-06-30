"use client";

import React from "react";

interface AnalysisStats {
  totalAnalyses: number;
  averageSustainabilityScore: number;
  totalExpensesAnalyzed: number;
  totalAmountAnalyzed: number;
  lastAnalysisDate?: string;
  topSustainableActivity?: string;
}

interface AnalysisStatsCardProps {
  stats: AnalysisStats | null;
  isLoading?: boolean;
}

export const AnalysisStatsCard: React.FC<AnalysisStatsCardProps> = ({
  stats,
  isLoading = false,
}) => {
  const formatCurrency = (amount: number, currency: string = "EUR") => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: currency,
      notation: amount > 10000 ? "compact" : "standard",
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("es-ES", {
      month: "short",
      day: "numeric",
    });
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 70) return "text-green-400";
    if (score >= 50) return "text-yellow-400";
    if (score >= 30) return "text-orange-400";
    return "text-red-400";
  };

  const getSustainabilityIcon = (score: number) => {
    if (score >= 70) return "🌱";
    if (score >= 50) return "🌿";
    if (score >= 30) return "⚠️";
    return "🔴";
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#3E9D0A]"></div>
          <span className="ml-3 text-gray-400">Cargando estadísticas...</span>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
        <div className="text-center py-4">
          <div className="text-gray-500 mb-2">📊</div>
          <p className="text-gray-400 text-sm">
            No hay estadísticas disponibles
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">
          📈 Resumen de Análisis
        </h3>
        <span className="text-xs text-gray-400">
          Último: {formatDate(stats.lastAnalysisDate)}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total de Análisis */}
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400 mb-1">
            {stats.totalAnalyses}
          </div>
          <div className="text-xs text-gray-400">Análisis Realizados</div>
        </div>

        {/* Puntuación Promedio */}
        <div className="text-center">
          <div
            className={`text-2xl font-bold mb-1 ${getSustainabilityColor(stats.averageSustainabilityScore)}`}
          >
            {stats.averageSustainabilityScore.toFixed(1)}%
            <span className="text-lg ml-1">
              {getSustainabilityIcon(stats.averageSustainabilityScore)}
            </span>
          </div>
          <div className="text-xs text-gray-400">Sostenibilidad Promedio</div>
        </div>

        {/* Total de Gastos */}
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400 mb-1">
            {stats.totalExpensesAnalyzed}
          </div>
          <div className="text-xs text-gray-400">Gastos Analizados</div>
        </div>

        {/* Importe Total */}
        <div className="text-center">
          <div className="text-2xl font-bold text-[#3E9D0A] mb-1">
            {formatCurrency(stats.totalAmountAnalyzed)}
          </div>
          <div className="text-xs text-gray-400">Importe Total</div>
        </div>
      </div>

      {/* Actividad más sostenible */}
      {stats.topSustainableActivity && (
        <div className="mt-4 pt-4 border-t border-gray-600">
          <div className="flex items-center gap-2">
            <span className="text-green-400">🏆</span>
            <span className="text-sm text-gray-400">
              Actividad más sostenible:
            </span>
            <span className="text-sm text-white font-medium truncate">
              {stats.topSustainableActivity}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
