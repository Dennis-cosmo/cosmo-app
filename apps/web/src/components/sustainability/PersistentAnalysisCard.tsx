"use client";

import React, { useState, useEffect } from "react";
import {
  usePersistentSustainabilityAnalysis,
  PersistentJob,
} from "../../hooks/usePersistentSustainabilityAnalysis";
import { BatchProgressBar } from "../ui/BatchProgressBar";
import {
  Settings,
  Play,
  Bot,
  Activity,
  Save,
  Mail,
  X,
  Clock,
  BarChart3,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Lock,
} from "lucide-react";

interface PersistentAnalysisCardProps {
  expenses: any[];
  userContext: any;
  onAnalysisComplete?: (result: any) => void;
  onError?: (error: string) => void;
  className?: string;
}

export const PersistentAnalysisCard: React.FC<PersistentAnalysisCardProps> = ({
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
    activeJobs,
    isLoadingJobs,
    isRecoveringJobs,
    hasActiveJobs,
    jobStats,
    startPersistentAnalysis,
    cancelJob,
    loadUserJobs,
    recoverAnalysis,
    clearError,
    clearResult,
  } = usePersistentSustainabilityAnalysis();

  const [showSettings, setShowSettings] = useState(false);
  const [analysisSettings, setAnalysisSettings] = useState({
    analysisType: "activities" as "standard" | "activities",
    autoSave: true, // Siempre true - no se puede cambiar
    emailNotifications: true,
  });

  // Cargar jobs del usuario al montar
  useEffect(() => {
    loadUserJobs(10);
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

    // Mostrar mensaje de confirmación inmediato
    onAnalysisComplete?.({
      type: "confirmation",
      message: `🚀 Análisis ${analysisSettings.analysisType === "activities" ? "por Actividades" : "Estándar"} iniciado con ${expenses.length} gastos. El procesamiento continuará en background.`,
      details: {
        analysisType: analysisSettings.analysisType,
        totalExpenses: expenses.length,
        autoSave: analysisSettings.autoSave,
        emailNotifications: analysisSettings.emailNotifications,
      },
    });

    const jobInfo = await startPersistentAnalysis(expenses, userContext, {
      analysisType: analysisSettings.analysisType,
      autoSave: analysisSettings.autoSave,
      emailNotifications: analysisSettings.emailNotifications,
    });

    if (jobInfo) {
      console.log("🚀 Análisis persistente iniciado:", jobInfo);
      setShowSettings(false);

      // Actualizar mensaje con ID del job
      onAnalysisComplete?.({
        type: "job_started",
        message: `✅ Análisis persistente iniciado exitosamente (ID: ${jobInfo.jobId.substring(0, 8)}...). Progreso visible en el header.`,
        jobInfo,
      });
    }
  };

  const handleCancelJob = async (jobId: string) => {
    const success = await cancelJob(jobId);
    if (success) {
      console.log("🛑 Job cancelado:", jobId);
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

  const getStatusColor = (status: PersistentJob["status"]): string => {
    switch (status) {
      case "completed":
        return "text-primary-green";
      case "failed":
        return "text-error-red";
      case "processing":
        return "text-primary-green";
      case "pending":
        return "text-warning-yellow";
      case "cancelled":
        return "text-gray-500";
      default:
        return "text-gray-500";
    }
  };

  const getStatusIcon = (status: PersistentJob["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "failed":
        return <AlertCircle className="w-4 h-4" />;
      case "processing":
        return <RotateCcw className="w-4 h-4 animate-spin" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "cancelled":
        return <X className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  // Mostrar banner de recuperación si está en proceso
  if (isRecoveringJobs) {
    return (
      <div
        className={`bg-blue-950/80 border border-blue-800/50 rounded-lg p-6 backdrop-blur-sm ${className}`}
      >
        <div className="flex items-center space-x-3">
          <RotateCcw className="w-6 h-6 animate-spin text-blue-400" />
          <div>
            <h3 className="text-blue-200 font-medium text-lg flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Recuperando análisis...
            </h3>
            <p className="text-blue-300 text-sm mt-1">
              Verificando el estado de tus análisis en progreso. Esto es
              automático y no afecta tu navegación.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* BANNER DE JOBS ACTIVOS GLOBALES */}
      {hasActiveJobs && (
        <div className="bg-warning-yellow/10 border border-warning-yellow/30 rounded-lg p-4 mb-4 backdrop-blur-sm">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <Activity className="w-5 h-5 text-warning-yellow" />
                <h3 className="text-warning-yellow font-medium">
                  Análisis en Progreso
                </h3>
                <span className="text-xs bg-warning-yellow/20 text-warning-yellow px-2 py-1 rounded font-medium">
                  {jobStats.active} activo{jobStats.active !== 1 ? "s" : ""}
                </span>
              </div>

              <div className="space-y-2">
                {activeJobs.slice(0, 2).map((job) => (
                  <div
                    key={job.jobId}
                    className="flex items-center justify-between bg-warning-yellow/10 border border-warning-yellow/20 rounded-lg p-3"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`${getStatusColor(job.status)}`}>
                        {getStatusIcon(job.status)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-white font-medium">
                            Análisis{" "}
                            {job.jobType === "activities"
                              ? "por Actividades"
                              : "Estándar"}
                          </span>
                          <span className="text-xs text-gray-300">
                            {job.totalExpenses} gastos
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-gray-400">
                          <span>ID: {job.jobId.substring(0, 8)}...</span>
                          {job.progress.progressPercentage > 0 && (
                            <>
                              <span>•</span>
                              <span>
                                {Number(
                                  job.progress.progressPercentage || 0
                                ).toFixed(0)}
                                %
                              </span>
                            </>
                          )}
                          {job.estimatedTimeRemaining && (
                            <>
                              <span>•</span>
                              <span>
                                ~{formatDuration(job.estimatedTimeRemaining)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {job.autoSave && (
                        <span className="text-xs bg-primary-green/20 text-primary-green px-2 py-1 rounded flex items-center space-x-1">
                          <Save className="w-3 h-3" />
                        </span>
                      )}
                      {job.emailNotifications && (
                        <span className="text-xs bg-blue-900/50 text-blue-200 px-2 py-1 rounded flex items-center space-x-1">
                          <Mail className="w-3 h-3" />
                        </span>
                      )}
                      <button
                        onClick={() => handleCancelJob(job.jobId)}
                        className="text-xs text-error-red hover:text-error-red-light transition-colors p-1 hover:bg-error-red/10 rounded"
                        title="Cancelar análisis"
                      >
                        <X className="w-3 h-3" />
                      </button>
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
                  💡{" "}
                  <strong>
                    Tus análisis continúan procesándose completamente en
                    background.
                  </strong>
                </p>
                <p className="text-xs text-amber-300 mt-1">
                  Puedes cerrar la app, cambiar de página, o incluso
                  desloguearte.
                  {activeJobs.some((job) => job.emailNotifications) && (
                    <> Recibirás un email cuando terminen.</>
                  )}
                  {activeJobs.some((job) => job.autoSave) && (
                    <> Los resultados se guardarán automáticamente.</>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-black dark:bg-cosmo-800 rounded-lg shadow-xl overflow-hidden border border-gray-800">
        {/* Header */}
        <div className="px-6 py-4 bg-black border-b border-gray-700/50">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-white flex items-center">
                <Bot className="w-6 h-6 mr-3 text-primary-green" />
                Análisis Persistente de Sostenibilidad
              </h2>
              <p className="text-sm text-gray-400 mt-1 flex items-center space-x-1">
                <span>Con procesamiento en background,</span>
                <Save className="w-3 h-3 text-primary-green" />
                <span>auto-guardado y</span>
                <Mail className="w-3 h-3 text-blue-400" />
                <span>notificaciones por email</span>
              </p>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium flex items-center space-x-2 ${
                hasActiveJobs || isAnalyzing
                  ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                  : "bg-primary-green hover:bg-primary-green-hover text-black hover:shadow-lg hover:shadow-primary-green-glow"
              }`}
              disabled={hasActiveJobs || isAnalyzing || isRecoveringJobs}
              title={
                hasActiveJobs
                  ? "Ya tienes un análisis en progreso"
                  : "Configurar análisis"
              }
            >
              {hasActiveJobs ? (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Bloqueado</span>
                </>
              ) : (
                <>
                  <Settings className="w-4 h-4" />
                  <span>Configurar</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="px-6 py-4 bg-gray-900/50 border-b border-gray-700/50 backdrop-blur-sm">
            <h3 className="text-lg font-medium text-white mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2 text-primary-green" />
              Configuración del Análisis Persistente
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tipo de análisis */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2 text-primary-green" />
                  Tipo de Análisis
                </label>
                <select
                  value={analysisSettings.analysisType}
                  onChange={(e) =>
                    setAnalysisSettings((prev) => ({
                      ...prev,
                      analysisType: e.target.value as "standard" | "activities",
                    }))
                  }
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-primary-green focus:outline-none transition-colors"
                  disabled={isAnalyzing}
                >
                  <option value="standard">Análisis Estándar</option>
                  <option value="activities">Por Actividades</option>
                </select>
              </div>

              {/* Auto-guardado - Siempre habilitado */}
              <div className="bg-primary-green/5 border border-primary-green/20 rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-primary-green/20 rounded-full">
                    <Save className="w-4 h-4 text-primary-green" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-300 flex items-center">
                      Auto-guardado
                    </label>
                    <p className="text-xs text-primary-green">
                      Siempre habilitado para análisis persistentes
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-primary-green" />
                </div>
              </div>

              {/* Notificaciones por email */}
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="emailNotifications"
                  checked={analysisSettings.emailNotifications}
                  onChange={(e) =>
                    setAnalysisSettings((prev) => ({
                      ...prev,
                      emailNotifications: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 text-primary-green bg-gray-800 border-gray-600 rounded focus:ring-primary-green"
                  disabled={isAnalyzing}
                />
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-blue-400" />
                  <label
                    htmlFor="emailNotifications"
                    className="text-sm font-medium text-gray-300"
                  >
                    Notificaciones
                    <p className="text-xs text-gray-500">
                      Email al completar análisis
                    </p>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-6">
              <div className="text-sm text-gray-400 flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-primary-green" />
                <span>{expenses.length} gastos listos para analizar</span>
              </div>
              <div className="space-x-3">
                <button
                  onClick={handleStartAnalysis}
                  className={`px-6 py-2 rounded-lg transition-all duration-300 font-medium flex items-center space-x-2 ${
                    hasActiveJobs || isAnalyzing || expenses.length === 0
                      ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                      : "bg-primary-green hover:bg-primary-green-hover text-black hover:shadow-lg hover:shadow-primary-green-glow"
                  }`}
                  disabled={
                    hasActiveJobs || isAnalyzing || expenses.length === 0
                  }
                  title={
                    hasActiveJobs
                      ? "Ya tienes un análisis en progreso"
                      : expenses.length === 0
                        ? "No hay gastos para analizar"
                        : "Iniciar análisis persistente"
                  }
                >
                  {hasActiveJobs ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Análisis Bloqueado</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Iniciar Análisis Persistente</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Current Job Status */}
        {isAnalyzing && currentJob && (
          <div className="px-6 py-4 bg-gray-900/50 border-b border-gray-700/50 backdrop-blur-sm">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-medium text-white flex items-center">
                  <RotateCcw className="w-5 h-5 mr-2 animate-spin text-primary-green" />
                  Procesando Análisis Persistente
                  <span className="ml-2 text-sm text-gray-400 bg-gray-800 px-2 py-1 rounded">
                    ID: {currentJob.jobId.substring(0, 8)}...
                  </span>
                </h3>
                <div className="flex items-center space-x-3 text-sm text-gray-400 mt-1">
                  <span className="flex items-center space-x-1">
                    <BarChart3 className="w-3 h-3" />
                    <span>
                      {currentJob.jobType === "activities"
                        ? "Por Actividades"
                        : "Estándar"}
                    </span>
                  </span>
                  <span>•</span>
                  <span>{currentJob.totalExpenses} gastos</span>
                  <span>•</span>
                  {currentJob.autoSave && (
                    <span className="flex items-center space-x-1 text-primary-green">
                      <Save className="w-3 h-3" />
                      <span>Auto-guardado</span>
                    </span>
                  )}
                  <span>•</span>
                  {currentJob.emailNotifications ? (
                    <span className="flex items-center space-x-1 text-blue-400">
                      <Mail className="w-3 h-3" />
                      <span>Email</span>
                    </span>
                  ) : (
                    <span className="text-gray-500">Sin email</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleCancelJob(currentJob.jobId)}
                className="px-3 py-1 text-error-red hover:text-error-red-light transition-colors text-sm rounded-lg hover:bg-error-red/10 flex items-center space-x-1"
              >
                <X className="w-3 h-3" />
                <span>Cancelar</span>
              </button>
            </div>

            {/* Progreso */}
            {currentJob.progress && (
              <BatchProgressBar
                batchProgress={{
                  totalBatches: currentJob.progress.totalBatches || 1,
                  completedBatches: currentJob.progress.currentBatch || 0,
                  currentBatch: currentJob.progress.currentBatch || 0,
                  estimatedTimeRemaining:
                    currentJob.estimatedTimeRemaining || 0,
                  status:
                    currentJob.status === "processing"
                      ? "processing"
                      : "pending",
                  progressPercentage:
                    currentJob.progress.progressPercentage || 0,
                  error: currentJob.error,
                }}
                jobInfo={{
                  jobId: currentJob.jobId,
                  processingMethod: "persistent",
                  batchSize: 25,
                }}
                className="mb-4"
              />
            )}

            {/* Estado y tiempo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Estado:</span>
                <span
                  className={`ml-2 font-medium ${getStatusColor(currentJob.status)}`}
                >
                  {getStatusIcon(currentJob.status)}{" "}
                  {currentJob.status.toUpperCase()}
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
              {currentJob.estimatedTimeRemaining && (
                <div>
                  <span className="text-gray-400">
                    Tiempo estimado restante:
                  </span>
                  <span className="ml-2 text-yellow-400 font-medium">
                    {formatDuration(currentJob.estimatedTimeRemaining)}
                  </span>
                </div>
              )}
            </div>

            {/* Información adicional durante procesamiento */}
            {currentJob.status === "processing" && (
              <div className="mt-4 p-3 bg-lime-950 border border-lime-800 rounded-lg">
                <p className="text-sm text-lime-200">
                  💡{" "}
                  <strong>
                    Tu análisis se está procesando completamente en background.
                  </strong>
                  {currentJob.emailNotifications && (
                    <>
                      {" "}
                      Puedes cerrar esta página, cambiar de ruta, o incluso
                      desloguearte. Recibirás un email cuando esté listo.
                    </>
                  )}
                  {currentJob.autoSave && (
                    <> El resultado se guardará automáticamente en tu cuenta.</>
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
                  ✅ Análisis Persistente Completado
                  {currentJob?.savedAnalysisId && (
                    <span className="ml-2 text-sm bg-green-800 text-green-200 px-2 py-1 rounded">
                      💾 Auto-guardado
                    </span>
                  )}
                </h3>
                {currentJob && (
                  <p className="text-sm text-green-300 mt-1">
                    Procesado en{" "}
                    {currentJob.processingTime &&
                      formatDuration(currentJob.processingTime)}{" "}
                    • ID: {currentJob.jobId.substring(0, 8)}... •
                    {currentJob.savedAnalysisId &&
                      `Guardado: ${currentJob.savedAnalysisId.substring(0, 8)}...`}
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
              ❌ Error en el Análisis Persistente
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
              <h3 className="text-lg font-medium text-white">
                📚 Análisis Recientes
              </h3>
              <div className="text-sm text-gray-400">
                {jobStats.total} análisis • {jobStats.active} activos
              </div>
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
                        <span
                          className={`text-sm font-medium ${getStatusColor(job.status)}`}
                        >
                          {getStatusIcon(job.status)} {job.status.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">
                          {job.jobType === "activities"
                            ? "Por Actividades"
                            : "Estándar"}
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
                        <span className="text-xs bg-purple-800 text-purple-200 px-2 py-1 rounded">
                          Persistente
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimestamp(job.timestamps.createdAt)} • ID:{" "}
                        {job.jobId.substring(0, 8)}...
                        {job.processingTime &&
                          ` • Duración: ${formatDuration(job.processingTime)}`}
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
        {!isAnalyzing &&
          !analysisResult &&
          !error &&
          userJobs.length === 0 &&
          !hasActiveJobs && (
            <div className="px-6 py-8 text-center">
              <div className="flex justify-center mb-4">
                <Bot className="w-16 h-16 text-primary-green" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">
                Análisis Persistente Listo
              </h3>
              <p className="text-sm text-gray-400 mb-4 max-w-md mx-auto">
                Configura tu análisis con procesamiento en background,
                auto-guardado y notificaciones por email. Tu análisis continuará
                aunque cierres la app.
              </p>
              <button
                onClick={() => setShowSettings(true)}
                className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-all duration-300 font-medium flex items-center space-x-2 mx-auto hover:shadow-lg hover:shadow-primary-green-glow"
                disabled={expenses.length === 0}
              >
                <Settings className="w-4 h-4" />
                <span>Configurar Análisis Persistente</span>
              </button>
            </div>
          )}
      </div>
    </div>
  );
};
