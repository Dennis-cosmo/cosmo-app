"use client";

import React from "react";
import {
  BarChart3,
  TrendingUp,
  Leaf,
  AlertTriangle,
  AlertCircle,
  Trophy,
} from "lucide-react";

interface AnalysisStats {
  totalAnalyses: number;
  averageSustainabilityScore?: number; // Cambiar nombre y hacer opcional
  bestScore?: number; // Hacer opcional
  totalExpensesAnalyzed: number;
  totalAmountAnalyzed: number;
  latestAnalysisDate?: string; // Cambiar nombre para coincidir con backend
  topSustainableActivity?: string;
}

interface AnalysisStatsCardProps {
  stats: AnalysisStats | null;
  isLoading: boolean;
}

export default function AnalysisStatsCard({
  stats,
  isLoading,
}: AnalysisStatsCardProps) {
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
    if (score >= 70) return <Leaf className="w-5 h-5 text-green-400" />;
    if (score >= 50) return <Leaf className="w-5 h-5 text-yellow-400" />;
    if (score >= 30)
      return <AlertTriangle className="w-5 h-5 text-orange-400" />;
    return <AlertCircle className="w-5 h-5 text-red-400" />;
  };

  // Función helper para obtener el score promedio de forma segura
  const getAverageScore = () => {
    return stats?.averageSustainabilityScore ?? 0;
  };

  // Función helper para obtener el mejor score (por ahora igual al promedio)
  const getBestScore = () => {
    // Si no hay bestScore en los datos, usamos el promedio como fallback
    return stats?.bestScore ?? getAverageScore();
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
          <div className="flex justify-center mb-2">
            <BarChart3 className="w-6 h-6 text-gray-500" />
          </div>
          <p className="text-gray-400 text-sm">
            No hay estadísticas disponibles
          </p>
        </div>
      </div>
    );
  }

  const averageScore = getAverageScore();
  const bestScore = getBestScore();

  return (
    <div className=" p-6 rounded-lg border border-[#3E9D0A]/30">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary-green" />
          Resumen de Análisis
        </h3>
        <span className="text-xs text-gray-400">
          Último: {formatDate(stats.latestAnalysisDate)}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total de Análisis */}
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-400 mb-1">
            {stats.totalAnalyses || 0}
          </div>
          <div className="text-xs text-gray-400">Análisis Realizados</div>
        </div>

        {/* Score Promedio */}
        <div className="text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {averageScore.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400 mb-2">Score Promedio</div>
          <div className="flex justify-center">
            {getSustainabilityIcon(averageScore)}
          </div>
        </div>

        {/* Mejor Score */}
        <div className="text-center">
          <div className="text-2xl font-bold text-white mb-1">
            {bestScore.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-400 mb-2">Mejor Score</div>
          <div className="flex justify-center">
            <span className="text-green-400">
              <Trophy className="w-5 h-5" />
            </span>
          </div>
        </div>

        {/* Total Invertido */}
        <div className="text-center">
          <div className="text-2xl font-bold text-[#3E9D0A] mb-1">
            {formatCurrency(stats.totalAmountAnalyzed || 0)}
          </div>
          <div className="text-xs text-gray-400">Importe Total</div>
        </div>
      </div>

      {/* Actividad más sostenible */}
      {stats.topSustainableActivity && (
        <div className="mt-4 pt-4 border-t border-gray-600">
          <div className="flex items-center gap-2">
            <span className="text-green-400">
              <Trophy className="w-5 h-5" />
            </span>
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
}
