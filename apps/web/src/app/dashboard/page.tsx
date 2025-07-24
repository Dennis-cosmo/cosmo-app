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
} from "recharts";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Target,
  Leaf,
  FileText,
  TrendingUp,
  Euro,
  Upload,
  FileBarChart,
  Link,
  Building,
  Factory,
  Globe,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";

// Nuevos imports para análisis de sostenibilidad
import { useSustainabilityAnalysisByActivities } from "../../hooks/useSustainabilityAnalysisByActivities";
import AnalysisStatsCard from "../../components/sustainability/AnalysisStatsCard";
import { SavedAnalysesList } from "../../components/sustainability/SavedAnalysesList";
import { CompanyProfileVisibilityButton } from "../../components/sustainability/CompanyProfileVisibilityButton";
import LogoPrincipal from "../../components/logos/LogoPrincipal";
import IconPrincipal from "../../components/logos/IconPrincipal";

// Import GHG Calculator
import { GhgCalculator } from "../../components/ghg/GhgCalculator";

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
  const { profile } = useUserProfile();

  // Dashboard State
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any>(null);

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
          await loadSavedAnalyses(10);
          const stats = await loadAnalysisStats();
          if (stats) {
            setAnalysisStats(stats);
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
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Verificar si tenemos datos para mostrar
  const hasData = analysisStats && analysisStats.totalAnalyses > 0;
  const hasRealData =
    realSustainabilityData && realSustainabilityData.activitiesResults;

  // Format currency
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  };

  // Sidebar Navigation Items
  const sidebarItems = [
    { id: "overview", label: "Resumen", icon: BarChart3 },
    { id: "activities", label: "Actividades", icon: Target },
    { id: "sustainability", label: "Sostenibilidad", icon: Leaf },
    { id: "ghg", label: "Calculadora GHG", icon: Factory },
    { id: "reports", label: "Informes", icon: FileText },
    { id: "analytics", label: "Análisis", icon: TrendingUp },
  ];

  // Tab Content Components
  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Euro className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-xs text-gray-400">Total</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {hasRealData
              ? formatCurrency(
                  realSustainabilityData.summary?.totalAmountAnalyzed || 0
                )
              : "€0"}
          </div>
          <div className="text-sm text-gray-400">Importe Analizado</div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-primary-green/20 rounded-lg">
              <Leaf className="w-5 h-5 text-primary-green" />
            </div>
            <span className="text-xs text-gray-400">Score Global</span>
          </div>
          <div className="text-2xl font-bold text-primary-green mb-1">
            {analysisStats && analysisStats.totalAnalyses > 0
              ? `${analysisStats.averageSustainabilityScore?.toFixed(1) || 0}%`
              : "0%"}
          </div>
          <div className="text-sm text-gray-400">
            Promedio de {analysisStats?.totalAnalyses || 0} análisis
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Target className="w-5 h-5 text-yellow-400" />
            </div>
            <span className="text-xs text-gray-400">Count</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {hasRealData
              ? realSustainabilityData.summary?.totalActivities || 0
              : 0}
          </div>
          <div className="text-sm text-gray-400">Actividades</div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-blue-500/30 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-xs text-gray-400">Último</span>
          </div>
          <div className="text-2xl font-bold text-blue-400 mb-1">
            {hasRealData
              ? `${realSustainabilityData.summary?.overallSustainablePercentage?.toFixed(1) || 0}%`
              : "0%"}
          </div>
          <div className="text-sm text-gray-400">Último Análisis</div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-xs text-gray-400">Total</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {analysisStats?.totalAnalyses || 0}
          </div>
          <div className="text-sm text-gray-400">Análisis</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emissions Chart */}
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-gray-400" />
            Emisiones GHG
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={40}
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

        {/* Environmental Metrics */}
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-gray-400" />
            Métricas Ambientales
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <XAxis
                dataKey="name"
                stroke="#9CA3AF"
                tick={{ fill: "#9CA3AF", fontSize: 12 }}
              />
              <YAxis
                stroke="#9CA3AF"
                tick={{ fill: "#9CA3AF", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  background: "#1F2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                }}
                itemStyle={{ color: "#fff" }}
                labelStyle={{ color: "#fff" }}
              />
              <Bar dataKey="Renewable" fill="#a5ce3a" />
              <Bar dataKey="NonRenewable" fill="#6B7280" />
              <Bar dataKey="Usage" fill="#3B82F6" />
              <Bar dataKey="Impact" fill="#F59E0B" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">
          Acciones Rápidas
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => router.push("/expenses")}
            className="p-4 bg-gray-800 hover:bg-primary-green/10 border border-gray-700 hover:border-primary-green/30 rounded-lg transition-all duration-300 group"
          >
            <div className="flex justify-center mb-3 group-hover:scale-110 transition-transform">
              <Upload className="w-6 h-6 text-gray-400 group-hover:text-primary-green" />
            </div>
            <div className="text-sm font-medium text-white">Subir Gastos</div>
          </button>
          <button
            onClick={generateSustainabilityReport}
            disabled={!hasData || isGeneratingReport}
            className={`p-4 border rounded-lg transition-all duration-300 group ${
              hasData && !isGeneratingReport
                ? "bg-gray-800 hover:bg-primary-green/10 border-gray-700 hover:border-primary-green/30"
                : "bg-gray-800/50 border-gray-700/50 cursor-not-allowed"
            }`}
          >
            <div className="flex justify-center mb-3 group-hover:scale-110 transition-transform">
              <FileBarChart
                className={`w-6 h-6 ${hasData && !isGeneratingReport ? "text-gray-400 group-hover:text-primary-green" : "text-gray-600"}`}
              />
            </div>
            <div className="text-sm font-medium text-white">
              {isGeneratingReport ? "Generando..." : "Generar Reporte"}
            </div>
          </button>
          <button
            onClick={() => router.push("/integrations")}
            className="p-4 bg-gray-800 hover:bg-primary-green/10 border border-gray-700 hover:border-primary-green/30 rounded-lg transition-all duration-300 group"
          >
            <div className="flex justify-center mb-3 group-hover:scale-110 transition-transform">
              <Link className="w-6 h-6 text-gray-400 group-hover:text-primary-green" />
            </div>
            <div className="text-sm font-medium text-white">Integraciones</div>
          </button>
          <button
            onClick={() => router.push("/company-profile")}
            className="p-4 bg-gray-800 hover:bg-primary-green/10 border border-gray-700 hover:border-primary-green/30 rounded-lg transition-all duration-300 group"
          >
            <div className="flex justify-center mb-3 group-hover:scale-110 transition-transform">
              <Building className="w-6 h-6 text-gray-400 group-hover:text-primary-green" />
            </div>
            <div className="text-sm font-medium text-white">Perfil Empresa</div>
          </button>
        </div>
      </div>
    </div>
  );

  const renderActivitiesTab = () => (
    <div className="space-y-6">
      {hasRealData && realSustainabilityData.activitiesResults ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activities List */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900/50 rounded-xl border border-gray-700/50 overflow-hidden">
              <div className="p-4 border-b border-gray-700/50">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary-green" />
                  Actividades Económicas
                  <span className="text-sm text-gray-400 ml-auto">
                    ({realSustainabilityData.activitiesResults.length})
                  </span>
                </h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {realSustainabilityData.activitiesResults.map(
                  (activity: any, index: number) => (
                    <div
                      key={index}
                      onClick={() => setSelectedActivity(activity)}
                      className={`p-4 border-b border-gray-700/30 cursor-pointer transition-all duration-300 hover:bg-gray-800/50 ${
                        selectedActivity === activity
                          ? "bg-primary-green/10 border-primary-green/30"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-white text-sm truncate">
                          {activity.activityName || "Actividad sin nombre"}
                        </h4>
                        <span
                          className={`text-sm font-bold ${
                            (activity.sustainablePercentage || 0) >= 70
                              ? "text-primary-green"
                              : (activity.sustainablePercentage || 0) >= 50
                                ? "text-yellow-400"
                                : "text-red-400"
                          }`}
                        >
                          {(activity.sustainablePercentage || 0).toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-xs text-gray-400">
                        {formatCurrency(
                          (activity.opex || 0) + (activity.capex || 0)
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Activity Detail */}
          <div className="lg:col-span-2">
            {selectedActivity ? (
              <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {selectedActivity.activityName}
                    </h3>
                    {selectedActivity.activityCode && (
                      <p className="text-sm text-gray-400">
                        Código: {selectedActivity.activityCode}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() =>
                      router.push(
                        `/dashboard/activity/${realSustainabilityData.activitiesResults.indexOf(selectedActivity)}`
                      )
                    }
                    className="px-4 py-2 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium flex items-center gap-2"
                  >
                    Ver Detalles
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Métricas de la actividad */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">OpEx</div>
                    <div className="text-lg font-bold text-blue-400">
                      {formatCurrency(selectedActivity.opex || 0)}
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">CapEx</div>
                    <div className="text-lg font-bold text-primary-green">
                      {formatCurrency(selectedActivity.capex || 0)}
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-1">Turnover</div>
                    <div className="text-lg font-bold text-purple-400">
                      {formatCurrency(selectedActivity.turnover || 0)}
                    </div>
                  </div>
                </div>

                {/* Indicadores DNSH simplificados */}
                {selectedActivity.dnshIndicators && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-white">
                      Indicadores DNSH
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        {
                          key: "climateChangeMitigation",
                          label: "Mitigación Climática",
                          icon: "🌡️",
                        },
                        {
                          key: "climateChangeAdaptation",
                          label: "Adaptación Climática",
                          icon: "🌪️",
                        },
                        {
                          key: "water",
                          label: "Recursos Hídricos",
                          icon: "💧",
                        },
                        {
                          key: "circularEconomy",
                          label: "Economía Circular",
                          icon: "♻️",
                        },
                        {
                          key: "pollution",
                          label: "Control Contaminación",
                          icon: "🏭",
                        },
                        {
                          key: "biodiversity",
                          label: "Biodiversidad",
                          icon: "🌿",
                        },
                      ].map(({ key, label, icon }) => {
                        const value =
                          selectedActivity.dnshIndicators[
                            key as keyof typeof selectedActivity.dnshIndicators
                          ] || 0;
                        return (
                          <div key={key} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-300 flex items-center gap-2">
                                {icon} {label}
                              </span>
                              <span
                                className={`text-sm font-bold ${
                                  value >= 80
                                    ? "text-primary-green"
                                    : value >= 60
                                      ? "text-yellow-400"
                                      : "text-red-400"
                                }`}
                              >
                                {value.toFixed(0)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all duration-700 ${
                                  value >= 80
                                    ? "bg-gradient-to-r from-primary-green to-primary-green-light"
                                    : value >= 60
                                      ? "bg-gradient-to-r from-yellow-400 to-yellow-300"
                                      : "bg-gradient-to-r from-red-500 to-red-400"
                                }`}
                                style={{ width: `${Math.min(value, 100)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
                <div className="flex justify-center mb-4">
                  <Target className="w-12 h-12 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Selecciona una Actividad
                </h3>
                <p className="text-gray-400">
                  Haz clic en una actividad de la lista para ver sus detalles
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
          <div className="flex justify-center mb-4">
            <BarChart3 className="w-16 h-16 text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No hay actividades disponibles
          </h3>
          <p className="text-gray-400 mb-6">
            Primero necesitas subir gastos y realizar un análisis de
            sostenibilidad
          </p>
          <button
            onClick={() => router.push("/expenses")}
            className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium flex items-center gap-2 mx-auto"
          >
            <Upload className="w-4 h-4" />
            Subir Gastos
          </button>
        </div>
      )}
    </div>
  );

  const renderSustainabilityTab = () => (
    <div className="space-y-6">
      {hasData ? (
        <>
          <AnalysisStatsCard
            stats={analysisStats}
            isLoading={!session?.accessToken || isLoadingSaved}
          />
          <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
            <h3 className="text-lg font-semibold text-white mb-4">
              Visibilidad para Inversionistas
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Comparte tu perfil de sostenibilidad con bancos e inversionistas
              interesados en empresas comprometidas con la sostenibilidad
            </p>
            <CompanyProfileVisibilityButton
              hasAnalysisData={hasData}
              className="inline-flex"
            />
          </div>
        </>
      ) : (
        <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
          <div className="flex justify-center mb-4">
            <Leaf className="w-16 h-16 text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Análisis de Sostenibilidad
          </h3>
          <p className="text-gray-400 mb-6">
            Realiza tu primer análisis para ver métricas de sostenibilidad
          </p>
          <button
            onClick={() => router.push("/expenses")}
            className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium flex items-center gap-2 mx-auto"
          >
            <Upload className="w-4 h-4" />
            Comenzar Análisis
          </button>
        </div>
      )}
    </div>
  );

  const renderReportsTab = () => (
    <div className="space-y-6">
      {savedAnalyses.length > 0 ? (
        <SavedAnalysesList
          analyses={savedAnalyses}
          isLoading={isLoadingSaved}
          onRefresh={() => loadSavedAnalyses(10)}
        />
      ) : (
        <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
          <div className="flex justify-center mb-4">
            <FileText className="w-16 h-16 text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">
            No hay informes disponibles
          </h3>
          <p className="text-gray-400 mb-6">
            Una vez que realices análisis, aparecerán aquí
          </p>
        </div>
      )}
    </div>
  );

  const renderGhgTab = () => (
    <div className="space-y-6">
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-green/20 rounded-lg">
            <Factory className="w-6 h-6 text-primary-green" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">
              Calculadora de Emisiones GHG
            </h2>
            <p className="text-gray-400">
              Calcula y gestiona las emisiones de gases de efecto invernadero
              según el Protocolo GHG
            </p>
          </div>
        </div>
        <GhgCalculator />
      </div>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Social Data */}
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-gray-400" />
            Datos Sociales
          </h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-white mb-2">
                Diversidad, Equidad e Inclusión
              </h4>
              <ul className="list-disc list-inside text-gray-400 text-sm space-y-1">
                <li>Métricas de diversidad</li>
                <li>Programas de equidad e inclusión</li>
                <li>Rotación de empleados</li>
                <li>Salud y seguridad</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Governance Data */}
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            ⚖️ Datos de Gobernanza
          </h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-white mb-2">
                Junta Directiva y Ejecutivos
              </h4>
              <ul className="list-disc list-inside text-gray-400 text-sm space-y-1">
                <li>Composición de la junta</li>
                <li>Programas de equidad e inclusión</li>
                <li>Prácticas éticas</li>
                <li>Derechos de accionistas</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!session) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Acceso restringido</h2>
          <p className="text-gray-400">
            Debes iniciar sesión para ver esta página
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <div
        className={`bg-gray-900/70 border-r border-gray-700/50 transition-all duration-300 flex flex-col h-screen ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            {!sidebarCollapsed && (
              <div className="flex items-center space-x-2">
                <LogoPrincipal
                  width={80}
                  height={20}
                  className="text-primary-green"
                />
                <IconPrincipal width={24} height={24} />
              </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 ${
                  activeTab === item.id
                    ? "bg-primary-green/20 text-primary-green border border-primary-green/30"
                    : "hover:bg-gray-800/50 text-gray-300 hover:text-white"
                }`}
              >
                <IconComponent className="w-5 h-5" />
                {!sidebarCollapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Company Info */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-gray-700/50 mt-auto">
            <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700/50">
              <div className="text-sm font-medium text-white truncate">
                {companyInfo.organizationName}
              </div>
              <div className="text-xs text-gray-400">{companyInfo.period}</div>
              <div className="text-xs text-primary-green font-medium">
                {companyInfo.sustainabilityScore}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-gray-900/50 border-b border-gray-700/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">
                Dashboard de Sostenibilidad
              </h1>
              <p className="text-gray-400">
                {sidebarItems.find((item) => item.id === activeTab)?.label}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={generateSustainabilityReport}
                disabled={!hasData || isGeneratingReport}
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium flex items-center gap-2 ${
                  hasData && !isGeneratingReport
                    ? "bg-primary-green hover:bg-primary-green-hover text-black"
                    : "bg-gray-700 text-gray-400 cursor-not-allowed"
                }`}
              >
                <FileBarChart className="w-4 h-4" />
                {isGeneratingReport ? "Generando..." : "Generar Reporte"}
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          {activeTab === "overview" && renderOverviewTab()}
          {activeTab === "activities" && renderActivitiesTab()}
          {activeTab === "sustainability" && renderSustainabilityTab()}
          {activeTab === "ghg" && renderGhgTab()}
          {activeTab === "reports" && renderReportsTab()}
          {activeTab === "analytics" && renderAnalyticsTab()}
        </main>
      </div>
    </div>
  );
}
