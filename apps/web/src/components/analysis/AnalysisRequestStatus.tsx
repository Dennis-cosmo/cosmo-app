"use client";

import React, { useState } from "react";
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Calendar,
  TrendingUp,
  Trash2,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useAnalysisRequests } from "../../hooks/use-analysis-requests";

interface AnalysisRequestStatusProps {
  className?: string;
}

export default function AnalysisRequestStatus({
  className = "",
}: AnalysisRequestStatusProps) {
  const { data: session } = useSession();
  const {
    loading,
    error,
    requests,
    accessStatus,
    getPendingRequest,
    getApprovedRequest,
    hasAccess,
    refresh,
  } = useAnalysisRequests();

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const cancelRequest = async (requestId: string) => {
    if (
      !window.confirm(
        "¿Estás seguro de que quieres cancelar esta solicitud? Esta acción no se puede deshacer."
      )
    ) {
      return;
    }

    setCancelling(true);
    setCancelError(null);

    try {
      const response = await fetch(
        `/api/analysis-requests/${requestId}/cancel`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Error desconocido" }));
        console.error("Cancel error data:", errorData);
        throw new Error(errorData.error || "Error al cancelar la solicitud");
      }

      // Actualizar la lista de solicitudes
      await refresh();
    } catch (error) {
      console.error("Error cancelling request:", error);
      setCancelError(
        error instanceof Error ? error.message : "Error desconocido"
      );
    } finally {
      setCancelling(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-400" />;
      case "approved":
        return <CheckCircle className="w-5 h-5 text-primary-green" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-error-red" />;
      case "expired":
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses =
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case "pending":
        return `${baseClasses} bg-yellow-900/50 text-yellow-300 border border-yellow-700/50`;
      case "approved":
        return `${baseClasses} bg-primary-green/20 text-primary-green border border-primary-green/30`;
      case "rejected":
        return `${baseClasses} bg-error-red/20 text-error-red-light border border-error-red/30`;
      case "expired":
        return `${baseClasses} bg-gray-800/50 text-gray-300 border border-gray-600/50`;
      default:
        return `${baseClasses} bg-gray-800/50 text-gray-300 border border-gray-600/50`;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "approved":
        return "Aprobada";
      case "rejected":
        return "Rechazada";
      case "expired":
        return "Expirada";
      default:
        return status;
    }
  };

  const getRequestTypeText = (type: string) => {
    switch (type) {
      case "one_time":
        return "Una vez";
      case "monthly":
        return "Mensual (30 días)";
      case "unlimited":
        return "Ilimitado";
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <div
        className={`bg-gray-950 border border-border-subtle rounded-lg shadow-lg p-6 backdrop-blur-sm ${className}`}
      >
        <div className="animate-pulse">
          <div className="h-4 bg-gray-800 rounded w-1/4 mb-4"></div>
          <div className="h-3 bg-gray-800 rounded w-full mb-2"></div>
          <div className="h-3 bg-gray-800 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`bg-error-red/10 border border-error-red/30 rounded-lg p-4 backdrop-blur-sm ${className}`}
      >
        <div className="flex">
          <AlertCircle className="w-5 h-5 text-error-red mt-0.5" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-error-red-light">Error</h3>
            <div className="mt-2 text-sm text-error-red">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  const pendingRequest = getPendingRequest();
  const approvedRequest = getApprovedRequest();

  if (requests.length === 0) {
    return null; // No mostrar nada si no hay solicitudes
  }

  return (
    <div
      className={`bg-gray-950 border border-border-subtle rounded-lg shadow-lg p-6 backdrop-blur-sm hover:border-primary-green/50 transition-all duration-300 ${className}`}
    >
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
        <TrendingUp className="w-5 h-5 mr-2 text-primary-green" />
        Estado de Análisis
      </h3>

      {/* Estado de acceso actual */}
      {hasAccess && approvedRequest && (
        <div className="mb-6 p-4 bg-primary-green/10 border border-primary-green/30 rounded-lg backdrop-blur-sm">
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-primary-green mt-0.5" />
            <div className="ml-3 flex-1">
              <h4 className="text-sm font-medium text-primary-green mb-2">
                ¡Tienes acceso activo!
              </h4>
              <div className="text-sm text-gray-300 space-y-1">
                <p>
                  <strong>Tipo:</strong>{" "}
                  {getRequestTypeText(approvedRequest.requestType)}
                </p>
                {accessStatus?.request && (
                  <>
                    <p>
                      <strong>Análisis usados:</strong>{" "}
                      {accessStatus.request.analysisCountUsed}
                      {accessStatus.request.analysisCountLimit &&
                        ` / ${accessStatus.request.analysisCountLimit}`}
                    </p>
                    <p>
                      <strong>Tokens usados:</strong>{" "}
                      {parseInt(
                        String(accessStatus.request.tokensUsed || "0")
                      ).toLocaleString()}
                    </p>
                    <p>
                      <strong>Costo estimado:</strong> $
                      {parseFloat(
                        String(accessStatus.request.estimatedCostUsed || "0")
                      ).toFixed(4)}
                    </p>
                    {accessStatus.request.expiresAt && (
                      <p>
                        <strong>Expira:</strong>{" "}
                        {new Date(
                          accessStatus.request.expiresAt
                        ).toLocaleDateString("es-ES")}
                        {accessStatus.request.daysUntilExpiry &&
                          accessStatus.request.daysUntilExpiry > 0 && (
                            <span className="ml-1 text-primary-green">
                              ({accessStatus.request.daysUntilExpiry} días
                              restantes)
                            </span>
                          )}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error de cancelación */}
      {cancelError && (
        <div className="mb-4 p-4 bg-error-red/10 border border-error-red/30 rounded-lg backdrop-blur-sm">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-error-red mt-0.5" />
            <div className="ml-3">
              <h4 className="text-sm font-medium text-error-red-light">
                Error al cancelar
              </h4>
              <div className="mt-2 text-sm text-error-red">{cancelError}</div>
              <button
                onClick={() => setCancelError(null)}
                className="mt-2 text-xs text-error-red-light hover:text-error-red underline"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Solicitud pendiente */}
      {pendingRequest && (
        <div className="mb-4 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-lg backdrop-blur-sm">
          <div className="flex items-start">
            <Clock className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div className="ml-3 flex-1">
              <h4 className="text-sm font-medium text-yellow-300 mb-2">
                Solicitud pendiente de aprobación
              </h4>
              <div className="text-sm text-gray-300 space-y-1">
                <p>
                  <strong>Tipo solicitado:</strong>{" "}
                  {getRequestTypeText(pendingRequest.requestType)}
                </p>
                <p>
                  <strong>Fecha:</strong>{" "}
                  {new Date(pendingRequest.createdAt).toLocaleDateString(
                    "es-ES"
                  )}
                </p>
                {pendingRequest.companyName && (
                  <p>
                    <strong>Empresa:</strong> {pendingRequest.companyName}
                  </p>
                )}
                <p className="text-xs text-gray-400">
                  Recibirás una respuesta por email cuando sea revisada.
                </p>

                {/* Botón de cancelar */}
                <div className="mt-3 pt-3 border-t border-yellow-700/30">
                  <button
                    onClick={() => cancelRequest(pendingRequest.id)}
                    disabled={cancelling}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md border border-error-red/30 text-error-red-light hover:bg-error-red/10 hover:border-error-red/50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-3 h-3 mr-1.5" />
                    {cancelling ? "Cancelando..." : "Cancelar solicitud"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Historial de solicitudes */}
      {requests.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-white mb-3">
            Historial de solicitudes
          </h4>
          <div className="space-y-3">
            {requests.slice(0, 3).map((request) => (
              <div
                key={request.id}
                className="flex items-center justify-between p-3 bg-gray-800/50 border border-gray-700/50 rounded-lg hover:bg-gray-800/70 transition-colors duration-200 backdrop-blur-sm"
              >
                <div className="flex items-center space-x-3">
                  {getStatusIcon(request.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-white truncate">
                        {getRequestTypeText(request.requestType)}
                      </p>
                      <span className={getStatusBadge(request.status)}>
                        {getStatusText(request.status)}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-gray-400 mt-1">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(request.createdAt).toLocaleDateString("es-ES")}
                      {request.approvedAt && request.status === "approved" && (
                        <span className="ml-2 text-gray-300">
                          • Aprobada:{" "}
                          {new Date(request.approvedAt).toLocaleDateString(
                            "es-ES"
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {request.adminNotes && (
                  <div className="ml-4">
                    <button
                      title={request.adminNotes}
                      className="text-gray-400 hover:text-primary-green transition-colors duration-200"
                    >
                      <AlertCircle className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {requests.length > 3 && (
            <p className="text-xs text-gray-400 mt-2">
              Y {requests.length - 3} solicitud(es) más...
            </p>
          )}
        </div>
      )}
    </div>
  );
}
