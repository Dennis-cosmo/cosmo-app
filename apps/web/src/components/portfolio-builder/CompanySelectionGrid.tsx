"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Building2,
  Leaf,
  TrendingUp,
  MapPin,
  DollarSign,
  Shield,
  CheckCircle,
  XCircle,
  Star,
} from "lucide-react";
import {
  CompanyProfile,
  PortfolioFilters,
} from "@cosmo/shared/src/types/portfolio.types";
import { useAvailableCompanies } from "../../hooks/useAvailableCompanies";

interface CompanySelectionGridProps {
  onCompanySelect: (company: CompanyProfile) => void;
  selectedCompanies: string[];
  filters?: PortfolioFilters;
}

export default function CompanySelectionGrid({
  onCompanySelect,
  selectedCompanies,
  filters,
}: CompanySelectionGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState<PortfolioFilters>(
    filters || {}
  );

  const { companies, loading, error, refetch } =
    useAvailableCompanies(localFilters);

  const filteredCompanies = companies.filter(
    (company) =>
      company.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.industry?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFilterChange = (key: keyof PortfolioFilters, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    refetch(newFilters);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (score >= 60) return <Shield className="w-4 h-4 text-yellow-500" />;
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-green"></div>
        <span className="ml-2 text-gray-400">Cargando empresas...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-400 mb-4">Error al cargar empresas</p>
        <button
          onClick={() => refetch(localFilters)}
          className="px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-primary-green/80"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda y filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Buscar empresas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white hover:bg-gray-700"
        >
          <Filter className="w-4 h-4" />
          Filtros
        </button>
      </div>

      {/* Filtros expandibles */}
      {showFilters && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Score mínimo
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localFilters.minScore || ""}
                onChange={(e) =>
                  handleFilterChange(
                    "minScore",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                placeholder="0-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Alineación taxonomía mínima
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={localFilters.minTaxonomyAlignment || ""}
                onChange={(e) =>
                  handleFilterChange(
                    "minTaxonomyAlignment",
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                placeholder="0-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Con financiamiento verde
              </label>
              <select
                value={localFilters.hasGreenFinancing ? "true" : "false"}
                onChange={(e) =>
                  handleFilterChange(
                    "hasGreenFinancing",
                    e.target.value === "true"
                  )
                }
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
              >
                <option value="false">Cualquiera</option>
                <option value="true">Sí</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Grid de empresas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCompanies.map((company) => {
          const isSelected = selectedCompanies.includes(company.id);

          return (
            <div
              key={company.id}
              className={`relative bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all hover:border-primary-green/50 ${
                isSelected
                  ? "border-primary-green bg-primary-green/10"
                  : "border-gray-700 hover:bg-gray-750"
              }`}
              onClick={() => onCompanySelect(company)}
            >
              {isSelected && (
                <div className="absolute top-2 right-2">
                  <CheckCircle className="w-5 h-5 text-primary-green" />
                </div>
              )}

              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-white text-lg mb-1">
                    {company.companyName}
                  </h3>
                  <p className="text-gray-400 text-sm mb-2">
                    {company.industry}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-300">{company.country}</span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Leaf className="w-4 h-4 text-green-400" />
                  <span
                    className={`font-medium ${getScoreColor(company.overallSustainabilityScore || 0)}`}
                  >
                    {company.overallSustainabilityScore || 0}% ESG
                  </span>
                </div>

                {company.taxonomyAlignmentPercentage && (
                  <div className="flex items-center gap-2 text-sm">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    <span className="text-blue-300">
                      {company.taxonomyAlignmentPercentage}% Taxonomía
                    </span>
                  </div>
                )}

                {company.annualRevenue && (
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="w-4 h-4 text-yellow-400" />
                    <span className="text-yellow-300">
                      {new Intl.NumberFormat("es-ES", {
                        style: "currency",
                        currency: "EUR",
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                      }).format(company.annualRevenue)}
                    </span>
                  </div>
                )}
              </div>

              {company.description && (
                <p className="text-gray-400 text-sm line-clamp-2">
                  {company.description}
                </p>
              )}

              <div className="mt-3 pt-3 border-t border-gray-700">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>Score de riesgo: {company.esgRiskScore || "N/A"}</span>
                  <div className="flex items-center gap-1">
                    {getScoreIcon(company.overallSustainabilityScore || 0)}
                    <span
                      className={getScoreColor(
                        company.overallSustainabilityScore || 0
                      )}
                    >
                      {company.overallSustainabilityScore || 0}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCompanies.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">
            No se encontraron empresas que coincidan con los criterios
          </p>
        </div>
      )}
    </div>
  );
}


