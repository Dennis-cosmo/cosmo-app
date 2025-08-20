"use client";

import React from "react";
import Link from "next/link";
import { usePersistentSustainabilityAnalysis } from "../../hooks/usePersistentSustainabilityAnalysis";
import { RotateCcw, Activity, Clock, BarChart3 } from "lucide-react";

interface GlobalProgressIndicatorProps {
  className?: string;
}

export const GlobalProgressIndicator: React.FC<GlobalProgressIndicatorProps> = ({
  className = "",
}) => {
  const {
    activeJobs,
    hasActiveJobs,
    jobStats,
    isRecoveringJobs,
  } = usePersistentSustainabilityAnalysis();

  // No mostrar si no hay jobs activos y no está recuperando
  if (!hasActiveJobs && !isRecoveringJobs) {
    return null;
  }

  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "processing":
        return "bg-primary-green";
      case "pending":
        return "bg-warning-yellow";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <RotateCcw className="w-3 h-3 animate-spin" />;
      case "pending":
        return <Clock className="w-3 h-3" />;
      default:
        return <Activity className="w-3 h-3" />;
    }
  };

  // Mostrar indicator de recuperación
  if (isRecoveringJobs) {
    return (
      <div className={`flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-950/80 border border-blue-800/50 backdrop-blur-sm ${className}`}>
        <RotateCcw className="w-3 h-3 animate-spin text-blue-400" />
        <span className="text-xs text-blue-300 font-medium">Recuperando análisis...</span>
      </div>
    );
  }

  // Mostrar jobs activos
  const primaryJob = activeJobs[0];
  const hasMultiple = activeJobs.length > 1;

  return (
    <Link 
      href="/expenses"
      className={`flex items-center space-x-3 px-3 py-2 rounded-lg bg-gray-950/90 border border-primary-green/30 backdrop-blur-sm hover:border-primary-green/50 transition-all duration-300 cursor-pointer hover:shadow-lg hover:shadow-primary-green-glow ${className}`}
      title="Ver detalles del análisis en Expenses"
    >
      {/* Indicador de estado con icon */}
      <div className="flex items-center space-x-1">
        <div className={`w-2 h-2 rounded-full ${getStatusColor(primaryJob.status)} animate-pulse`}></div>
        <div className="text-primary-green">
          {getStatusIcon(primaryJob.status)}
        </div>
      </div>
      
      {/* Información del job */}
      <div className="flex items-center space-x-2 text-xs">
        <span className="text-white font-medium">
          {primaryJob.jobType === "activities" ? "Por Actividades" : "Estándar"}
        </span>
        
        {primaryJob.progress.progressPercentage > 0 && (
          <span className="text-primary-green font-medium">
            {Number(primaryJob.progress.progressPercentage || 0).toFixed(0)}%
          </span>
        )}
        
        {hasMultiple && (
          <span className="text-primary-green bg-primary-green/20 px-1.5 py-0.5 rounded text-xs font-medium">
            +{activeJobs.length - 1}
          </span>
        )}
      </div>

      {/* Barra de progreso minimalista */}
      {primaryJob.progress.progressPercentage > 0 && (
        <div className="w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary-green transition-all duration-500 ease-out"
            style={{ width: `${Math.min(Number(primaryJob.progress.progressPercentage || 0), 100)}%` }}
          ></div>
        </div>
      )}

      {/* Tiempo estimado */}
      {primaryJob.estimatedTimeRemaining && (
        <div className="flex items-center space-x-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{formatDuration(primaryJob.estimatedTimeRemaining)}</span>
        </div>
      )}
    </Link>
  );
};