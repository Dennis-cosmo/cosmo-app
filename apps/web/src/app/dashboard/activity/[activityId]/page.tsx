"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useOrganizationTaxonomies } from "../../../../hooks/useOrganizationTaxonomies";
import { formatSustainabilityScore } from "../../../../lib/sustainability-helpers";
import { useActivityHistoricalAnalysis } from "../../../../hooks/useActivityHistoricalAnalysis";
import { useSustainabilityAnalysisByActivities } from "../../../../hooks/useSustainabilityAnalysisByActivities";
import LogoPrincipal from "../../../../components/logos/LogoPrincipal";
import IconPrincipal from "../../../../components/logos/IconPrincipal";
import {
  ArrowLeft,
  BarChart3,
  Target,
  AlertTriangle,
  Leaf,
  History,
  TrendingUp,
  TrendingDown,
  Calendar,
  Euro,
  Activity,
  Info,
  FileText,
  Lightbulb,
  ChevronRight,
  Clock,
  CheckCircle,
} from "lucide-react";

export default function ActivityDetailPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const activityId = params.activityId as string;

  const { getAllActivities } = useOrganizationTaxonomies();
  const {
    loading,
    error,
    historicalData,
    loadActivityHistory,
    hasData,
    analysesCount,
    latestAnalysis,
    trends,
    clearError,
  } = useActivityHistoricalAnalysis();

  // Hook para obtener análisis global más reciente
  const {
    analysisResult: globalAnalysisResult,
    loadLatestAnalysis,
  } = useSustainabilityAnalysisByActivities();


  // Estado local
  const [activityInfo, setActivityInfo] = useState<any>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<any>(null);
  const [showHistoricalList, setShowHistoricalList] = useState(true);

  useEffect(() => {
    if (session?.accessToken && activityId) {
      // Cargar información de la actividad desde las taxonomías
      const userActivities = getAllActivities();
      const searchIndex = parseInt(activityId);

      let foundActivity = null;
      if (
        !isNaN(searchIndex) &&
        searchIndex >= 0 &&
        searchIndex < userActivities.length
      ) {
        foundActivity = userActivities[searchIndex];
      } else {
        foundActivity = userActivities.find(
          (activity) =>
            activity.id === activityId ||
            activity.code === activityId ||
            activity.activityCode === activityId
        );
      }

      setActivityInfo(foundActivity);

      // Cargar historial de análisis
      loadActivityHistory(activityId, 10);
      
      // Cargar análisis global más reciente para mostrar el porcentaje global correcto
      loadLatestAnalysis();
    }
  }, [session?.accessToken, activityId, getAllActivities, loadActivityHistory, loadLatestAnalysis]);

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  };

  const formatPercentage = (percentage: number | null | undefined) => {
    if (percentage === null || percentage === undefined) return "N/A";
    const num = Number(percentage);
    return isNaN(num) ? "N/A" : `${num.toFixed(1)}%`;
  };

  const getDNSHColor = (value: number) => {
    if (value >= 80)
      return "bg-green-500/20 text-green-400 border-green-500/30";
    if (value >= 60)
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    if (value >= 40)
      return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    return "bg-red-500/20 text-red-400 border-red-500/30";
  };

  const getSustainabilityColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-400";
    if (percentage >= 50) return "text-yellow-400";
    if (percentage >= 30) return "text-orange-400";
    return "text-red-400";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "improving":
        return <TrendingUp className="w-5 h-5 text-green-400" />;
      case "declining":
        return <TrendingDown className="w-5 h-5 text-red-400" />;
      default:
        return <Activity className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "improving":
        return "text-green-400";
      case "declining":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-white/10 bg-black">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <LogoPrincipal
              width={120}
              height={30}
              className="text-primary-green"
            />
            <IconPrincipal width={32} height={32} className="ml-2" />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.back()}
              className="px-5 py-2 rounded-md bg-gray-600 hover:bg-gray-500 text-white font-medium transition-all duration-200 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-gray-800 hover:bg-primary-green/10 border border-gray-700 hover:border-primary-green/30 text-white font-medium transition-all duration-200 flex items-center gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Header de la actividad */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {historicalData?.activityName ||
                  activityInfo?.name ||
                  `Actividad ${activityId}`}
              </h1>
              <div className="flex items-center gap-4 text-gray-400">
                {historicalData?.activityCode && (
                  <span className="flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Código: {historicalData.activityCode}
                  </span>
                )}
                {historicalData?.sectorName && (
                  <span className="flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Sector: {historicalData.sectorName}
                  </span>
                )}
              </div>
            </div>
            {error && (
              <button
                onClick={clearError}
                className="px-4 py-2 text-sm bg-error-red/10 border border-error-red/30 rounded-lg text-error-red hover:bg-error-red/20 transition-colors"
              >
                Reintentar
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
              <p className="text-gray-400">Cargando historial de análisis...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-error-red/10 border border-error-red/30 rounded-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-error-red" />
              <h3 className="text-lg font-semibold text-error-red">
                Error al cargar datos
              </h3>
            </div>
            <p className="text-error-red">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Navegación entre vistas */}
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={() => {
                  setShowHistoricalList(true);
                  setSelectedAnalysis(null);
                }}
                className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                  showHistoricalList && !selectedAnalysis
                    ? "bg-primary-green text-black"
                    : "bg-gray-700 text-white hover:bg-gray-600"
                }`}
              >
                <History className="w-4 h-4" />
                Resumen e Historial
              </button>
              {selectedAnalysis && (
                <>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                  <button
                    onClick={() => setShowHistoricalList(false)}
                    className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                      !showHistoricalList
                        ? "bg-primary-green text-black"
                        : "bg-gray-700 text-white hover:bg-gray-600"
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                    Análisis Detallado
                  </button>
                </>
              )}
            </div>

            {/* Vista principal: Resumen + Historial */}
            {showHistoricalList && (
              <>
                {/* Resumen de estadísticas */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex items-center gap-3 mb-4">
                      <History className="w-5 h-5 text-primary-green" />
                      <h3 className="text-sm font-medium text-gray-300">
                        Total Análisis
                      </h3>
                    </div>
                    <p className="text-2xl font-bold text-primary-green">
                      {historicalData?.totalAnalyses || 0}
                    </p>
                    <p className="text-sm text-gray-400">
                      Históricos encontrados
                    </p>
                  </div>

                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex items-center gap-3 mb-4">
                      <Leaf className="w-5 h-5 text-blue-400" />
                      <h3 className="text-sm font-medium text-gray-300">
                        Score Promedio
                      </h3>
                    </div>
                    <p className="text-2xl font-bold text-blue-400">
                      {formatSustainabilityScore(trends?.averageSustainabilityScore || null) || "N/A"}
                    </p>
                    <p className="text-sm text-gray-400">
                      Sostenibilidad media
                    </p>
                  </div>

                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex items-center gap-3 mb-4">
                      {getTrendIcon(trends?.sustainabilityTrend || "stable")}
                      <h3 className="text-sm font-medium text-gray-300">
                        Tendencia
                      </h3>
                    </div>
                    <p
                      className={`text-2xl font-bold ${getTrendColor(trends?.sustainabilityTrend || "stable")}`}
                    >
                      {trends?.sustainabilityTrend === "improving"
                        ? "Mejorando"
                        : trends?.sustainabilityTrend === "declining"
                          ? "Declinando"
                          : "Estable"}
                    </p>
                    <p className="text-sm text-gray-400">Últimos análisis</p>
                  </div>

                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <div className="flex items-center gap-3 mb-4">
                      <Euro className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-sm font-medium text-gray-300">
                        Total Analizado
                      </h3>
                    </div>
                    <p className="text-2xl font-bold text-yellow-400">
                      {formatCurrency(trends?.totalAmountAnalyzed || 0)}
                    </p>
                    <p className="text-sm text-gray-400">Monto total</p>
                  </div>
                </div>

                {/* Acumulado Histórico */}
                {historicalData?.cumulativeData &&
                  historicalData.cumulativeData.progressSummary.totalMonths >
                    0 && (
                    <div className="bg-gradient-to-r from-blue-900/30 to-green-900/30 border border-blue-500/30 rounded-xl p-6 mb-8">
                      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-blue-400" />
                        Progreso Acumulativo Histórico
                      </h3>

                      {/* Resumen del progreso */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-blue-400">
                            {formatPercentage(
                              historicalData.cumulativeData
                                .totalCumulativePercentage
                            )}
                          </div>
                          <div className="text-sm text-blue-300">
                            Sostenibilidad Acumulada Total
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Promedio de{" "}
                            {
                              historicalData.cumulativeData.timeSpan
                                .totalAnalyses
                            }{" "}
                            análisis
                          </div>
                        </div>

                        <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-green-400">
                            {historicalData.cumulativeData.progressSummary
                              .cumulativeGrowth > 0
                              ? "+"
                              : ""}
                            {formatPercentage(
                              historicalData.cumulativeData.progressSummary
                                .cumulativeGrowth
                            )}
                          </div>
                          <div className="text-sm text-green-300">
                            Crecimiento Total
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {historicalData.cumulativeData.timeSpan.totalDays}{" "}
                            días de seguimiento
                          </div>
                        </div>

                        <div className="bg-purple-500/20 border border-purple-500/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-purple-400">
                            {
                              historicalData.cumulativeData.progressSummary
                                .totalMonths
                            }
                          </div>
                          <div className="text-sm text-purple-300">
                            Meses Analizados
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            {
                              historicalData.cumulativeData.progressSummary
                                .totalImprovementMonths
                            }{" "}
                            meses con mejoras
                          </div>
                        </div>

                        <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4">
                          <div className="text-2xl font-bold text-yellow-400">
                            {formatPercentage(
                              historicalData.cumulativeData.progressSummary
                                .improvementRate
                            )}
                          </div>
                          <div className="text-sm text-yellow-300">
                            Tasa de Mejora
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Meses con progreso positivo
                          </div>
                        </div>
                      </div>

                      {/* Mejor y peor mes */}
                      {historicalData.cumulativeData.progressSummary
                        .bestMonth &&
                        historicalData.cumulativeData.progressSummary
                          .worstMonth && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <TrendingUp className="w-4 h-4 text-green-400" />
                                <span className="text-sm font-medium text-green-400">
                                  Mejor Mes
                                </span>
                              </div>
                              <div className="text-lg font-bold text-green-300">
                                {
                                  historicalData.cumulativeData.progressSummary
                                    .bestMonth.period
                                }
                              </div>
                              <div className="text-2xl font-bold text-green-400">
                                {formatPercentage(
                                  historicalData.cumulativeData.progressSummary
                                    .bestMonth.score
                                )}
                              </div>
                              <div className="text-xs text-gray-400">
                                {
                                  historicalData.cumulativeData.progressSummary
                                    .bestMonth.analysesCount
                                }{" "}
                                análisis
                              </div>
                            </div>

                            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-2">
                                <TrendingDown className="w-4 h-4 text-red-400" />
                                <span className="text-sm font-medium text-red-400">
                                  Mes de Menor Rendimiento
                                </span>
                              </div>
                              <div className="text-lg font-bold text-red-300">
                                {
                                  historicalData.cumulativeData.progressSummary
                                    .worstMonth.period
                                }
                              </div>
                              <div className="text-2xl font-bold text-red-400">
                                {formatPercentage(
                                  historicalData.cumulativeData.progressSummary
                                    .worstMonth.score
                                )}
                              </div>
                              <div className="text-xs text-gray-400">
                                {
                                  historicalData.cumulativeData.progressSummary
                                    .worstMonth.analysesCount
                                }{" "}
                                análisis
                              </div>
                            </div>
                          </div>
                        )}

                      {/* Timeline mensual */}
                      {historicalData.cumulativeData.monthlyAccumulation
                        .length > 0 && (
                        <div className="bg-gray-800/50 rounded-lg p-4">
                          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-400" />
                            Evolución Mensual
                          </h4>
                          <div className="space-y-3">
                            {historicalData.cumulativeData.monthlyAccumulation
                              .slice(-6)
                              .map((month) => (
                                <div
                                  key={month.period}
                                  className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="text-white font-medium">
                                      {month.period}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {month.improvements.trend ===
                                        "improving" && (
                                        <TrendingUp className="w-4 h-4 text-green-400" />
                                      )}
                                      {month.improvements.trend ===
                                        "declining" && (
                                        <TrendingDown className="w-4 h-4 text-red-400" />
                                      )}
                                      {month.improvements.trend ===
                                        "stable" && (
                                        <Activity className="w-4 h-4 text-gray-400" />
                                      )}
                                      <span
                                        className={`text-sm ${
                                          month.improvements.trend ===
                                          "improving"
                                            ? "text-green-400"
                                            : month.improvements.trend ===
                                                "declining"
                                              ? "text-red-400"
                                              : "text-gray-400"
                                        }`}
                                      >
                                        {month.improvements.hasImprovement
                                          ? `+${formatPercentage(month.improvements.improvementPercentage)}`
                                          : "Sin cambio"}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <div
                                        className={`text-lg font-bold ${getSustainabilityColor(month.averageSustainabilityPercentage)}`}
                                      >
                                        {formatPercentage(
                                          month.averageSustainabilityPercentage
                                        )}
                                      </div>
                                      <div className="text-xs text-gray-400">
                                        {month.analysesCount} análisis
                                      </div>
                                    </div>
                                    <div className="w-20 bg-gray-600 rounded-full h-2">
                                      <div
                                        className="bg-blue-400 h-2 rounded-full transition-all duration-500"
                                        style={{
                                          width: `${month.averageSustainabilityPercentage}%`,
                                        }}
                                      ></div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                          {historicalData.cumulativeData.monthlyAccumulation
                            .length > 6 && (
                            <div className="text-center mt-4">
                              <span className="text-sm text-gray-400">
                                Mostrando últimos 6 meses de{" "}
                                {
                                  historicalData.cumulativeData
                                    .monthlyAccumulation.length
                                }{" "}
                                meses totales
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                {/* Historial de análisis */}
                {hasData &&
                historicalData?.analyses &&
                historicalData.analyses.length > 0 ? (
                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                      <History className="w-6 h-6 text-primary-green" />
                      Historial de Análisis ({historicalData.analyses.length})
                    </h3>

                    <div className="space-y-4">
                      {historicalData.analyses.map((analysis, index) => (
                        <div
                          key={analysis.id}
                          className={`p-4 rounded-lg border transition-all hover:bg-gray-800/50 cursor-pointer ${
                            index === 0
                              ? "bg-primary-green/10 border-primary-green/30"
                              : "bg-gray-800/30 border-gray-600/50"
                          }`}
                          onClick={() => {
                            setSelectedAnalysis(analysis);
                            setShowHistoricalList(false);
                          }}
                        >
                          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                            {/* Fecha y Score */}
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-400">
                                  {formatDate(analysis.analysisDate)}
                                </span>
                                {index === 0 && (
                                  <span className="text-xs bg-primary-green text-black px-2 py-1 rounded">
                                    MÁS RECIENTE
                                  </span>
                                )}
                              </div>
                              <div className="text-lg font-bold text-white">
                                {(
                                  Number(analysis.overallSustainabilityScore) || 0
                                ).toFixed(1)}
                                % sostenible (global)
                              </div>
                              <div className="text-xs text-gray-400">
                                {(Number(analysis.sustainablePercentage) || 0).toFixed(1)}% en
                                esta actividad
                              </div>
                            </div>

                            {/* Datos financieros */}
                            <div>
                              <div className="text-sm text-gray-400 mb-1">
                                Datos financieros
                              </div>
                              <div className="space-y-1 text-sm">
                                <div>
                                  <span className="text-gray-400">OpEx:</span>{" "}
                                  <span className="text-white">
                                    {formatCurrency(analysis.opex)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-400">CapEx:</span>{" "}
                                  <span className="text-white">
                                    {formatCurrency(analysis.capex)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-400">
                                    Turnover:
                                  </span>{" "}
                                  <span className="text-white">
                                    {formatCurrency(analysis.turnover)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Sostenibilidad */}
                            <div>
                              <div className="text-sm text-gray-400 mb-1">
                                Sostenibilidad
                              </div>
                              <div className="space-y-1 text-sm">
                                <div>
                                  <span className="text-gray-400">
                                    Sostenible:
                                  </span>{" "}
                                  <span className="text-green-400">
                                    {formatCurrency(analysis.sustainableTotal)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-400">
                                    No sostenible:
                                  </span>{" "}
                                  <span className="text-red-400">
                                    {formatCurrency(
                                      analysis.nonSustainableTotal
                                    )}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-gray-400">
                                    Gastos analizados:
                                  </span>{" "}
                                  <span className="text-white">
                                    {analysis.totalExpensesAnalyzed}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Acciones */}
                            <div className="flex items-center justify-end">
                              <div className="flex items-center gap-2 text-sm text-gray-400">
                                <FileText className="w-4 h-4" />
                                Click para ver detalles
                                <ChevronRight className="w-4 h-4" />
                              </div>
                            </div>
                          </div>

                          {/* Recomendaciones si existen */}
                          {analysis.recommendations &&
                            analysis.recommendations.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-gray-600/50">
                                <div className="text-sm text-gray-400 mb-2">
                                  Recomendaciones:
                                </div>
                                <ul className="space-y-1 text-sm text-gray-300">
                                  {analysis.recommendations
                                    .slice(0, 2)
                                    .map((rec, recIndex) => (
                                      <li
                                        key={recIndex}
                                        className="flex items-start gap-2"
                                      >
                                        <span className="text-primary-green mt-1">
                                          •
                                        </span>
                                        <span>{rec}</span>
                                      </li>
                                    ))}
                                  {analysis.recommendations.length > 2 && (
                                    <li className="text-gray-400 italic">
                                      +{analysis.recommendations.length - 2}{" "}
                                      recomendaciones más...
                                    </li>
                                  )}
                                </ul>
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Info className="w-12 h-12 text-gray-400" />
                      <h3 className="text-xl font-semibold text-white">
                        No hay historial disponible
                      </h3>
                      <p className="text-gray-400 max-w-md">
                        Esta actividad no tiene análisis históricos registrados.
                        Realiza un análisis de sostenibilidad para comenzar a
                        generar historial.
                      </p>
                      <button
                        onClick={() => router.push("/expenses")}
                        className="mt-4 px-6 py-3 bg-primary-green text-black font-medium rounded-lg hover:bg-primary-green/90 transition-colors"
                      >
                        Realizar análisis
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Componente de Análisis Global */}
            {globalAnalysisResult ? (
              <div className="mb-8 bg-gradient-to-r from-green-900/30 to-blue-900/30 border border-green-500/30 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                  <BarChart3 className="w-6 h-6 text-green-400" />
                  📊 Análisis Global Más Reciente
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-green-900/50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-green-300 mb-2">
                      Porcentaje Global de Sostenibilidad
                    </h4>
                    <p className="text-3xl font-bold text-green-100">
                      {formatSustainabilityScore(globalAnalysisResult.summary?.overallSustainablePercentage || null) ||
                       formatSustainabilityScore(globalAnalysisResult.summary?.alignmentPercentage || null) ||
                       "N/A"}
                    </p>
                    <p className="text-xs text-green-300 mt-1">
                      {(globalAnalysisResult.summary?.overallSustainablePercentage || globalAnalysisResult.summary?.alignmentPercentage)
                        ? "Porcentaje real de gastos sostenibles/alineados" 
                        : "Sin datos de sostenibilidad disponibles"
                      }
                    </p>
                    {globalAnalysisResult.summary?.alignmentPercentage && (
                      <p className="text-xs text-green-400 mt-1">
                        Alignment: {formatSustainabilityScore(globalAnalysisResult.summary.alignmentPercentage || null)}
                      </p>
                    )}
                  </div>
                  <div className="bg-blue-900/50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-300 mb-2">
                      Total Gastos Analizados
                    </h4>
                    <p className="text-2xl font-bold text-blue-100">
                      {globalAnalysisResult.summary?.totalExpensesAnalyzed || 0}
                    </p>
                  </div>
                  <div className="bg-purple-900/50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-purple-300 mb-2">
                      Actividades Analizadas
                    </h4>
                    <p className="text-2xl font-bold text-purple-100">
                      {globalAnalysisResult.summary?.totalActivities || 0}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-8 bg-yellow-900/30 border border-yellow-500/30 rounded-xl p-4">
                <p className="text-yellow-300 text-sm">
                  ⚠️ No hay análisis global disponible. Realiza un análisis desde la página de gastos primero.
                </p>
              </div>
            )}

            {/* Vista detallada del análisis seleccionado */}
            {!showHistoricalList && selectedAnalysis && (
              <div className="space-y-6">
                {/* Header del análisis seleccionado */}
                <div className="bg-gray-900/50 rounded-xl p-6 border border-primary-green/30">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">
                        Análisis Detallado de{" "}
                        {selectedAnalysis.activityName || activityInfo?.name}
                      </h2>
                      <div className="flex items-center gap-4 text-gray-400">
                        <span className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {formatDate(selectedAnalysis.analysisDate)}
                        </span>
                        <span className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          ID: {selectedAnalysis.analysisId}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`text-3xl font-bold ${getSustainabilityColor(globalAnalysisResult?.summary?.overallSustainablePercentage || globalAnalysisResult?.summary?.alignmentPercentage || 0)}`}
                      >
                        {formatSustainabilityScore(globalAnalysisResult?.summary?.overallSustainablePercentage || null) ||
                         formatSustainabilityScore(globalAnalysisResult?.summary?.alignmentPercentage || null) ||
                         "N/A"}
                      </div>
                      <div className="text-sm text-gray-400">
                        Porcentaje Global Real
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {selectedAnalysis.sustainableExpenses?.length || 0} gastos en esta actividad de{" "}
                        {globalAnalysisResult?.summary?.totalExpensesAnalyzed || 0} gastos totales
                      </div>
                    </div>
                  </div>

                  {/* Comparativa Actividad vs Global */}
                  <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-500/30 rounded-lg p-4 mb-6">
                    <h4 className="text-sm font-semibold text-blue-300 mb-3">
                      📊 Comparativa: Esta Actividad vs Análisis Global
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-400">
                          {selectedAnalysis.sustainableExpenses?.length || 0}
                        </div>
                        <div className="text-xs text-gray-300">
                          Gastos en esta Actividad
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-400">
                          {formatPercentage(
                            selectedAnalysis.sustainablePercentage
                          )}
                        </div>
                        <div className="text-xs text-gray-300">
                          % Sostenible (Actividad)
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-yellow-400">
                          {selectedAnalysis.totalExpensesAnalyzed || 0}
                        </div>
                        <div className="text-xs text-gray-300">
                          Total Gastos Global
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-400">
                          {formatSustainabilityScore(globalAnalysisResult?.summary?.overallSustainablePercentage || null) ||
                           formatSustainabilityScore(globalAnalysisResult?.summary?.alignmentPercentage || null) ||
                           "N/A"}
                        </div>
                        <div className="text-xs text-gray-300">
                          % Sostenible (Global Real)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Resumen de métricas principales */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-500/10 p-4 rounded-lg border border-blue-500/20">
                      <div className="text-lg font-semibold text-blue-400">
                        {formatCurrency(selectedAnalysis.opex)}
                      </div>
                      <div className="text-sm text-gray-300">OpEx</div>
                    </div>
                    <div className="bg-green-500/10 p-4 rounded-lg border border-green-500/20">
                      <div className="text-lg font-semibold text-green-400">
                        {formatCurrency(selectedAnalysis.capex)}
                      </div>
                      <div className="text-sm text-gray-300">CapEx</div>
                    </div>
                    <div className="bg-purple-500/10 p-4 rounded-lg border border-purple-500/20">
                      <div className="text-lg font-semibold text-purple-400">
                        {formatCurrency(selectedAnalysis.turnover)}
                      </div>
                      <div className="text-sm text-gray-300">Facturación</div>
                    </div>
                  </div>
                </div>

                {/* Clasificación de Taxonomía EU */}
                {selectedAnalysis.taxonomyAligned && (
                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">
                      <CheckCircle className="w-6 h-6 text-green-400" />
                      Clasificación según EU Taxonomy
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Taxonomy Aligned */}
                      <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-green-400 mb-3">
                          Alineado con Taxonomía
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-300">OpEx:</span>
                            <span className="text-green-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyAligned.opex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">CapEx:</span>
                            <span className="text-green-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyAligned.capex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Facturación:</span>
                            <span className="text-green-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyAligned.turnover || 0
                              )}
                            </span>
                          </div>
                          {selectedAnalysis.taxonomyAligned.enablingActivities >
                            0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-300">
                                Actividades Habilitadoras:
                              </span>
                              <span className="text-blue-400 font-medium">
                                {formatCurrency(
                                  selectedAnalysis.taxonomyAligned
                                    .enablingActivities
                                )}
                              </span>
                            </div>
                          )}
                          {selectedAnalysis.taxonomyAligned
                            .transitionalActivities > 0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-300">
                                Actividades Transicionales:
                              </span>
                              <span className="text-yellow-400 font-medium">
                                {formatCurrency(
                                  selectedAnalysis.taxonomyAligned
                                    .transitionalActivities
                                )}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Taxonomy Eligible */}
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-yellow-400 mb-3">
                          Elegible para Taxonomía
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-300">OpEx:</span>
                            <span className="text-yellow-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyEligible?.opex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">CapEx:</span>
                            <span className="text-yellow-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyEligible?.capex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Facturación:</span>
                            <span className="text-yellow-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.taxonomyEligible?.turnover || 0
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Non-Eligible */}
                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-red-400 mb-3">
                          No Elegible
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-300">OpEx:</span>
                            <span className="text-red-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.nonEligible?.opex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">CapEx:</span>
                            <span className="text-red-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.nonEligible?.capex || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-300">Facturación:</span>
                            <span className="text-red-400 font-medium">
                              {formatCurrency(
                                selectedAnalysis.nonEligible?.turnover || 0
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Activity Type Badge */}
                    {selectedAnalysis.activityType && (
                      <div className="mt-6 flex items-center gap-2">
                        <span className="text-sm text-gray-400">
                          Tipo de Actividad:
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            selectedAnalysis.activityType === "enabling"
                              ? "bg-blue-500/20 text-blue-400"
                              : selectedAnalysis.activityType === "transitional"
                                ? "bg-yellow-500/20 text-yellow-400"
                                : "bg-green-500/20 text-green-400"
                          }`}
                        >
                          {selectedAnalysis.activityType === "enabling"
                            ? "Habilitadora"
                            : selectedAnalysis.activityType === "transitional"
                              ? "Transicional"
                              : "Estándar"}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Indicadores DNSH */}
                <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                  <h3 className="text-xl font-semibold text-white mb-6">
                    Indicadores DNSH (Do No Significant Harm)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.climateChangeMitigation || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Mitigación Climática
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators
                            ?.climateChangeMitigation || 0
                        )}
                      </div>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.climateChangeAdaptation || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Adaptación Climática
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators
                            ?.climateChangeAdaptation || 0
                        )}
                      </div>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.water || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Recursos Hídricos
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators?.water || 0
                        )}
                      </div>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.circularEconomy || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Economía Circular
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators?.circularEconomy || 0
                        )}
                      </div>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.pollution || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Control Contaminación
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators?.pollution || 0
                        )}
                      </div>
                    </div>
                    <div
                      className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshIndicators?.biodiversity || 0)}`}
                    >
                      <div className="text-sm font-medium mb-2">
                        Biodiversidad
                      </div>
                      <div className="text-2xl font-bold">
                        {formatPercentage(
                          selectedAnalysis.dnshIndicators?.biodiversity || 0
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* DNSH Compliance */}
                {selectedAnalysis.dnshCompliance && (
                  <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
                    <h3 className="text-xl font-semibold text-white mb-6">
                      Cumplimiento DNSH (% de gastos que cumplen)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.climateChangeMitigation || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Mitigación Climática
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance
                              ?.climateChangeMitigation || 0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.climateChangeAdaptation || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Adaptación Climática
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance
                              ?.climateChangeAdaptation || 0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.water || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Recursos Hídricos
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance?.water || 0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.circularEconomy || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Economía Circular
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance?.circularEconomy ||
                              0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.pollution || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Control Contaminación
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance?.pollution || 0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-lg border ${getDNSHColor(selectedAnalysis.dnshCompliance?.biodiversity || 0)}`}
                      >
                        <div className="text-sm font-medium mb-2">
                          Biodiversidad
                        </div>
                        <div className="text-2xl font-bold">
                          {formatPercentage(
                            selectedAnalysis.dnshCompliance?.biodiversity || 0
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          de gastos cumplen
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Desglose de Gastos */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-green-400 mb-4">
                      Gastos Sostenibles de esta Actividad (
                      {selectedAnalysis.sustainableExpenses?.length || 0})
                    </h4>
                    <div className="text-3xl font-bold text-green-400 mb-2">
                      {formatCurrency(selectedAnalysis.sustainableTotal)}
                    </div>
                    <div className="text-sm text-green-300">
                      {formatPercentage(
                        selectedAnalysis.overallSustainabilityScore || 0
                      )}{" "}
                      del total global
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      De {selectedAnalysis.totalExpensesAnalyzed || 0} gastos
                      analizados globalmente
                    </div>
                    {/* Barra de progreso */}
                    <div className="w-full bg-gray-700 rounded-full h-2 mt-4">
                      <div
                        className="bg-green-400 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${selectedAnalysis.overallSustainabilityScore || 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-red-400 mb-4">
                      Gastos No Sostenibles de esta Actividad (
                      {selectedAnalysis.nonSustainableExpenses?.length || 0})
                    </h4>
                    <div className="text-3xl font-bold text-red-400 mb-2">
                      {formatCurrency(selectedAnalysis.nonSustainableTotal)}
                    </div>
                    <div className="text-sm text-red-300">
                      {formatPercentage(
                        100 - (selectedAnalysis.overallSustainabilityScore || 0)
                      )}{" "}
                      del total global
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Incluye gastos no asignados a actividades
                    </div>
                    {/* Barra de progreso */}
                    <div className="w-full bg-gray-700 rounded-full h-2 mt-4">
                      <div
                        className="bg-red-400 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${100 - (selectedAnalysis.overallSustainabilityScore || 0)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Recomendaciones */}
                {selectedAnalysis.recommendations &&
                  selectedAnalysis.recommendations.length > 0 && (
                    <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-500/30 rounded-xl p-6">
                      <h4 className="text-xl font-semibold text-yellow-400 flex items-center gap-3 mb-4">
                        <Lightbulb className="w-6 h-6" />
                        Recomendaciones para Mejorar la Sostenibilidad
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedAnalysis.recommendations.map(
                          (recommendation: string, idx: number) => (
                            <div
                              key={idx}
                              className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg"
                            >
                              <span className="text-yellow-400 mt-1">💡</span>
                              <span className="text-yellow-100 text-sm">
                                {recommendation}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
