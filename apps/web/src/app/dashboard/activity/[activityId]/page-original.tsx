"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useSustainabilityAnalysisByActivities } from "../../../../hooks/useSustainabilityAnalysisByActivities";
import { useActivityHistoricalAnalysis, ActivityHistoricalData } from "../../../../hooks/useActivityHistoricalAnalysis";
import LogoPrincipal from "../../../../components/logos/LogoPrincipal";
import IconPrincipal from "../../../../components/logos/IconPrincipal";
import {
  ArrowLeft,
  BarChart3,
  Euro,
  TrendingUp,
  TrendingDown,
  Target,
  Leaf,
  ShieldCheck,
  Thermometer,
  CloudRain,
  Droplet,
  Recycle,
  Factory,
  Trees,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Minus,
  Calendar,
  History,
  Eye,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ActivityDetail {
  activityId: string;
  activityName: string;
  activityCode?: string;
  sectorName?: string;
  opex: number;
  capex: number;
  turnover: number;
  dnshIndicators: {
    climateChangeMitigation: number;
    climateChangeAdaptation: number;
    water: number;
    circularEconomy: number;
    pollution: number;
    biodiversity: number;
  };
  sustainableExpenses: any[];
  nonSustainableExpenses: any[];
  sustainableTotal: number;
  nonSustainableTotal: number;
  sustainablePercentage: number;
  recommendations: string[];
}

export default function ActivityDetailPage() {
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const activityId = params.activityId as string;

  const [activityDetail, setActivityDetail] = useState<ActivityDetail | null>(
    null
  );
  const [selectedAnalysisIndex, setSelectedAnalysisIndex] = useState(0);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { loadLatestAnalysis } = useSustainabilityAnalysisByActivities();
  const {
    loading: historyLoading,
    error: historyError,
    historicalData,
    loadActivityHistory,
    trends,
    analysesCount,
    clearError: clearHistoryError,
  } = useActivityHistoricalAnalysis();

  useEffect(() => {
    if (session?.accessToken && activityId) {
      loadActivityDetail();
      loadActivityHistory(activityId, 20); // Cargar historial con límite de 20
    }
  }, [session?.accessToken, activityId, loadActivityHistory]);

  const loadActivityDetail = async () => {
    try {
      setLoading(true);

      // Primero, intentar cargar desde historial (esto funcionará aunque no haya datos)
      const history = await loadActivityHistory(activityId, 20);
      
      if (history && history.analyses.length > 0) {
        // Usar el análisis más reciente del historial
        const latestAnalysis = history.analyses[0];
        setActivityDetail({
          activityId: latestAnalysis.activityId,
          activityName: latestAnalysis.activityName,
          activityCode: latestAnalysis.activityCode,
          sectorName: latestAnalysis.sectorName,
          opex: latestAnalysis.opex,
          capex: latestAnalysis.capex,
          turnover: latestAnalysis.turnover,
          dnshIndicators: latestAnalysis.dnshIndicators,
          sustainableExpenses: latestAnalysis.sustainableExpenses,
          nonSustainableExpenses: latestAnalysis.nonSustainableExpenses,
          sustainableTotal: latestAnalysis.sustainableTotal,
          nonSustainableTotal: latestAnalysis.nonSustainableTotal,
          sustainablePercentage: latestAnalysis.sustainablePercentage,
          recommendations: latestAnalysis.recommendations,
        });
        console.log(`✅ Actividad cargada desde historial: ${latestAnalysis.activityName}`);
        return;
      }

      // Fallback: usar el método anterior si no hay historial
      console.log("🔄 Fallback: Cargando desde último análisis...");
      const latestAnalysis = await loadLatestAnalysis();

      if (!latestAnalysis || !latestAnalysis.activitiesResults) {
        throw new Error("No se encontraron análisis de sostenibilidad para esta actividad");
      }

      // Buscar la actividad por índice primero, luego por ID
      let activity = null;
      const searchIndex = parseInt(activityId);
      
      if (!isNaN(searchIndex) && searchIndex >= 0 && searchIndex < latestAnalysis.activitiesResults.length) {
        activity = latestAnalysis.activitiesResults[searchIndex];
        console.log(`✅ Actividad encontrada por índice ${searchIndex}:`, activity.activityName || activity.name);
      } else {
        // Buscar por ID si no es un índice válido
        activity = latestAnalysis.activitiesResults.find(
          (act: any, index: number) =>
            act.activityId === activityId || 
            act.id === activityId ||
            act.code === activityId
        );
        
        if (activity) {
          console.log(`✅ Actividad encontrada por ID:`, activity.activityName || activity.name);
        }
      }

      if (!activity) {
        console.error(`❌ Actividad no encontrada. ID buscado: ${activityId}`);
        console.error("📋 Actividades disponibles:", latestAnalysis.activitiesResults.map((act: any, idx: number) => ({
          index: idx,
          id: act.activityId || act.id,
          name: act.activityName || act.name
        })));
        
        // Si hay actividades disponibles, usar la primera como fallback
        if (latestAnalysis.activitiesResults.length > 0) {
          console.log("🔄 Usando primera actividad como fallback");
          activity = latestAnalysis.activitiesResults[0];
        } else {
          throw new Error(`No hay actividades disponibles en el análisis`);
        }
      }

      setActivityDetail(activity);
      console.log(`✅ Actividad cargada desde último análisis: ${activity.activityName || activity.name}`);
    } catch (err: any) {
      console.error("❌ Error loading activity detail:", err);
      setError(err.message || "Error al cargar los detalles de la actividad");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(value);
  };

  const getDnshIndicatorColor = (value: number) => {
    if (value >= 80) return "text-primary-green"; // Verde claro - excelente
    if (value >= 60) return "text-primary-600"; // Verde medio - bueno
    return "text-primary-800"; // Verde oscuro - necesita mejora
  };

  const getDnshIndicatorBgColor = (value: number) => {
    if (value >= 80)
      return "bg-gradient-to-r from-primary-green to-primary-green-light";
    if (value >= 60) return "bg-gradient-to-r from-primary-600 to-primary-green";
    return "bg-gradient-to-r from-primary-800 to-primary-600";
  };

  const getDnshIcon = (key: string) => {
    switch (key) {
      case "climateChangeMitigation":
        return Thermometer;
      case "climateChangeAdaptation":
        return CloudRain;
      case "water":
        return Droplet;
      case "circularEconomy":
        return Recycle;
      case "pollution":
        return Factory;
      case "biodiversity":
        return Trees;
      default:
        return ShieldCheck;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "improving":
        return <TrendingUp className="w-4 h-4 text-primary-green" />;
      case "declining":
        return <TrendingDown className="w-4 h-4 text-error-red" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "improving":
        return "text-primary-green";
      case "declining":
        return "text-error-red";
      default:
        return "text-gray-400";
    }
  };

  const handleAnalysisSelection = (index: number) => {
    if (historicalData && historicalData.analyses[index]) {
      const selectedAnalysis = historicalData.analyses[index];
      setActivityDetail({
        activityId: selectedAnalysis.activityId,
        activityName: selectedAnalysis.activityName,
        activityCode: selectedAnalysis.activityCode,
        sectorName: selectedAnalysis.sectorName,
        opex: selectedAnalysis.opex,
        capex: selectedAnalysis.capex,
        turnover: selectedAnalysis.turnover,
        dnshIndicators: selectedAnalysis.dnshIndicators,
        sustainableExpenses: selectedAnalysis.sustainableExpenses,
        nonSustainableExpenses: selectedAnalysis.nonSustainableExpenses,
        sustainableTotal: selectedAnalysis.sustainableTotal,
        nonSustainableTotal: selectedAnalysis.nonSustainableTotal,
        sustainablePercentage: selectedAnalysis.sustainablePercentage,
        recommendations: selectedAnalysis.recommendations,
      });
      setSelectedAnalysisIndex(index);
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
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
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
              <p className="text-gray-400">
                Cargando detalles de la actividad...
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !activityDetail) {
    return (
      <div className="min-h-screen bg-black text-white">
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
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <AlertTriangle className="w-16 h-16 text-warning-yellow" />
            </div>
            <h2 className="text-2xl font-bold mb-4 text-white">Actividad no encontrada</h2>
            <p className="text-gray-400 mb-6">
              No se encontraron datos para la actividad con ID: <span className="text-primary-green font-mono">{activityId}</span>
            </p>
            {error && (
              <div className="mb-6 p-4 bg-error-red/10 border border-error-red/30 rounded-lg">
                <p className="text-error-red text-sm">{error}</p>
              </div>
            )}
            <div className="space-y-4">
              <p className="text-gray-500 text-sm">
                Esto puede ocurrir si:
              </p>
              <ul className="text-gray-500 text-sm text-left max-w-md mx-auto space-y-1">
                <li>• La actividad no ha sido analizada aún</li>
                <li>• No hay análisis de sostenibilidad guardados</li>
                <li>• El ID de la actividad ha cambiado</li>
              </ul>
            </div>
            <div className="flex gap-4 justify-center mt-8">
              <button
                onClick={() => router.push("/dashboard")}
                className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                Ir al Dashboard
              </button>
              <button
                onClick={() => router.push("/expenses")}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Target className="w-4 h-4" />
                Realizar Análisis
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const totalAmount =
    activityDetail.sustainableTotal + activityDetail.nonSustainableTotal;
  const avgDnsh =
    (activityDetail.dnshIndicators.climateChangeMitigation +
      activityDetail.dnshIndicators.climateChangeAdaptation +
      activityDetail.dnshIndicators.water +
      activityDetail.dnshIndicators.circularEconomy +
      activityDetail.dnshIndicators.pollution +
      activityDetail.dnshIndicators.biodiversity) /
    6;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-white/10 bg-black">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <LogoPrincipal
              width={120}
              height={30}
              className="text-primary-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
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
        {/* Activity Header */}
        <div className="mb-12">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">
                {activityDetail.activityName}
              </h1>
              {activityDetail.activityCode && (
                <p className="text-sm text-gray-400 mb-2">
                  Código: {activityDetail.activityCode}
                </p>
              )}
              {activityDetail.sectorName && (
                <p className="text-sm text-gray-300">
                  Sector: {activityDetail.sectorName}
                </p>
              )}
              {historicalData && (
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-blue-400">
                      {analysesCount} análisis históricos
                    </span>
                  </div>
                  {trends && (
                    <div className="flex items-center gap-2">
                      {getTrendIcon(trends.sustainabilityTrend)}
                      <span className={`text-sm ${getTrendColor(trends.sustainabilityTrend)}`}>
                        Tendencia: {trends.sustainabilityTrend === "improving" ? "Mejorando" : 
                                   trends.sustainabilityTrend === "declining" ? "Declinando" : "Estable"}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="text-right">
              <div
                className={`text-4xl font-bold mb-1 ${
                  activityDetail.sustainablePercentage >= 70
                    ? "text-primary-green"
                    : activityDetail.sustainablePercentage >= 50
                      ? "text-yellow-400"
                      : "text-error-red"
                }`}
              >
                {activityDetail.sustainablePercentage.toFixed(1)}%
              </div>
              <span className="text-sm text-gray-400">
                Sostenibilidad {historicalData && historicalData.analyses.length > 0 && (
                  <span className="block text-xs text-gray-500 mt-1">
                    Análisis del {new Date(historicalData.analyses[selectedAnalysisIndex].analysisDate).toLocaleDateString()}
                  </span>
                )}
              </span>
              {historicalData && historicalData.analyses.length > 1 && (
                <button
                  onClick={() => setShowHistoryPanel(!showHistoryPanel)}
                  className="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-lg transition-colors flex items-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  {showHistoryPanel ? "Ocultar" : "Ver"} Historial
                  {showHistoryPanel ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              )}
            </div>
          </div>

          {/* Panel de Historial */}
          {showHistoryPanel && historicalData && (
            <div className="mb-8 bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-blue-400" />
                  Historial de Análisis
                </h3>
                {trends && (
                  <div className="text-sm text-gray-400">
                    Promedio: {trends.averageSustainabilityScore.toFixed(1)}% | 
                    Mejor: {trends.bestScore.toFixed(1)}% | 
                    Peor: {trends.worstScore.toFixed(1)}%
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {historicalData.analyses.map((analysis, index) => (
                  <div
                    key={analysis.id}
                    onClick={() => handleAnalysisSelection(index)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                      index === selectedAnalysisIndex
                        ? "bg-blue-900/50 border-blue-500/50 shadow-lg"
                        : "bg-gray-800/50 border-gray-600/50 hover:bg-gray-700/50 hover:border-gray-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-white">
                        Análisis #{historicalData.analyses.length - index}
                      </span>
                      <span className={`text-lg font-bold ${
                        analysis.sustainablePercentage >= 70 ? "text-primary-green" :
                        analysis.sustainablePercentage >= 50 ? "text-yellow-400" : "text-error-red"
                      }`}>
                        {analysis.sustainablePercentage.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mb-2">
                      <Calendar className="w-3 h-3 inline mr-1" />
                      {new Date(analysis.analysisDate).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                    <div className="flex justify-between text-xs text-gray-300">
                      <span>OPEX: €{analysis.opex.toFixed(0)}</span>
                      <span>CAPEX: €{analysis.capex.toFixed(0)}</span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {analysis.sustainableExpenses.length + analysis.nonSustainableExpenses.length} gastos analizados
                    </div>
                    {index === selectedAnalysisIndex && (
                      <div className="mt-2 text-xs text-blue-400 flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Análisis actual
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Métricas principales */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-300">OpEx</h3>
              </div>
              <p className="text-2xl font-bold text-blue-400 mb-1">
                {formatCurrency(activityDetail.opex)}
              </p>
              <p className="text-sm text-gray-400">Gastos Operativos</p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary-green/20 rounded-lg">
                  <Target className="w-5 h-5 text-primary-green" />
                </div>
                <h3 className="text-sm font-medium text-gray-300">CapEx</h3>
              </div>
              <p className="text-2xl font-bold text-primary-green mb-1">
                {formatCurrency(activityDetail.capex)}
              </p>
              <p className="text-sm text-gray-400">Gastos de Capital</p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Euro className="w-5 h-5 text-purple-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-300">Turnover</h3>
              </div>
              <p className="text-2xl font-bold text-purple-400 mb-1">
                {formatCurrency(activityDetail.turnover)}
              </p>
              <p className="text-sm text-gray-400">Facturación Estimada</p>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gray-500/20 rounded-lg">
                  <Euro className="w-5 h-5 text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-300">Total</h3>
              </div>
              <p className="text-2xl font-bold text-white mb-1">
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-sm text-gray-400">Gasto Total</p>
            </div>
          </div>
        </div>

        {/* Distribución Sostenible */}
        <div className="mb-12 bg-gray-900/50 rounded-xl p-8 border border-gray-700/50">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Leaf className="w-6 h-6 text-primary-green" />
            Distribución de Sostenibilidad
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-primary-green/10 p-6 rounded-lg border border-primary-green/20">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-primary-green" />
                <h3 className="text-lg font-medium text-primary-green">
                  Gastos Sostenibles
                </h3>
              </div>
              <p className="text-3xl font-bold text-primary-green mb-1">
                {formatCurrency(activityDetail.sustainableTotal)}
              </p>
              <p className="text-sm text-gray-300">
                {activityDetail.sustainableExpenses.length} gastos (
                {activityDetail.sustainablePercentage.toFixed(1)}%)
              </p>
            </div>

            <div className="bg-error-red/10 p-6 rounded-lg border border-error-red/20">
              <div className="flex items-center gap-3 mb-4">
                <XCircle className="w-6 h-6 text-error-red" />
                <h3 className="text-lg font-medium text-error-red">
                  Gastos No Sostenibles
                </h3>
              </div>
              <p className="text-3xl font-bold text-error-red mb-1">
                {formatCurrency(activityDetail.nonSustainableTotal)}
              </p>
              <p className="text-sm text-gray-300">
                {activityDetail.nonSustainableExpenses.length} gastos (
                {(100 - activityDetail.sustainablePercentage).toFixed(1)}%)
              </p>
            </div>
          </div>

          <div className="w-full bg-gray-700 rounded-full h-4">
            <div
              className="bg-gradient-to-r from-primary-green to-primary-green-light h-4 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(activityDetail.sustainablePercentage, 100)}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Indicadores DNSH Detallados */}
        <div className="mb-12 bg-gray-900/50 rounded-xl p-8 border border-gray-700/50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-primary-green" />
              Indicadores DNSH (Do No Significant Harm)
            </h2>
            <div className="text-right">
              <div
                className={`text-2xl font-bold ${getDnshIndicatorColor(avgDnsh)}`}
              >
                {avgDnsh.toFixed(1)}%
              </div>
              <span className="text-sm text-gray-400">Promedio DNSH</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                key: "climateChangeMitigation",
                label: "Mitigación Climática",
              },
              {
                key: "climateChangeAdaptation",
                label: "Adaptación Climática",
              },
              { key: "water", label: "Recursos Hídricos" },
              {
                key: "circularEconomy",
                label: "Economía Circular",
              },
              {
                key: "pollution",
                label: "Control Contaminación",
              },
              { key: "biodiversity", label: "Biodiversidad" },
            ].map(({ key, label }) => {
              const value =
                activityDetail.dnshIndicators[
                  key as keyof typeof activityDetail.dnshIndicators
                ];
              const IconComponent = getDnshIcon(key);
              return (
                <div key={key} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-300 flex items-center gap-2">
                      <IconComponent className="w-4 h-4" />
                      {label}
                    </span>
                    <span
                      className={`text-sm font-bold ${getDnshIndicatorColor(value)}`}
                    >
                      {value.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-700 ${getDnshIndicatorBgColor(value)}`}
                      style={{ width: `${Math.min(value, 100)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recomendaciones */}
        {activityDetail.recommendations &&
          activityDetail.recommendations.length > 0 && (
            <div className="mb-12 bg-gray-900/50 rounded-xl p-8 border border-gray-700/50">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Lightbulb className="w-6 h-6 text-yellow-400" />
                Recomendaciones de Mejora
              </h2>
              <div className="space-y-4">
                {activityDetail.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="bg-primary-green/10 p-6 rounded-lg border border-primary-green/20 hover:bg-primary-green/15 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-primary-green text-black rounded-full flex items-center justify-center font-bold text-sm">
                        {index + 1}
                      </div>
                      <p className="text-gray-200 leading-relaxed">
                        {recommendation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Gastos Detallados */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gastos Sostenibles */}
          <div className="bg-gray-900/50 rounded-xl p-8 border border-gray-700/50">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-primary-green" />
              <span className="text-primary-green">
                Gastos Sostenibles ({activityDetail.sustainableExpenses.length})
              </span>
            </h2>
            {activityDetail.sustainableExpenses.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {activityDetail.sustainableExpenses.map((expense, index) => (
                  <div
                    key={index}
                    className="bg-primary-green/10 p-4 rounded-lg border border-primary-green/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-white text-sm">
                        {expense.description || "Sin descripción"}
                      </h4>
                      <span className="text-primary-green font-bold">
                        {formatCurrency(expense.amount || 0)}
                      </span>
                    </div>
                    {expense.reason && (
                      <p className="text-xs text-gray-300 mb-1">
                        <strong>Razón:</strong> {expense.reason}
                      </p>
                    )}
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{expense.date || "Sin fecha"}</span>
                      <span>{expense.category || "Sin categoría"}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">
                No hay gastos sostenibles registrados
              </p>
            )}
          </div>

          {/* Gastos No Sostenibles */}
          <div className="bg-gray-900/50 rounded-xl p-8 border border-gray-700/50">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-400" />
              <span className="text-error-red">
                Gastos No Sostenibles (
                {activityDetail.nonSustainableExpenses.length})
              </span>
            </h2>
            {activityDetail.nonSustainableExpenses.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {activityDetail.nonSustainableExpenses.map((expense, index) => (
                  <div
                    key={index}
                    className="bg-error-red/10 p-4 rounded-lg border border-error-red/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-white text-sm">
                        {expense.description || "Sin descripción"}
                      </h4>
                      <span className="text-error-red font-bold">
                        {formatCurrency(expense.amount || 0)}
                      </span>
                    </div>
                    {expense.reason && (
                      <p className="text-xs text-gray-300 mb-1">
                        <strong>Razón:</strong> {expense.reason}
                      </p>
                    )}
                    {expense.alternative && (
                      <p className="text-xs text-green-300 mb-1">
                        <strong>Alternativa:</strong> {expense.alternative}
                      </p>
                    )}
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{expense.date || "Sin fecha"}</span>
                      <span>{expense.category || "Sin categoría"}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">
                No hay gastos no sostenibles registrados
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
