import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface Report {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
  reportType: string;
  sustainabilityScore: number;
  totalGreenExpenses: number;
  totalNonGreenExpenses: number;
  carbonFootprint?: number;
  createdAt: string;
  pdfUrl?: string;
  metadata?: {
    uploadedToS3?: boolean;
    totalActivities?: number;
    totalExpensesAnalyzed?: number;
    totalAmountAnalyzed?: number;
  };
}

export const useReports = () => {
  const { data: session } = useSession();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar reportes
  const loadReports = useCallback(async () => {
    if (!session?.accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/reports`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setReports(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar reportes");
      console.error("Error cargando reportes:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  // Generar nuevo reporte
  const generateReport = useCallback(async (): Promise<{
    success: boolean;
    data?: Blob;
    error?: string;
  }> => {
    if (!session?.accessToken) {
      return { success: false, error: "No hay sesión activa" };
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/reports/sustainability/generate-and-download`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const blob = await response.blob();

      // Recargar reportes después de generar
      await loadReports();

      return { success: true, data: blob };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || "Error al generar reporte",
      };
    }
  }, [session?.accessToken, loadReports]);

  // Descargar reporte
  const downloadReport = useCallback(
    async (
      reportId: string,
      reportName: string
    ): Promise<{ success: boolean; data?: Blob; error?: string }> => {
      if (!session?.accessToken) {
        return { success: false, error: "No hay sesión activa" };
      }

      try {
        // Intentar obtener URL firmada de S3 primero
        try {
          const urlResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/reports/${reportId}/download-url`,
            {
              headers: {
                Authorization: `Bearer ${session.accessToken}`,
              },
            }
          );

          if (urlResponse.ok) {
            const { downloadUrl } = await urlResponse.json();

            // Descargar usando URL firmada
            const pdfResponse = await fetch(downloadUrl);
            if (pdfResponse.ok) {
              const blob = await pdfResponse.blob();
              return { success: true, data: blob };
            }
          }
        } catch (s3Error) {
          console.warn(
            "Error descargando desde S3, intentando descarga directa"
          );
        }

        // Fallback: descarga directa
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reports/${reportId}/download`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const blob = await response.blob();
        return { success: true, data: blob };
      } catch (err: any) {
        return {
          success: false,
          error: err.message || "Error al descargar reporte",
        };
      }
    },
    [session?.accessToken]
  );

  // Eliminar reporte
  const deleteReport = useCallback(
    async (reportId: string): Promise<{ success: boolean; error?: string }> => {
      if (!session?.accessToken) {
        return { success: false, error: "No hay sesión activa" };
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/reports/${reportId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        // Recargar reportes después de eliminar
        await loadReports();

        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          error: err.message || "Error al eliminar reporte",
        };
      }
    },
    [session?.accessToken, loadReports]
  );

  // Estadísticas calculadas
  const stats = {
    totalReports: reports.length,
    reportsInS3: reports.filter((r) => r.metadata?.uploadedToS3).length,
    averageScore:
      reports.length > 0
        ? reports.reduce((sum, r) => sum + r.sustainabilityScore, 0) /
          reports.length
        : 0,
    totalGreenExpenses: reports.reduce(
      (sum, r) => sum + (r.totalGreenExpenses || 0),
      0
    ),
  };

  return {
    reports,
    loading,
    error,
    stats,
    loadReports,
    generateReport,
    downloadReport,
    deleteReport,
  };
};
