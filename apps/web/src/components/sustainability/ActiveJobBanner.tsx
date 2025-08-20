"use client";

import React from "react";
import { useEnhancedSustainabilityAnalysis } from "../../hooks/useEnhancedSustainabilityAnalysis";

interface ActiveJobBannerProps {
  className?: string;
  onRecoverJob?: (jobId: string) => void;
  onCancelJob?: (jobId: string) => void;
}

export const ActiveJobBanner: React.FC<ActiveJobBannerProps> = ({
  className = "",
  onRecoverJob,
  onCancelJob,
}) => {
  const {
    hasActiveJobs,
    jobStats,
    activeJobs,
    isRecoveringJob,
    cancelCurrentAnalysis,
    autoRecoverActiveJobs,
  } = useEnhancedSustainabilityAnalysis();

  // No mostrar si no hay jobs activos
  if (!hasActiveJobs && !isRecoveringJob) {
    return null;
  }

  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
      return `${minutes}m`;
    }
    return `${seconds}s`;
  };

  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `hace ${days}d`;
    if (hours > 0) return `hace ${hours}h`;
    if (minutes > 0) return `hace ${minutes}m`;
    return "hace un momento";
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "processing":
        return "text-lime-400";
      case "pending":
        return "text-yellow-400";
      case "completed":
        return "text-green-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getStatusIcon = (status: string): string => {
    switch (status) {
      case "processing":
        return "🔄";
      case "pending":
        return "⏳";
      case "completed":
        return "✅";
      case "failed":
        return "❌";
      default:
        return "❓";
    }
  };

  // Si está recuperando jobs
  if (isRecoveringJob) {
    return (
      <div className={`bg-blue-950 border border-blue-800 rounded-lg p-4 mb-4 ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"></div>
          <div>
            <h3 className="text-blue-200 font-medium">🔄 Recuperando análisis...</h3>
            <p className="text-blue-300 text-sm mt-1">
              Verificando el estado de tus análisis en progreso
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-amber-950 border border-amber-800 rounded-lg p-4 mb-4 ${className}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-amber-200 font-medium">
              ⚠️ Análisis en Progreso
            </h3>
            <span className="text-xs bg-amber-800 text-amber-200 px-2 py-1 rounded">
              {jobStats.active} activo{jobStats.active !== 1 ? 's' : ''}
            </span>
          </div>
          
          <div className="space-y-2">
            {activeJobs.slice(0, 2).map((job) => (
              <div key={job.jobId} className="flex items-center justify-between bg-amber-900/50 rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <span className={`text-lg ${getStatusColor(job.status)}`}>
                    {getStatusIcon(job.status)}
                  </span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-amber-200 font-medium">
                        Análisis {job.analysisType === "activities" ? "por Actividades" : "Estándar"}
                      </span>
                      <span className="text-xs text-amber-300">
                        {job.totalExpenses} gastos
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-amber-400">
                      <span>ID: {job.jobId.substring(0, 8)}...</span>
                      <span>•</span>
                      <span>{formatTimeAgo(job.lastUpdated)}</span>
                      {job.progressPercentage && (
                        <>
                          <span>•</span>
                          <span>{job.progressPercentage.toFixed(0)}%</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {job.autoSave && (
                    <span className="text-xs bg-green-800 text-green-200 px-2 py-1 rounded">
                      💾 Auto-save
                    </span>
                  )}
                  {job.emailNotifications && (
                    <span className="text-xs bg-blue-800 text-blue-200 px-2 py-1 rounded">
                      📧 Email
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {activeJobs.length > 2 && (
              <div className="text-center">
                <span className="text-xs text-amber-400">
                  ... y {activeJobs.length - 2} más
                </span>
              </div>
            )}
          </div>
          
          <div className="mt-3 p-3 bg-amber-900/30 border border-amber-800/50 rounded-lg">
            <p className="text-sm text-amber-200">
              💡 <strong>Tus análisis continúan procesándose en background.</strong>
            </p>
            <p className="text-xs text-amber-300 mt-1">
              Puedes cerrar esta página. 
              {activeJobs.some(job => job.emailNotifications) && (
                <> Recibirás un email cuando terminen.</>
              )}
              {activeJobs.some(job => job.autoSave) && (
                <> Los resultados se guardarán automáticamente.</>
              )}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col space-y-2 ml-4">
          <button
            onClick={() => autoRecoverActiveJobs()}
            className="px-3 py-1 text-xs bg-amber-700 hover:bg-amber-600 text-amber-100 rounded transition-colors"
            title="Actualizar estado"
          >
            🔄 Actualizar
          </button>
          
          {onCancelJob && (
            <button
              onClick={() => {
                // Cancelar el job más reciente
                const latestJob = activeJobs.reduce((latest, current) => 
                  current.lastUpdated > latest.lastUpdated ? current : latest
                );
                if (latestJob) {
                  onCancelJob(latestJob.jobId);
                  cancelCurrentAnalysis();
                }
              }}
              className="px-3 py-1 text-xs bg-red-700 hover:bg-red-600 text-red-100 rounded transition-colors"
              title="Cancelar seguimiento (no detiene el procesamiento)"
            >
              ❌ Cancelar
            </button>
          )}
        </div>
      </div>

      {/* Información adicional para análisis largos */}
      {activeJobs.some(job => job.totalExpenses > 100) && (
        <div className="mt-3 text-xs text-amber-400 bg-amber-900/20 p-2 rounded">
          ⏱️ <strong>Análisis grande detectado:</strong> Para análisis con muchos gastos, 
          el procesamiento puede tomar hasta 1 hora. El progreso se actualiza automáticamente.
        </div>
      )}
    </div>
  );
};