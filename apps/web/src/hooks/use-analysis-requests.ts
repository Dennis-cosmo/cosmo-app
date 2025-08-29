"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { buildRelativeApiUrl } from "../lib/api-urls";

export interface AnalysisRequest {
  id: string;
  userId: string;
  requestType: "one_time" | "monthly" | "unlimited";
  status: "pending" | "approved" | "rejected" | "expired";
  companyName?: string;
  businessJustification?: string;
  expectedExpenseCount?: number;
  adminNotes?: string;
  approvedBy?: string;
  approvedAt?: string;
  expiresAt?: string;
  analysisCountUsed: number;
  analysisCountLimit?: number;
  tokensUsed: number;
  estimatedCostUsed: number;
  createdAt: string;
  updatedAt: string;
}

export interface AccessStatus {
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

export function useAnalysisRequests() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requests, setRequests] = useState<AnalysisRequest[]>([]);
  const [accessStatus, setAccessStatus] = useState<AccessStatus | null>(null);

  const fetchAccessStatus = async () => {
    if (!session) return;

    try {
      const apiUrl = buildRelativeApiUrl("/analysis-requests/status");
      console.log("🔄 Fetching access status from:", apiUrl);

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        credentials: "include",
        cache: "no-cache",
      });

      console.log("📡 Access status response:", response.status);

      if (!response.ok) {
        // Verificar si la respuesta es HTML en lugar de JSON
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
          console.error(
            "❌ Received HTML response instead of JSON from:",
            apiUrl
          );
          throw new Error(
            "Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API."
          );
        }

        if (response.status === 401) {
          throw new Error(
            "No autorizado. Por favor, inicia sesión nuevamente."
          );
        }
        throw new Error(
          `Error al verificar estado de acceso (${response.status})`
        );
      }

      // Verificar que la respuesta es JSON válida
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.error("❌ Response is not JSON. Content-Type:", contentType);
        throw new Error("Error del servidor: Respuesta no es JSON válida.");
      }

      const data = await response.json();
      setAccessStatus(data);
    } catch (error) {
      console.error("❌ Error fetching access status:", error);
      setError(error instanceof Error ? error.message : "Error desconocido");
    }
  };

  const fetchMyRequests = async () => {
    if (!session) return;

    try {
      const apiUrl = buildRelativeApiUrl("/analysis-requests/my-requests");
      console.log("🔄 Fetching my requests from:", apiUrl);

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        credentials: "include",
        cache: "no-cache",
      });

      console.log("📡 My requests response:", response.status);

      if (!response.ok) {
        // Verificar si la respuesta es HTML en lugar de JSON
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
          console.error(
            "❌ Received HTML response instead of JSON from:",
            apiUrl
          );
          throw new Error(
            "Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API."
          );
        }

        if (response.status === 401) {
          throw new Error(
            "No autorizado. Por favor, inicia sesión nuevamente."
          );
        }
        throw new Error(`Error al obtener solicitudes (${response.status})`);
      }

      // Verificar que la respuesta es JSON válida
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.error("❌ Response is not JSON. Content-Type:", contentType);
        throw new Error("Error del servidor: Respuesta no es JSON válida.");
      }

      const data = await response.json();
      setRequests(data.requests || []);
    } catch (error) {
      console.error("❌ Error fetching requests:", error);
      setError(error instanceof Error ? error.message : "Error desconocido");
    }
  };

  const refresh = async () => {
    setLoading(true);
    setError(null);

    await Promise.all([fetchAccessStatus(), fetchMyRequests()]);

    setLoading(false);
  };

  useEffect(() => {
    if (session) {
      refresh();
    }
  }, [session]);

  const getPendingRequest = (): AnalysisRequest | null => {
    return requests.find((req) => req.status === "pending") || null;
  };

  const getApprovedRequest = (): AnalysisRequest | null => {
    return requests.find((req) => req.status === "approved") || null;
  };

  const getRejectedRequests = (): AnalysisRequest[] => {
    return requests.filter((req) => req.status === "rejected");
  };

  const hasPendingRequest = !!getPendingRequest();
  const hasAccess = accessStatus?.hasAccess || false;

  return {
    loading,
    error,
    requests,
    accessStatus,
    refresh,
    getPendingRequest,
    getApprovedRequest,
    getRejectedRequests,
    hasPendingRequest,
    hasAccess,
  };
}
