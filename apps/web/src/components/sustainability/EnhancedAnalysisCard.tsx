"use client";

import React, { useState, useEffect } from "react";
import {
  UserJob,
  useEnhancedSustainabilityAnalysis,
} from "../../hooks/useEnhancedSustainabilityAnalysis";
import { BatchProgressBar } from "../ui/BatchProgressBar";
import { ActiveJobBanner } from "./ActiveJobBanner";

interface EnhancedAnalysisCardProps {
  expenses: any[];
  userContext: any;
  onAnalysisComplete?: (result: any) => void;
  onError?: (error: string) => void;
  className?: string;
}

export const EnhancedAnalysisCard: React.FC<EnhancedAnalysisCardProps> = ({
  expenses,
  userContext,
  onAnalysisComplete,
  onError,
  className = "",
}) => {
  const {
    isAnalyzing,
    currentJob,
    analysisResult,
    error,
    userJobs,
    isLoadingJobs,
    isRecoveringJob,
    hasActiveJobs,
    jobStats: _jobStats,
    startEnhancedAnalysis,
    loadUserJobs,
    recoverAnalysis,
    cancelCurrentAnalysis,
    getJobsStatistics,
    clearError,
  } = useEnhancedSustainabilityAnalysis();

  const [showSettings, setShowSettings] = useState(false);
  const [analysisSettings, setAnalysisSettings] = useState({
    analysisType: "activities" as "standard" | "activities",
    autoSave: true,
    emailNotifications: true,
  });

  // Cargar jobs del usuario al montar
  useEffect(() => {
    loadUserJobs(5); // Últimos 5 jobs
  }, [loadUserJobs]);

  // Manejar resultado completado
  useEffect(() => {
    if (analysisResult) {
      onAnalysisComplete?.(analysisResult);
    }
  }, [analysisResult, onAnalysisComplete]);

  // Manejar errores
  useEffect(() => {
    if (error) {
      onError?.(error);
    }
  }, [error, onError]);

  const handleStartAnalysis = async () => {
    clearError();
    
    const jobInfo = await startEnhancedAnalysis(expenses, userContext, {
      analysisType: analysisSettings.analysisType,
      autoSave: analysisSettings.autoSave,
      emailNotifications: analysisSettings.emailNotifications,
    });

    if (jobInfo) {
      console.log("🚀 Análisis iniciado:", jobInfo);
      setShowSettings(false);
    }
  };

  const handleRecoverAnalysis = async (jobId: string) => {
    const recovered = await recoverAnalysis(jobId);
    if (!recovered) {
      onError?.("No se pudo recuperar el análisis. Puede haber expirado.");
    }
  };

  const formatDuration = (milliseconds: number): string => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  };

  const formatTimestamp = (timestamp: number): string => {
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (status: UserJob["status"]): string => {
    switch (status) {
      case "completed":
        return "text-green-500";
      case "failed":
        return "text-red-500";
      case "processing":
        return "text-lime-400";
      case "pending":
        return "text-yellow-500";
      default:
        return "text-gray-500";
    }
  };

  const getStatusIcon = (status: UserJob["status"]): string => {
    switch (status) {
      case "completed":
        return "✅";
      case "failed":
        return "❌";
      case "processing":
        return "🔄";
      case "pending":
        return "⏳";
      default:
        return "❓";
    }
  };

  const stats = getJobsStatistics();

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 🚨 BANNER DE JOBS ACTIVOS: Mostrar si hay análisis en progreso */}
      <ActiveJobBanner 
        onCancelJob={(jobId) => {
          console.log("Cancelando job:", jobId);
          // El hook ya maneja la cancelación
        }}
      />

      <div className="bg-black dark:bg-cosmo-800 rounded-lg shadow-xl overflow-hidden border border-gray-800">
        {/* Header */}
      <div className="px-6 py-4 bg-black dark:bg-cosmo-700 border-b border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-white">
              🤖 Análisis Inteligente de Sostenibilidad
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              Con auto-guardado y notificaciones por email
            </p>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-4 py-2 rounded-lg transition-colors font-medium ${
              hasActiveJobs || isAnalyzing
                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-lime-600 hover:bg-lime-700 text-black"
            }`}
            disabled={hasActiveJobs || isAnalyzing || isRecoveringJob}
            title={hasActiveJobs ? "Ya tienes un análisis en progreso" : "Configurar análisis"}
          >
            {hasActiveJobs ? "🔒 Bloqueado" : "⚙️ Configurar"}
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="px-6 py-4 bg-gray-900 border-b border-gray-700">
          <h3 className="text-lg font-medium text-white mb-4">Configuración del Análisis</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tipo de análisis */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tipo de Análisis
              </label>
              <select
                value={analysisSettings.analysisType}
                onChange={(e) => setAnalysisSettings(prev => ({ 
                  ...prev, 
                  analysisType: e.target.value as "standard" | "activities" 
                }))}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-lime-500 focus:outline-none"
                disabled={isAnalyzing}
              >
                <option value="standard">Análisis Estándar</option>
                <option value="activities">Por Actividades</option>
              </select>
            </div>

            {/* Auto-guardado */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="autoSave"
                checked={analysisSettings.autoSave}
                onChange={(e) => setAnalysisSettings(prev => ({ 
                  ...prev, 
                  autoSave: e.target.checked 
                }))}
                className="w-4 h-4 text-lime-600 bg-gray-800 border-gray-600 rounded focus:ring-lime-500"
                disabled={isAnalyzing}
              />
              <label htmlFor="autoSave" className="text-sm font-medium text-gray-300">
                💾 Auto-guardado
                <p className="text-xs text-gray-500">Guarda automáticamente el resultado</p>
              </label>
            </div>

            {/* Notificaciones por email */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="emailNotifications"
                checked={analysisSettings.emailNotifications}
                onChange={(e) => setAnalysisSettings(prev => ({ 
                  ...prev, 
                  emailNotifications: e.target.checked 
                }))}
                className="w-4 h-4 text-lime-600 bg-gray-800 border-gray-600 rounded focus:ring-lime-500"
                disabled={isAnalyzing}
              />
              <label htmlFor="emailNotifications" className="text-sm font-medium text-gray-300">
                📧 Notificaciones
                <p className="text-xs text-gray-500">Email al completar análisis</p>
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center mt-4">
            <div className="text-sm text-gray-400">
              📊 {expenses.length} gastos listos para analizar
            </div>
            <div className="space-x-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                disabled={isAnalyzing}
              >
                Cancelar
              </button>
              <button
                onClick={handleStartAnalysis}
                className={`px-6 py-2 rounded-lg transition-colors font-medium ${
                  hasActiveJobs || isAnalyzing || expenses.length === 0
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-lime-600 hover:bg-lime-700 text-black"
                }`}
                disabled={hasActiveJobs || isAnalyzing || expenses.length === 0}
                title={
                  hasActiveJobs 
                    ? "Ya tienes un análisis en progreso"
                    : expenses.length === 0
                    ? "No hay gastos para analizar"
                    : "Iniciar análisis"
                }
              >
                {hasActiveJobs ? "🔒 Análisis Bloqueado" : "🚀 Iniciar Análisis"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Current Job Status */}
      {isAnalyzing && currentJob && (
        <div className="px-6 py-4 bg-gray-900 border-b border-gray-700">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-medium text-white flex items-center">
                🔄 Procesando Análisis
                <span className="ml-2 text-sm text-gray-400">
                  (ID: {currentJob.jobId.substring(0, 8)}...)
                </span>
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                {currentJob.metadata.analysisType === "activities" ? "Por Actividades" : "Estándar"} • 
                {currentJob.metadata.totalExpenses} gastos • 
                {currentJob.metadata.autoSave ? "Auto-guardado ✅" : "Manual 📝"} • 
                {currentJob.metadata.emailNotifications ? "Email ✅" : "Sin email ❌"}
              </p>
            </div>
            <button
              onClick={cancelCurrentAnalysis}
              className="px-3 py-1 text-red-400 hover:text-red-300 transition-colors text-sm"
            >
              ❌ Cancelar seguimiento
            </button>
          </div>

          {/* Progreso */}
          {currentJob.progress && (
            <BatchProgressBar
              batchProgress={{
                totalBatches: currentJob.progress.totalBatches || 0,
                completedBatches: currentJob.progress.completedBatches || 0,
                currentBatch: currentJob.progress.currentBatch || 0,
                estimatedTimeRemaining: currentJob.progress.estimatedTimeRemaining || 0,
                status: currentJob.progress.status || "processing",
                progressPercentage: currentJob.progressPercentage || 0,
                error: currentJob.error,
              }}
              jobInfo={{
                jobId: currentJob.jobId,
                processingMethod: "batch",
                batchSize: 25,
              }}
              className="mb-4"
            />
          )}

          {/* Estado y tiempo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Estado:</span>
              <span className={`ml-2 font-medium ${getStatusColor(currentJob.status)}`}>
                {getStatusIcon(currentJob.status)} {currentJob.status.toUpperCase()}
              </span>
            </div>
            {currentJob.elapsedTime && (
              <div>
                <span className="text-gray-400">Tiempo transcurrido:</span>
                <span className="ml-2 text-lime-400 font-medium">
                  {formatDuration(currentJob.elapsedTime)}
                </span>
              </div>
            )}
            {currentJob.metadata.estimatedDuration && (
              <div>
                <span className="text-gray-400">Tiempo estimado:</span>
                <span className="ml-2 text-yellow-400 font-medium">
                  {formatDuration(currentJob.metadata.estimatedDuration)}
                </span>
              </div>
            )}
          </div>

          {/* Información adicional durante procesamiento */}
          {currentJob.status === "processing" && (
            <div className="mt-4 p-3 bg-lime-950 border border-lime-800 rounded-lg">
              <p className="text-sm text-lime-200">
                💡 <strong>Tu análisis se está procesando en background.</strong> 
                {currentJob.metadata.emailNotifications && (
                  <>
                    {" "}Puedes cerrar esta página y recibirás un email cuando esté listo.
                  </>
                )}
                {currentJob.metadata.autoSave && (
                  <>
                    {" "}El resultado se guardará automáticamente en tu cuenta.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {analysisResult && !isAnalyzing && (
        <div className="px-6 py-4 bg-green-950 border-b border-green-800">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-medium text-green-200 flex items-center">
                ✅ Análisis Completado
                {currentJob?.savedAnalysisId && (
                  <span className="ml-2 text-sm bg-green-800 text-green-200 px-2 py-1 rounded">
                    💾 Auto-guardado
                  </span>
                )}
              </h3>
              {currentJob && (
                <p className="text-sm text-green-300 mt-1">
                  {currentJob.totalProcessingTime && `Procesado en ${formatDuration(currentJob.totalProcessingTime)} • `}
                  ID: {currentJob.jobId.substring(0, 8)}...
                  {currentJob.savedAnalysisId && ` • Guardado: ${currentJob.savedAnalysisId.substring(0, 8)}...`}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && !isAnalyzing && (
        <div className="px-6 py-4 bg-red-950 border-b border-red-800">
          <h3 className="text-lg font-medium text-red-200 flex items-center">
            ❌ Error en el Análisis
          </h3>
          <p className="text-sm text-red-300 mt-1">{error}</p>
          <button
            onClick={() => clearError()}
            className="mt-2 px-4 py-2 bg-red-800 hover:bg-red-700 text-red-200 rounded-lg transition-colors text-sm"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Recent Jobs */}
      {userJobs.length > 0 && (
        <div className="px-6 py-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-white">📚 Análisis Recientes</h3>
            {stats && (
              <div className="text-sm text-gray-400">
                {stats.completed}/{stats.total} completados • 
                {stats.autoSaved} auto-guardados
              </div>
            )}
          </div>

          <div className="space-y-3">
            {userJobs.slice(0, 3).map((job) => (
              <div
                key={job.jobId}
                className="p-3 bg-gray-900 border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-medium ${getStatusColor(job.status)}`}>
                        {getStatusIcon(job.status)} {job.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">
                        {job.analysisType === "activities" ? "Por Actividades" : "Estándar"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {job.totalExpenses} gastos
                      </span>
                      {job.autoSave && job.savedAnalysisId && (
                        <span className="text-xs bg-green-800 text-green-200 px-2 py-1 rounded">
                          💾
                        </span>
                      )}
                      {job.emailNotifications && (
                        <span className="text-xs bg-blue-800 text-blue-200 px-2 py-1 rounded">
                          📧
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTimestamp(job.timestamps.createdAt)} • 
                      ID: {job.jobId.substring(0, 8)}...
                      {job.processingTime && ` • Duración: ${formatDuration(job.processingTime)}`}
                    </p>
                    {job.error && (
                      <p className="text-xs text-red-400 mt-1 truncate">
                        Error: {job.error}
                      </p>
                    )}
                  </div>
                  {job.status === "completed" && (
                    <button
                      onClick={() => handleRecoverAnalysis(job.jobId)}
                      className="ml-3 px-3 py-1 text-lime-400 hover:text-lime-300 transition-colors text-sm"
                    >
                      🔄 Recuperar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {userJobs.length > 3 && (
            <div className="mt-3 text-center">
              <button
                onClick={() => loadUserJobs(20)}
                className="text-sm text-lime-400 hover:text-lime-300 transition-colors"
                disabled={isLoadingJobs}
              >
                {isLoadingJobs ? "⏳ Cargando..." : "Ver más análisis →"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!isAnalyzing && !analysisResult && !error && userJobs.length === 0 && (
        <div className="px-6 py-8 text-center">
          <div className="text-6xl mb-4">🤖</div>
          <h3 className="text-lg font-medium text-white mb-2">
            Análisis Inteligente Listo
          </h3>
          <p className="text-sm text-gray-400 mb-4">
            Configura tu análisis con auto-guardado y notificaciones por email
          </p>
          <button
            onClick={() => setShowSettings(true)}
            className="px-6 py-2 bg-lime-600 hover:bg-lime-700 text-black rounded-lg transition-colors font-medium"
            disabled={expenses.length === 0}
          >
            ⚙️ Configurar Análisis
          </button>
        </div>
      )}
    </div>
  );
};