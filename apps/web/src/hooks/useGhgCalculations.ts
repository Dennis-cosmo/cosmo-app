"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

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

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/ghg/dashboard/latest-calculation`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success && result.data) {
        setLatestCalculation(result.data);
      } else {
        setLatestCalculation(null);
      }
    } catch (err: any) {
      console.error("Error fetching latest GHG calculation:", err);
      setError(err.message || "Error al cargar el último cálculo GHG");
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