import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

// Interface para jobs persistidos localmente
interface PersistedJob {
  jobId: string;
  userId: string;
  status: "pending" | "processing" | "completed" | "failed";
  analysisType: "standard" | "activities";
  totalExpenses: number;
  autoSave: boolean;
  emailNotifications: boolean;
  createdAt: number;
  lastUpdated: number;
  estimatedDuration?: number;
  progressPercentage?: number;
  errorMessage?: string;
}

const STORAGE_KEY = "cosmo_active_jobs";
const JOB_EXPIRY_HOURS = 24;

export const useJobPersistence = () => {
  const { data: session } = useSession();
  const [activeJobs, setActiveJobs] = useState<PersistedJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Cargar jobs persistidos del localStorage
   */
  const loadPersistedJobs = useCallback(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setActiveJobs([]);
        setIsLoading(false);
        return;
      }

      const jobs: PersistedJob[] = JSON.parse(stored);
      const now = Date.now();
      const validJobs = jobs.filter(job => {
        // Filtrar jobs expirados (más de 24 horas)
        const isExpired = (now - job.createdAt) > (JOB_EXPIRY_HOURS * 60 * 60 * 1000);
        // Filtrar jobs que no pertenecen al usuario actual
        const belongsToUser = job.userId === session?.user?.id;
        // Mantener solo jobs activos o recién completados
        const isActive = ["pending", "processing"].includes(job.status) || 
                        (job.status === "completed" && (now - job.lastUpdated) < (60 * 60 * 1000)); // 1 hora para completados

        return !isExpired && belongsToUser && isActive;
      });

      setActiveJobs(validJobs);
      
      // Actualizar localStorage si se filtraron jobs
      if (validJobs.length !== jobs.length) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(validJobs));
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Error loading persisted jobs:", error);
      setActiveJobs([]);
      setIsLoading(false);
    }
  }, [session?.user?.id]);

  /**
   * Persistir un nuevo job
   */
  const persistJob = useCallback((job: Omit<PersistedJob, "userId" | "createdAt" | "lastUpdated">) => {
    if (!session?.user?.id) return;

    const persistedJob: PersistedJob = {
      ...job,
      userId: session.user.id,
      createdAt: Date.now(),
      lastUpdated: Date.now(),
    };

    setActiveJobs(prev => {
      // Verificar si ya existe este job
      const existingIndex = prev.findIndex(j => j.jobId === job.jobId);
      let updatedJobs;
      
      if (existingIndex >= 0) {
        // Actualizar job existente
        updatedJobs = [...prev];
        updatedJobs[existingIndex] = persistedJob;
      } else {
        // Agregar nuevo job
        updatedJobs = [...prev, persistedJob];
      }

      // Persistir en localStorage
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedJobs));
      return updatedJobs;
    });

    console.log("✅ Job persistido:", job.jobId);
  }, [session?.user?.id]);

  /**
   * Actualizar estado de un job persistido
   */
  const updatePersistedJob = useCallback((
    jobId: string, 
    updates: Partial<Pick<PersistedJob, "status" | "progressPercentage" | "errorMessage">>
  ) => {
    setActiveJobs(prev => {
      const updatedJobs = prev.map(job => 
        job.jobId === jobId 
          ? { ...job, ...updates, lastUpdated: Date.now() }
          : job
      );

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedJobs));
      return updatedJobs;
    });
  }, []);

  /**
   * Remover un job completado o fallido después de un tiempo
   */
  const removeJob = useCallback((jobId: string) => {
    setActiveJobs(prev => {
      const updatedJobs = prev.filter(job => job.jobId !== jobId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedJobs));
      return updatedJobs;
    });
    
    console.log("🗑️ Job removido:", jobId);
  }, []);

  /**
   * Obtener jobs activos (pending o processing)
   */
  const getActiveJobs = useCallback(() => {
    return activeJobs.filter(job => ["pending", "processing"].includes(job.status));
  }, [activeJobs]);

  /**
   * Verificar si el usuario tiene jobs activos
   */
  const hasActiveJobs = useCallback(() => {
    return getActiveJobs().length > 0;
  }, [getActiveJobs]);

  /**
   * Obtener el job más reciente
   */
  const getLatestJob = useCallback(() => {
    if (activeJobs.length === 0) return null;
    
    return activeJobs.reduce((latest, current) => 
      current.lastUpdated > latest.lastUpdated ? current : latest
    );
  }, [activeJobs]);

  /**
   * Limpiar jobs expirados
   */
  const cleanupExpiredJobs = useCallback(() => {
    const now = Date.now();
    const validJobs = activeJobs.filter(job => {
      const isExpired = (now - job.createdAt) > (JOB_EXPIRY_HOURS * 60 * 60 * 1000);
      return !isExpired;
    });

    if (validJobs.length !== activeJobs.length) {
      setActiveJobs(validJobs);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validJobs));
      console.log("🧹 Jobs expirados limpiados");
    }
  }, [activeJobs]);

  /**
   * Obtener estadísticas de jobs
   */
  const getJobStats = useCallback(() => {
    const active = getActiveJobs();
    const completed = activeJobs.filter(job => job.status === "completed");
    const failed = activeJobs.filter(job => job.status === "failed");

    return {
      total: activeJobs.length,
      active: active.length,
      completed: completed.length,
      failed: failed.length,
      hasActive: active.length > 0,
      latestJobId: getLatestJob()?.jobId || null,
    };
  }, [activeJobs, getActiveJobs, getLatestJob]);

  // Cargar jobs al montar y cuando cambie la sesión
  useEffect(() => {
    if (session?.user?.id) {
      loadPersistedJobs();
    }
  }, [loadPersistedJobs, session?.user?.id]);

  // Limpiar jobs expirados cada 5 minutos
  useEffect(() => {
    const interval = setInterval(cleanupExpiredJobs, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [cleanupExpiredJobs]);

  return {
    // Estado
    activeJobs,
    isLoading,

    // Acciones
    persistJob,
    updatePersistedJob,
    removeJob,
    loadPersistedJobs,
    cleanupExpiredJobs,

    // Utilidades
    getActiveJobs,
    hasActiveJobs,
    getLatestJob,
    getJobStats,
  };
};