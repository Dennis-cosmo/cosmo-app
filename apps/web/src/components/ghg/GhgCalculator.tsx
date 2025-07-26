"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Button } from "../ui/Button";
import { ActivityDataForm } from "./ActivityDataForm";
import { EmissionsOverview } from "./EmissionsOverview";
import { CalculationResults } from "./CalculationResults";
import {
  AlertCircle,
  BarChart3,
  Calculator,
  CheckCircle,
  Factory,
  Leaf,
  Plane,
  Upload,
  Zap,
} from "lucide-react";

export interface ActivityData {
  id?: string;
  name: string;
  description?: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  scope: "scope_1" | "scope_2" | "scope_3";
  category: string;
  activityAmount: number;
  activityUnit: string;
  emissionFactorId?: string;
  customEmissionFactor?: number;
  facilityName?: string;
  country?: string;
  dataQuality: "measured" | "calculated" | "estimated" | "proxy";
  notes?: string;
  metadata?: {
    isFromTaxonomy?: boolean;
    taxonomyId?: string;
    originalActivityId?: string;
    sectorName?: string;
    country?: string;
    source?: string;
  };
}

export interface CalculationResult {
  id: string;
  name: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  scope1Total: number;
  scope2Total: number;
  scope3Total: number;
  totalEmissions: number;
  scopeBreakdown: any[];
  intensityMetrics?: any;
  status: string;
  calculatedAt: string;
}

export const GhgCalculator: React.FC = () => {
  const { data: session } = useSession();
  const [activeStep, setActiveStep] = useState<"input" | "calculate" | "results">("input");
  const [activityDataList, setActivityDataList] = useState<ActivityData[]>([]);
  const [currentCalculation, setCurrentCalculation] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportingPeriod, _setReportingPeriod] = useState({
    start: new Date().getFullYear() + "-01-01",
    end: new Date().getFullYear() + "-12-31",
  });

  // Usar useCallback para evitar dependencias cíclicas
  const loadActivityData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Primero intentar cargar datos GHG existentes
      const response = await fetch("/api/ghg/activities", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      let existingData: ActivityData[] = [];
      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          existingData = result.data || [];
        }
      }

      // Si no hay datos existentes, intentar sincronizar desde taxonomías
      if (existingData.length === 0) {
        console.log("No hay datos GHG existentes, sincronizando desde taxonomías...");
        
        const syncResponse = await fetch("/api/ghg/activities/taxonomy-sync", {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        });

        if (syncResponse.ok) {
          const syncResult = await syncResponse.json();
          if (syncResult.success && syncResult.data.syncedCount > 0) {
            console.log(`Sincronizadas ${syncResult.data.syncedCount} actividades desde taxonomías`);
            
            // Recargar datos después de la sincronización
            const reloadResponse = await fetch("/api/ghg/activities", {
              headers: {
                Authorization: `Bearer ${session?.accessToken}`,
              },
            });

            if (reloadResponse.ok) {
              const reloadResult = await reloadResponse.json();
              if (reloadResult.success && Array.isArray(reloadResult.data)) {
                existingData = reloadResult.data || [];
              }
            }
          }
        }
      }

      // También cargar actividades de taxonomía para mostrar como referencia
      const taxonomyResponse = await fetch("/api/ghg/activities/taxonomy", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      let taxonomyActivities: any[] = [];
      if (taxonomyResponse.ok) {
        const taxonomyResult = await taxonomyResponse.json();
        if (taxonomyResult.success && Array.isArray(taxonomyResult.data)) {
          taxonomyActivities = taxonomyResult.data || [];
        }
      }

      // Combinar datos existentes con actividades de taxonomía
      const combinedData = [...existingData];
      
      // Agregar actividades de taxonomía que no estén ya en los datos existentes
      taxonomyActivities.forEach(taxonomyActivity => {
        const exists = existingData.some(existing => 
          existing.metadata?.originalActivityId === taxonomyActivity.originalActivityId
        );
        
        if (!exists) {
          combinedData.push({
            id: taxonomyActivity.id,
            name: taxonomyActivity.name,
            description: taxonomyActivity.description,
            reportingPeriodStart: new Date().getFullYear() + "-01-01",
            reportingPeriodEnd: new Date().getFullYear() + "-12-31",
            scope: taxonomyActivity.scope,
            category: taxonomyActivity.category,
            activityAmount: 0, // Por completar
            activityUnit: "LITERS",
            dataQuality: "estimated" as const,
            metadata: {
              isFromTaxonomy: true,
              taxonomyId: taxonomyActivity.taxonomyId,
              originalActivityId: taxonomyActivity.originalActivityId,
              sectorName: taxonomyActivity.sectorName,
              country: taxonomyActivity.country,
              source: taxonomyActivity.source,
            },
          });
        }
      });

      setActivityDataList(combinedData);
      
      if (combinedData.length === 0) {
        setError("No se encontraron actividades. Configure las taxonomías en su perfil primero.");
      } else {
        setError(null);
      }
    } catch (error) {
      console.error("Error loading activity data:", error);
      setError("Error al cargar los datos de actividad");
    } finally {
      setIsLoading(false);
    }
  }, [session?.accessToken]);

  // Load existing activity data on component mount
  useEffect(() => {
    if (session?.accessToken) {
      loadActivityData();
    }
  }, [session?.accessToken, loadActivityData]);

  const addActivityData = async (activityData: ActivityData) => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/ghg/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify(activityData),
      });

      if (response.ok) {
        const result = await response.json();
        setActivityDataList(prev => [...prev, result.data]);
        setError(null);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Error al agregar datos de actividad");
      }
    } catch (error) {
      console.error("Error adding activity data:", error);
      setError("Error al agregar datos de actividad");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteActivityData = async (id: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/ghg/activities/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (response.ok) {
        setActivityDataList(prev => prev.filter(item => item.id !== id));
        setError(null);
      } else {
        setError("Error al eliminar datos de actividad");
      }
    } catch (error) {
      console.error("Error deleting activity data:", error);
      setError("Error al eliminar datos de actividad");
    } finally {
      setIsLoading(false);
    }
  };

  const performCalculation = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // First, create a calculation
      const calculationResponse = await fetch("/api/ghg/calculations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({
          name: `Cálculo GHG ${new Date().getFullYear()}`,
          description: `Cálculo de emisiones para el período ${reportingPeriod.start} - ${reportingPeriod.end}`,
          reportingPeriodStart: reportingPeriod.start,
          reportingPeriodEnd: reportingPeriod.end,
        }),
      });

      if (!calculationResponse.ok) {
        throw new Error("Error al crear el cálculo");
      }

      const calculationData = await calculationResponse.json();
      const calculationId = calculationData.data.id;

      // Then, perform the calculation
      const resultResponse = await fetch(`/api/ghg/calculations/${calculationId}/calculate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (!resultResponse.ok) {
        throw new Error("Error al realizar el cálculo");
      }

      const result = await resultResponse.json();
      setCurrentCalculation(result);
      setActiveStep("results");
    } catch (error) {
      console.error("Error performing calculation:", error);
      setError("Error al realizar el cálculo de emisiones");
    } finally {
      setIsLoading(false);
    }
  };

  const validateForCalculation = () => {
    if (activityDataList.length === 0) {
      return "No hay datos de actividad para calcular";
    }

    const hasScope1 = activityDataList.some(item => item.scope === "scope_1");
    const hasScope2 = activityDataList.some(item => item.scope === "scope_2");

    if (!hasScope1 && !hasScope2) {
      return "Se requieren datos de Scope 1 o Scope 2 para el cálculo";
    }

    return null;
  };

  const getScopeIcon = (scope: string) => {
    switch (scope) {
      case "scope_1":
        return <Factory className="w-4 h-4" />;
      case "scope_2":
        return <Zap className="w-4 h-4" />;
      case "scope_3":
        return <Plane className="w-4 h-4" />;
      default:
        return <Leaf className="w-4 h-4" />;
    }
  };

  const getScopeColor = (scope: string) => {
    switch (scope) {
      case "scope_1":
        return "text-red-400 bg-red-400/10 border-red-400/20";
      case "scope_2":
        return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "scope_3":
        return "text-blue-400 bg-blue-400/10 border-blue-400/20";
      default:
        return "text-gray-400 bg-gray-400/10 border-gray-400/20";
    }
  };

  const validationError = validateForCalculation();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-green/20 rounded-lg">
              <Calculator className="w-6 h-6 text-primary-green" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Calculadora de Emisiones GHG</h2>
              <p className="text-gray-400">Calcula tu huella de carbono siguiendo el GHG Protocol</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-sm text-gray-400">
              Período: {reportingPeriod.start} - {reportingPeriod.end}
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-300">{error}</span>
        </div>
      )}

      {/* Step Navigation */}
      <div className="flex items-center gap-4">
        {[
          { id: "input", label: "Datos de Actividad", icon: Upload },
          { id: "calculate", label: "Calcular", icon: Calculator },
          { id: "results", label: "Resultados", icon: BarChart3 },
        ].map((step, _index) => {
          const StepIcon = step.icon;
          const isActive = activeStep === step.id;
          const isCompleted = 
            (step.id === "input" && activityDataList.length > 0) ||
            (step.id === "calculate" && currentCalculation) ||
            (step.id === "results" && currentCalculation);

          return (
            <button
              key={step.id}
              onClick={() => setActiveStep(step.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                isActive
                  ? "bg-primary-green/20 text-primary-green border border-primary-green/30"
                  : isCompleted
                  ? "bg-green-900/20 text-green-400 border border-green-500/30"
                  : "bg-gray-800/50 text-gray-400 border border-gray-700/50 hover:bg-gray-700/50"
              }`}
            >
              <StepIcon className="w-4 h-4" />
              <span className="font-medium">{step.label}</span>
              {isCompleted && <CheckCircle className="w-4 h-4" />}
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="bg-gray-900/30 rounded-xl border border-gray-700/50">
        {activeStep === "input" && (
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Datos de Actividad</h3>
              <div className="text-sm text-gray-400">
                {activityDataList.length} entradas registradas
              </div>
            </div>

            {/* Activity Data Form */}
            <ActivityDataForm onSubmit={addActivityData} isLoading={isLoading} />

            {/* Activity Data List */}
            {activityDataList.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-md font-medium text-white">Datos Registrados</h4>
                <div className="grid gap-4">
                  {activityDataList.map((item, _index) => (
                    <div
                      key={item.id || _index}
                      className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg border ${item.scope ? getScopeColor(item.scope) : 'border-gray-600'}`}>
                            {item.scope ? getScopeIcon(item.scope) : <AlertCircle className="w-5 h-5 text-gray-400" />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h5 className="font-medium text-white">{item.name}</h5>
                              {item.metadata?.isFromTaxonomy && (
                                <span className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30">
                                  Taxonomía {item.metadata.source}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-400">
                              {item.activityAmount} {item.activityUnit} • {item.scope ? item.scope.replace("_", " ").toUpperCase() : 'No definido'}
                              {item.metadata?.sectorName && (
                                <span className="ml-2 text-xs text-gray-500">
                                  • {item.metadata.sectorName}
                                </span>
                              )}
                            </p>
                            {item.metadata?.isFromTaxonomy && item.activityAmount === 0 && (
                              <p className="text-xs text-amber-400 mt-1">
                                ⚠️ Complete los datos de actividad para calcular emisiones
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => item.id && deleteActivityData(item.id)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeStep === "calculate" && (
          <div className="p-6 space-y-6">
            <h3 className="text-lg font-semibold text-white">Realizar Cálculo</h3>
            
            <EmissionsOverview activityData={activityDataList} />

            <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
              <div>
                <h4 className="font-medium text-white">¿Listo para calcular?</h4>
                <p className="text-sm text-gray-400">
                  Se calcularán las emisiones para {activityDataList.length} actividades
                </p>
              </div>
              <Button
                onClick={performCalculation}
                disabled={!!validationError || isLoading}
                className="bg-primary-green hover:bg-primary-green-hover text-black font-medium"
              >
                {isLoading ? "Calculando..." : "Calcular Emisiones"}
              </Button>
            </div>

            {validationError && (
              <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-300">{validationError}</span>
              </div>
            )}
          </div>
        )}

        {activeStep === "results" && currentCalculation && (
          <div className="p-6">
            <CalculationResults calculation={currentCalculation} />
          </div>
        )}
      </div>
    </div>
  );
};
