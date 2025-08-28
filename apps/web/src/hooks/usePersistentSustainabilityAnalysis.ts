import { useState, useCallback, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useOrganizationTaxonomies } from "./useOrganizationTaxonomies";

// Interfaces para el análisis persistente
export interface PersistentJob {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed" | "cancelled";
  jobType: "standard" | "activities";
  totalExpenses: number;
  autoSave: boolean;
  emailNotifications: boolean;
  priority: "low" | "normal" | "high";
  progress: {
    currentBatch: number;
    totalBatches: number;
    progressPercentage: number;
  };
  timestamps: {
    createdAt: number;
    startedAt: number | null;
    completedAt: number | null;
    updatedAt: number;
    currentTime: number;
  };
  result?: any;
  error?: string;
  metadata: any;
  savedAnalysisId?: string;
  notificationSent: boolean;
  processingTime?: number;
  elapsedTime?: number;
  isActive: boolean;
  isPersistent: true;
  estimatedTimeRemaining?: number;
}

export interface CreateAnalysisOptions {
  analysisType?: "standard" | "activities";
  autoSave?: boolean;
  emailNotifications?: boolean;
}

export const usePersistentSustainabilityAnalysis = () => {
  const { data: session } = useSession();
  const { getAllActivities, hasTaxonomies } = useOrganizationTaxonomies();

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentJob, setCurrentJob] = useState<PersistentJob | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userJobs, setUserJobs] = useState<PersistentJob[]>([]);
  const [activeJobs, setActiveJobs] = useState<PersistentJob[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isRecoveringJobs, setIsRecoveringJobs] = useState(false);

  // Refs para manejar polling y cleanup
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isComponentMountedRef = useRef(true);

  // Verificar si hay jobs activos
  const hasActiveJobs = useCallback(() => {
    return activeJobs.length > 0;
  }, [activeJobs]);

  /**
   * Inicia un análisis persistente
   */
  const startPersistentAnalysis = useCallback(
    async (
      expenses: any[],
      userContext: any,
      options: CreateAnalysisOptions = {}
    ): Promise<{ jobId: string; isPersistent: true } | null> => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return null;
      }

      // Validar si ya hay jobs activos
      if (hasActiveJobs()) {
        const activeJobTypes = activeJobs.map((job) => job.jobType).join(", ");
        setError(
          `Ya tienes un análisis en progreso (${activeJobTypes}). Espera a que termine o cancélalo antes de iniciar uno nuevo.`
        );
        return null;
      }

      // Verificar taxonomías para análisis por actividades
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
        console.log("🚀 Iniciando análisis persistente...", {
          expensesCount: expenses.length,
          analysisType: options.analysisType || "standard",
          autoSave: options.autoSave !== false,
          emailNotifications: options.emailNotifications !== false,
        });

        // Actualizar contexto del usuario si es necesario
        const updatedUserContext =
          options.analysisType === "activities"
            ? {
                ...userContext,
                euTaxonomyActivities: getAllActivities(),
              }
            : userContext;

        // Llamar al nuevo endpoint persistente
        const response = await fetch(
          `/api/ai/analyze-sustainability-persistent`,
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
              autoSave: true, // Siempre habilitado
              emailNotifications: options.emailNotifications !== false,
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
            errorData.message || "Error al iniciar análisis persistente"
          );
        }

        const jobInfo = await response.json();
        console.log("📋 Job persistente creado:", jobInfo);

        // Crear job optimista inmediato para UI reactiva
        const optimisticJob: PersistentJob = {
          jobId: jobInfo.jobId,
          status: "pending",
          jobType: options.analysisType || "standard",
          totalExpenses: expenses.length,
          progress: {
            currentBatch: 0,
            totalBatches: Math.ceil(expenses.length / 25),
            progressPercentage: 0,
          },
          autoSave: options.autoSave || false,
          emailNotifications: options.emailNotifications || false,
          timestamps: {
            createdAt: Date.now(),
            startedAt: 0,
            completedAt: 0,
          },
          elapsedTime: 0,
          estimatedTimeRemaining: 0,
        };

        // Agregar inmediatamente a activeJobs para UI reactiva
        setActiveJobs((prev) => [optimisticJob, ...prev]);
        setCurrentJob(optimisticJob);

        // Iniciar polling del job
        startJobPolling(jobInfo.jobId);

        return {
          jobId: jobInfo.jobId,
          isPersistent: true as const,
        };
      } catch (err: any) {
        console.error("❌ Error en análisis persistente:", err);
        setError(err.message);
        setIsAnalyzing(false);
        return null;
      }
    },
    [
      session?.accessToken,
      hasActiveJobs,
      activeJobs,
      hasTaxonomies,
      getAllActivities,
    ]
  );

  /**
   * Inicia el polling del job persistente
   */
  const startJobPolling = useCallback((jobId: string) => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    const pollInterval = 5000; // 5 segundos para evitar loops infinitos
    let consecutiveErrors = 0;
    const maxConsecutiveErrors = 3;

    const poll = async () => {
      if (!isComponentMountedRef.current) {
        return;
      }

      try {
        const jobStatus = await getJobStatus(jobId);

        if (!jobStatus) {
          consecutiveErrors++;
          if (consecutiveErrors >= maxConsecutiveErrors) {
            console.log("❌ Job no encontrado después de múltiples intentos");
            setError("Job no encontrado o expirado");
            setIsAnalyzing(false);
            stopPolling();
          }
          return;
        }

        consecutiveErrors = 0; // Reset error counter
        setCurrentJob(jobStatus);

        if (jobStatus.status === "completed") {
          console.log("✅ Análisis persistente completado:", jobStatus);

          // Marcar como análisis completado (no recuperado) para mostrar notificación
          const completedResult = {
            ...jobStatus.result,
            type: "completed",
          };
          setAnalysisResult(completedResult);
          setIsAnalyzing(false);

          // Mostrar notificaciones de éxito
          if (jobStatus.autoSave && jobStatus.savedAnalysisId) {
            console.log(
              `💾 Análisis auto-guardado: ${jobStatus.savedAnalysisId}`
            );
          }
          if (jobStatus.emailNotifications) {
            console.log("📧 Notificación por email enviada");
          }

          stopPolling();
          // Refrescar lista de jobs activos
          loadActiveJobs();
          return;
        }

        if (jobStatus.status === "failed") {
          console.error("❌ Análisis persistente fallido:", jobStatus.error);
          setError(jobStatus.error || "Error en el análisis");
          setIsAnalyzing(false);
          stopPolling();
          loadActiveJobs();
          return;
        }

        if (jobStatus.status === "cancelled") {
          console.log("🛑 Análisis cancelado");
          setError("Análisis cancelado");
          setIsAnalyzing(false);
          stopPolling();
          loadActiveJobs();
          return;
        }

        // Continuar polling si está en progreso
        if (["processing", "pending"].includes(jobStatus.status)) {
          // El polling continuará automáticamente
        }
      } catch (err: any) {
        consecutiveErrors++;
        console.error("❌ Error en polling:", err);

        if (consecutiveErrors >= maxConsecutiveErrors) {
          setError("Error de conexión durante el seguimiento del análisis");
          setIsAnalyzing(false);
          stopPolling();
        }
      }
    };

    // Ejecutar inmediatamente y luego cada intervalo
    poll();
    pollingIntervalRef.current = setInterval(poll, pollInterval);
  }, []);

  /**
   * Detiene el polling
   */
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  /**
   * Obtiene el estado de un job específico
   */
  const getJobStatus = useCallback(
    async (jobId: string): Promise<PersistentJob | null> => {
      if (!session?.accessToken) {
        return null;
      }

      try {
        const response = await fetch(
          `/api/ai/persistent-job-status?jobId=${jobId}`,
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

        return status as PersistentJob;
      } catch (err: any) {
        console.error("Error obteniendo estado del job:", err);
        return null;
      }
    },
    [session?.accessToken]
  );

  /**
   * Carga jobs activos del usuario para auto-recovery
   */
  const loadActiveJobs = useCallback(async (): Promise<void> => {
    if (!session?.accessToken) {
      return;
    }

    try {
      const response = await fetch(`/api/ai/active-jobs`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        console.error("Error cargando jobs activos:", response.statusText);
        return;
      }

      const data = await response.json();
      setActiveJobs(data.activeJobs || []);

      console.log("📊 Jobs activos cargados:", data.activeJobs?.length || 0);
    } catch (err: any) {
      console.error("❌ Error cargando jobs activos:", err);
    }
  }, [session?.accessToken]);

  /**
   * Carga historial de jobs del usuario
   */
  const loadUserJobs = useCallback(
    async (limit: number = 10, offset: number = 0): Promise<void> => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return;
      }

      setIsLoadingJobs(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/ai/persistent-user-jobs?limit=${limit}&offset=${offset}`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Error al cargar jobs");
        }

        const data = await response.json();
        console.log("📚 Jobs del usuario cargados:", data.jobs.length);

        setUserJobs(data.jobs);
        setIsLoadingJobs(false);
      } catch (err: any) {
        console.error("❌ Error cargando jobs del usuario:", err);
        setError(err.message);
        setIsLoadingJobs(false);
      }
    },
    [session?.accessToken]
  );

  /**
   * Cancela un job activo
   */
  const cancelJob = useCallback(
    async (jobId: string): Promise<boolean> => {
      if (!session?.accessToken) {
        setError("No hay sesión activa");
        return false;
      }

      try {
        const response = await fetch(`/api/ai/cancel-persistent-job`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({ jobId }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Error al cancelar job");
        }

        const result = await response.json();

        if (result.success) {
          console.log("🛑 Job cancelado exitosamente:", jobId);

          // Actualizar estado local
          if (currentJob?.jobId === jobId) {
            setCurrentJob(null);
            setIsAnalyzing(false);
            stopPolling();
          }

          // Refrescar jobs activos
          loadActiveJobs();

          return true;
        } else {
          setError(result.message);
          return false;
        }
      } catch (err: any) {
        console.error("❌ Error cancelando job:", err);
        setError(err.message);
        return false;
      }
    },
    [session?.accessToken, currentJob, stopPolling, loadActiveJobs]
  );

  /**
   * Auto-recovery: Recupera jobs activos al cargar el hook
   */
  const autoRecoverActiveJobs = useCallback(async () => {
    if (!session?.accessToken || isRecoveringJobs) return;

    setIsRecoveringJobs(true);
    console.log("🔄 Auto-recovery: Recuperando jobs activos...");

    try {
      const response = await fetch(`/api/ai/active-jobs`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        console.error("Error cargando jobs activos:", response.statusText);
        return;
      }

      const data = await response.json();
      const loadedActiveJobs = data.activeJobs || [];
      setActiveJobs(loadedActiveJobs);

      // Si hay jobs activos, recuperar el más reciente que esté en progreso
      const processingJobs = loadedActiveJobs.filter((job: PersistentJob) =>
        ["pending", "processing"].includes(job.status)
      );

      if (processingJobs.length > 0) {
        const latestJob = processingJobs.reduce(
          (latest: PersistentJob, current: PersistentJob) =>
            current.timestamps.updatedAt > latest.timestamps.updatedAt
              ? current
              : latest
        );

        console.log(`🔄 Auto-recovery: Recuperando job ${latestJob.jobId}`);

        setCurrentJob(latestJob);
        setIsAnalyzing(true);

        // Iniciar polling para el job recuperado
        startJobPolling(latestJob.jobId);
      }
    } catch (err: any) {
      console.error("❌ Error en auto-recovery:", err);
    } finally {
      setIsRecoveringJobs(false);
    }
  }, [session?.accessToken, isRecoveringJobs, startJobPolling]);

  /**
   * Recupera un análisis completado por jobId
   */
  const recoverAnalysis = useCallback(
    async (jobId: string): Promise<boolean> => {
      const status = await getJobStatus(jobId);

      if (status && status.status === "completed" && status.result) {
        // Marcar como recuperado para evitar toasts múltiples
        const recoveredResult = {
          ...status.result,
          type: "recovery",
        };
        setAnalysisResult(recoveredResult);
        setCurrentJob(status);
        console.log(`🔄 Análisis recuperado: ${jobId}`);
        return true;
      }

      return false;
    },
    [getJobStatus]
  );

  /**
   * Limpia el estado de error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Limpia el resultado del análisis
   */
  const clearResult = useCallback(() => {
    setAnalysisResult(null);
  }, []);

  /**
   * Limpia todo el estado
   */
  const clearState = useCallback(() => {
    setAnalysisResult(null);
    setError(null);
    setCurrentJob(null);
    setUserJobs([]);
    setActiveJobs([]);
    stopPolling();
  }, [stopPolling]);

  // Cleanup al desmontar el componente
  useEffect(() => {
    return () => {
      isComponentMountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  // DESACTIVADO TEMPORALMENTE PARA PRESENTACIÓN
  // Auto-recovery al cargar - solo una vez cuando hay sesión
  // useEffect(() => {
  //   if (session?.accessToken && !isRecoveringJobs) {
  //     const timeoutId = setTimeout(() => {
  //       autoRecoverActiveJobs();
  //     }, 1000);

  //     return () => clearTimeout(timeoutId);
  //   }
  // }, [session?.accessToken]); // Solo depende de session, no de autoRecoverActiveJobs

  // DESACTIVADO TEMPORALMENTE PARA PRESENTACIÓN
  // Recargar jobs activos cada 30 segundos como backup
  // useEffect(() => {
  //   if (!session?.accessToken) return;

  //   const backupInterval = setInterval(() => {
  //     if (!isRecoveringJobs && isComponentMountedRef.current && !isAnalyzing) {
  //       loadActiveJobs();
  //     }
  //   }, 30000); // 30 segundos - reducido polling para evitar loops

  //   return () => clearInterval(backupInterval);
  // }, [session?.accessToken, isRecoveringJobs, isAnalyzing]); // Removido loadActiveJobs de dependencias

  return {
    // Estado principal
    isAnalyzing,
    currentJob,
    analysisResult,
    error,
    userJobs,
    activeJobs,
    isLoadingJobs,
    isRecoveringJobs,

    // Estado computado
    hasActiveJobs: hasActiveJobs(),
    jobStats: {
      active: activeJobs.length,
      total: userJobs.length,
      hasActive: activeJobs.length > 0,
    },

    // Acciones principales
    startPersistentAnalysis,
    cancelJob,
    loadUserJobs,
    loadActiveJobs,
    recoverAnalysis,
    autoRecoverActiveJobs,

    // Utilidades
    clearError,
    clearResult,
    clearState,
    getJobStatus,
    stopPolling,
  };
};
