"use client";
import React from "react";
import { Factory, Zap, Plane, BarChart3, TrendingUp } from "lucide-react";
import { ActivityData } from "./GhgCalculator";

interface EmissionsOverviewProps {
  activityData: ActivityData[];
}

export const EmissionsOverview: React.FC<EmissionsOverviewProps> = ({
  activityData,
}) => {
  // Group activity data by scope
  const groupedData = activityData.reduce((acc, item) => {
    // Asignar a 'unknown' si scope es undefined
    const scopeKey = item.scope || 'unknown';
    
    if (!acc[scopeKey]) {
      acc[scopeKey] = [];
    }
    acc[scopeKey].push(item);
    return acc;
  }, {} as Record<string, ActivityData[]>);

  const getScopeInfo = (scope: string) => {
    switch (scope) {
      case "scope_1":
        return {
          label: "Scope 1",
          description: "Emisiones Directas",
          icon: Factory,
          color: "text-red-400",
          bgColor: "bg-red-400/10",
          borderColor: "border-red-400/20",
        };
      case "scope_2":
        return {
          label: "Scope 2",
          description: "Energía Indirecta",
          icon: Zap,
          color: "text-yellow-400",
          bgColor: "bg-yellow-400/10",
          borderColor: "border-yellow-400/20",
        };
      case "scope_3":
        return {
          label: "Scope 3",
          description: "Otras Indirectas",
          icon: Plane,
          color: "text-blue-400",
          bgColor: "bg-blue-400/10",
          borderColor: "border-blue-400/20",
        };
      default:
        return {
          label: "Desconocido",
          description: "",
          icon: BarChart3,
          color: "text-gray-400",
          bgColor: "bg-gray-400/10",
          borderColor: "border-gray-400/20",
        };
    }
  };

  const getCategoryLabel = (category: string) => {
    const categoryLabels: Record<string, string> = {
      stationary_combustion: "Combustión Estacionaria",
      mobile_combustion: "Combustión Móvil",
      process_emissions: "Emisiones de Proceso",
      fugitive_emissions: "Emisiones Fugitivas",
      purchased_electricity: "Electricidad Comprada",
      purchased_heat: "Calor Comprado",
      purchased_steam: "Vapor Comprado",
      purchased_cooling: "Refrigeración Comprada",
      purchased_goods_services: "Bienes y Servicios",
      business_travel: "Viajes de Negocio",
      employee_commuting: "Transporte Empleados",
      upstream_transportation: "Transporte Upstream",
      waste_generated: "Residuos Generados",
    };
    return categoryLabels[category] || category;
  };

  const totalActivities = activityData.length;
  const scopeCounts = {
    scope_1: groupedData.scope_1?.length || 0,
    scope_2: groupedData.scope_2?.length || 0,
    scope_3: groupedData.scope_3?.length || 0,
    unknown: groupedData.unknown?.length || 0
  };

  if (totalActivities === 0) {
    return (
      <div className="bg-gray-800/30 rounded-lg p-8 text-center border border-gray-700/50">
        <BarChart3 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-400 mb-2">
          No hay datos de actividad
        </h3>
        <p className="text-gray-500">
          Agrega datos de actividad para ver el resumen de emisiones
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TrendingUp className="w-5 h-5 text-primary-green" />
        <h3 className="text-lg font-semibold text-white">Resumen de Actividades</h3>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
          <div className="text-2xl font-bold text-white">{totalActivities}</div>
          <div className="text-sm text-gray-400">Total Actividades</div>
        </div>
        
        {Object.entries(scopeCounts).map(([scope, count]) => {
          const scopeInfo = getScopeInfo(scope);
          const ScopeIcon = scopeInfo.icon;
          
          return (
            <div
              key={scope}
              className={`rounded-lg p-4 border ${scopeInfo.bgColor} ${scopeInfo.borderColor}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <ScopeIcon className={`w-4 h-4 ${scopeInfo.color}`} />
                <div className={`text-sm font-medium ${scopeInfo.color}`}>
                  {scopeInfo.label}
                </div>
              </div>
              <div className="text-2xl font-bold text-white">{count}</div>
              <div className="text-xs text-gray-400">{scopeInfo.description}</div>
            </div>
          );
        })}
      </div>

      {/* Detailed Breakdown by Scope */}
      <div className="space-y-4">
        {Object.entries(groupedData).map(([scope, activities]) => {
          const scopeInfo = getScopeInfo(scope);
          const ScopeIcon = scopeInfo.icon;

          // Group activities by category within this scope
          const categorizedActivities = activities.reduce((acc, activity) => {
            // Asignar a 'unknown' si category es undefined o nulo
            const categoryKey = activity.category || 'unknown';
            
            if (!acc[categoryKey]) {
              acc[categoryKey] = [];
            }
            acc[categoryKey].push(activity);
            return acc;
          }, {} as Record<string, ActivityData[]>);

          return (
            <div
              key={scope}
              className={`rounded-lg border ${scopeInfo.bgColor} ${scopeInfo.borderColor}`}
            >
              <div className="p-4 border-b border-gray-700/50">
                <div className="flex items-center gap-3">
                  <ScopeIcon className={`w-5 h-5 ${scopeInfo.color}`} />
                  <div>
                    <h4 className={`font-medium ${scopeInfo.color}`}>
                      {scopeInfo.label} - {scopeInfo.description}
                    </h4>
                    <p className="text-sm text-gray-400">
                      {activities.length} actividad{activities.length !== 1 ? "es" : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                {Object.entries(categorizedActivities).map(([category, categoryActivities]) => (
                  <div key={category} className="bg-gray-800/30 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-white">
                        {getCategoryLabel(category)}
                      </h5>
                      <span className="text-sm text-gray-400">
                        {categoryActivities.length} actividad{categoryActivities.length !== 1 ? "es" : ""}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {categoryActivities.map((activity, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-gray-300 truncate flex-1 mr-2">
                            {activity.name}
                          </span>
                          <span className="text-gray-400 whitespace-nowrap">
                            {activity.activityAmount.toLocaleString()} {activity.activityUnit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Data Quality Summary */}
      <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
        <h4 className="font-medium text-white mb-3">Calidad de Datos</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {["measured", "calculated", "estimated", "proxy"].map((quality) => {
            const count = activityData.filter(item => item.dataQuality === quality).length;
            const percentage = totalActivities > 0 ? (count / totalActivities) * 100 : 0;
            
            const qualityLabels: Record<string, string> = {
              measured: "Medido",
              calculated: "Calculado",
              estimated: "Estimado",
              proxy: "Proxy",
            };

            const qualityColors: Record<string, string> = {
              measured: "text-green-400",
              calculated: "text-blue-400",
              estimated: "text-yellow-400",
              proxy: "text-red-400",
            };

            return (
              <div key={quality} className="text-center">
                <div className={`text-lg font-bold ${qualityColors[quality]}`}>
                  {count}
                </div>
                <div className="text-xs text-gray-400">
                  {qualityLabels[quality]}
                </div>
                <div className="text-xs text-gray-500">
                  {percentage.toFixed(0)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
