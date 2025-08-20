"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Info,
  TrendingUp,
  Calculator,
  Lightbulb,
  Target,
  RefreshCw,
  Eye,
  EyeOff,
  Building2,
  Users,
  Globe,
  DollarSign,
  Leaf,
  BarChart3,
  Shield,
  Zap,
} from "lucide-react";
import { CompanyProfile } from "../../hooks/useCompanyProfile";

interface ValidationResult {
  isValid: boolean;
  missingFields: string[];
  recommendations: string[];
  calculatedFields: Record<string, any>;
  completionPercentage: number;
  profileCompleteness: number;
  hasPortfolioData: boolean;
  portfolioBuilderStatus: {
    hasBasicInfo: boolean;
    hasFinancialData: boolean;
    hasESGData: boolean;
    isVisible: boolean;
  };
}

interface ProfileValidationSectionProps {
  profile: CompanyProfile;
  onValidationComplete?: (result: ValidationResult) => void;
}

const fieldLabels: Record<string, string> = {
  companyName: "Nombre de la empresa",
  industry: "Industria",
  companySize: "Tamaño de la empresa",
  country: "País",
  description: "Descripción",
  contactEmail: "Email de contacto",
  contactPerson: "Persona de contacto",
  sustainabilityMaturityLevel: "Nivel de madurez en sostenibilidad",
  annualRevenue: "Ingresos anuales",
  totalAssets: "Activos totales",
  ebitda: "EBITDA",
  sustainableRevenueRatio: "Porcentaje de ingresos sostenibles",
  sustainableTurnover: "Facturación sostenible",
  sustainableCapex: "Gastos de capital sostenibles",
  sustainableOpex: "Gastos operativos sostenibles",
  overallESGScore: "Score ESG general",
  taxonomyAlignmentPercentage: "Alineación con taxonomía",
  carbonFootprint: "Huella de carbono",
  totalGreenInvestment: "Inversión verde total",
  greenFinancingRatio: "Ratio de financiamiento verde",
};

const fieldCategories = {
  basic: {
    title: "Información Básica",
    icon: Building2,
    fields: ["companyName", "industry", "country", "description"],
  },
  contact: {
    title: "Información de Contacto",
    icon: Users,
    fields: ["contactEmail", "contactPerson"],
  },
  financial: {
    title: "Datos Financieros",
    icon: DollarSign,
    fields: [
      "sustainableTurnover",
      "sustainableCapex",
      "sustainableOpex",
      "ebitda",
      "annualRevenue",
    ],
  },
  esg: {
    title: "Métricas ESG",
    icon: Leaf,
    fields: [
      "overallESGScore",
      "taxonomyAlignmentPercentage",
      "carbonFootprint",
    ],
  },
  sustainability: {
    title: "Sostenibilidad",
    icon: BarChart3,
    fields: [
      "totalGreenInvestment",
      "sustainableRevenueRatio",
      "greenFinancingRatio",
    ],
  },
};

export function ProfileValidationSection({
  profile,
  onValidationComplete,
}: ProfileValidationSectionProps) {
  const { data: session } = useSession();
  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const validateProfile = async () => {
    setLoading(true);
    setError(null);

    if (!session?.accessToken) {
      setError("No hay token de autenticación disponible");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/company-profile/validation/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify(profile),
      });

      if (response.ok) {
        const result = await response.json();
        setValidationResult(result);
        onValidationComplete?.(result);
      } else {
        setError("Error al validar el perfil");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      validateProfile();
    }
  }, [profile]);

  const getFieldStatus = (fieldName: string) => {
    if (!validationResult) return "unknown";

    const value = profile[fieldName as keyof CompanyProfile];
    if (typeof value === "number") {
      return value > 0 ? "complete" : "missing";
    }
    if (typeof value === "string") {
      return value && value.trim() !== "" ? "complete" : "missing";
    }
    if (typeof value === "boolean") {
      return value !== null && value !== undefined ? "complete" : "missing";
    }
    return value !== null && value !== undefined ? "complete" : "missing";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "complete":
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case "missing":
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "complete":
        return "text-green-400";
      case "missing":
        return "text-red-400";
      default:
        return "text-yellow-400";
    }
  };

  if (loading) {
    return (
      <div className="p-6 rounded-lg border border-gray-700 bg-gray-900/50">
        <div className="flex items-center space-x-2 mb-4">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-green"></div>
          <span className="text-gray-300">Validando perfil...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-lg border border-red-500/30 bg-red-900/20">
        <div className="flex items-center space-x-2 mb-4">
          <XCircle className="w-5 h-5 text-red-400" />
          <span className="text-red-400">Error: {error}</span>
        </div>
        <button
          onClick={validateProfile}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (!validationResult) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header con resumen */}
      <div className="p-6 rounded-lg border border-gray-700 bg-gray-900/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              Validación del Perfil de Empresa
            </h4>
          </div>
          <div className="flex items-center space-x-2">
            {validationResult.isValid ? (
              <CheckCircle className="w-5 h-5 text-primary-green" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
            )}
            <span
              className={`text-sm font-medium ${
                validationResult.isValid
                  ? "text-primary-green"
                  : "text-yellow-400"
              }`}
            >
              {validationResult.isValid ? "Perfil válido" : "Perfil incompleto"}
            </span>
          </div>
        </div>

        {/* Porcentaje de completitud */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-300">
              Completitud general del perfil
            </span>
            <span className="text-sm font-medium text-white">
              {validationResult.profileCompleteness ||
                validationResult.completionPercentage}
              %
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary-green to-primary-green-light h-2 rounded-full transition-all duration-500"
              style={{
                width: `${validationResult.profileCompleteness || validationResult.completionPercentage}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Estado del Portfolio Builder */}
        <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-gray-300">
                Estado para Portfolio Builder
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {validationResult.hasPortfolioData ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <XCircle className="w-4 h-4 text-red-400" />
              )}
              <span
                className={`text-sm font-medium ${
                  validationResult.hasPortfolioData
                    ? "text-green-400"
                    : "text-red-400"
                }`}
              >
                {validationResult.hasPortfolioData ? "Listo" : "Faltan datos"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalles por categorías */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h5 className="text-md font-medium text-white">
            Detalles por categoría
          </h5>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            {showDetails ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            <span>{showDetails ? "Ocultar detalles" : "Mostrar detalles"}</span>
          </button>
        </div>

        {showDetails && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(fieldCategories).map(([categoryKey, category]) => {
              const CategoryIcon = category.icon;
              const completedFields = category.fields.filter(
                (field) => getFieldStatus(field) === "complete"
              );
              const completionPercentage =
                (completedFields.length / category.fields.length) * 100;

              return (
                <div
                  key={categoryKey}
                  className="p-4 rounded-lg border border-gray-700 bg-gray-900/50"
                >
                  <div className="flex items-center space-x-2 mb-3">
                    <CategoryIcon className="w-4 h-4 text-primary-green" />
                    <h6 className="text-sm font-medium text-white">
                      {category.title}
                    </h6>
                  </div>

                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-400">
                        {completedFields.length}/{category.fields.length} campos
                      </span>
                      <span className="text-xs font-medium text-white">
                        {completionPercentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1">
                      <div
                        className={`h-1 rounded-full transition-all duration-300 ${
                          completionPercentage >= 100
                            ? "bg-green-500"
                            : completionPercentage >= 75
                              ? "bg-yellow-500"
                              : completionPercentage >= 50
                                ? "bg-orange-500"
                                : "bg-red-500"
                        }`}
                        style={{ width: `${completionPercentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {category.fields.map((field) => {
                      const status = getFieldStatus(field);
                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className={`${getStatusColor(status)}`}>
                            {fieldLabels[field] || field}
                          </span>
                          {getStatusIcon(status)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Campos faltantes */}
      {validationResult.missingFields.length > 0 && (
        <div className="p-6 rounded-lg border border-yellow-500/30 bg-yellow-900/20">
          <div className="flex items-center space-x-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            <h4 className="text-lg font-medium text-yellow-400">
              Campos requeridos faltantes (
              {validationResult.missingFields.length})
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {validationResult.missingFields.map((field) => (
              <div
                key={field}
                className="flex items-center space-x-2 p-2 bg-yellow-900/30 rounded-lg"
              >
                <XCircle className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-yellow-300">
                  {fieldLabels[field] || field}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Campos calculados */}
      {Object.keys(validationResult.calculatedFields).length > 0 && (
        <div className="p-6 rounded-lg border border-blue-500/30 bg-blue-900/20">
          <div className="flex items-center space-x-2 mb-4">
            <Calculator className="w-5 h-5 text-blue-400" />
            <h4 className="text-lg font-medium text-blue-400">
              Campos calculados automáticamente
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(validationResult.calculatedFields).map(
              ([field, value]) => (
                <div
                  key={field}
                  className="flex items-center justify-between p-3 bg-blue-900/30 rounded-lg"
                >
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-blue-300">
                      {fieldLabels[field] || field}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-white">
                    {typeof value === "number"
                      ? value.toLocaleString()
                      : String(value)}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Recomendaciones */}
      {validationResult.recommendations.length > 0 && (
        <div className="p-6 rounded-lg border border-green-500/30 bg-green-900/20">
          <div className="flex items-center space-x-2 mb-4">
            <Lightbulb className="w-5 h-5 text-green-400" />
            <h4 className="text-lg font-medium text-green-400">
              Recomendaciones ({validationResult.recommendations.length})
            </h4>
          </div>
          <div className="space-y-2">
            {validationResult.recommendations.map((recommendation, index) => (
              <div
                key={index}
                className="flex items-start space-x-2 p-3 bg-green-900/30 rounded-lg"
              >
                <Info className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-green-300">{recommendation}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Botón de revalidación */}
      <div className="flex justify-center">
        <button
          onClick={validateProfile}
          disabled={loading}
          className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Revalidar Perfil</span>
        </button>
      </div>
    </div>
  );
}
