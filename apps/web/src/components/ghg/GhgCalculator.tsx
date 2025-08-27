"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useTranslation } from "../../hooks/useTranslation";
import { getClientApiUrl } from "../../lib/api-urls";
import { Button } from "../ui/Button";
import { ActivityDataForm } from "./ActivityDataForm";
import { EmissionsOverview } from "./EmissionsOverview";
import { CalculationResults } from "./CalculationResults";
import {
  AlertCircle,
  BarChart3,
  Calculator,
  CheckCircle,
  Edit,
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
  const { t } = useTranslation();

  const [activeStep, setActiveStep] = useState<
    "input" | "calculate" | "results"
  >("input");

  const [activityDataList, setActivityDataList] = useState<ActivityData[]>([]);
  const [currentCalculation, setCurrentCalculation] =
    useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingActivity, setEditingActivity] = useState<ActivityData | null>(
    null
  );
  const [reportingPeriod, setReportingPeriod] = useState({
    start: new Date().getFullYear() + "-01-01",
    end: new Date().getFullYear() + "-12-31",
  });

  // Usar useCallback para evitar dependencias cíclicas
  const loadActivityData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Inicializar factores de emisión automáticamente si es necesario
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ghg/initialize-emission-factors`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${session?.accessToken}`,
            },
          }
        );
        // No mostrar error si falla, es silencioso para mejor UX
      } catch (e) {
        console.warn("Could not initialize emission factors:", e);
      }

      // Primero intentar cargar datos GHG existentes
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities`,
        {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        }
      );

      let existingData: ActivityData[] = [];
      if (response.ok) {
        const result = await response.json();
        console.log("GET activities response:", result);

        // El backend puede devolver directamente el array o envuelto
        if (Array.isArray(result)) {
          existingData = result;
        } else if (result.success && Array.isArray(result.data)) {
          existingData = result.data || [];
        } else if (result.data && Array.isArray(result.data)) {
          existingData = result.data || [];
        }
      }

      // Si no hay datos existentes, intentar sincronizar desde taxonomías
      if (existingData.length === 0) {
        console.log(
          "No hay datos GHG existentes, sincronizando desde taxonomías..."
        );

        const syncResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities/taxonomy-sync`,
          {
            headers: {
              Authorization: `Bearer ${session?.accessToken}`,
            },
          }
        );

        if (syncResponse.ok) {
          const syncResult = await syncResponse.json();
          console.log("Sync response:", syncResult);

          if (
            (syncResult.success && syncResult.data?.syncedCount > 0) ||
            syncResult.syncedCount > 0
          ) {
            const syncCount =
              syncResult.data?.syncedCount || syncResult.syncedCount;
            console.log(
              `Sincronizadas ${syncCount} actividades desde taxonomías`
            );

            // Recargar datos después de la sincronización
            const reloadResponse = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities`,
              {
                headers: {
                  Authorization: `Bearer ${session?.accessToken}`,
                },
              }
            );

            if (reloadResponse.ok) {
              const reloadResult = await reloadResponse.json();
              console.log("Reload response:", reloadResult);

              if (Array.isArray(reloadResult)) {
                existingData = reloadResult;
              } else if (
                reloadResult.success &&
                Array.isArray(reloadResult.data)
              ) {
                existingData = reloadResult.data || [];
              } else if (
                reloadResult.data &&
                Array.isArray(reloadResult.data)
              ) {
                existingData = reloadResult.data || [];
              }
            }
          }
        }
      }

      // También cargar actividades de taxonomía para mostrar como referencia
      const taxonomyResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities/taxonomy`,
        {
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        }
      );

      let taxonomyActivities: any[] = [];
      if (taxonomyResponse.ok) {
        const taxonomyResult = await taxonomyResponse.json();
        console.log("Taxonomy response:", taxonomyResult);

        if (Array.isArray(taxonomyResult)) {
          taxonomyActivities = taxonomyResult;
        } else if (
          taxonomyResult.success &&
          Array.isArray(taxonomyResult.data)
        ) {
          taxonomyActivities = taxonomyResult.data || [];
        } else if (taxonomyResult.data && Array.isArray(taxonomyResult.data)) {
          taxonomyActivities = taxonomyResult.data || [];
        }
      }

      // Combinar datos existentes con actividades de taxonomía
      const combinedData = [...existingData];

      // Agregar actividades de taxonomía que no estén ya en los datos existentes
      taxonomyActivities.forEach((taxonomyActivity) => {
        const exists = existingData.some(
          (existing) =>
            existing.metadata?.originalActivityId ===
            taxonomyActivity.originalActivityId
        );

        if (!exists) {
          combinedData.push({
            id: taxonomyActivity.id,
            name: taxonomyActivity.name,
            description: taxonomyActivity.description,
            reportingPeriodStart: reportingPeriod.start,
            reportingPeriodEnd: reportingPeriod.end,
            scope: taxonomyActivity.scope,
            category: taxonomyActivity.category,
            activityAmount: 0, // Por completar
            activityUnit: "liters",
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
        setError(
          "No se encontraron actividades. Configure las taxonomías en su perfil primero."
        );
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

  // Función para mapear los datos del frontend al formato del backend
  const mapActivityDataToBackend = (activityData: ActivityData) => {
    // El backend usa snake_case, no UPPERCASE, así que no necesitamos mapear scope
    // Solo asegurar que el formato es correcto

    return {
      name: activityData.name,
      description: activityData.description,
      reportingPeriodStart: activityData.reportingPeriodStart,
      reportingPeriodEnd: activityData.reportingPeriodEnd,
      scope: activityData.scope, // Ya está en el formato correcto: scope_1, scope_2, scope_3
      category: activityData.category, // Ya está en el formato correcto: stationary_combustion, etc.
      activityAmount: activityData.activityAmount,
      activityUnit: activityData.activityUnit, // Ya está en el formato correcto: kWh, liters, etc.
      facilityName: activityData.facilityName,
      country: activityData.country,
      dataQuality: activityData.dataQuality || "estimated", // lowercase
      notes: activityData.notes,
      inputMethod: "manual",
      metadata: activityData.metadata,
    };
  };

  const updateActivityData = async (activityData: ActivityData) => {
    try {
      setIsLoading(true);

      // Si es de taxonomía, actualizar localmente campos editables
      if (activityData.metadata?.isFromTaxonomy) {
        setActivityDataList((prev) =>
          prev.map((item) =>
            item.id === activityData.id
              ? {
                  ...item,
                  activityAmount: activityData.activityAmount,
                  activityUnit: activityData.activityUnit,
                  reportingPeriodStart: activityData.reportingPeriodStart,
                  reportingPeriodEnd: activityData.reportingPeriodEnd,
                  dataQuality: activityData.dataQuality,
                  facilityName: activityData.facilityName,
                  country: activityData.country,
                  notes: activityData.notes,
                  description: activityData.description,
                }
              : item
          )
        );
        setEditingActivity(null);
        setError(null);
        return;
      }

      // Para actividades normales, actualizar en el backend
      const backendData = mapActivityDataToBackend(activityData);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities/${activityData.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify(backendData),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("Update response from backend:", result);

        if (result && result.id) {
          setActivityDataList((prev) =>
            prev.map((item) => (item.id === activityData.id ? result : item))
          );
          setEditingActivity(null);
          setError(null);
        } else {
          setError(
            result.message || "Error al procesar la respuesta del servidor"
          );
        }
      } else {
        const errorText = await response.text();
        let errorMessage = "Error al actualizar datos de actividad";

        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorMessage;

          if (errorData.statusCode === 400 && errorData.message) {
            if (Array.isArray(errorData.message)) {
              errorMessage = errorData.message.join(", ");
            } else {
              errorMessage = errorData.message;
            }
          }
        } catch (e) {
          console.error("Error parsing error response:", e);
        }

        setError(errorMessage);
      }
    } catch (error) {
      console.error("Error updating activity data:", error);
      setError("Error al actualizar datos de actividad");
    } finally {
      setIsLoading(false);
    }
  };

  const addActivityData = async (activityData: ActivityData) => {
    try {
      setIsLoading(true);

      // Mapear los datos al formato esperado por el backend
      const backendData = mapActivityDataToBackend(activityData);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
          body: JSON.stringify(backendData),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("Response from backend:", result);

        // El backend devuelve directamente el objeto, no envuelto en {success, data}
        if (result && result.id) {
          setActivityDataList((prev) => [...prev, result]);
          setError(null);
        } else {
          setError(
            result.message || "Error al procesar la respuesta del servidor"
          );
        }
      } else {
        const errorText = await response.text();
        let errorMessage = "Error al agregar datos de actividad";

        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorMessage;

          // Si es un error de validación, mostrar detalles
          if (errorData.statusCode === 400 && errorData.message) {
            if (Array.isArray(errorData.message)) {
              errorMessage = errorData.message.join(", ");
            } else {
              errorMessage = errorData.message;
            }
          }
        } catch (e) {
          console.error("Error parsing error response:", e);
        }

        setError(errorMessage);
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

      // Verificar si es una actividad de taxonomía (no se puede eliminar via API)
      const activity = activityDataList.find((item) => item.id === id);
      if (activity?.metadata?.isFromTaxonomy) {
        // Solo remover de la lista local, no llamar al backend
        setActivityDataList((prev) => prev.filter((item) => item.id !== id));
        setError(null);
        return;
      }

      // Solo eliminar del backend si no es de taxonomía y tiene un UUID válido
      if (
        id &&
        id.match(
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        )
      ) {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/ghg/activities/${id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${session?.accessToken}`,
            },
          }
        );

        if (response.ok) {
          setActivityDataList((prev) => prev.filter((item) => item.id !== id));
          setError(null);
        } else {
          setError("Error al eliminar datos de actividad");
        }
      } else {
        // Si no es un UUID válido, solo remover de la lista local
        setActivityDataList((prev) => prev.filter((item) => item.id !== id));
        setError(null);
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
      const calculationResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/calculations`,
        {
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
        }
      );

      if (!calculationResponse.ok) {
        throw new Error("Error al crear el cálculo");
      }

      const calculationData = await calculationResponse.json();
      console.log("Calculation creation response:", calculationData);

      // El backend puede devolver directamente el objeto o envuelto
      const calculationId = calculationData.id || calculationData.data?.id;

      // Then, perform the calculation
      const resultResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/calculations/${calculationId}/calculate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
          },
        }
      );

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

  // Función para obtener actividades incompletas (principalmente de taxonomía)
  const getIncompleteActivities = () => {
    return activityDataList.filter((item) => {
      // Verificar si es una actividad de taxonomía con datos incompletos
      if (item.metadata?.isFromTaxonomy) {
        return item.activityAmount === 0 || !item.activityAmount;
      }

      // Para actividades normales, verificar campos obligatorios
      return (
        !item.scope ||
        !item.category ||
        !item.activityAmount ||
        item.activityAmount <= 0 ||
        !item.activityUnit ||
        !item.reportingPeriodStart ||
        !item.reportingPeriodEnd
      );
    });
  };

  // Función para contar actividades completadas por scope
  const getCompletedActivitiesByScope = () => {
    const completedActivities = activityDataList.filter((item) => {
      if (item.metadata?.isFromTaxonomy) {
        return item.activityAmount > 0;
      }
      return (
        item.scope &&
        item.category &&
        item.activityAmount > 0 &&
        item.activityUnit &&
        item.reportingPeriodStart &&
        item.reportingPeriodEnd
      );
    });

    return {
      scope1: completedActivities.filter((item) => item.scope === "scope_1")
        .length,
      scope2: completedActivities.filter((item) => item.scope === "scope_2")
        .length,
      scope3: completedActivities.filter((item) => item.scope === "scope_3")
        .length,
      total: completedActivities.length,
    };
  };

  const validateForCalculation = () => {
    if (activityDataList.length === 0) {
      return t("dashboard.ghg.calculator.validation.complete_missing_data");
    }

    const incompleteActivities = getIncompleteActivities();
    if (incompleteActivities.length > 0) {
      const taxonomyIncomplete = incompleteActivities.filter(
        (item) => item.metadata?.isFromTaxonomy
      );
      const regularIncomplete = incompleteActivities.filter(
        (item) => !item.metadata?.isFromTaxonomy
      );

      if (taxonomyIncomplete.length > 0) {
        return `${taxonomyIncomplete.length} ${t("dashboard.ghg.calculator.validation.activity_amount_required")}`;
      }

      if (regularIncomplete.length > 0) {
        return `${regularIncomplete.length} ${t("dashboard.ghg.calculator.validation.incomplete_activities")}`;
      }
    }

    // Verificar que todos los elementos tengan scope definido
    const itemsWithoutScope = activityDataList.filter((item) => !item.scope);
    if (itemsWithoutScope.length > 0) {
      return t("dashboard.ghg.calculator.validation.scope_required");
    }

    const completedByScope = getCompletedActivitiesByScope();

    if (completedByScope.scope1 === 0 && completedByScope.scope2 === 0) {
      return t("dashboard.ghg.calculator.validation.scope_required");
    }

    if (completedByScope.total === 0) {
      return t("dashboard.ghg.calculator.validation.complete_missing_data");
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
              <h2 className="text-xl font-bold text-white">
                {t("dashboard.ghg.title")}
              </h2>
              <p className="text-gray-400">{t("dashboard.ghg.subtitle")}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-400">
              {t("dashboard.ghg.reporting_period")}:
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={reportingPeriod.start}
                onChange={(e) =>
                  setReportingPeriod((prev) => ({
                    ...prev,
                    start: e.target.value,
                  }))
                }
                className="px-2 py-1 text-xs bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-primary-green"
              />
              <span className="text-gray-400">-</span>
              <input
                type="date"
                value={reportingPeriod.end}
                onChange={(e) =>
                  setReportingPeriod((prev) => ({
                    ...prev,
                    end: e.target.value,
                  }))
                }
                className="px-2 py-1 text-xs bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:border-primary-green"
              />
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
              <h3 className="text-lg font-semibold text-white">
                Datos de Actividad
              </h3>
              <div className="text-sm text-gray-400">
                {activityDataList.length} entradas registradas
              </div>
            </div>

            {/* Activity Data Form */}
            <ActivityDataForm
              onSubmit={editingActivity ? updateActivityData : addActivityData}
              isLoading={isLoading}
              editingActivity={editingActivity}
              onCancel={() => setEditingActivity(null)}
              reportingPeriod={reportingPeriod}
            />

            {/* Activity Data List */}
            {activityDataList.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-md font-medium text-white">
                    Datos Registrados
                  </h4>
                  <div className="text-xs text-gray-400">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                      Auto = Actividades de taxonomía
                    </span>
                  </div>
                </div>
                <div className="grid gap-4">
                  {activityDataList.map((item, _index) => (
                    <div
                      key={item.id || _index}
                      className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-lg border ${item.scope ? getScopeColor(item.scope) : "border-gray-600"}`}
                          >
                            {item.scope ? (
                              getScopeIcon(item.scope)
                            ) : (
                              <AlertCircle className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h5 className="font-medium text-white">
                                {item.name}
                              </h5>
                              {item.metadata?.isFromTaxonomy && (
                                <span className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30">
                                  Taxonomía {item.metadata.source}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-400">
                              {item.activityAmount} {item.activityUnit} •{" "}
                              {item.scope
                                ? item.scope.replace("_", " ").toUpperCase()
                                : "No definido"}
                              {item.metadata?.sectorName && (
                                <span className="ml-2 text-xs text-gray-500">
                                  • {item.metadata.sectorName}
                                </span>
                              )}
                            </p>
                            {item.metadata?.isFromTaxonomy &&
                              item.activityAmount === 0 && (
                                <p className="text-xs text-amber-400 mt-1">
                                  ⚠️ Complete los datos de actividad para
                                  calcular emisiones
                                </p>
                              )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Botón de editar - disponible para todas las actividades */}
                          <button
                            onClick={() => setEditingActivity(item)}
                            className="text-blue-400 hover:text-blue-300 transition-colors p-1"
                            title="Editar actividad"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* Solo mostrar botón de eliminar si no es de taxonomía */}
                          {!item.metadata?.isFromTaxonomy ? (
                            <button
                              onClick={() =>
                                item.id && deleteActivityData(item.id)
                              }
                              className="text-red-400 hover:text-red-300 transition-colors"
                              title="Eliminar actividad"
                            >
                              ×
                            </button>
                          ) : (
                            <span
                              className="text-gray-500 text-xs"
                              title="Las actividades de taxonomía no se pueden eliminar"
                            >
                              Auto
                            </span>
                          )}
                        </div>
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
            <h3 className="text-lg font-semibold text-white">
              Realizar Cálculo
            </h3>

            {/* Progress Overview */}
            <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
              <h4 className="font-medium text-white mb-3">
                Estado de Preparación
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Total Activities */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">
                    {activityDataList.length}
                  </div>
                  <div className="text-xs text-gray-400">Total Actividades</div>
                </div>

                {/* Completed Activities */}
                <div className="text-center">
                  <div
                    className={`text-2xl font-bold ${getCompletedActivitiesByScope().total > 0 ? "text-primary-green" : "text-red-400"}`}
                  >
                    {getCompletedActivitiesByScope().total}
                  </div>
                  <div className="text-xs text-gray-400">Completadas</div>
                </div>

                {/* Incomplete Activities */}
                <div className="text-center">
                  <div
                    className={`text-2xl font-bold ${getIncompleteActivities().length > 0 ? "text-amber-400" : "text-gray-400"}`}
                  >
                    {getIncompleteActivities().length}
                  </div>
                  <div className="text-xs text-gray-400">Incompletas</div>
                </div>

                {/* Completion Percentage */}
                <div className="text-center">
                  <div
                    className={`text-2xl font-bold ${
                      activityDataList.length > 0
                        ? (getCompletedActivitiesByScope().total /
                            activityDataList.length) *
                            100 >=
                          100
                          ? "text-primary-green"
                          : "text-amber-400"
                        : "text-gray-400"
                    }`}
                  >
                    {activityDataList.length > 0
                      ? Math.round(
                          (getCompletedActivitiesByScope().total /
                            activityDataList.length) *
                            100
                        )
                      : 0}
                    %
                  </div>
                  <div className="text-xs text-gray-400">
                    {t("dashboard.ghg.calculator.validation.progress_overview")}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>
                    {t("dashboard.ghg.calculator.validation.progress_overview")}
                  </span>
                  <span>
                    {getCompletedActivitiesByScope().total} de{" "}
                    {activityDataList.length}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      activityDataList.length > 0
                        ? (getCompletedActivitiesByScope().total /
                            activityDataList.length) *
                            100 >=
                          100
                          ? "bg-gradient-to-r from-primary-green to-primary-green-light"
                          : "bg-gradient-to-r from-amber-400 to-amber-300"
                        : "bg-gray-600"
                    }`}
                    style={{
                      width: `${
                        activityDataList.length > 0
                          ? (getCompletedActivitiesByScope().total /
                              activityDataList.length) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Scope Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Scope 1 */}
              <div className="bg-red-900/20 rounded-lg p-4 border border-red-500/30">
                <div className="flex items-center gap-3 mb-2">
                  <Factory className="w-5 h-5 text-red-400" />
                  <span className="font-medium text-red-400">
                    {t("dashboard.ghg.scopes.scope_1.name")}
                  </span>
                </div>
                <div className="text-xl font-bold text-white">
                  {getCompletedActivitiesByScope().scope1}
                </div>
                <div className="text-xs text-gray-400">
                  {t(
                    "dashboard.ghg.calculator.validation.completed_activities"
                  )}
                </div>
              </div>

              {/* Scope 2 */}
              <div className="bg-yellow-900/20 rounded-lg p-4 border border-yellow-500/30">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="w-5 h-5 text-yellow-400" />
                  <span className="font-medium text-yellow-400">
                    {t("dashboard.ghg.scopes.scope_2.name")}
                  </span>
                </div>
                <div className="text-xl font-bold text-white">
                  {getCompletedActivitiesByScope().scope2}
                </div>
                <div className="text-xs text-gray-400">
                  {t(
                    "dashboard.ghg.calculator.validation.completed_activities"
                  )}
                </div>
              </div>

              {/* Scope 3 */}
              <div className="bg-blue-900/20 rounded-lg p-4 border border-blue-500/30">
                <div className="flex items-center gap-3 mb-2">
                  <Plane className="w-5 h-5 text-blue-400" />
                  <span className="font-medium text-blue-400">
                    {t("dashboard.ghg.scopes.scope_3.name")}
                  </span>
                </div>
                <div className="text-xl font-bold text-white">
                  {getCompletedActivitiesByScope().scope3}
                </div>
                <div className="text-xs text-gray-400">
                  {t(
                    "dashboard.ghg.calculator.validation.completed_activities"
                  )}
                </div>
              </div>
            </div>

            {/* Incomplete Activities Warning */}
            {getIncompleteActivities().length > 0 && (
              <div className="bg-amber-900/20 border border-amber-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 mt-0.5" />
                  <div className="flex-1">
                    <h5 className="font-medium text-amber-400 mb-2">
                      {t(
                        "dashboard.ghg.calculator.validation.incomplete_activities"
                      )}
                    </h5>
                    <p className="text-sm text-gray-300 mb-3">
                      {t(
                        "dashboard.ghg.calculator.validation.incomplete_activities_description"
                      )}
                    </p>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {getIncompleteActivities().map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-amber-900/10 rounded p-2 border border-amber-500/20"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
                            <span className="text-sm text-white font-medium">
                              {item.name}
                            </span>
                            {item.metadata?.isFromTaxonomy && (
                              <span className="px-2 py-1 text-xs bg-emerald-500/20 text-emerald-400 rounded-full">
                                {t(
                                  "auth.register_form.step_content.taxonomy.title"
                                )}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => setEditingActivity(item)}
                            className="text-amber-400 hover:text-amber-300 transition-colors text-sm font-medium"
                          >
                            {t(
                              "dashboard.ghg.calculator.validation.complete_activity"
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <EmissionsOverview
              activityData={activityDataList.filter((item) => {
                if (item.metadata?.isFromTaxonomy) {
                  return item.activityAmount > 0;
                }
                return item.scope && item.category && item.activityAmount > 0;
              })}
            />

            {/* Calculation Button */}
            <div className="bg-gray-800/50 rounded-lg border border-gray-700/50 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-white mb-1">
                    {validationError
                      ? t(
                          "dashboard.ghg.calculator.validation.complete_missing_data"
                        )
                      : t(
                          "dashboard.ghg.calculator.validation.ready_to_calculate"
                        )}
                  </h4>
                  <p className="text-sm text-gray-400">
                    {validationError
                      ? t(
                          "dashboard.ghg.calculator.validation.complete_missing_data"
                        )
                      : `${t("dashboard.ghg.calculator.validation.ready_to_calculate")} ${getCompletedActivitiesByScope().total} ${t("dashboard.ghg.calculator.validation.completed_activities")}`}
                  </p>
                  {!validationError &&
                    getCompletedActivitiesByScope().total > 0 && (
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>
                          ✓ Scope 1: {getCompletedActivitiesByScope().scope1}{" "}
                          actividades
                        </span>
                        <span>
                          ✓ Scope 2: {getCompletedActivitiesByScope().scope2}{" "}
                          actividades
                        </span>
                        <span>
                          ✓ Scope 3: {getCompletedActivitiesByScope().scope3}{" "}
                          actividades
                        </span>
                      </div>
                    )}
                </div>
                <Button
                  onClick={performCalculation}
                  disabled={!!validationError || isLoading}
                  className={`font-medium transition-all ${
                    validationError
                      ? "bg-gray-600 text-gray-300 cursor-not-allowed"
                      : "bg-primary-green hover:bg-primary-green-hover text-black"
                  }`}
                >
                  {isLoading
                    ? t("dashboard.ghg.loading")
                    : validationError
                      ? t(
                          "dashboard.ghg.calculator.validation.complete_missing_data"
                        )
                      : "Calcular Emisiones"}
                </Button>
              </div>
            </div>

            {/* Validation Error */}
            {validationError && (
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
                <div>
                  <h5 className="font-medium text-red-400 mb-1">
                    {t(
                      "dashboard.ghg.calculator.validation.incomplete_activities"
                    )}
                  </h5>
                  <p className="text-sm text-red-300">{validationError}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {t(
                      "dashboard.ghg.calculator.validation.complete_missing_data"
                    )}
                  </p>
                </div>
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
