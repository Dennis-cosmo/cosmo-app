"use client";
import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "../../hooks/useTranslation";
import { getClientApiUrl } from "../../lib/api-urls";
import LogoPrincipal from "../logos/LogoPrincipal";
import IconPrincipal from "../logos/IconPrincipal";
import { FileText } from "lucide-react";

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

interface ToastMessage {
  type: "success" | "error" | "info";
  message: string;
  id: string;
}

export default function SustainabilityReportPage() {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Cargar reportes al iniciar
  useEffect(() => {
    if (session?.accessToken) {
      loadReports();
    }
  }, [session?.accessToken]);

  // Función para mostrar toast
  const showToast = (type: ToastMessage["type"], message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { type, message, id }]);

    // Auto-remover después de 5 segundos
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  };

  // Cargar lista de reportes
  const loadReports = async () => {
    try {
      setLoading(true);
      const apiUrl = getClientApiUrl();
      const response = await fetch(`${apiUrl}/reports`, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      setReports(data);
    } catch (error: any) {
      console.error("Error cargando reportes:", error);
      showToast("error", t("reports.page.toasts.load_error"));
    } finally {
      setLoading(false);
    }
  };

  // Generar nuevo reporte
  const generateNewReport = async () => {
    if (!session?.accessToken) return;

    setIsGenerating(true);
    try {
      const apiUrl = getClientApiUrl();
      const response = await fetch(
        `${apiUrl}/reports/sustainability/generate-and-download`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      // Crear blob del PDF y descargarlo
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cosmo_sustainability_report_${new Date().toISOString().split("T")[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast("success", t("reports.page.toasts.report_generated"));

      // Recargar lista de reportes
      await loadReports();
    } catch (error: any) {
      console.error("Error generando reporte:", error);
      showToast("error", t("reports.page.toasts.generate_error"));
    } finally {
      setIsGenerating(false);
    }
  };

  // Descargar reporte existente
  const downloadReport = async (reportId: string, reportName: string) => {
    if (!session?.accessToken) return;

    try {
      // Intentar obtener URL firmada de S3 primero
      try {
        const urlResponse = await fetch(
          `/api/reports/${reportId}/download-url`,
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (urlResponse.ok) {
          const { downloadUrl } = await urlResponse.json();

          // Descargar usando URL firmada
          const link = document.createElement("a");
          link.href = downloadUrl;
          link.download = `${reportName.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          showToast("success", t("reports.page.toasts.report_downloaded_s3"));
          return;
        }
      } catch (s3Error) {
        console.warn("Error descargando desde S3, intentando descarga directa");
      }

      // Fallback: descarga directa
      const response = await fetch(`/api/reports/${reportId}/download`, {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${reportName.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast("success", t("reports.page.toasts.report_downloaded"));
    } catch (error: any) {
      console.error("Error descargando reporte:", error);
      showToast("error", t("reports.page.toasts.download_error"));
    }
  };

  // Eliminar reporte
  const deleteReport = async (reportId: string, reportName: string) => {
    if (!session?.accessToken) return;

    if (!confirm(`${t("reports.page.delete_confirmation")} "${reportName}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      showToast("success", t("reports.page.toasts.report_deleted"));

      // Recargar lista de reportes
      await loadReports();
    } catch (error: any) {
      console.error("Error eliminando reporte:", error);
      showToast("error", t("reports.page.toasts.delete_error"));
    }
  };

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Obtener badge de score
  const getScoreBadge = (score: number) => {
    if (score >= 70)
      return {
        color: "bg-green-500",
        label: t("reports.page.score_badges.high"),
      };
    if (score >= 50)
      return {
        color: "bg-yellow-500",
        label: t("reports.page.score_badges.medium"),
      };
    return { color: "bg-red-500", label: t("reports.page.score_badges.low") };
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-white/10 bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <LogoPrincipal
                width={120}
                height={30}
                className="text-[#c5ff00] drop-shadow-[0_0_15px_rgba(197,255,0,0.5)]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">
              {t("reports.page.title")}
            </span>
          </div>
          <div className="flex gap-3">
            <a
              href="/dashboard"
              className="px-5 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all duration-200"
            >
              {t("reports.page.back_to_dashboard")}
            </a>
            <button
              onClick={generateNewReport}
              disabled={isGenerating}
              className={`px-5 py-2 rounded-md font-medium transition-all duration-200 shadow-sm hover:scale-105 ${
                isGenerating
                  ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                  : "bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white"
              }`}
            >
              {isGenerating
                ? t("reports.page.generating")
                : t("reports.page.generate_new_report")}
            </button>
          </div>
        </div>
      </header>

      {/* Toasts */}
      {toasts.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-6 py-3 rounded-lg shadow-lg animate-slideIn ${
                toast.type === "success"
                  ? "bg-green-600 text-white"
                  : toast.type === "error"
                    ? "bg-red-600 text-white"
                    : "bg-blue-600 text-white"
              }`}
            >
              {toast.message}
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-[#3E9D0A] mb-2">
              {reports.length}
            </div>
            <div className="text-sm text-gray-400">
              {t("reports.stats.total_reports")}
            </div>
          </div>
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-blue-400 mb-2">
              {reports.filter((r) => r.metadata?.uploadedToS3).length}
            </div>
            <div className="text-sm text-gray-400">
              {t("reports.stats.in_s3")}
            </div>
          </div>
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-yellow-400 mb-2">
              {reports.length > 0
                ? (
                    reports.reduce((sum, r) => sum + r.sustainabilityScore, 0) /
                    reports.length
                  ).toFixed(1)
                : "0"}
              %
            </div>
            <div className="text-sm text-gray-400">
              {t("reports.stats.average_score")}
            </div>
          </div>
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <div className="text-2xl font-bold text-purple-400 mb-2">
              €
              {reports
                .reduce((sum, r) => sum + (r.totalGreenExpenses || 0), 0)
                .toLocaleString("es-ES")}
            </div>
            <div className="text-sm text-gray-400">
              {t("reports.stats.green_expenses_total")}
            </div>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] rounded-lg border border-[#3E9D0A]/20 overflow-hidden">
          <div className="p-6 border-b border-gray-600">
            <h2 className="text-xl font-semibold text-white">
              {t("reports.page.reports_history")}
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              {t("reports.page.reports_history_subtitle")}
            </p>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#3E9D0A] mx-auto mb-4"></div>
              <p className="text-gray-400">
                {t("reports.page.loading_reports")}
              </p>
            </div>
          ) : reports.length === 0 ? (
            <div className="p-8 text-center">
              <div className="flex justify-center mb-4">
                <FileText className="w-16 h-16 text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                {t("reports.page.no_reports_yet")}
              </h3>
              <p className="text-gray-400 mb-6">
                {t("reports.page.generate_first_report")}
              </p>
              <button
                onClick={generateNewReport}
                disabled={isGenerating}
                className="px-6 py-3 bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white rounded-lg transition-colors duration-200"
              >
                {t("reports.page.generate_first_report_button")}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.report")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.score")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.green_expenses")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.storage")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.date")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("reports.page.table_headers.actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-600">
                  {reports.map((report) => {
                    const scoreBadge = getScoreBadge(
                      report.sustainabilityScore
                    );
                    return (
                      <tr
                        key={report.id}
                        className="hover:bg-gray-800/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium text-white">
                              {report.name}
                            </div>
                            <div className="text-sm text-gray-400">
                              {report.metadata?.totalActivities || 0}{" "}
                              actividades •{" "}
                              {report.metadata?.totalExpensesAnalyzed || 0}{" "}
                              gastos
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${scoreBadge.color} text-white mr-2`}
                            >
                              {scoreBadge.label}
                            </span>
                            <span className="text-sm text-white">
                              {report.sustainabilityScore.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-white">
                            €{report.totalGreenExpenses.toLocaleString("es-ES")}
                          </div>
                          <div className="text-xs text-gray-400">
                            de €
                            {(
                              report.totalGreenExpenses +
                              report.totalNonGreenExpenses
                            ).toLocaleString("es-ES")}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {report.metadata?.uploadedToS3 ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                <span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span>
                                {t("reports.page.storage_badges.aws_s3")}
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                                <span className="w-2 h-2 bg-gray-400 rounded-full mr-1"></span>
                                {t("reports.page.storage_badges.local")}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400">
                          {formatDate(report.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() =>
                                downloadReport(report.id, report.name)
                              }
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-[#3E9D0A] hover:bg-[#4BAE0C] transition-colors"
                            >
                              {t("reports.page.actions.download")}
                            </button>
                            <button
                              onClick={() =>
                                deleteReport(report.id, report.name)
                              }
                              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 transition-colors"
                            >
                              {t("reports.page.actions.delete")}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
