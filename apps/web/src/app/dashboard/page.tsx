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
import LogoPrincipal from "@cosmo/web/components/logos/LogoPrincipal";
import IconPrincipal from "@cosmo/web/components/logos/IconPrincipal";
// Nuevos imports para análisis de sostenibilidad
import { useSustainabilityAnalysisByActivities } from "../../hooks/useSustainabilityAnalysisByActivities";
import { AnalysisStatsCard } from "../../components/sustainability/AnalysisStatsCard";
import { SavedAnalysesList } from "../../components/sustainability/SavedAnalysesList";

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
  const { profile, loading, error } = useUserProfile();
  const [companyInfo, setCompanyInfo] = useState({
    organizationName: "Cargando...",
    period: "Q1 2025",
    sustainabilityScore: "RATIO: 2:4",
  });
  const [analysisStats, setAnalysisStats] = useState<any>(null);
  const [realSustainabilityData, setRealSustainabilityData] =
    useState<any>(null);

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

            // Actualizar sustainability score con datos reales
            setCompanyInfo((prev) => ({
              ...prev,
              sustainabilityScore: `${stats.averageSustainabilityScore?.toFixed(1)}% Sostenible`,
            }));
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
            <button className="px-5 py-2 rounded-md bg-cosmo-700 hover:bg-eco-green text-white font-medium transition-all duration-200 shadow-sm hover:scale-105">
              Connect
            </button>
            <button className="px-5 py-2 rounded-md bg-cosmo-700 hover:bg-eco-green text-white font-medium transition-all duration-200 shadow-sm hover:scale-105">
              Upload Document
            </button>
            <button className="px-5 py-2 rounded-md bg-lime-accent hover:bg-eco-green text-cosmo-500 font-medium transition-all duration-200 shadow-sm hover:scale-105">
              Generate Report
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
            <span className="text-2xl font-bold text-lime-accent animate-fadeIn">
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
          <div className="bg-gradient-to-r from-eco-green to-lime-accent text-cosmo-500 text-center py-3.5 rounded-md mb-10 font-semibold text-lg border border-eco-green/20 transition-all duration-300 hover:shadow-md hover:scale-[1.01] cursor-pointer">
            Análisis de Sostenibilidad por Actividades
          </div>

          {/* Stats Card */}
          <div className="mb-8">
            <AnalysisStatsCard
              stats={analysisStats}
              isLoading={!session?.accessToken || isLoadingSaved}
            />
          </div>

          {/* Real Sustainability Data from Latest Analysis */}
          {realSustainabilityData && (
            <div className="mb-8">
              <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                  📊 Último Análisis Realizado
                  <span className="text-sm text-gray-400 ml-auto">
                    {new Date(
                      realSustainabilityData.summary?.analysisDate || Date.now()
                    ).toLocaleDateString("es-ES")}
                  </span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-600">
                    <div className="text-2xl font-bold text-blue-400 mb-1">
                      {realSustainabilityData.summary?.totalActivities || 0}
                    </div>
                    <div className="text-sm text-gray-400">
                      Actividades Analizadas
                    </div>
                  </div>
                  <div className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-600">
                    <div className="text-2xl font-bold text-green-400 mb-1">
                      {realSustainabilityData.summary?.totalExpensesAnalyzed ||
                        0}
                    </div>
                    <div className="text-sm text-gray-400">
                      Gastos Analizados
                    </div>
                  </div>
                  <div className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-600">
                    <div className="text-2xl font-bold text-[#3E9D0A] mb-1">
                      €
                      {(
                        realSustainabilityData.summary?.totalAmountAnalyzed || 0
                      ).toFixed(0)}
                    </div>
                    <div className="text-sm text-gray-400">Importe Total</div>
                  </div>
                  <div className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-600">
                    <div className="text-2xl font-bold text-yellow-400 mb-1">
                      {(
                        realSustainabilityData.summary
                          ?.overallSustainablePercentage || 0
                      ).toFixed(1)}
                      %
                    </div>
                    <div className="text-sm text-gray-400">Sostenibilidad</div>
                  </div>
                </div>

                {/* Quick Activities Overview */}
                {realSustainabilityData.activitiesResults &&
                  realSustainabilityData.activitiesResults.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {realSustainabilityData.activitiesResults
                        .slice(0, 2)
                        .map((activity: any, index: number) => (
                          <div
                            key={index}
                            className="bg-[#2A2A2A] p-4 rounded-lg border border-gray-600"
                          >
                            <h4 className="font-medium text-white mb-2 truncate">
                              {activity.activityName}
                            </h4>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm text-gray-400">
                                Sostenibilidad:
                              </span>
                              <span
                                className={`font-bold ${activity.sustainablePercentage >= 70 ? "text-green-400" : activity.sustainablePercentage >= 50 ? "text-yellow-400" : "text-red-400"}`}
                              >
                                {activity.sustainablePercentage?.toFixed(1)}%
                              </span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              <div className="text-center">
                                <div className="text-blue-400 font-medium">
                                  €{activity.opex?.toFixed(0)}
                                </div>
                                <div className="text-gray-500">OpEx</div>
                              </div>
                              <div className="text-center">
                                <div className="text-green-400 font-medium">
                                  €{activity.capex?.toFixed(0)}
                                </div>
                                <div className="text-gray-500">CapEx</div>
                              </div>
                              <div className="text-center">
                                <div className="text-purple-400 font-medium">
                                  €{activity.turnover?.toFixed(0)}
                                </div>
                                <div className="text-gray-500">Turnover</div>
                              </div>
                            </div>

                            {/* DNSH Indicators */}
                            {activity.dnshIndicators && (
                              <div className="mt-3 pt-3 border-t border-gray-600">
                                <div className="text-xs text-gray-400 mb-2">
                                  Indicadores DNSH:
                                </div>
                                <div className="grid grid-cols-3 gap-1 text-xs">
                                  <div className="text-center">
                                    <div
                                      className={`font-medium ${activity.dnshIndicators.climateChangeMitigation >= 80 ? "text-green-400" : "text-yellow-400"}`}
                                    >
                                      {activity.dnshIndicators.climateChangeMitigation.toFixed(
                                        0
                                      )}
                                      %
                                    </div>
                                    <div className="text-gray-500">Clima</div>
                                  </div>
                                  <div className="text-center">
                                    <div
                                      className={`font-medium ${activity.dnshIndicators.circularEconomy >= 80 ? "text-green-400" : "text-yellow-400"}`}
                                    >
                                      {activity.dnshIndicators.circularEconomy.toFixed(
                                        0
                                      )}
                                      %
                                    </div>
                                    <div className="text-gray-500">
                                      Circular
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div
                                      className={`font-medium ${activity.dnshIndicators.biodiversity >= 80 ? "text-green-400" : "text-yellow-400"}`}
                                    >
                                      {activity.dnshIndicators.biodiversity.toFixed(
                                        0
                                      )}
                                      %
                                    </div>
                                    <div className="text-gray-500">Bio</div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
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
        <button className="bg-eco-green text-cosmo-500 px-6 py-3 rounded-full shadow-lg font-semibold text-lg hover:bg-lime-accent transition-colors duration-200 hover:scale-105">
          Virtual Assistant
        </button>
      </div>
    </div>
  );
}
