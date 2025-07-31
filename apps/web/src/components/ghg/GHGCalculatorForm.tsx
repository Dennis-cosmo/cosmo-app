import React, { useState } from "react";
import { post } from "../../lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface GHGCalculatorFormProps {
  onClose: () => void;
}

const COLORS = ["#A5CE3A", "#FFD600", "#FF4D4F"];

export default function GHGCalculatorForm({ onClose }: GHGCalculatorFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    scope: "scope_1",
    category: "stationary_combustion",
    activityAmount: "",
    activityUnit: "liters",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // 1. Crear actividad de datos
      const activityData = {
        name: formData.name || "Actividad GHG",
        scope: formData.scope,
        category: formData.category,
        activityAmount: Number(formData.activityAmount),
        activityUnit: formData.activityUnit,
        description: formData.description,
        reportingPeriodStart: new Date().toISOString().split("T")[0],
        reportingPeriodEnd: new Date().toISOString().split("T")[0],
        inputMethod: "manual",
        dataQuality: "estimated",
      };

      // Crear la actividad en el backend
      await post<any>(`${process.env.NEXT_PUBLIC_API_URL}/ghg/activities`, activityData);

      // 2. Crear cálculo
      const calculationData = {
        name: "Cálculo Rápido GHG",
        reportingPeriodStart: new Date().toISOString().split("T")[0],
        reportingPeriodEnd: new Date().toISOString().split("T")[0],
      };

      const calculation = await post<any>(`${process.env.NEXT_PUBLIC_API_URL}/ghg/calculations`, calculationData);

      // 3. Realizar cálculo
      const res = await post<any>(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/calculations/${calculation.id}/calculate`,
        {}
      );

      setResult(res);
    } catch (e: any) {
      setError(e?.message || "Error al calcular emisiones");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading(true);
    setError(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ghg/reports/pdf`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ calculationId: result.id }),
      });

      if (!res.ok) throw new Error("No se pudo generar el PDF");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "reporte_emisiones_ghg.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e: any) {
      setError(e?.message || "Error al descargar el PDF");
    } finally {
      setDownloading(false);
    }
  };

  const chartData = result
    ? [
        { name: "Scope 1", value: result.scope1Total || 0 },
        { name: "Scope 2", value: result.scope2Total || 0 },
        { name: "Scope 3", value: result.scope3Total || 0 },
      ]
    : [];

  return (
    <div className="max-w-2xl mx-auto bg-gray-900/80 rounded-xl p-8 border border-primary-green/30 shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">
          Calculadora de Emisiones GHG
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleCalculate} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nombre de la Actividad
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
              placeholder="Ej: Consumo de combustible"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Scope
            </label>
            <select
              name="scope"
              value={formData.scope}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
            >
              <option value="scope_1">Scope 1 - Emisiones Directas</option>
              <option value="scope_2">Scope 2 - Energía Comprada</option>
              <option value="scope_3">Scope 3 - Otras Indirectas</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Categoría
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
            >
              <option value="stationary_combustion">
                Combustión Estacionaria
              </option>
              <option value="mobile_combustion">Combustión Móvil</option>
              <option value="purchased_electricity">Electricidad</option>
              <option value="purchased_heat">Calefacción</option>
              <option value="purchased_cooling">Refrigeración</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Cantidad
            </label>
            <input
              type="number"
              name="activityAmount"
              value={formData.activityAmount}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
              placeholder="0.00"
              step="0.01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Unidad
            </label>
            <select
              name="activityUnit"
              value={formData.activityUnit}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
            >
              <option value="liters">Litros</option>
              <option value="kWh">kWh</option>
              <option value="kg">kg</option>
              <option value="tonnes">Toneladas</option>
              <option value="MWh">MWh</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Descripción (opcional)
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white focus:outline-none focus:border-primary-green"
            placeholder="Descripción adicional de la actividad..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <button
            type="button"
            className="px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary-green text-black rounded-md hover:bg-primary-green-hover font-semibold transition-colors"
            disabled={loading}
          >
            {loading ? "Calculando..." : "Calcular Emisiones"}
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-900/50 border border-red-500 rounded-md text-red-300">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 bg-gray-800 rounded-lg p-6 text-white">
          <h3 className="text-lg font-bold mb-4 text-primary-green">
            Resultados del Cálculo
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-green">
                {(result.totalEmissions || 0).toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">Total tCO₂e</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-400">
                {(result.scope1Total || 0).toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">Scope 1</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-400">
                {(result.scope2Total || 0).toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">Scope 2</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-blue-400">
                {(result.scope3Total || 0).toFixed(2)}
              </div>
              <div className="text-sm text-gray-400">Scope 3</div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6 justify-center items-center mb-6">
            <div className="w-full md:w-1/2 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                >
                  <XAxis dataKey="name" stroke="#ccc" />
                  <YAxis stroke="#ccc" />
                  <Tooltip formatter={(v: any) => `${v} tCO₂e`} />
                  <Bar dataKey="value" fill="#A5CE3A">
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={COLORS[idx % COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    label
                  >
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={`cell-pie-${idx}`}
                        fill={COLORS[idx % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip formatter={(v: any) => `${v} tCO₂e`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              className="px-4 py-2 bg-primary-green text-black rounded-md hover:bg-primary-green-hover font-semibold transition-colors"
              onClick={handleDownloadPDF}
              disabled={downloading}
            >
              {downloading ? "Generando PDF..." : "Descargar Reporte PDF"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
