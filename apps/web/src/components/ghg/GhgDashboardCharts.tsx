"use client";
import React from "react";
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
import {
  Factory,
  Zap,
  Plane,
  Calendar,
  TrendingUp,
  AlertCircle,
  PieChart as PieIcon,
  BarChart as BarIcon,
} from "lucide-react";
import { GhgCalculationData } from "../../hooks/useGhgCalculations";
import { useTranslation } from "../../hooks/useTranslation";

interface GhgDashboardChartsProps {
  calculationData: GhgCalculationData;
}

export const GhgDashboardCharts: React.FC<GhgDashboardChartsProps> = ({
  calculationData,
}) => {
  const { t } = useTranslation();
  // Prepare data for charts - usando tonos verdes de la paleta Cosmo
  const pieData = [
    {
      name: t("dashboard.ghg.scopes.scope_1.name"),
      value: calculationData.totals.scope1,
      color: "#7a9226", // Primary-600 - Verde oscuro para scope 1
    },
    {
      name: t("dashboard.ghg.scopes.scope_2.name"), 
      value: calculationData.totals.scope2,
      color: "#a5ce3a", // Primary-400 - Verde principal para scope 2
    },
    {
      name: t("dashboard.ghg.scopes.scope_3.name"),
      value: calculationData.totals.scope3,
      color: "#c5e066", // Primary-green-light para scope 3
    },
  ].filter(item => item.value > 0);

  const barData = [
    {
      name: t("dashboard.ghg.scopes.scope_1.name"),
      emissions: calculationData.totals.scope1,
      percentage: calculationData.totals.total > 0 
        ? (calculationData.totals.scope1 / calculationData.totals.total) * 100
        : 0,
    },
    {
      name: t("dashboard.ghg.scopes.scope_2.name"),
      emissions: calculationData.totals.scope2,
      percentage: calculationData.totals.total > 0
        ? (calculationData.totals.scope2 / calculationData.totals.total) * 100
        : 0,
    },
    {
      name: t("dashboard.ghg.scopes.scope_3.name"),
      emissions: calculationData.totals.scope3,
      percentage: calculationData.totals.total > 0
        ? (calculationData.totals.scope3 / calculationData.totals.total) * 100
        : 0,
    },
  ].filter(item => item.emissions > 0);

  const formatEmissions = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)} ${t("dashboard.ghg.units.kilotonnes")}`;
    }
    return `${value.toFixed(2)} ${t("dashboard.ghg.units.tonnes")}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      month: "short",
      year: "numeric",
    });
  };

  const getScopeIcon = (scopeName: string) => {
    switch (scopeName.toLowerCase()) {
      case "scope 1":
        return <Factory className="w-4 h-4" />;
      case "scope 2":
        return <Zap className="w-4 h-4" />;
      case "scope 3":
        return <Plane className="w-4 h-4" />;
      default:
        return <TrendingUp className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with calculation info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-green/20 rounded-lg">
            <Factory className="w-5 h-5 text-primary-green" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              {t("dashboard.charts.ghg_emissions")} - {calculationData.name}
            </h3>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Calendar className="w-4 h-4" />
              <span>
                {formatDate(calculationData.reportingPeriod.start)} - {formatDate(calculationData.reportingPeriod.end)}
              </span>
              <span className="mx-2">•</span>
              <span>
                {t("dashboard.ghg.charts.updated")}: {new Date(calculationData.calculatedAt).toLocaleDateString("es-ES")}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary-green">
            {formatEmissions(calculationData.totals.total)} {t("dashboard.ghg.units.co2e")}
          </div>
          <div className="text-sm text-gray-400">{t("dashboard.ghg.charts.total_emissions")}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-gray-400" />
            {t("dashboard.ghg.charts.distribution_title")}
          </h4>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  outerRadius={80}
                  innerRadius={40}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [formatEmissions(value) + " CO₂e", "Emisiones"]}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                <p>{t("dashboard.ghg.charts.no_data")}</p>
              </div>
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
          <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarIcon className="w-5 h-5 text-gray-400" />
            {t("dashboard.ghg.charts.emissions_title")}
          </h4>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  tickFormatter={(value) => formatEmissions(value)}
                />
                <Tooltip
                  formatter={(value: number) => [formatEmissions(value) + " CO₂e", "Emisiones"]}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Bar 
                  dataKey="emissions" 
                  fill="#a5ce3a" 
                  radius={[4, 4, 0, 0]}
                  name="Emisiones"
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400">
              <div className="text-center">
                <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                <p>{t("dashboard.ghg.charts.no_data")}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scope Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Scope 1 */}
        <div className="bg-primary-800/20 rounded-lg p-4 border border-primary-600/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-600/20 rounded-lg">
              <Factory className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h5 className="font-medium text-primary-600">{t("dashboard.ghg.scopes.scope_1.name")}</h5>
              <p className="text-xs text-gray-400">{t("dashboard.ghg.scopes.scope_1.title")}</p>
            </div>
          </div>
          <div className="text-xl font-bold text-white mb-1">
            {formatEmissions(calculationData.totals.scope1)} {t("dashboard.ghg.units.co2e")}
          </div>
          <div className="text-sm text-gray-400">
            {calculationData.totals.total > 0 
              ? `${((calculationData.totals.scope1 / calculationData.totals.total) * 100).toFixed(1)}% ${t("dashboard.ghg.units.of_total")}`
              : `0% ${t("dashboard.ghg.units.of_total")}`
            }
          </div>
        </div>

        {/* Scope 2 */}
        <div className="bg-primary-green/20 rounded-lg p-4 border border-primary-green/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-green/20 rounded-lg">
              <Zap className="w-5 h-5 text-primary-green" />
            </div>
            <div>
              <h5 className="font-medium text-primary-green">{t("dashboard.ghg.scopes.scope_2.name")}</h5>
              <p className="text-xs text-gray-400">{t("dashboard.ghg.scopes.scope_2.title")}</p>
            </div>
          </div>
          <div className="text-xl font-bold text-white mb-1">
            {formatEmissions(calculationData.totals.scope2)} {t("dashboard.ghg.units.co2e")}
          </div>
          <div className="text-sm text-gray-400">
            {calculationData.totals.total > 0 
              ? `${((calculationData.totals.scope2 / calculationData.totals.total) * 100).toFixed(1)}% ${t("dashboard.ghg.units.of_total")}`
              : `0% ${t("dashboard.ghg.units.of_total")}`
            }
          </div>
        </div>

        {/* Scope 3 */}
        <div className="bg-primary-green-light/20 rounded-lg p-4 border border-primary-green-light/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-primary-green-light/20 rounded-lg">
              <Plane className="w-5 h-5 text-primary-green-light" />
            </div>
            <div>
              <h5 className="font-medium text-primary-green-light">{t("dashboard.ghg.scopes.scope_3.name")}</h5>
              <p className="text-xs text-gray-400">{t("dashboard.ghg.scopes.scope_3.title")}</p>
            </div>
          </div>
          <div className="text-xl font-bold text-white mb-1">
            {formatEmissions(calculationData.totals.scope3)} {t("dashboard.ghg.units.co2e")}
          </div>
          <div className="text-sm text-gray-400">
            {calculationData.totals.total > 0 
              ? `${((calculationData.totals.scope3 / calculationData.totals.total) * 100).toFixed(1)}% ${t("dashboard.ghg.units.of_total")}`
              : `0% ${t("dashboard.ghg.units.of_total")}`
            }
          </div>
        </div>
      </div>
    </div>
  );
};