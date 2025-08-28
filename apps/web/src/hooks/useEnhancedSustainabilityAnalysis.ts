import { useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useOrganizationTaxonomies } from "./useOrganizationTaxonomies";
import { useJobPersistence } from "./useJobPersistence";

// Interfaces para el análisis mejorado
export interface EnhancedJobStatus {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed" | "cancelled";
  metadata: {
    totalExpenses: number;
    analysisType: "standard" | "activities";
    estimatedDuration: number;
    priority: "normal" | "high";
    autoSave: boolean;
    emailNotifications: boolean;
  };
  timestamps: {
    createdAt: number;
    startedAt?: number;
    completedAt?: number;
    lastUpdated: number;
    currentTime: number;
  };
  result?: any;
  error?: string;
  progress?: any;
  savedAnalysisId?: string;
  elapsedTime?: number;
  totalProcessingTime?: number;
  progressPercentage?: number;
}

export interface EnhancedJobInfo {
  jobId: string;
  processingMethod: "batch" | "standard";
  estimatedBatches?: number;
  batchSize?: number;
  estimatedDuration?: number;
  autoSave: boolean;
  emailNotifications: boolean;
}

export interface UserJob {
  jobId: string;
  status: EnhancedJobStatus["status"];
  analysisType: "standard" | "activities";
  totalExpenses: number;
  autoSave: boolean;
  emailNotifications: boolean;
  savedAnalysisId?: string;
  timestamps: EnhancedJobStatus["timestamps"];
  progress?: any;
  error?: string;
  processingTime?: number;
}

export const useEnhancedSustainabilityAnalysis = () => {
  const { data: session } = useSession();
  const { getAllActivities, hasTaxonomies } = useOrganizationTaxonomies();
  const {
    activeJobs,
    persistJob,
    updatePersistedJob,
    removeJob,
    hasActiveJobs,
    getActiveJobs,
    getLatestJob,
    getJobStats,
    isLoading: isLoadingPersisted,
  } = useJobPersistence();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentJob, setCurrentJob] = useState<EnhancedJobStatus | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userJobs, setUserJobs] = useState<UserJob[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isRecoveringJob, setIsRecoveringJob] = useState(false);

  /**
   * Inicia un análisis mejorado con auto-guardado y notificaciones
   */
  const startEnhancedAnalysis = useCallback(
    async (
      expenses: any[],
      userContext: any,
      options: {
        analysisType?: "standard" | "activities";
        autoSave?: boolean;
        emailNotifications?: boolean;
      } = {}
    ): Promise<EnhancedJobInfo | null> => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return null;
      }

      // 🚨 VALIDACIÓN: Verificar si ya hay jobs activos
      if (hasActiveJobs()) {
        const activeJobsList = getActiveJobs();
        const activeJobTypes = activeJobsList
          .map((job) => job.analysisType)
          .join(", ");
        setError(
          `Ya tienes un análisis en progreso (${activeJobTypes}). Espera a que termine o cancélalo antes de iniciar uno nuevo.`
        );
        return null;
      }

      // Verificar si hay taxonomías configuradas para análisis por actividades
      if (options.analysisType === "activities" && !hasTaxonomies()) {
        setError(
          "No hay taxonomías configuradas para la organización. Configure las taxonomías en su perfil primero."
        );
        return null;
      }

      setIsAnalyzing(true);
      setError(null);
      setCurrentJob(null);
      setAnalysisResult(null);

      try {
        console.log("🚀 Iniciando análisis mejorado...", {
          expensesCount: expenses.length,
          analysisType: options.analysisType || "standard",
          autoSave: options.autoSave !== false,
          emailNotifications: options.emailNotifications !== false,
        });

        // Actualizar contexto del usuario con actividades de la organización si es necesario
        const updatedUserContext =
          options.analysisType === "activities"
            ? {
                ...userContext,
                euTaxonomyActivities: getAllActivities(),
              }
            : userContext;

        // Iniciar análisis mejorado
        const response = await fetch(
          `/api/ai/analyze-sustainability-enhanced`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
            body: JSON.stringify({
              expenses,
              userContext: updatedUserContext,
              analysisType: options.analysisType || "standard",
              autoSave: options.autoSave !== false, // Por defecto true
              emailNotifications: options.emailNotifications !== false, // Por defecto true
              options: {
                maxTokens: 4000,
                temperature: 0.2,
              },
            }),
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.message || "Error al iniciar análisis mejorado"
          );
        }

        const jobInfo: EnhancedJobInfo = await response.json();
        console.log("📋 Job mejorado creado:", jobInfo);

        // 💾 PERSISTIR JOB: Guardar en localStorage para recuperación
        persistJob({
          jobId: jobInfo.jobId,
          status: "pending",
          analysisType: options.analysisType || "standard",
          totalExpenses: expenses.length,
          autoSave: jobInfo.autoSave,
          emailNotifications: jobInfo.emailNotifications,
          estimatedDuration: jobInfo.estimatedDuration,
        });

        // Iniciar polling para seguimiento del job
        startJobPolling(jobInfo.jobId);

        return jobInfo;
      } catch (err: any) {
        console.error("❌ Error en análisis mejorado:", err);
        setError(err.message);
        setIsAnalyzing(false);
        return null;
      }
    },
    [session?.accessToken, hasTaxonomies, getAllActivities]
  );

  /**
   * Inicia el polling para seguir el estado del job
   */
  const startJobPolling = useCallback((jobId: string) => {
    const pollInterval = 2000; // 2 segundos
    const maxPollingTime = 10 * 60 * 1000; // 10 minutos máximo
    const startTime = Date.now();

    const poll = async () => {
      try {
        if (Date.now() - startTime > maxPollingTime) {
          console.log("⏰ Timeout de polling alcanzado");
          setError(
            "El análisis está tomando más tiempo del esperado. Recibirás un email cuando esté listo."
          );
          setIsAnalyzing(false);
          return;
        }

        const status = await getJobStatus(jobId);
        if (!status) {
          console.log("❌ Job no encontrado en polling");
          setError("Job no encontrado");
          setIsAnalyzing(false);
          return;
        }

        setCurrentJob(status);

        // 🔄 ACTUALIZAR PERSISTENCIA: Actualizar estado en localStorage
        updatePersistedJob(jobId, {
          status: status.status as any,
          progressPercentage: status.progressPercentage,
          errorMessage: status.error,
        });

        if (status.status === "completed") {
          console.log("✅ Análisis completado:", status);
          setAnalysisResult(status.result);
          setIsAnalyzing(false);

          // Mostrar notificación de éxito
          if (status.metadata.autoSave && status.savedAnalysisId) {
            console.log(`💾 Análisis auto-guardado: ${status.savedAnalysisId}`);
          }
          if (status.metadata.emailNotifications) {
            console.log("📧 Se enviará notificación por email");
          }

          // Remover job de persistencia después de 1 hora (se mantiene en estado para mostrar)
          setTimeout(() => removeJob(jobId), 60 * 60 * 1000);

          return;
        }

        if (status.status === "failed") {
          console.error("❌ Análisis fallido:", status.error);
          setError(status.error || "Error en el análisis");
          setIsAnalyzing(false);

          // Mantener job fallido por 1 hora para debugging
          setTimeout(() => removeJob(jobId), 60 * 60 * 1000);

          return;
        }

        // Continuar polling si el job está en progreso
        if (status.status === "processing" || status.status === "pending") {
          setTimeout(poll, pollInterval);
        }
      } catch (err: any) {
        console.error("❌ Error en polling:", err);
        // Continuar intentando por si es un error temporal
        setTimeout(poll, pollInterval * 2); // Aumentar intervalo en caso de error
      }
    };

    // Iniciar polling
    poll();
  }, []);

  /**
   * Obtiene el estado detallado de un job
   */
  const getJobStatus = useCallback(
    async (jobId: string): Promise<EnhancedJobStatus | null> => {
      if (!session?.accessToken) {
        return null;
      }

      try {
        const response = await fetch(
          `/api/ai/enhanced-job-status?jobId=${jobId}`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          console.error(
            "Error obteniendo estado del job:",
            response.statusText
          );
          return null;
        }

        const status = await response.json();

        if (status.status === "not_found" || status.status === "forbidden") {
          return null;
        }

        return status;
      } catch (err: any) {
        console.error("Error obteniendo estado del job:", err);
        return null;
      }
    },
    [session?.accessToken]
  );

  /**
   * Carga los jobs del usuario
   */
  const loadUserJobs = useCallback(
    async (limit: number = 10): Promise<void> => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return;
      }

      setIsLoadingJobs(true);
      setError(null);

      try {
        console.log("📚 Cargando jobs del usuario...");

        const response = await fetch(`/api/ai/user-jobs?limit=${limit}`, {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Error al cargar jobs");
        }

        const data = await response.json();
        console.log("📊 Jobs cargados:", data.jobs.length);

        setUserJobs(data.jobs);
        setIsLoadingJobs(false);
      } catch (err: any) {
        console.error("❌ Error cargando jobs:", err);
        setError(err.message);
        setIsLoadingJobs(false);
      }
    },
    [session?.accessToken]
  );

  /**
   * Recupera un análisis completado por jobId
   */
  const recoverAnalysis = useCallback(
    async (jobId: string): Promise<boolean> => {
      const status = await getJobStatus(jobId);

      if (status && status.status === "completed" && status.result) {
        setAnalysisResult(status.result);
        setCurrentJob(status);
        console.log(`🔄 Análisis recuperado: ${jobId}`);
        return true;
      }

      return false;
    },
    [getJobStatus]
  );

  /**
   * Auto-recovery: Recupera jobs activos al entrar a la página
   */
  const autoRecoverActiveJobs = useCallback(async () => {
    if (!session?.accessToken || isLoadingPersisted) return;

    const activeJobsList = getActiveJobs();
    if (activeJobsList.length === 0) return;

    setIsRecoveringJob(true);
    console.log(
      "🔄 Auto-recovery: Recuperando jobs activos...",
      activeJobsList
    );

    try {
      // Verificar el estado actual de cada job activo
      for (const persistedJob of activeJobsList) {
        const currentStatus = await getJobStatus(persistedJob.jobId);

        if (currentStatus) {
          // Actualizar persistencia con estado actual
          updatePersistedJob(persistedJob.jobId, {
            status: currentStatus.status as any,
            progressPercentage: currentStatus.progressPercentage,
            errorMessage: currentStatus.error,
          });

          // Si está completado, recuperar resultado
          if (currentStatus.status === "completed" && currentStatus.result) {
            setAnalysisResult(currentStatus.result);
            setCurrentJob(currentStatus);
            console.log(
              `✅ Auto-recovery: Análisis recuperado ${persistedJob.jobId}`
            );
          }
          // Si está en progreso, continuar con polling
          else if (
            currentStatus.status === "processing" ||
            currentStatus.status === "pending"
          ) {
            setCurrentJob(currentStatus);
            setIsAnalyzing(true);
            startJobPolling(persistedJob.jobId);
            console.log(
              `🔄 Auto-recovery: Continuando polling ${persistedJob.jobId}`
            );
          }
          // Si falló, mostrar error
          else if (currentStatus.status === "failed") {
            setError(currentStatus.error || "Error en análisis recuperado");
            removeJob(persistedJob.jobId);
          }
        } else {
          // Job no encontrado en servidor, probablemente expiró
          console.log(
            `❌ Auto-recovery: Job no encontrado ${persistedJob.jobId}`
          );
          removeJob(persistedJob.jobId);
        }
      }
    } catch (err: any) {
      console.error("❌ Error en auto-recovery:", err);
    } finally {
      setIsRecoveringJob(false);
    }
  }, [
    session?.accessToken,
    isLoadingPersisted,
    getActiveJobs,
    getJobStatus,
    updatePersistedJob,
    removeJob,
    startJobPolling,
  ]);

  /**
   * Cancela el polling actual y remueve job de persistencia
   */
  const cancelCurrentAnalysis = useCallback(() => {
    if (currentJob) {
      removeJob(currentJob.jobId);
    }
    setIsAnalyzing(false);
    setCurrentJob(null);
    setError(null);
    console.log("🛑 Análisis cancelado por el usuario");
  }, [currentJob, removeJob]);

  /**
   * Limpia el estado
   */
  const clearState = useCallback(() => {
    setAnalysisResult(null);
    setError(null);
    setCurrentJob(null);
    setUserJobs([]);
  }, []);

  /**
   * Calcula estadísticas de los jobs del usuario
   */
  const getJobsStatistics = useCallback(() => {
    if (userJobs.length === 0) {
      return null;
    }

    const stats = {
      total: userJobs.length,
      completed: userJobs.filter((job) => job.status === "completed").length,
      failed: userJobs.filter((job) => job.status === "failed").length,
      processing: userJobs.filter((job) => job.status === "processing").length,
      autoSaved: userJobs.filter((job) => job.autoSave && job.savedAnalysisId)
        .length,
      withEmailNotifications: userJobs.filter((job) => job.emailNotifications)
        .length,
      totalExpenses: userJobs.reduce((sum, job) => sum + job.totalExpenses, 0),
      averageProcessingTime: userJobs
        .filter((job) => job.processingTime)
        .reduce(
          (sum, job, _, arr) => sum + (job.processingTime || 0) / arr.length,
          0
        ),
    };

    return stats;
  }, [userJobs]);

  // 🔄 AUTO-RECOVERY: Ejecutar al cargar el hook
  useEffect(() => {
    autoRecoverActiveJobs();
  }, [autoRecoverActiveJobs]);

  return {
    // Estado
    isAnalyzing,
    currentJob,
    analysisResult,
    error,
    userJobs,
    isLoadingJobs,
    isRecoveringJob,

    // Estado de persistencia
    activeJobs,
    hasActiveJobs: hasActiveJobs(),
    jobStats: getJobStats(),

    // Acciones principales
    startEnhancedAnalysis,
    getJobStatus,
    loadUserJobs,
    recoverAnalysis,
    cancelCurrentAnalysis,
    clearState,
    autoRecoverActiveJobs,

    // Utilidades
    getJobsStatistics,
    clearError: () => setError(null),
    clearResult: () => setAnalysisResult(null),
  };
};
