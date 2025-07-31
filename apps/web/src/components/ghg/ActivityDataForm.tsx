"use client";
import React, { useState } from "react";
import { Plus, Factory, Zap, Plane, AlertCircle } from "lucide-react";
import { Button } from "../ui/Button";
import { ActivityData } from "./GhgCalculator";

interface ActivityDataFormProps {
  onSubmit: (data: ActivityData) => void;
  isLoading: boolean;
  editingActivity?: ActivityData | null;
  onCancel?: () => void;
  reportingPeriod?: { start: string; end: string };
}

const SCOPE_OPTIONS = [
  {
    value: "scope_1",
    label: "Scope 1 - Emisiones Directas",
    description: "Combustión estacionaria, móvil, procesos, fugitivas",
    icon: Factory,
    color: "text-red-400",
  },
  {
    value: "scope_2",
    label: "Scope 2 - Energía Indirecta",
    description: "Electricidad, calor, vapor, refrigeración comprados",
    icon: Zap,
    color: "text-yellow-400",
  },
  {
    value: "scope_3",
    label: "Scope 3 - Otras Indirectas",
    description: "Viajes de negocio, transporte, bienes comprados",
    icon: Plane,
    color: "text-blue-400",
  },
];

const CATEGORY_OPTIONS = {
  scope_1: [
    { value: "stationary_combustion", label: "Combustión Estacionaria" },
    { value: "mobile_combustion", label: "Combustión Móvil" },
    { value: "process_emissions", label: "Emisiones de Proceso" },
    { value: "fugitive_emissions", label: "Emisiones Fugitivas" },
  ],
  scope_2: [
    { value: "purchased_electricity", label: "Electricidad Comprada" },
    { value: "purchased_heat", label: "Calor Comprado" },
    { value: "purchased_steam", label: "Vapor Comprado" },
    { value: "purchased_cooling", label: "Refrigeración Comprada" },
  ],
  scope_3: [
    {
      value: "purchased_goods_services",
      label: "Bienes y Servicios Comprados",
    },
    { value: "capital_goods", label: "Bienes de Capital" },
    {
      value: "fuel_energy_activities",
      label: "Actividades de Combustible y Energía",
    },
    { value: "upstream_transportation", label: "Transporte Upstream" },
    { value: "waste_generated", label: "Residuos Generados" },
    { value: "business_travel", label: "Viajes de Negocio" },
    { value: "employee_commuting", label: "Transporte de Empleados" },
    { value: "upstream_leased_assets", label: "Activos Arrendados Upstream" },
    { value: "downstream_transportation", label: "Transporte Downstream" },
    {
      value: "processing_sold_products",
      label: "Procesamiento de Productos Vendidos",
    },
    { value: "use_sold_products", label: "Uso de Productos Vendidos" },
    {
      value: "end_of_life_sold_products",
      label: "Fin de Vida de Productos Vendidos",
    },
    {
      value: "downstream_leased_assets",
      label: "Activos Arrendados Downstream",
    },
    { value: "franchises", label: "Franquicias" },
    { value: "investments", label: "Inversiones" },
  ],
};

const UNIT_OPTIONS_BY_SCOPE = {
  scope_1: [
    // Combustibles
    { value: "liters", label: "Litros (combustible)" },
    { value: "gallons", label: "Galones (combustible)" },
    { value: "m³", label: "Metros cúbicos (gas natural)" },
    { value: "kg", label: "Kilogramos (combustible sólido)" },
    { value: "tonnes", label: "Toneladas (combustible)" },
    // Distancia para vehículos
    { value: "km", label: "Kilómetros (vehículos)" },
    { value: "miles", label: "Millas (vehículos)" },
  ],
  scope_2: [
    // Energía eléctrica
    { value: "kWh", label: "kWh (Kilowatt-hora)" },
    { value: "MWh", label: "MWh (Megawatt-hora)" },
    { value: "GWh", label: "GWh (Gigawatt-hora)" },
    { value: "GJ", label: "GJ (Gigajulio)" },
    // Vapor y calor
    { value: "tonnes", label: "Toneladas (vapor)" },
  ],
  scope_3: [
    // Viajes y transporte
    { value: "km", label: "Kilómetros (viajes)" },
    { value: "miles", label: "Millas (viajes)" },
    // Bienes y servicios
    { value: "units", label: "Unidades (productos)" },
    { value: "kg", label: "Kilogramos (materiales)" },
    { value: "tonnes", label: "Toneladas (materiales)" },
    // Residuos
    { value: "kg", label: "Kilogramos (residuos)" },
    { value: "tonnes", label: "Toneladas (residuos)" },
  ],
};

// Unidades generales como fallback - exactas del backend
const GENERAL_UNIT_OPTIONS = [
  { value: "kWh", label: "kWh (Kilowatt-hora)" },
  { value: "MWh", label: "MWh (Megawatt-hora)" },
  { value: "GWh", label: "GWh (Gigawatt-hora)" },
  { value: "kJ", label: "kJ (Kilojulio)" },
  { value: "MJ", label: "MJ (Megajulio)" },
  { value: "GJ", label: "GJ (Gigajulio)" },
  { value: "liters", label: "Litros" },
  { value: "gallons", label: "Galones" },
  { value: "m³", label: "Metros cúbicos" },
  { value: "kg", label: "Kilogramos" },
  { value: "tonnes", label: "Toneladas" },
  { value: "lbs", label: "Libras" },
  { value: "km", label: "Kilómetros" },
  { value: "miles", label: "Millas" },
  { value: "hours", label: "Horas" },
  { value: "units", label: "Unidades" },
  { value: "currency", label: "Moneda" },
];

const DATA_QUALITY_OPTIONS = [
  {
    value: "measured",
    label: "Medido",
    description: "Datos de medición directa",
  },
  {
    value: "calculated",
    label: "Calculado",
    description: "Calculado a partir de otros datos",
  },
  {
    value: "estimated",
    label: "Estimado",
    description: "Estimación aproximada",
  },
  { value: "proxy", label: "Proxy", description: "Datos sustitutos" },
];

export const ActivityDataForm: React.FC<ActivityDataFormProps> = ({
  onSubmit,
  isLoading,
  editingActivity,
  onCancel,
  reportingPeriod = {
    start: new Date().getFullYear() + "-01-01",
    end: new Date().getFullYear() + "-12-31",
  },
}) => {
  const [formData, setFormData] = useState<Partial<ActivityData>>(
    editingActivity || {
      name: "",
      description: "",
      reportingPeriodStart: new Date().getFullYear() + "-01-01",
      reportingPeriodEnd: new Date().getFullYear() + "-12-31",
      scope: "scope_1",
      category: "stationary_combustion",
      activityAmount: 0,
      activityUnit: "kWh",
      facilityName: "",
      country: "",
      dataQuality: "estimated",
      notes: "",
    }
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showForm, setShowForm] = useState(!!editingActivity);

  // Actualizar formulario cuando se cambia editingActivity
  React.useEffect(() => {
    if (editingActivity) {
      // Convertir fechas si vienen como Date objects
      const formattedActivity = {
        ...editingActivity,
        reportingPeriodStart: editingActivity.reportingPeriodStart
          ? typeof editingActivity.reportingPeriodStart === "string"
            ? editingActivity.reportingPeriodStart.split("T")[0]
            : new Date(editingActivity.reportingPeriodStart)
                .toISOString()
                .split("T")[0]
          : reportingPeriod.start,
        reportingPeriodEnd: editingActivity.reportingPeriodEnd
          ? typeof editingActivity.reportingPeriodEnd === "string"
            ? editingActivity.reportingPeriodEnd.split("T")[0]
            : new Date(editingActivity.reportingPeriodEnd)
                .toISOString()
                .split("T")[0]
          : reportingPeriod.end,
      };
      console.log("Setting form data for editing:", formattedActivity);
      setFormData(formattedActivity);
      setShowForm(true);
    } else {
      setFormData({
        name: "",
        description: "",
        reportingPeriodStart: reportingPeriod.start,
        reportingPeriodEnd: reportingPeriod.end,
        scope: "scope_1",
        category: "stationary_combustion",
        activityAmount: 0,
        activityUnit: "kWh",
        facilityName: "",
        country: "",
        dataQuality: "estimated",
        notes: "",
      });
    }
  }, [editingActivity]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = "El nombre es requerido";
    }

    if (!formData.activityAmount || formData.activityAmount <= 0) {
      newErrors.activityAmount = "La cantidad debe ser mayor a 0";
    }

    if (!formData.reportingPeriodStart) {
      newErrors.reportingPeriodStart = "La fecha de inicio es requerida";
    }

    if (!formData.reportingPeriodEnd) {
      newErrors.reportingPeriodEnd = "La fecha de fin es requerida";
    }

    if (formData.reportingPeriodStart && formData.reportingPeriodEnd) {
      if (
        new Date(formData.reportingPeriodStart) >=
        new Date(formData.reportingPeriodEnd)
      ) {
        newErrors.reportingPeriodEnd =
          "La fecha de fin debe ser posterior a la de inicio";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit(formData as ActivityData);

    // Reset form solo si no estamos editando
    if (!editingActivity) {
      setFormData({
        name: "",
        description: "",
        reportingPeriodStart: reportingPeriod.start,
        reportingPeriodEnd: reportingPeriod.end,
        scope: "scope_1",
        category: "stationary_combustion",
        activityAmount: 0,
        activityUnit: "kWh",
        facilityName: "",
        country: "",
        dataQuality: "estimated",
        notes: "",
      });
      setShowForm(false);
    }
  };

  const handleInputChange = (field: keyof ActivityData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }

    // Update category and unit when scope changes
    if (field === "scope") {
      const firstCategory =
        CATEGORY_OPTIONS[value as keyof typeof CATEGORY_OPTIONS]?.[0];
      const scopeUnits =
        UNIT_OPTIONS_BY_SCOPE[value as keyof typeof UNIT_OPTIONS_BY_SCOPE] ||
        GENERAL_UNIT_OPTIONS;
      const firstUnit = scopeUnits[0];

      if (firstCategory && firstUnit) {
        setFormData((prev) => ({
          ...prev,
          scope: value,
          category: firstCategory.value,
          activityUnit: firstUnit.value,
        }));
      }
    }
  };

  const selectedScope = SCOPE_OPTIONS.find((s) => s.value === formData.scope);
  const availableCategories =
    CATEGORY_OPTIONS[formData.scope as keyof typeof CATEGORY_OPTIONS] || [];

  // Combinar unidades específicas del scope con unidades generales, eliminando duplicados
  const scopeSpecificUnits =
    UNIT_OPTIONS_BY_SCOPE[
      formData.scope as keyof typeof UNIT_OPTIONS_BY_SCOPE
    ] || [];
  const availableUnits = [
    ...scopeSpecificUnits,
    ...GENERAL_UNIT_OPTIONS,
  ].filter(
    (unit, index, self) =>
      index === self.findIndex((u) => u.value === unit.value)
  );

  if (!showForm) {
    return (
      <div className="text-center py-8">
        <Button
          onClick={() => setShowForm(true)}
          className="bg-primary-green hover:bg-primary-green-hover text-black font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Agregar Datos de Actividad
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700/50">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-lg font-medium text-white">
          {editingActivity ? "Editar Actividad" : "Nuevo Dato de Actividad"}
        </h4>
        <button
          onClick={() => {
            setShowForm(false);
            onCancel?.();
          }}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nombre *{" "}
              {editingActivity?.metadata?.isFromTaxonomy && (
                <span className="text-xs text-amber-400">(Taxonomía EU)</span>
              )}
            </label>
            <input
              type="text"
              value={formData.name || ""}
              onChange={(e) => handleInputChange("name", e.target.value)}
              disabled={editingActivity?.metadata?.isFromTaxonomy}
              className={`w-full px-3 py-2 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green ${
                editingActivity?.metadata?.isFromTaxonomy
                  ? "bg-gray-600 border-gray-500 cursor-not-allowed opacity-75"
                  : "bg-gray-700 border-gray-600"
              }`}
              placeholder="ej. Consumo de electricidad oficina"
            />
            {errors.name && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Instalación
            </label>
            <input
              type="text"
              value={formData.facilityName || ""}
              onChange={(e) =>
                handleInputChange("facilityName", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green"
              placeholder="ej. Oficina Principal"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Descripción
          </label>
          <textarea
            value={formData.description || ""}
            onChange={(e) => handleInputChange("description", e.target.value)}
            rows={2}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green"
            placeholder="Descripción detallada de la actividad..."
          />
        </div>

        {/* Reporting Period */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Fecha Inicio *
            </label>
            <input
              type="date"
              value={formData.reportingPeriodStart || ""}
              onChange={(e) =>
                handleInputChange("reportingPeriodStart", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-green"
            />
            {errors.reportingPeriodStart && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.reportingPeriodStart}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Fecha Fin *
            </label>
            <input
              type="date"
              value={formData.reportingPeriodEnd || ""}
              onChange={(e) =>
                handleInputChange("reportingPeriodEnd", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-green"
            />
            {errors.reportingPeriodEnd && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.reportingPeriodEnd}
              </p>
            )}
          </div>
        </div>

        {/* Scope and Category */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Scope *{" "}
              {editingActivity?.metadata?.isFromTaxonomy && (
                <span className="text-xs text-amber-400">(Taxonomía EU)</span>
              )}
            </label>
            <select
              value={formData.scope || ""}
              onChange={(e) => handleInputChange("scope", e.target.value)}
              disabled={editingActivity?.metadata?.isFromTaxonomy}
              className={`w-full px-3 py-2 border rounded-lg text-white focus:outline-none focus:border-primary-green ${
                editingActivity?.metadata?.isFromTaxonomy
                  ? "bg-gray-600 border-gray-500 cursor-not-allowed opacity-75"
                  : "bg-gray-700 border-gray-600"
              }`}
            >
              {SCOPE_OPTIONS.map((scope) => (
                <option key={scope.value} value={scope.value}>
                  {scope.label}
                </option>
              ))}
            </select>
            {selectedScope && (
              <p className="text-gray-400 text-xs mt-1">
                {selectedScope.description}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Categoría *{" "}
              {editingActivity?.metadata?.isFromTaxonomy && (
                <span className="text-xs text-amber-400">(Taxonomía EU)</span>
              )}
            </label>
            <select
              value={formData.category || ""}
              onChange={(e) => handleInputChange("category", e.target.value)}
              disabled={editingActivity?.metadata?.isFromTaxonomy}
              className={`w-full px-3 py-2 border rounded-lg text-white focus:outline-none focus:border-primary-green ${
                editingActivity?.metadata?.isFromTaxonomy
                  ? "bg-gray-600 border-gray-500 cursor-not-allowed opacity-75"
                  : "bg-gray-700 border-gray-600"
              }`}
            >
              {availableCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Activity Amount and Unit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cantidad *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.activityAmount || ""}
              onChange={(e) =>
                handleInputChange(
                  "activityAmount",
                  parseFloat(e.target.value) || 0
                )
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green"
              placeholder="0.00"
            />
            {errors.activityAmount && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.activityAmount}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Unidad *
            </label>
            <select
              value={formData.activityUnit || ""}
              onChange={(e) =>
                handleInputChange("activityUnit", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-green"
            >
              {availableUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Quality and Location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Calidad de Datos
            </label>
            <select
              value={formData.dataQuality || ""}
              onChange={(e) => handleInputChange("dataQuality", e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-green"
            >
              {DATA_QUALITY_OPTIONS.map((quality) => (
                <option key={quality.value} value={quality.value}>
                  {quality.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              País
            </label>
            <select
              value={formData.country || ""}
              onChange={(e) => handleInputChange("country", e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-primary-green"
            >
              <option value="">Seleccionar país</option>
              <option value="ES">España</option>
              <option value="US">Estados Unidos</option>
              <option value="MX">México</option>
              <option value="FR">Francia</option>
              <option value="DE">Alemania</option>
              <option value="GB">Reino Unido</option>
              <option value="IT">Italia</option>
              <option value="BR">Brasil</option>
              <option value="AR">Argentina</option>
              <option value="CO">Colombia</option>
            </select>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Notas
          </label>
          <textarea
            value={formData.notes || ""}
            onChange={(e) => handleInputChange("notes", e.target.value)}
            rows={3}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green"
            placeholder="Notas adicionales, fuente de datos, etc..."
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-700">
          <button
            type="button"
            onClick={() => {
              setShowForm(false);
              onCancel?.();
            }}
            className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-primary-green hover:bg-primary-green-hover text-black font-medium"
          >
            {isLoading
              ? "Guardando..."
              : editingActivity
                ? "Actualizar"
                : "Guardar Datos"}
          </Button>
        </div>
      </form>
    </div>
  );
};
