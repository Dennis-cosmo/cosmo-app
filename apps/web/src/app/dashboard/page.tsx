"use client";
import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

// Nuevos imports para análisis de sostenibilidad
import { useSustainabilityAnalysisByActivities } from "../../hooks/useSustainabilityAnalysisByActivities";
import { AnalysisStatsCard } from "../../components/sustainability/AnalysisStatsCard";
import { SavedAnalysesList } from "../../components/sustainability/SavedAnalysesList";
import { CompanyProfileVisibilityButton } from "../../components/sustainability/CompanyProfileVisibilityButton";
import LogoPrincipal from "../../components/logos/LogoPrincipal";
import IconPrincipal from "../../components/logos/IconPrincipal";
import { Button } from "../../components/ui/Button";

// Datos estáticos para gráficos
const pieData = [
  { name: "Scope 1", value: 30 },
  { name: "Scope 2", value: 20 },
  { name: "Scope 3", value: 50 },
];
const pieColors = ["#00FF9D", "#A3E635", "#6EE7B7"];

const barData = [
  { name: "Energy", Renewable: 60, NonRenewable: 40 },
  { name: "Water", Usage: 80 },
  { name: "Biodiversity", Impact: 30 },
];

export default function DashboardUpdated() {
  const { data: session } = useSession();
  const router = useRouter();
  const { profile, loading, error } = useUserProfile();
  const [companyInfo, setCompanyInfo] = useState({
    organizationName: "Cargando...",
    period: "Q1 2025",
    sustainabilityScore: "RATIO: 2:4",
  });
  const [analysisStats, setAnalysisStats] = useState<any>(null);
  const [realSustainabilityData, setRealSustainabilityData] =
    useState<any>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Hook para análisis de sostenibilidad
  const {
    savedAnalyses,
    isLoadingSaved,
    loadSavedAnalyses,
    loadLatestAnalysis,
    loadAnalysisStats,
  } = useSustainabilityAnalysisByActivities();

  useEffect(() => {
    if (profile) {
      setCompanyInfo({
        organizationName: profile.organizationName || "Tu Empresa",
        period: "Q1 2025",
        sustainabilityScore: "RATIO: 2:4",
      });
    }
  }, [profile]);

  // Cargar datos de análisis de sostenibilidad al iniciar
  useEffect(() => {
    if (session?.accessToken) {
      const loadSustainabilityData = async () => {
        try {
          // Cargar análisis guardados
          await loadSavedAnalyses(10);

          // Cargar estadísticas
          const stats = await loadAnalysisStats();
          if (stats) {
            setAnalysisStats(stats);

            // Actualizar sustainability score con datos reales solo si hay datos
            if (
              stats.averageSustainabilityScore !== undefined &&
              stats.totalAnalyses > 0
            ) {
              setCompanyInfo((prev) => ({
                ...prev,
                sustainabilityScore: `${stats.averageSustainabilityScore.toFixed(1)}% Sostenible`,
              }));
            }
          }

          // Cargar último análisis para datos del dashboard
          const latestAnalysis = await loadLatestAnalysis();
          if (latestAnalysis) {
            setRealSustainabilityData(latestAnalysis);
          }
        } catch (error) {
          console.error("Error cargando datos de sostenibilidad:", error);
        }
      };

      loadSustainabilityData();
    }
  }, [
    session?.accessToken,
    loadSavedAnalyses,
    loadAnalysisStats,
    loadLatestAnalysis,
  ]);

  // Función para generar reporte de sostenibilidad
  const generateSustainabilityReport = async () => {
    if (!session?.accessToken || !hasData) {
      console.error("No hay sesión activa o datos disponibles");
      return;
    }

    setIsGeneratingReport(true);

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

      console.log("✅ Reporte PDF descargado exitosamente");
    } catch (error) {
      console.error("❌ Error generando reporte:", error);
      // Aquí podrías mostrar un toast o notificación de error
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Verificar si tenemos datos para mostrar
  const hasData = analysisStats && analysisStats.totalAnalyses > 0;
  const hasRealData =
    realSustainabilityData && realSustainabilityData.activitiesResults;

  // Renderizar empty state si no hay datos
  const renderEmptyState = () => (
    <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-12 rounded-lg border border-[#3E9D0A]/20 text-center">
      <div className="mb-6">
        <div className="text-6xl mb-4">📊</div>
        <h3 className="text-2xl font-semibold text-white mb-2">
          ¡Bienvenido a tu Dashboard de Sostenibilidad!
        </h3>
        <p className="text-gray-400 text-lg mb-6">
          Para comenzar, sube tu primera planilla de gastos y realiza un
          análisis de sostenibilidad
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-[#2A2A2A] p-6 rounded-lg border border-gray-600">
          <div className="text-3xl mb-3">📋</div>
          <h4 className="text-lg font-medium text-white mb-2">
            1. Subir Gastos
          </h4>
          <p className="text-sm text-gray-400 mb-4">
            Sube un archivo CSV con tus gastos empresariales para analizar
          </p>
          <a
            href="/expenses"
            className="inline-block px-4 py-2 bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white rounded-lg transition-colors duration-200"
          >
            Ir a Gastos →
          </a>
        </div>

        <div className="bg-[#2A2A2A] p-6 rounded-lg border border-gray-600">
          <div className="text-3xl mb-3">🌱</div>
          <h4 className="text-lg font-medium text-white mb-2">
            2. Analizar Sostenibilidad
          </h4>
          <p className="text-sm text-gray-400 mb-4">
            Realiza análisis automáticos según la taxonomía verde de la UE
          </p>
          <button
            disabled
            className="inline-block px-4 py-2 bg-gray-600 text-gray-400 rounded-lg cursor-not-allowed"
          >
            Primero sube gastos
          </button>
        </div>
      </div>

      <div className="text-sm text-gray-500">
        💡 Una vez que realices tu primer análisis, aquí verás estadísticas
        detalladas y tarjetas de actividades
      </div>
    </div>
  );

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
              {companyInfo.organizationName}
            </span>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <a
              href="/integrations"
              className="px-5 py-2 rounded-md bg-brand-tertiary hover:bg-eco-green text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              Connect
            </a>
            <a
              href="/expenses"
              className="px-5 py-2 rounded-md bg-brand-tertiary hover:bg-eco-green text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              Upload Document
            </a>
            <button
              onClick={() => router.push("/company-profile")}
              className="px-5 py-2 rounded-md bg-lime-accent hover:bg-eco-green text-black font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              Company Profile
            </button>
            <button
              onClick={() => generateSustainabilityReport()}
              disabled={!hasData || isGeneratingReport}
              className={`px-5 py-2 rounded-md font-medium transition-all duration-200 shadow-sm hover:scale-105 ${
                hasData && !isGeneratingReport
                  ? "bg-eco-green hover:bg-lime-accent text-black"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
              }`}
            >
              {isGeneratingReport ? "Generando..." : "Generate Report"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Summary Section */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 animate-fadeIn">
          <div className="flex flex-col gap-2">
            <span className="uppercase text-white/60 text-xs tracking-widest">
              Sustainability Score
            </span>
            <span className="text-2xl font-bold text-eco-green animate-fadeIn">
              {companyInfo.sustainabilityScore}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="uppercase text-white/60 text-xs tracking-widest">
              Period
            </span>
            <span className="text-lg font-semibold text-white animate-fadeIn delay-200">
              {companyInfo.period}
            </span>
          </div>
        </div>

        {/* Sustainability Analysis Dashboard Section */}
        <div className="mb-16">
          <div className="bg-gradient-to-r from-eco-green to-lime-accent text-black text-center py-3.5 rounded-md mb-10 font-semibold text-lg border border-eco-green/20 transition-all duration-300 hover:shadow-md hover:scale-[1.01] cursor-pointer">
            Análisis de Sostenibilidad por Actividades
          </div>

          {/* Empty State o Contenido con datos */}
          {!hasData ? (
            renderEmptyState()
          ) : (
            <>
              {/* Stats Card */}
              <div className="mb-8">
                <AnalysisStatsCard
                  stats={analysisStats}
                  isLoading={!session?.accessToken || isLoadingSaved}
                />
              </div>

              {/* Company Profile Visibility Button */}
              <div className="mb-8 text-center">
                <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
                  <h3 className="text-xl font-semibold text-white mb-3">
                    Visibilidad para Inversionistas
                  </h3>
                  <p className="text-gray-400 text-sm mb-4">
                    Comparte tu perfil de sostenibilidad con bancos e
                    inversionistas interesados en empresas comprometidas con la
                    sostenibilidad
                  </p>
                  <CompanyProfileVisibilityButton
                    hasAnalysisData={hasData}
                    className="inline-flex"
                  />
                </div>
              </div>

              {/* Real Sustainability Data from Latest Analysis */}
              {hasRealData && (
                <div className="mb-8">
                  <div className="p-6 rounded-lg border border-[#3E9D0A]/20">
                    <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                      📊 Último Análisis Realizado
                      <span className="text-sm text-gray-400 ml-auto">
                        {new Date(
                          realSustainabilityData.summary?.analysisDate ||
                            Date.now()
                        ).toLocaleDateString("es-ES")}
                      </span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <div className=" p-4 rounded-lg border border-gray-600">
                        <div className="text-2xl font-bold text-blue-400 mb-1">
                          {realSustainabilityData.summary?.totalActivities || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Actividades Analizadas
                        </div>
                      </div>
                      <div className=" p-4 rounded-lg border border-gray-600">
                        <div className="text-2xl font-bold text-green-400 mb-1">
                          {realSustainabilityData.summary
                            ?.totalExpensesAnalyzed || 0}
                        </div>
                        <div className="text-sm text-gray-400">
                          Gastos Analizados
                        </div>
                      </div>
                      <div className=" p-4 rounded-lg border border-gray-600">
                        <div className="text-2xl font-bold text-[#3E9D0A] mb-1">
                          €
                          {(
                            realSustainabilityData.summary
                              ?.totalAmountAnalyzed || 0
                          ).toFixed(0)}
                        </div>
                        <div className="text-sm text-gray-400">
                          Importe Total
                        </div>
                      </div>
                      <div className=" p-4 rounded-lg border border-gray-600">
                        <div className="text-2xl font-bold text-yellow-400 mb-1">
                          {(
                            realSustainabilityData.summary
                              ?.overallSustainablePercentage || 0
                          ).toFixed(1)}
                          %
                        </div>
                        <div className="text-sm text-gray-400">
                          Sostenibilidad
                        </div>
                      </div>
                    </div>

                    {/* Activities Dashboard Cards */}
                    {realSustainabilityData.activitiesResults &&
                      realSustainabilityData.activitiesResults.length > 0 && (
                        <div className="space-y-6">
                          <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                            🎯 Actividades Económicas Analizadas
                            <span className="text-sm text-gray-400 font-normal">
                              ({realSustainabilityData.activitiesResults.length}{" "}
                              actividades)
                            </span>
                          </h4>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {realSustainabilityData.activitiesResults.map(
                              (activity: any, index: number) => (
                                <div
                                  key={index}
                                  className="bg-brand-tertiary/70 rounded-2xl p-6 border border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.05] hover:bg-brand-tertiary/90 hover:border-eco-green/30 hover:-translate-y-2 animate-fadeIn cursor-pointer group relative overflow-hidden"
                                  style={{ animationDelay: `${index * 100}ms` }}
                                  onClick={() => {
                                    // Usar el índice como ID de actividad para la navegación
                                    window.location.href = `/dashboard/activity/${index}`;
                                  }}
                                >
                                  {/* Efecto de brillo al hover */}
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-eco-green/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>

                                  {/* Indicador visual de que es clickeable */}
                                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <svg
                                      className="w-5 h-5 text-eco-green animate-pulse"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                                      />
                                    </svg>
                                  </div>
                                  {/* Header con nombre y score */}
                                  <div className="flex items-start justify-between mb-4 relative z-10">
                                    <div className="flex-1">
                                      <h5 className="font-semibold text-white text-lg leading-tight pr-4 group-hover:text-lime-accent transition-colors duration-300">
                                        {activity.activityName ||
                                          "Actividad sin nombre"}
                                      </h5>
                                      {activity.activityCode && (
                                        <span className="text-xs text-gray-400 mt-1 block group-hover:text-gray-300 transition-colors duration-300">
                                          Código: {activity.activityCode}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-col items-end">
                                      <div
                                        className={`text-2xl font-bold transition-all duration-300 group-hover:scale-110 ${
                                          (activity.sustainablePercentage ||
                                            0) >= 70
                                            ? "text-eco-green group-hover:text-lime-accent"
                                            : (activity.sustainablePercentage ||
                                                  0) >= 50
                                              ? "text-yellow-400 group-hover:text-yellow-300"
                                              : "text-red-400 group-hover:text-red-300"
                                        }`}
                                      >
                                        {(
                                          activity.sustainablePercentage || 0
                                        ).toFixed(1)}
                                        %
                                      </div>
                                      <span className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                                        Sostenibilidad
                                      </span>
                                    </div>
                                  </div>

                                  {/* Métricas principales */}
                                  <div className="grid grid-cols-3 gap-4 mb-4 relative z-10">
                                    <div className="text-center bg-black/20 rounded-lg py-3 group-hover:bg-black/40 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg">
                                      <div className="text-lg font-bold text-blue-400 group-hover:text-blue-300 transition-colors duration-300">
                                        €
                                        {((activity.opex || 0) / 1000).toFixed(
                                          0
                                        )}
                                        K
                                      </div>
                                      <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                                        OpEx
                                      </div>
                                    </div>
                                    <div className="text-center bg-black/20 rounded-lg py-3 group-hover:bg-black/40 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg">
                                      <div className="text-lg font-bold text-eco-green group-hover:text-lime-accent transition-colors duration-300">
                                        €
                                        {((activity.capex || 0) / 1000).toFixed(
                                          0
                                        )}
                                        K
                                      </div>
                                      <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                                        CapEx
                                      </div>
                                    </div>
                                    <div className="text-center bg-black/20 rounded-lg py-3 group-hover:bg-black/40 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg">
                                      <div className="text-lg font-bold text-purple-400 group-hover:text-purple-300 transition-colors duration-300">
                                        €
                                        {(
                                          (activity.turnover || 0) / 1000
                                        ).toFixed(0)}
                                        K
                                      </div>
                                      <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                                        Turnover
                                      </div>
                                    </div>
                                  </div>

                                  {/* Barras de sostenibilidad */}
                                  <div className="mb-4 relative z-10">
                                    <div className="flex justify-between text-xs text-gray-400 mb-1 group-hover:text-gray-300 transition-colors duration-300">
                                      <span>Distribución Sostenible</span>
                                      <span>
                                        €
                                        {(
                                          (activity.sustainableTotal || 0) /
                                          1000
                                        ).toFixed(0)}
                                        K / €
                                        {(
                                          ((activity.sustainableTotal || 0) +
                                            (activity.nonSustainableTotal ||
                                              0)) /
                                          1000
                                        ).toFixed(0)}
                                        K
                                      </span>
                                    </div>
                                    <div className="w-full bg-gray-700 rounded-full h-2 group-hover:bg-gray-600 transition-colors duration-300 group-hover:h-3">
                                      <div
                                        className="bg-gradient-to-r from-eco-green to-lime-accent h-2 rounded-full transition-all duration-500 group-hover:h-3 group-hover:shadow-[0_0_10px_rgba(165,206,58,0.6)]"
                                        style={{
                                          width: `${Math.min(activity.sustainablePercentage || 0, 100)}%`,
                                        }}
                                      ></div>
                                    </div>
                                  </div>

                                  {/* Indicadores DNSH */}
                                  {activity.dnshIndicators && (
                                    <div className="border-t border-gray-600 pt-5">
                                      <div className="text-sm text-gray-200 mb-4 flex items-center gap-2">
                                        🛡️{" "}
                                        <span className="font-medium">
                                          Indicadores DNSH
                                        </span>
                                        <span className="text-xs text-gray-400 ml-auto">
                                          (Do No Significant Harm)
                                        </span>
                                      </div>

                                      <div className="space-y-4">
                                        {/* Mitigación Climática */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              🌡️ Mitigación Climática
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .climateChangeMitigation ||
                                                  0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .climateChangeMitigation ||
                                                        0) >= 60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .climateChangeMitigation || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .climateChangeMitigation ||
                                                  0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .climateChangeMitigation ||
                                                        0) >= 60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.climateChangeMitigation || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>

                                        {/* Adaptación Climática */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              🌪️ Adaptación Climática
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .climateChangeAdaptation ||
                                                  0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .climateChangeAdaptation ||
                                                        0) >= 60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .climateChangeAdaptation || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .climateChangeAdaptation ||
                                                  0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .climateChangeAdaptation ||
                                                        0) >= 60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.climateChangeAdaptation || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>

                                        {/* Recursos Hídricos */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              💧 Recursos Hídricos
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .waterResources || 0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .waterResources || 0) >=
                                                      60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .waterResources || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .waterResources || 0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .waterResources || 0) >=
                                                      60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.waterResources || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>

                                        {/* Economía Circular */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              ♻️ Economía Circular
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .circularEconomy || 0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .circularEconomy ||
                                                        0) >= 60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .circularEconomy || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .circularEconomy || 0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .circularEconomy ||
                                                        0) >= 60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.circularEconomy || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>

                                        {/* Control de Contaminación */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              🏭 Control Contaminación
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .pollutionControl || 0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .pollutionControl ||
                                                        0) >= 60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .pollutionControl || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .pollutionControl || 0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .pollutionControl ||
                                                        0) >= 60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.pollutionControl || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>

                                        {/* Biodiversidad */}
                                        <div className="space-y-2">
                                          <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium text-gray-300 flex items-center gap-1">
                                              🌿 Biodiversidad
                                            </span>
                                            <span
                                              className={`text-xs font-bold ${
                                                (activity.dnshIndicators
                                                  .biodiversity || 0) >= 80
                                                  ? "text-eco-green"
                                                  : (activity.dnshIndicators
                                                        .biodiversity || 0) >=
                                                      60
                                                    ? "text-yellow-400"
                                                    : "text-red-400"
                                              }`}
                                            >
                                              {(
                                                activity.dnshIndicators
                                                  .biodiversity || 0
                                              ).toFixed(0)}
                                              %
                                            </span>
                                          </div>
                                          <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                              className={`h-2 rounded-full transition-all duration-700 ${
                                                (activity.dnshIndicators
                                                  .biodiversity || 0) >= 80
                                                  ? "bg-gradient-to-r from-eco-green to-lime-accent"
                                                  : (activity.dnshIndicators
                                                        .biodiversity || 0) >=
                                                      60
                                                    ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                                    : "bg-gradient-to-r from-red-500 to-red-400"
                                              }`}
                                              style={{
                                                width: `${Math.min(activity.dnshIndicators.biodiversity || 0, 100)}%`,
                                              }}
                                            ></div>
                                          </div>
                                        </div>
                                      </div>

                                      {/* Resumen DNSH */}
                                      <div className="mt-4 pt-3 border-t border-gray-700">
                                        <div className="flex justify-between items-center">
                                          <span className="text-xs text-gray-400">
                                            Puntuación DNSH Global
                                          </span>
                                          <span
                                            className={`text-sm font-bold ${
                                              ((activity.dnshIndicators
                                                .climateChangeMitigation || 0) +
                                                (activity.dnshIndicators
                                                  .climateChangeAdaptation ||
                                                  0) +
                                                (activity.dnshIndicators
                                                  .waterResources || 0) +
                                                (activity.dnshIndicators
                                                  .circularEconomy || 0) +
                                                (activity.dnshIndicators
                                                  .pollutionControl || 0) +
                                                (activity.dnshIndicators
                                                  .biodiversity || 0)) /
                                                6 >=
                                              80
                                                ? "text-eco-green"
                                                : ((activity.dnshIndicators
                                                      .climateChangeMitigation ||
                                                      0) +
                                                      (activity.dnshIndicators
                                                        .climateChangeAdaptation ||
                                                        0) +
                                                      (activity.dnshIndicators
                                                        .waterResources || 0) +
                                                      (activity.dnshIndicators
                                                        .circularEconomy || 0) +
                                                      (activity.dnshIndicators
                                                        .pollutionControl ||
                                                        0) +
                                                      (activity.dnshIndicators
                                                        .biodiversity || 0)) /
                                                      6 >=
                                                    60
                                                  ? "text-yellow-400"
                                                  : "text-red-400"
                                            }`}
                                          >
                                            {(
                                              ((activity.dnshIndicators
                                                .climateChangeMitigation || 0) +
                                                (activity.dnshIndicators
                                                  .climateChangeAdaptation ||
                                                  0) +
                                                (activity.dnshIndicators
                                                  .waterResources || 0) +
                                                (activity.dnshIndicators
                                                  .circularEconomy || 0) +
                                                (activity.dnshIndicators
                                                  .pollutionControl || 0) +
                                                (activity.dnshIndicators
                                                  .biodiversity || 0)) /
                                              6
                                            ).toFixed(1)}
                                            %
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* Recomendaciones */}
                                  {activity.recommendations &&
                                    activity.recommendations.length > 0 && (
                                      <div className="border-t border-gray-600 pt-4 mt-4 relative z-10 group-hover:border-gray-500 transition-colors duration-300">
                                        <div className="text-xs text-gray-400 mb-2 group-hover:text-gray-300 transition-colors duration-300">
                                          💡 Recomendación principal:
                                        </div>
                                        <p className="text-sm text-gray-300 italic group-hover:text-gray-200 transition-colors duration-300">
                                          {activity.recommendations[0]}
                                        </p>
                                      </div>
                                    )}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Saved Analyses List */}
              {savedAnalyses.length > 0 && (
                <div className="mb-8">
                  <SavedAnalysesList
                    analyses={savedAnalyses.slice(0, 5)}
                    isLoading={isLoadingSaved}
                    onRefresh={() => loadSavedAnalyses(10)}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* Environmental Data Section */}
        <section className="mb-16">
          <h3 className="text-2xl font-bold mb-6 text-white/90">
            Environmental Data
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Emisiones - Pie Chart */}
            <div className="bg-cosmo-800/70 rounded-2xl p-8 border border-white/10 shadow-xl flex flex-col items-center animate-fadeIn">
              <h4 className="text-lg font-semibold mb-4 text-white/90">
                GHG Emissions (Scope 1, 2, 3)
              </h4>
              <div className="flex flex-col items-center w-full mb-4">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={pieColors[index % pieColors.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Energía, Agua, Biodiversidad - Bar Chart */}
            <div className="bg-cosmo-800/70 rounded-2xl p-8 border border-white/10 shadow-xl animate-fadeIn flex flex-col items-center">
              <h4 className="text-lg font-semibold mb-4 text-white/90">
                Energy, Water & Biodiversity
              </h4>

              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={barData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <XAxis
                    dataKey="name"
                    stroke="#fff"
                    tick={{ fill: "#fff", fontSize: 12 }}
                  />
                  <YAxis stroke="#fff" tick={{ fill: "#fff", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ background: "#222", border: "none" }}
                    itemStyle={{ color: "#fff", fontWeight: 500 }}
                    labelStyle={{ color: "#fff", fontWeight: 700 }}
                    cursor={{ fill: "#00FF9D", fillOpacity: 0.1 }}
                  />
                  <Legend wrapperStyle={{ color: "#fff" }} />
                  <Bar dataKey="Renewable" fill="#00FF9D" />
                  <Bar dataKey="NonRenewable" fill="#A3E635" />
                  <Bar dataKey="Usage" fill="#6EE7B7" />
                  <Bar dataKey="Impact" fill="#FCD34D" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Social Data Section */}
        <section className="mb-10">
          <h3 className="text-2xl font-bold mb-4 text-white/90">Social Data</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-cosmo-800/70 rounded-2xl p-6 border border-white/10 shadow-xl animate-fadeIn">
              <h4 className="text-lg font-semibold mb-2 text-white/90">
                Employee Diversity, Equity & Inclusion (DEI)
              </h4>
              <ul className="list-disc list-inside text-white/80 text-sm">
                <li>Diversity metrics</li>
                <li>Equity & inclusion programs</li>
                <li>Employee turnover</li>
                <li>Health & safety</li>
                <li>Fair wages</li>
              </ul>
            </div>
            <div className="bg-cosmo-800/70 rounded-2xl p-6 border border-white/10 shadow-xl animate-fadeIn">
              <h4 className="text-lg font-semibold mb-2 text-white/90">
                Community & Stakeholder Engagement
              </h4>
              <ul className="list-disc list-inside text-white/80 text-sm">
                <li>Community impact</li>
                <li>Stakeholder engagement</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Governance Data Section */}
        <section className="mb-10">
          <h3 className="text-2xl font-bold mb-4 text-white/90">
            Governance Data
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-cosmo-800/70 rounded-2xl p-6 border border-white/10 shadow-xl animate-fadeIn">
              <h4 className="text-lg font-semibold mb-2 text-white/90">
                Board & Executive
              </h4>
              <ul className="list-disc list-inside text-white/80 text-sm">
                <li>Board composition (diversity, independence)</li>
                <li>Executive compensation linked to sustainability</li>
              </ul>
            </div>
            <div className="bg-cosmo-800/70 rounded-2xl p-6 border border-white/10 shadow-xl animate-fadeIn">
              <h4 className="text-lg font-semibold mb-2 text-white/90">
                Ethics & Rights
              </h4>
              <ul className="list-disc list-inside text-white/80 text-sm">
                <li>Anti-corruption & ethical business practices</li>
                <li>Shareholder rights & voting policies</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <h3 className="text-2xl font-bold mb-6 text-white/90">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button className="bg-cosmo-700/50 hover:bg-eco-green/20 text-white/80 hover:text-white px-4 py-3 rounded-lg transition-all duration-300 border border-white/5 hover:border-eco-green/30">
              <span>Generate Report</span>
            </button>
            <button className="bg-cosmo-700/50 hover:bg-eco-green/20 text-white/80 hover:text-white px-4 py-3 rounded-lg transition-all duration-300 border border-white/5 hover:border-eco-green/30">
              <span>Upload Data</span>
            </button>
            <button className="bg-cosmo-700/50 hover:bg-eco-green/20 text-white/80 hover:text-white px-4 py-3 rounded-lg transition-all duration-300 border border-white/5 hover:border-eco-green/30">
              <span>View Analytics</span>
            </button>
            <button className="bg-cosmo-700/50 hover:bg-eco-green/20 text-white/80 hover:text-white px-4 py-3 rounded-lg transition-all duration-300 border border-white/5 hover:border-eco-green/30">
              <span>Export Data</span>
            </button>
          </div>
        </section>
      </main>

      {/* Virtual Assistant */}
      <div className="fixed bottom-8 right-8 z-50 animate-fadeIn">
        <button className="bg-eco-green hover:bg-lime-accent text-cosmo-500 font-semibold px-6 py-3 rounded-full shadow-lg transition-all duration-200 hover:scale-105">
          Virtual Assistant
        </button>
      </div>
    </div>
  );
}
