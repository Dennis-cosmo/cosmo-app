"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import {
  CheckCircle,
  Clock,
  Sparkles,
  Mail,
  Users,
  TrendingUp,
} from "lucide-react";

interface AnalysisAccessRequestProps {
  onRequestSent?: () => void;
  className?: string;
}

interface AccessStatus {
  hasAccess: boolean;
  request?: {
    id: string;
    requestType: string;
    analysisCountUsed: number;
    analysisCountLimit?: number;
    tokensUsed: number;
    estimatedCostUsed: number;
    expiresAt?: string;
    daysUntilExpiry?: number;
  };
}

export default function AnalysisAccessRequest({
  onRequestSent,
  className = "",
}: AnalysisAccessRequestProps) {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [accessStatus, setAccessStatus] = useState<AccessStatus | null>(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [formData, setFormData] = useState({
    requestType: "one_time",
    companyName: "",
    businessJustification: "",
    expectedExpenseCount: "",
  });

  // Verificar estado de acceso al montar el componente
  React.useEffect(() => {
    checkAccessStatus();
  }, [session]);

  const checkAccessStatus = async () => {
    if (!session?.accessToken) return;

    try {
      const response = await fetch("/api/analysis-requests/status", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (response.ok) {
        const status = await response.json();
        setAccessStatus(status);
      }
    } catch (error) {
      console.error("Error checking access status:", error);
    }
  };

  const handleSubmitRequest = async () => {
    if (!session?.accessToken) return;

    setIsLoading(true);

    try {
      const response = await fetch("/api/analysis-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          requestType: formData.requestType,
          companyName: formData.companyName || undefined,
          businessJustification: formData.businessJustification || undefined,
          expectedExpenseCount: formData.expectedExpenseCount
            ? parseInt(formData.expectedExpenseCount)
            : undefined,
        }),
      });

      if (response.ok) {
        setRequestSent(true);
        setShowRequestForm(false);
        onRequestSent?.();
      } else {
        const error = await response.json();
        alert(error.message || "Error enviando solicitud");
      }
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Error enviando solicitud");
    } finally {
      setIsLoading(false);
    }
  };

  // Si ya tiene acceso, no mostrar nada
  if (accessStatus?.hasAccess) {
    return null;
  }

  // Si ya envió solicitud, mostrar mensaje de confirmación
  if (requestSent) {
    return (
      <div
        className={`bg-blue-900/30 border border-blue-800 rounded-lg p-6 ${className}`}
      >
        <div className="flex items-center">
          <Clock className="h-8 w-8 text-blue-400 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-blue-200">
              ¡Solicitud enviada!
            </h3>
            <p className="text-blue-100 mt-1">
              Hemos enviado tu solicitud de acceso. Recibirás una respuesta por
              email en las próximas 24 horas.
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm text-blue-300">
          <Mail className="h-4 w-4 mr-2" />
          <span>Notificación enviada a nuestro equipo</span>
        </div>
      </div>
    );
  }

  // Formulario de solicitud
  if (showRequestForm) {
    return (
      <div
        className={`bg-gray-900 border border-gray-700 rounded-lg p-6 ${className}`}
      >
        <div className="flex items-center mb-4">
          <Sparkles className="h-6 w-6 text-primary-green mr-3" />
          <h3 className="text-lg font-medium text-white">
            Solicitar Acceso al Análisis de Sostenibilidad
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Tipo de acceso necesario
            </label>
            <select
              value={formData.requestType}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  requestType: e.target.value,
                }))
              }
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              <option value="one_time">Una sola vez (prueba)</option>
              <option value="monthly">Acceso mensual</option>
              <option value="unlimited">Acceso ilimitado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nombre de la empresa (opcional)
            </label>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  companyName: e.target.value,
                }))
              }
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Mi Empresa S.A."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              ¿Cuántos gastos planeas analizar? (opcional)
            </label>
            <input
              type="number"
              value={formData.expectedExpenseCount}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  expectedExpenseCount: e.target.value,
                }))
              }
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Justificación del negocio (opcional)
            </label>
            <textarea
              value={formData.businessJustification}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  businessJustification: e.target.value,
                }))
              }
              rows={3}
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Necesitamos evaluar la sostenibilidad de nuestros gastos operacionales para cumplir con la taxonomía EU..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => setShowRequestForm(false)}
            className="px-4 py-2 border border-gray-600 text-gray-300 rounded-md hover:bg-gray-800 transition-colors"
            disabled={isLoading}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmitRequest}
            disabled={isLoading}
            className="px-6 py-2 bg-primary-green text-black rounded-md hover:bg-primary-green-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                Enviando...
              </>
            ) : (
              <>
                <Mail className="h-4 w-4 mr-2" />
                Enviar Solicitud
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  // Estado inicial - botón bloqueado con información
  return (
    <div
      className={`bg-gradient-to-r from-gray-900 to-gray-800 border border-gray-700 rounded-lg p-6 ${className}`}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-r from-primary-green to-green-400 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-black" />
          </div>
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-xl font-semibold text-white mb-2">
            Análisis de Sostenibilidad con IA
          </h3>
          <p className="text-gray-300 mb-4">
            Obtén insights detallados sobre la sostenibilidad de tus gastos
            empresariales utilizando nuestra tecnología de IA avanzada.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center text-sm text-gray-300">
              <TrendingUp className="h-4 w-4 text-primary-green mr-2" />
              Clasificación automática
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <CheckCircle className="h-4 w-4 text-primary-green mr-2" />
              Cumplimiento taxonomía EU
            </div>
            <div className="flex items-center text-sm text-gray-300">
              <Users className="h-4 w-4 text-primary-green mr-2" />
              Reportes profesionales
            </div>
          </div>

          <div className="bg-amber-900/30 border border-amber-800/50 rounded-lg p-4 mb-4">
            <div className="flex items-center">
              <Clock className="h-5 w-5 text-amber-400 mr-2" />
              <span className="text-amber-200 font-medium">
                Acceso Controlado
              </span>
            </div>
            <p className="text-amber-100 mt-2 text-sm">
              Estamos finalizando la integración de pagos. Por ahora, el acceso
              al análisis requiere aprobación previa para controlar el uso de
              recursos de IA.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowRequestForm(true)}
              className="flex-1 bg-primary-green text-black px-6 py-3 rounded-md font-medium hover:bg-primary-green-hover transition-colors flex items-center justify-center"
            >
              <Mail className="h-4 w-4 mr-2" />
              Solicitar Acceso
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
