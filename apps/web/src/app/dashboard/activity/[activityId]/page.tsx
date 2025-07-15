"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useSustainabilityAnalysisByActivities } from "../../../../hooks/useSustainabilityAnalysisByActivities";
import LogoPrincipal from "../../../../components/logos/LogoPrincipal";
import IconPrincipal from "../../../../components/logos/IconPrincipal";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { loadLatestAnalysis } = useSustainabilityAnalysisByActivities();

  useEffect(() => {
    if (session?.accessToken && activityId) {
      loadActivityDetail();
    }
  }, [session?.accessToken, activityId]);

  const loadActivityDetail = async () => {
    try {
      setLoading(true);

      // Cargar el último análisis y buscar la actividad específica
      const latestAnalysis = await loadLatestAnalysis();

      if (!latestAnalysis || !latestAnalysis.activitiesResults) {
        throw new Error("No se encontraron análisis de sostenibilidad");
      }

      // Buscar la actividad por ID o índice
      const activity = latestAnalysis.activitiesResults.find(
        (act: any, index: number) =>
          act.activityId === activityId || index.toString() === activityId
      );

      if (!activity) {
        throw new Error("Actividad no encontrada");
      }

      setActivityDetail(activity);
    } catch (err: any) {
      console.error("Error loading activity detail:", err);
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
    if (value >= 80) return "text-eco-green";
    if (value >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getDnshIndicatorBgColor = (value: number) => {
    if (value >= 80) return "bg-gradient-to-r from-eco-green to-lime-accent";
    if (value >= 60) return "bg-gradient-to-r from-yellow-400 to-yellow-300";
    return "bg-gradient-to-r from-red-500 to-red-400";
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
                className="text-[#c5ff00]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
            >
              ← Volver
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-eco-green mx-auto mb-4"></div>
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
                className="text-[#c5ff00]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
            >
              ← Volver
            </button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold mb-4 text-red-400">Error</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-6 py-3 bg-eco-green hover:bg-lime-accent text-black rounded-lg transition-colors"
            >
              Ir al Dashboard
            </button>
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
              className="text-[#c5ff00] drop-shadow-[0_0_15px_rgba(197,255,0,0.5)]"
            />
            <IconPrincipal width={32} height={32} className="ml-2" />
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.back()}
              className="px-5 py-2 rounded-md bg-gray-600 hover:bg-gray-500 text-white font-medium transition-all duration-200"
            >
              ← Volver
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-brand-tertiary hover:bg-eco-green text-white font-medium transition-all duration-200"
            >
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
            </div>
            <div className="text-right">
              <div
                className={`text-4xl font-bold mb-1 ${
                  activityDetail.sustainablePercentage >= 70
                    ? "text-eco-green"
                    : activityDetail.sustainablePercentage >= 50
                      ? "text-yellow-400"
                      : "text-red-400"
                }`}
              >
                {activityDetail.sustainablePercentage.toFixed(1)}%
              </div>
              <span className="text-sm text-gray-400">Sostenibilidad</span>
            </div>
          </div>

          {/* Métricas principales */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-brand-tertiary/70 rounded-2xl p-6 border border-white/10">
              <h3 className="text-sm font-medium text-gray-300 mb-2">OpEx</h3>
              <p className="text-2xl font-bold text-blue-400">
                {formatCurrency(activityDetail.opex)}
              </p>
              <p className="text-sm text-gray-400 mt-1">Gastos Operativos</p>
            </div>

            <div className="bg-brand-tertiary/70 rounded-2xl p-6 border border-white/10">
              <h3 className="text-sm font-medium text-gray-300 mb-2">CapEx</h3>
              <p className="text-2xl font-bold text-eco-green">
                {formatCurrency(activityDetail.capex)}
              </p>
              <p className="text-sm text-gray-400 mt-1">Gastos de Capital</p>
            </div>

            <div className="bg-brand-tertiary/70 rounded-2xl p-6 border border-white/10">
              <h3 className="text-sm font-medium text-gray-300 mb-2">
                Turnover
              </h3>
              <p className="text-2xl font-bold text-purple-400">
                {formatCurrency(activityDetail.turnover)}
              </p>
              <p className="text-sm text-gray-400 mt-1">Facturación Estimada</p>
            </div>

            <div className="bg-brand-tertiary/70 rounded-2xl p-6 border border-white/10">
              <h3 className="text-sm font-medium text-gray-300 mb-2">Total</h3>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-sm text-gray-400 mt-1">Gasto Total</p>
            </div>
          </div>
        </div>

        {/* Distribución Sostenible */}
        <div className="mb-12 bg-brand-tertiary/70 rounded-2xl p-8 border border-white/10">
          <h2 className="text-xl font-semibold text-white mb-6">
            Distribución de Sostenibilidad
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-eco-green/10 p-6 rounded-lg border border-eco-green/20">
              <h3 className="text-lg font-medium text-eco-green mb-2">
                Gastos Sostenibles
              </h3>
              <p className="text-3xl font-bold text-eco-green mb-1">
                {formatCurrency(activityDetail.sustainableTotal)}
              </p>
              <p className="text-sm text-gray-300">
                {activityDetail.sustainableExpenses.length} gastos (
                {activityDetail.sustainablePercentage.toFixed(1)}%)
              </p>
            </div>

            <div className="bg-red-900/10 p-6 rounded-lg border border-red-500/20">
              <h3 className="text-lg font-medium text-red-400 mb-2">
                Gastos No Sostenibles
              </h3>
              <p className="text-3xl font-bold text-red-400 mb-1">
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
              className="bg-gradient-to-r from-eco-green to-lime-accent h-4 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(activityDetail.sustainablePercentage, 100)}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Indicadores DNSH Detallados */}
        <div className="mb-12 bg-brand-tertiary/70 rounded-2xl p-8 border border-white/10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              🛡️ Indicadores DNSH (Do No Significant Harm)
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
                icon: "🌡️",
              },
              {
                key: "climateChangeAdaptation",
                label: "Adaptación Climática",
                icon: "🌪️",
              },
              { key: "water", label: "Recursos Hídricos", icon: "💧" },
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
              { key: "biodiversity", label: "Biodiversidad", icon: "🌿" },
            ].map(({ key, label, icon }) => {
              const value =
                activityDetail.dnshIndicators[
                  key as keyof typeof activityDetail.dnshIndicators
                ];
              return (
                <div key={key} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-300 flex items-center gap-2">
                      {icon} {label}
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
            <div className="mb-12 bg-brand-tertiary/70 rounded-2xl p-8 border border-white/10">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                💡 Recomendaciones de Mejora
              </h2>
              <div className="space-y-4">
                {activityDetail.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="bg-eco-green/10 p-6 rounded-lg border border-eco-green/20 hover:bg-eco-green/15 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-eco-green text-black rounded-full flex items-center justify-center font-bold text-sm">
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
          <div className="bg-brand-tertiary/70 rounded-2xl p-8 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-6 text-eco-green">
              Gastos Sostenibles ({activityDetail.sustainableExpenses.length})
            </h2>
            {activityDetail.sustainableExpenses.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {activityDetail.sustainableExpenses.map((expense, index) => (
                  <div
                    key={index}
                    className="bg-eco-green/10 p-4 rounded-lg border border-eco-green/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-white text-sm">
                        {expense.description || "Sin descripción"}
                      </h4>
                      <span className="text-eco-green font-bold">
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
          <div className="bg-brand-tertiary/70 rounded-2xl p-8 border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-6 text-red-400">
              Gastos No Sostenibles (
              {activityDetail.nonSustainableExpenses.length})
            </h2>
            {activityDetail.nonSustainableExpenses.length > 0 ? (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {activityDetail.nonSustainableExpenses.map((expense, index) => (
                  <div
                    key={index}
                    className="bg-red-900/10 p-4 rounded-lg border border-red-500/20"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-white text-sm">
                        {expense.description || "Sin descripción"}
                      </h4>
                      <span className="text-red-400 font-bold">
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
