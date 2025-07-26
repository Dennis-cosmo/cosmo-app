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
  TrendingUp,
  Users,
  DollarSign,
  Package,
  Download,
  FileText,
  Award,
} from "lucide-react";
import { Button } from "../ui/Button";
import { CalculationResult } from "./GhgCalculator";

interface CalculationResultsProps {
  calculation: CalculationResult;
}

export const CalculationResults: React.FC<CalculationResultsProps> = ({
  calculation,
}) => {
  // Prepare data for charts
  const pieData = [
    {
      name: "Scope 1",
      value: calculation.scope1Total,
      color: "#ef4444",
    },
    {
      name: "Scope 2",
      value: calculation.scope2Total,
      color: "#f59e0b",
    },
    {
      name: "Scope 3",
      value: calculation.scope3Total,
      color: "#3b82f6",
    },
  ].filter(item => item.value > 0);

  const barData = calculation.scopeBreakdown.map(scope => ({
    name: scope.scope.replace("_", " ").toUpperCase(),
    emissions: scope.totalEmissions,
    percentage: scope.percentage,
  }));

  const formatEmissions = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)} kt CO₂e`;
    }
    return `${value.toFixed(2)} t CO₂e`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getScopeIcon = (scope: string) => {
    switch (scope.toLowerCase()) {
      case "scope 1":
        return <Factory className="w-5 h-5 text-red-400" />;
      case "scope 2":
        return <Zap className="w-5 h-5 text-yellow-400" />;
      case "scope 3":
        return <Plane className="w-5 h-5 text-blue-400" />;
      default:
        return <TrendingUp className="w-5 h-5 text-gray-400" />;
    }
  };

  const getScopeColor = (scope: string) => {
    switch (scope.toLowerCase()) {
      case "scope 1":
        return "border-red-400/20 bg-red-400/10";
      case "scope 2":
        return "border-yellow-400/20 bg-yellow-400/10";
      case "scope 3":
        return "border-blue-400/20 bg-blue-400/10";
      default:
        return "border-gray-400/20 bg-gray-400/10";
    }
  };

  const [isGeneratingReport, setIsGeneratingReport] = React.useState(false);
  const [reportFormat, setReportFormat] = React.useState<'pdf' | 'csv'>('pdf');

  const downloadReport = async (format: 'pdf' | 'csv' = 'pdf') => {
    try {
      setIsGeneratingReport(true);
      
      // Generate the report
      const response = await fetch(`/api/ghg/reports/generate/${calculation.id}?format=${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const result = await response.json();
      
      if (result.success) {
        // Download the generated report
        const downloadResponse = await fetch(`/api${result.data.downloadUrl}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (!downloadResponse.ok) {
          throw new Error('Failed to download report');
        }

        // Create download link
        const blob = await downloadResponse.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.data.fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error downloading report:', error);
      // You could add a toast notification here
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">Resultados del Cálculo</h3>
          <p className="text-gray-400">
            Período: {calculation.reportingPeriodStart} - {calculation.reportingPeriodEnd}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <select
              value={reportFormat}
              onChange={(e) => setReportFormat(e.target.value as 'pdf' | 'csv')}
              className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-primary-green"
            >
              <option value="pdf">PDF</option>
              <option value="csv">CSV</option>
            </select>
            <Button
              onClick={() => downloadReport(reportFormat)}
              disabled={isGeneratingReport}
              className="bg-primary-green hover:bg-primary-green-hover text-black font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-2" />
              {isGeneratingReport ? 'Generando...' : `Descargar ${reportFormat.toUpperCase()}`}
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-primary-green/20 to-primary-green/10 rounded-lg p-6 border border-primary-green/30">
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-6 h-6 text-primary-green" />
            <span className="text-sm font-medium text-primary-green">Total Emisiones</span>
          </div>
          <div className="text-3xl font-bold text-white mb-1">
            {formatEmissions(calculation.totalEmissions)}
          </div>
          <div className="text-sm text-gray-400">
            Huella de carbono total
          </div>
        </div>

        <div className="bg-red-900/20 rounded-lg p-6 border border-red-500/30">
          <div className="flex items-center gap-3 mb-2">
            <Factory className="w-6 h-6 text-red-400" />
            <span className="text-sm font-medium text-red-400">Scope 1</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {formatEmissions(calculation.scope1Total)}
          </div>
          <div className="text-sm text-gray-400">
            {calculation.totalEmissions > 0 
              ? formatPercentage((calculation.scope1Total / calculation.totalEmissions) * 100)
              : "0%"
            } del total
          </div>
        </div>

        <div className="bg-yellow-900/20 rounded-lg p-6 border border-yellow-500/30">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            <span className="text-sm font-medium text-yellow-400">Scope 2</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {formatEmissions(calculation.scope2Total)}
          </div>
          <div className="text-sm text-gray-400">
            {calculation.totalEmissions > 0 
              ? formatPercentage((calculation.scope2Total / calculation.totalEmissions) * 100)
              : "0%"
            } del total
          </div>
        </div>

        <div className="bg-blue-900/20 rounded-lg p-6 border border-blue-500/30">
          <div className="flex items-center gap-3 mb-2">
            <Plane className="w-6 h-6 text-blue-400" />
            <span className="text-sm font-medium text-blue-400">Scope 3</span>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {formatEmissions(calculation.scope3Total)}
          </div>
          <div className="text-sm text-gray-400">
            {calculation.totalEmissions > 0 
              ? formatPercentage((calculation.scope3Total / calculation.totalEmissions) * 100)
              : "0%"
            } del total
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">
            Distribución por Scope
          </h4>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [formatEmissions(value), "Emisiones"]}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No hay datos para mostrar
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">
            Emisiones por Scope
          </h4>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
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
                />
                <Tooltip
                  formatter={(value: number) => [formatEmissions(value), "Emisiones"]}
                  contentStyle={{
                    backgroundColor: "#1f2937",
                    border: "1px solid #374151",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="emissions" fill="#00FF9D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No hay datos para mostrar
            </div>
          )}
        </div>
      </div>

      {/* Intensity Metrics */}
      {calculation.intensityMetrics && (
        <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
          <h4 className="text-lg font-semibold text-white mb-4">
            Métricas de Intensidad
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {calculation.intensityMetrics.emissionsPerRevenue && (
              <div className="bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <span className="text-sm font-medium text-gray-300">Por Ingresos</span>
                </div>
                <div className="text-xl font-bold text-white">
                  {(calculation.intensityMetrics.emissionsPerRevenue * 1000).toFixed(4)}
                </div>
                <div className="text-sm text-gray-400">kg CO₂e por $ ingresos</div>
              </div>
            )}

            {calculation.intensityMetrics.emissionsPerEmployee && (
              <div className="bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-medium text-gray-300">Por Empleado</span>
                </div>
                <div className="text-xl font-bold text-white">
                  {calculation.intensityMetrics.emissionsPerEmployee.toFixed(2)}
                </div>
                <div className="text-sm text-gray-400">t CO₂e por empleado</div>
              </div>
            )}

            {calculation.intensityMetrics.emissionsPerUnit && (
              <div className="bg-gray-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="w-5 h-5 text-purple-400" />
                  <span className="text-sm font-medium text-gray-300">Por Unidad</span>
                </div>
                <div className="text-xl font-bold text-white">
                  {calculation.intensityMetrics.emissionsPerUnit.toFixed(4)}
                </div>
                <div className="text-sm text-gray-400">
                  t CO₂e {calculation.intensityMetrics.intensityUnit || "por unidad"}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed Breakdown */}
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
        <h4 className="text-lg font-semibold text-white mb-4">
          Desglose Detallado por Scope
        </h4>
        <div className="space-y-4">
          {calculation.scopeBreakdown.map((scope, index) => (
            <div
              key={index}
              className={`rounded-lg border p-4 ${getScopeColor(scope.scope.replace("_", " "))}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getScopeIcon(scope.scope.replace("_", " "))}
                  <div>
                    <h5 className="font-medium text-white">
                      {scope.scope.replace("_", " ").toUpperCase()}
                    </h5>
                    <p className="text-sm text-gray-400">
                      {formatEmissions(scope.totalEmissions)} ({formatPercentage(scope.percentage)})
                    </p>
                  </div>
                </div>
              </div>

              {scope.categories && scope.categories.length > 0 && (
                <div className="space-y-2">
                  <h6 className="text-sm font-medium text-gray-300">Categorías:</h6>
                  {scope.categories.map((category: any, catIndex: number) => (
                    <div
                      key={catIndex}
                      className="flex items-center justify-between bg-gray-700/30 rounded p-2"
                    >
                      <span className="text-sm text-gray-300">
                        {category.category.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase())}
                      </span>
                      <div className="text-right">
                        <div className="text-sm font-medium text-white">
                          {formatEmissions(category.totalCo2eEmissions / 1000)}
                        </div>
                        <div className="text-xs text-gray-400">
                          {formatPercentage(category.percentage || 0)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Calculation Info */}
      <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-300">Información del Cálculo</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-gray-400">Estado:</span>
            <span className="ml-2 text-green-400 font-medium">
              {calculation.status === "calculated" ? "Calculado" : calculation.status}
            </span>
          </div>
          <div>
            <span className="text-gray-400">Calculado:</span>
            <span className="ml-2 text-white">
              {new Date(calculation.calculatedAt).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-400">ID:</span>
            <span className="ml-2 text-white font-mono text-xs">
              {calculation.id}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
