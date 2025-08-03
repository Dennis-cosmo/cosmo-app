import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Info,
} from "lucide-react";
import { Button } from "../ui/Button";
import { useSession } from "next-auth/react";

export interface TaxonomyValidationResult {
  country: string;
  source: string;
  alignmentPercentage: number;
  alignedActivities: number;
  totalActivities: number;
  alignedSectors: string[];
  missingRequirements: string[];
  recommendations: string[];
  lastValidated: string;
  isValid: boolean;
}

export interface GreenFinanceMetrics {
  taxonomyAlignment: number;
  sustainableRevenueRatio: number;
  greenFinancingRatio: number;
  esgRiskScore: number;
  climateRiskScore: number;
  reportingCompliance: number;
  overallScore: number;
}

export interface ReportingFrameworkValidation {
  framework: string;
  complianceLevel: "COMPLIANT" | "PARTIAL" | "NON_COMPLIANT";
  score: number;
  requirements: string[];
  missingRequirements: string[];
  recommendations: string[];
}

interface TaxonomyValidationSectionProps {
  profileId: string;
  isEditing?: boolean;
  hasProfile?: boolean;
}

const TaxonomyValidationSection: React.FC<TaxonomyValidationSectionProps> = ({
  profileId,
  isEditing = false,
  hasProfile = false,
}) => {
  const [validationData, setValidationData] = useState<{
    validationResults: TaxonomyValidationResult[];
    greenFinanceMetrics: GreenFinanceMetrics;
    reportingFrameworks: ReportingFrameworkValidation[];
    esgScore: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastValidated, setLastValidated] = useState<string | null>(null);

  const validateProfile = async () => {
    if (!hasProfile || !profileId) {
      setError("No se puede validar sin un perfil de empresa");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/taxonomy/validation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          setError(
            "Error de autenticación. Por favor, inicia sesión nuevamente."
          );
        } else {
          setError(`Error del servidor: ${response.status}`);
        }
        return;
      }

      const result = await response.json();

      if (result.success) {
        setValidationData(result.data);
        setLastValidated(new Date().toISOString());
      } else {
        setError(result.message || "Error validating profile");
      }
    } catch (err) {
      setError("Error connecting to validation service");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (percentage: number) => {
    if (percentage >= 80)
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (percentage >= 50)
      return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    return <XCircle className="w-5 h-5 text-red-500" />;
  };

  const getStatusColor = (percentage: number) => {
    if (percentage >= 80) return "text-primary-green";
    if (percentage >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getComplianceColor = (level: string) => {
    switch (level) {
      case "COMPLIANT":
        return "text-primary-green";
      case "PARTIAL":
        return "text-yellow-600";
      case "NON_COMPLIANT":
        return "text-red-600";
      default:
        return "text-gray-300";
    }
  };

  const getComplianceIcon = (level: string) => {
    switch (level) {
      case "COMPLIANT":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "PARTIAL":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "NON_COMPLIANT":
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-400" />;
    }
  };

  const formatCurrency = (value: number) => {
    if (typeof value !== "number" || isNaN(value)) {
      return "$0";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    if (typeof value !== "number" || isNaN(value)) {
      return "0.0%";
    }
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="rounded-lg shadow-sm border border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Validación de Estándares Green Finance
          </h3>
          <p className="text-sm text-gray-300 mt-1">
            Análisis de alineación con taxonomías y estándares internacionales
          </p>
        </div>
        <Button
          onClick={validateProfile}
          disabled={loading || !hasProfile}
          className="bg-primary-green hover:bg-primary-green-hover text-black disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Validando..." : "Validar Perfil"}
        </Button>
      </div>

      {lastValidated && (
        <div className="text-xs text-gray-400 mb-4">
          Última validación: {new Date(lastValidated).toLocaleString()}
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-md p-4 mb-6">
          <div className="flex">
            <XCircle className="w-5 h-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-200">{error}</p>
            </div>
          </div>
        </div>
      )}

      {validationData && validationData.greenFinanceMetrics && (
        <div className="space-y-6">
          {/* Métricas de Green Finance */}
          <div className="rounded-lg p-6">
            <h4 className="text-md font-semibold text-white mb-4">
              Métricas de Green Finance
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <div className="rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-300">
                    Score General
                  </span>
                  <TrendingUp className="w-4 h-4 text-green-500" />
                </div>
                <p className="text-2xl font-bold text-white">
                  {typeof validationData.greenFinanceMetrics.overallScore ===
                  "number"
                    ? validationData.greenFinanceMetrics.overallScore.toFixed(1)
                    : "0.0"}
                </p>
                <p className="text-xs text-gray-400">/ 100</p>
              </div>

              <div className="rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-300">
                    Alineación Taxonomía
                  </span>
                  {getStatusIcon(
                    validationData.greenFinanceMetrics.taxonomyAlignment || 0
                  )}
                </div>
                <p
                  className={`text-2xl font-bold ${getStatusColor(validationData.greenFinanceMetrics.taxonomyAlignment || 0)}`}
                >
                  {formatPercentage(
                    validationData.greenFinanceMetrics.taxonomyAlignment || 0
                  )}
                </p>
              </div>

              <div className="rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-300">
                    Ingresos Sostenibles
                  </span>
                  {getStatusIcon(
                    validationData.greenFinanceMetrics
                      .sustainableRevenueRatio || 0
                  )}
                </div>
                <p
                  className={`text-2xl font-bold ${getStatusColor(validationData.greenFinanceMetrics.sustainableRevenueRatio || 0)}`}
                >
                  {formatPercentage(
                    validationData.greenFinanceMetrics
                      .sustainableRevenueRatio || 0
                  )}
                </p>
              </div>

              <div className="rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-300">
                    Financiamiento Verde
                  </span>
                  {getStatusIcon(
                    validationData.greenFinanceMetrics.greenFinancingRatio || 0
                  )}
                </div>
                <p
                  className={`text-2xl font-bold ${getStatusColor(validationData.greenFinanceMetrics.greenFinancingRatio || 0)}`}
                >
                  {formatPercentage(
                    validationData.greenFinanceMetrics.greenFinancingRatio || 0
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Validación por País */}
          <div>
            <h4 className="text-md font-semibold text-white mb-4">
              Alineación por Taxonomía
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {validationData.validationResults &&
                validationData.validationResults.map((result) => (
                  <div
                    key={result.country}
                    className="bg-gray-800/50 border border-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-white">
                          {result.country === "EU"
                            ? "🇪🇺 Unión Europea"
                            : result.country === "CO"
                              ? "🇨🇴 Colombia"
                              : result.country === "CR"
                                ? "🇨🇷 Costa Rica"
                                : result.country === "PA"
                                  ? "🇵🇦 Panamá"
                                  : result.country}
                        </span>
                        {getStatusIcon(result.alignmentPercentage || 0)}
                      </div>
                      <span
                        className={`text-lg font-bold ${getStatusColor(result.alignmentPercentage || 0)}`}
                      >
                        {formatPercentage(result.alignmentPercentage || 0)}
                      </span>
                    </div>

                    <div className="text-sm text-gray-300 space-y-1">
                      <p>
                        Actividades alineadas: {result.alignedActivities || 0}/
                        {result.totalActivities || 0}
                      </p>
                      {result.alignedSectors &&
                        result.alignedSectors.length > 0 && (
                          <p>Sectores: {result.alignedSectors.join(", ")}</p>
                        )}
                    </div>

                    {result.missingRequirements &&
                      result.missingRequirements.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-gray-300 mb-1">
                            Requisitos faltantes:
                          </p>
                          <ul className="text-xs text-gray-300 space-y-1">
                            {result.missingRequirements
                              .slice(0, 2)
                              .map((req, index) => (
                                <li key={index} className="flex items-start">
                                  <XCircle className="w-3 h-3 text-red-400 mt-0.5 mr-1 flex-shrink-0" />
                                  {req}
                                </li>
                              ))}
                            {result.missingRequirements.length > 2 && (
                              <li className="text-gray-400">
                                +{result.missingRequirements.length - 2} más...
                              </li>
                            )}
                          </ul>
                        </div>
                      )}
                  </div>
                ))}
            </div>
          </div>

          {/* Frameworks de Reporting */}
          <div>
            <h4 className="text-md font-semibold text-white mb-4">
              Compliance con Frameworks de Reporting
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {validationData.reportingFrameworks.map((framework) => (
                <div
                  key={framework.framework}
                  className="border border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-white">
                      {framework.framework}
                    </span>
                    {getComplianceIcon(framework.complianceLevel)}
                  </div>

                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-300">Compliance</span>
                      <span
                        className={`text-sm font-semibold ${getComplianceColor(framework.complianceLevel)}`}
                      >
                        {formatPercentage(framework.score)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          framework.complianceLevel === "COMPLIANT"
                            ? "bg-green-500"
                            : framework.complianceLevel === "PARTIAL"
                              ? "bg-yellow-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${framework.score}%` }}
                      />
                    </div>
                  </div>

                  {framework.missingRequirements.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-300 mb-1">
                        Faltantes:
                      </p>
                      <ul className="text-xs text-gray-300 space-y-1">
                        {framework.missingRequirements
                          .slice(0, 2)
                          .map((req, index) => (
                            <li key={index} className="flex items-start">
                              <XCircle className="w-3 h-3 text-red-400 mt-0.5 mr-1 flex-shrink-0" />
                              {req}
                            </li>
                          ))}
                        {framework.missingRequirements.length > 2 && (
                          <li className="text-gray-400">
                            +{framework.missingRequirements.length - 2} más...
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Score ESG */}
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-md font-semibold text-white mb-1">
                  Score ESG Automático
                </h4>
                <p className="text-sm text-gray-300">
                  Evaluación integral de Environmental, Social y Governance
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-white">
                  {validationData.esgScore.toFixed(1)}
                </div>
                <div className="text-sm text-gray-400">/ 100</div>
              </div>
            </div>

            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${
                    validationData.esgScore >= 80
                      ? "bg-green-500"
                      : validationData.esgScore >= 60
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                  style={{ width: `${validationData.esgScore}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Bajo</span>
                <span>Medio</span>
                <span>Alto</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {!validationData && !loading && (
        <div className="text-center py-8">
          <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          {hasProfile ? (
            <>
              <p className="text-gray-300 mb-4">
                Ejecuta la validación para ver el análisis de alineación con
                estándares de green finance
              </p>
              <Button
                onClick={validateProfile}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Iniciar Validación
              </Button>
            </>
          ) : (
            <>
              <p className="text-gray-300 mb-4">
                Completa tu perfil de empresa para poder validar contra
                estándares de green finance
              </p>
              <p className="text-sm text-gray-400">
                La validación estará disponible una vez que hayas guardado tu
                perfil
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TaxonomyValidationSection;
