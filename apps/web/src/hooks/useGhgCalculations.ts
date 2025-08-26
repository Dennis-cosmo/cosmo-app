"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { buildRelativeApiUrl } from "../lib/api-urls";

export interface GhgCalculationData {
  id: string;
  name: string;
  calculatedAt: string;
  reportingPeriod: {
    start: string;
    end: string;
  };
  totals: {
    scope1: number;
    scope2: number;
    scope3: number;
    total: number;
  };
  breakdown: {
    scope1: Record<string, number>;
    scope2: Record<string, number>;
    scope3: Record<string, number>;
  };
}

export const useGhgCalculations = () => {
  const { data: session } = useSession();
  const [latestCalculation, setLatestCalculation] = useState<GhgCalculationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatestCalculation = useCallback(async () => {
    if (!session?.accessToken) return;

    try {
      setIsLoading(true);
      setError(null);

      // Usar API relativa para evitar problemas de CORS y configuración
      const apiUrl = buildRelativeApiUrl('/ghg/dashboard/latest-calculation');
      
      console.log('🔄 Fetching GHG calculation from:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-cache',
      });

      console.log('📡 GHG API Response status:', response.status);

      if (!response.ok) {
        // Manejar diferentes tipos de errores
        if (response.status === 404) {
          console.log('📭 No GHG calculations found');
          setLatestCalculation(null);
          setError(null);
          return;
        }
        
        if (response.status === 401) {
          throw new Error('No autorizado. Por favor, inicia sesión nuevamente.');
        }
        
        if (response.status >= 500) {
          throw new Error('Error del servidor. Intenta nuevamente más tarde.');
        }
        
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Verificar si la respuesta es JSON válido
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('❌ Response is not JSON. Content-Type:', contentType);
        const responseText = await response.text();
        console.error('❌ Response text:', responseText.substring(0, 200));
        throw new Error('El servidor no devolvió una respuesta JSON válida');
      }

      const result = await response.json();
      console.log('✅ GHG calculation result:', result);
      
      if (result.success && result.data) {
        setLatestCalculation(result.data);
      } else {
        setLatestCalculation(null);
      }
    } catch (err: any) {
      console.error("❌ Error fetching latest GHG calculation:", err);
      
      // Mejorar mensajes de error
      let errorMessage = "Error al cargar el último cálculo GHG";
      if (err.message.includes('JSON')) {
        errorMessage = "Error de formato en la respuesta del servidor";
      } else if (err.message.includes('fetch')) {
        errorMessage = "Error de conexión con el servidor";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setLatestCalculation(null);
    } finally {
      setIsLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    if (session?.accessToken) {
      fetchLatestCalculation();
    }
  }, [session?.accessToken, fetchLatestCalculation]);

  return {
    latestCalculation,
    isLoading,
    error,
    refetch: fetchLatestCalculation,
  };
};