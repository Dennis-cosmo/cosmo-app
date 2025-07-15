"use client";

import React from "react";
import {
  BatchProgress,
  AnalysisJobInfo,
} from "../../hooks/useSustainabilityAnalysisByActivities";

interface BatchProgressBarProps {
  batchProgress: BatchProgress | null;
  jobInfo: AnalysisJobInfo | null;
  className?: string;
}

export const BatchProgressBar: React.FC<BatchProgressBarProps> = ({
  batchProgress,
  jobInfo,
  className = "",
}) => {
  // No mostrar nada si no hay procesamiento por lotes
  if (!jobInfo || jobInfo.processingMethod !== "batch" || !batchProgress) {
    return null;
  }

  const progressPercentage = batchProgress.progressPercentage || 0;
  const isCompleted = batchProgress.status === "completed";
  const isError = batchProgress.status === "error";
  const isAggregating = batchProgress.status === "aggregating";

  // Formatear tiempo estimado restante
  const formatTimeRemaining = (milliseconds: number): string => {
    if (milliseconds <= 0) return "Calculando...";

    const seconds = Math.ceil(milliseconds / 1000);

    if (seconds < 60) {
      return `${seconds}s restantes`;
    } else if (seconds < 3600) {
      const minutes = Math.ceil(seconds / 60);
      return `${minutes}m restantes`;
    } else {
      const hours = Math.ceil(seconds / 3600);
      return `${hours}h restantes`;
    }
  };

  // Determinar color de la barra
  const getProgressBarColor = (): string => {
    if (isError) return "bg-red-500";
    if (isCompleted) return "bg-green-500";
    if (isAggregating) return "bg-yellow-500";
    return "bg-lime-400";
  };

  // Determinar texto del estado
  const getStatusText = (): string => {
    if (isError) return "Error en el procesamiento";
    if (isCompleted) return "Análisis completado";
    if (isAggregating) return "Agregando resultados...";
    return "Procesando lotes...";
  };

  return (
    <div className={`w-full p-4 bg-black/50 rounded-lg border ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-lime-400 rounded-full animate-pulse"></div>
          <h4 className="font-medium text-white">Procesamiento por Lotes</h4>
        </div>
        <span className="text-sm text-white">
          {progressPercentage.toFixed(0)}%
        </span>
      </div>

      {/* Barra de progreso */}
      <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
        <div
          className={`h-3 rounded-full transition-all duration-300 ${getProgressBarColor()}`}
          style={{ width: `${Math.min(progressPercentage, 100)}%` }}
        ></div>
      </div>

      {/* Información detallada */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
        {/* Estado actual */}
        <div className="flex flex-col">
          <span className="text-white">Estado</span>
          <span
            className={`font-medium ${isError ? "text-red-600" : "text-white"}`}
          >
            {getStatusText()}
          </span>
        </div>

        {/* Progreso de lotes */}
        <div className="flex flex-col">
          <span className="text-white">Progreso</span>
          <span className="font-medium text-white">
            {batchProgress.completedBatches} / {batchProgress.totalBatches}{" "}
            lotes
          </span>
        </div>

        {/* Tiempo estimado */}
        <div className="flex flex-col">
          <span className="text-white">Tiempo estimado</span>
          <span className="font-medium text-white">
            {isAggregating
              ? "Finalizando..."
              : formatTimeRemaining(batchProgress.estimatedTimeRemaining)}
          </span>
        </div>
      </div>

      {/* Información técnica (colapsable) */}
      <details className="mt-3">
        <summary className="text-xs text-white cursor-pointer hover:text-lime-300">
          Información técnica
        </summary>
        <div className="mt-2 text-xs text-white bg-[#1A1A1A] p-2 rounded">
          <div>• Tamaño de lote: {jobInfo.batchSize} gastos por lote</div>
          <div>• Lote actual: {batchProgress.currentBatch}</div>
          <div>
            • Total de gastos:{" "}
            {(jobInfo.batchSize || 20) * batchProgress.totalBatches}
          </div>
          <div>
            • Método: Procesamiento distribuido para optimizar rendimiento
          </div>
        </div>
      </details>

      {/* Mensaje de error si existe */}
      {batchProgress.error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
          <div className="flex">
            <div className="ml-3">
              <h4 className="text-sm font-medium text-red-800">Error</h4>
              <p className="text-sm text-red-700 mt-1">{batchProgress.error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
