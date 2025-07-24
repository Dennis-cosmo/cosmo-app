"use client";
import React, { useState, useEffect, useCallback } from "react";
import { Search, Database, Info } from "lucide-react";

interface EmissionFactor {
  id: string;
  name: string;
  description?: string;
  scope: string;
  category: string;
  fuelType?: string;
  co2eTotal: number;
  unit: string;
  dataSource: string;
  country?: string;
  year: number;
  isDefault: boolean;
}

interface EmissionFactorSelectorProps {
  scope: string;
  category: string;
  onSelect: (factor: EmissionFactor) => void;
  selectedFactorId?: string;
}

export const EmissionFactorSelector: React.FC<EmissionFactorSelectorProps> = ({
  scope,
  category,
  onSelect,
  selectedFactorId,
}) => {
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const loadEmissionFactors = useCallback(async () => {
    try {
      setLoading(true);
      // This would call the emission factors API
      const response = await fetch(`/api/ghg/emission-factors?scope=${scope}&category=${category}`);
      
      if (response.ok) {
        const data = await response.json();
        setFactors(data.data || []);
      }
    } catch (error) {
      console.error("Error loading emission factors:", error);
      // For now, use mock data
      setFactors(getMockEmissionFactors(scope, category));
    } finally {
      setLoading(false);
    }
  }, [scope, category]);

  useEffect(() => {
    if (scope && category) {
      loadEmissionFactors();
    }
  }, [scope, category, loadEmissionFactors]);

  const getMockEmissionFactors = (scope: string, category: string): EmissionFactor[] => {
    // Mock data based on scope and category
    const mockFactors: Record<string, EmissionFactor[]> = {
      "scope_1_stationary_combustion": [
        {
          id: "1",
          name: "Gas Natural - Combustión Estacionaria",
          description: "Factor de emisión para gas natural en equipos estacionarios",
          scope: "scope_1",
          category: "stationary_combustion",
          fuelType: "Natural Gas",
          co2eTotal: 0.0532,
          unit: "kWh",
          dataSource: "EPA",
          year: 2024,
          isDefault: true,
        },
        {
          id: "2",
          name: "Diesel - Combustión Estacionaria",
          description: "Factor de emisión para diesel en equipos estacionarios",
          scope: "scope_1",
          category: "stationary_combustion",
          fuelType: "Diesel",
          co2eTotal: 2.69,
          unit: "liters",
          dataSource: "DEFRA",
          year: 2024,
          isDefault: false,
        },
      ],
      "scope_1_mobile_combustion": [
        {
          id: "3",
          name: "Gasolina - Vehículos",
          description: "Factor de emisión para gasolina en vehículos",
          scope: "scope_1",
          category: "mobile_combustion",
          fuelType: "Gasoline",
          co2eTotal: 2.32,
          unit: "liters",
          dataSource: "EPA",
          year: 2024,
          isDefault: true,
        },
      ],
      "scope_2_purchased_electricity": [
        {
          id: "4",
          name: "Electricidad Red - Promedio Global",
          description: "Factor promedio global para electricidad de red",
          scope: "scope_2",
          category: "purchased_electricity",
          fuelType: "Grid Electricity",
          co2eTotal: 0.476,
          unit: "kWh",
          dataSource: "IEA",
          year: 2024,
          isDefault: true,
        },
        {
          id: "5",
          name: "Electricidad Red - Estados Unidos",
          description: "Factor específico para electricidad de red en Estados Unidos",
          scope: "scope_2",
          category: "purchased_electricity",
          fuelType: "Grid Electricity",
          co2eTotal: 0.387,
          unit: "kWh",
          dataSource: "EPA",
          country: "US",
          year: 2024,
          isDefault: false,
        },
      ],
    };

    const key = `${scope}_${category}`;
    return mockFactors[key] || [];
  };

  const filteredFactors = factors.filter(factor =>
    factor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    factor.fuelType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    factor.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedFactor = factors.find(f => f.id === selectedFactorId);

  const getDataSourceColor = (source: string) => {
    const colors: Record<string, string> = {
      EPA: "text-blue-400 bg-blue-400/10",
      DEFRA: "text-green-400 bg-green-400/10",
      IEA: "text-purple-400 bg-purple-400/10",
      IPCC: "text-orange-400 bg-orange-400/10",
      ADEME: "text-pink-400 bg-pink-400/10",
    };
    return colors[source] || "text-gray-400 bg-gray-400/10";
  };

  if (!scope || !category) {
    return (
      <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
        <div className="flex items-center gap-2 text-gray-400">
          <Database className="w-4 h-4" />
          <span className="text-sm">Selecciona scope y categoría para ver factores de emisión</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-primary-green" />
          <h4 className="font-medium text-white">Factores de Emisión</h4>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-sm text-primary-green hover:text-primary-green-hover transition-colors"
        >
          {isOpen ? "Ocultar" : "Seleccionar Factor"}
        </button>
      </div>

      {/* Selected Factor Display */}
      {selectedFactor && (
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h5 className="font-medium text-white">{selectedFactor.name}</h5>
                {selectedFactor.isDefault && (
                  <span className="px-2 py-1 bg-primary-green/20 text-primary-green text-xs rounded">
                    Por defecto
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 mb-2">{selectedFactor.description}</p>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-gray-300">
                  <strong>{selectedFactor.co2eTotal}</strong> kg CO₂e per {selectedFactor.unit}
                </span>
                <span className={`px-2 py-1 rounded text-xs ${getDataSourceColor(selectedFactor.dataSource)}`}>
                  {selectedFactor.dataSource} {selectedFactor.year}
                </span>
                {selectedFactor.country && (
                  <span className="text-gray-400">{selectedFactor.country}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Factor Selection Panel */}
      {isOpen && (
        <div className="bg-gray-800/50 rounded-lg border border-gray-700/50">
          <div className="p-4 border-b border-gray-700/50">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar factores de emisión..."
                className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-primary-green"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-400">
                Cargando factores de emisión...
              </div>
            ) : filteredFactors.length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                No se encontraron factores de emisión
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {filteredFactors.map((factor) => (
                  <button
                    key={factor.id}
                    onClick={() => {
                      onSelect(factor);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      selectedFactorId === factor.id
                        ? "border-primary-green/50 bg-primary-green/10"
                        : "border-gray-700/50 bg-gray-700/30 hover:bg-gray-700/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h6 className="font-medium text-white text-sm">{factor.name}</h6>
                          {factor.isDefault && (
                            <span className="px-1.5 py-0.5 bg-primary-green/20 text-primary-green text-xs rounded">
                              Defecto
                            </span>
                          )}
                        </div>
                        {factor.description && (
                          <p className="text-xs text-gray-400 mb-2">{factor.description}</p>
                        )}
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-gray-300">
                            <strong>{factor.co2eTotal}</strong> kg CO₂e/{factor.unit}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded ${getDataSourceColor(factor.dataSource)}`}>
                            {factor.dataSource}
                          </span>
                          <span className="text-gray-400">{factor.year}</span>
                          {factor.country && (
                            <span className="text-gray-400">{factor.country}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info about emission factors */}
      <div className="bg-blue-900/20 rounded-lg p-3 border border-blue-500/30">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 text-blue-400 mt-0.5" />
          <div className="text-sm">
            <p className="text-blue-300 font-medium mb-1">Factores de Emisión</p>
            <p className="text-blue-200/80">
              Los factores de emisión se obtienen de fuentes oficiales como EPA, DEFRA, IEA e IPCC. 
              Se actualizan anualmente para garantizar la precisión de los cálculos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
