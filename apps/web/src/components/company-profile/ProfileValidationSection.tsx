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
} from "lucide-react";
import { CompanyProfile } from "../../hooks/useCompanyProfile";

interface ValidationResult {
  isValid: boolean;
  missingFields: string[];
  recommendations: string[];
  calculatedFields: Record<string, any>;
  completionPercentage: number;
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
};

export default function ProfileValidationSection({
  profile,
  onValidationComplete,
}: ProfileValidationSectionProps) {
  const { data: session } = useSession();
  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          "Authorization": `Bearer ${session.accessToken}`,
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
      {/* Resumen de validación */}
      <div className="p-6 rounded-lg border border-gray-700 bg-gray-900/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              Validación del Perfil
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
              Completitud del perfil
            </span>
            <span className="text-sm font-medium text-white">
              {validationResult.completionPercentage}%
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary-green to-primary-green-light h-2 rounded-full transition-all duration-500"
              style={{ width: `${validationResult.completionPercentage}%` }}
            ></div>
          </div>
        </div>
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
