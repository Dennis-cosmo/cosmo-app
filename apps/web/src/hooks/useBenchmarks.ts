import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

export interface BenchmarkData {
  id: string;
  name: string;
  type: string;
  description: string;
  source: string;
  lastUpdated: string;
  metrics: {
    esgScore: number;
    taxonomyAlignment: number;
    carbonIntensity: number;
    volatility: number;
    sharpeRatio: number;
    totalReturn: number;
  };
  metadata: {
    companiesCount: number;
    marketCap: string;
    region: string;
    sector: string;
  };
}

export interface BenchmarkSearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
  currency: string;
  matchScore: number;
}

interface UseBenchmarksReturn {
  // Estado
  benchmarks: BenchmarkData[];
  searchResults: BenchmarkSearchResult[];
  loading: boolean;
  error: string | null;

  // Acciones
  loadPopularBenchmarks: () => Promise<void>;
  loadESGBenchmarks: () => Promise<void>;
  searchBenchmarks: (keywords: string) => Promise<void>;
  getBenchmarkData: (symbol: string) => Promise<BenchmarkData | null>;
  clearError: () => void;
}

export function useBenchmarks(): UseBenchmarksReturn {
  const { data: session } = useSession();
  const [benchmarks, setBenchmarks] = useState<BenchmarkData[]>([]);
  const [searchResults, setSearchResults] = useState<BenchmarkSearchResult[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadPopularBenchmarks = useCallback(async () => {
    if (!session?.accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/portfolios/benchmarks/popular", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setBenchmarks(result.data || []);
        // Si no hay datos, mostrar mensaje informativo
        if (!result.data || result.data.length === 0) {
          // Verificar si es por rate limit
          if (result.message && result.message.includes("rate limit")) {
            setError("Rate limit alcanzado. Los datos se actualizarán mañana.");
          } else {
            setError("No hay benchmarks disponibles en este momento");
          }
        }
      } else {
        throw new Error(
          result.message ||
            result.error ||
            "Error cargando benchmarks populares"
        );
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
      console.error("Error cargando benchmarks populares:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const loadESGBenchmarks = useCallback(async () => {
    if (!session?.accessToken) return;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch("/api/portfolios/benchmarks/esg", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        setBenchmarks(result.data || []);
        // Si no hay datos, mostrar mensaje informativo
        if (!result.data || result.data.length === 0) {
          // Verificar si es por rate limit
          if (result.message && result.message.includes("rate limit")) {
            setError("Rate limit alcanzado. Los datos se actualizarán mañana.");
          } else {
            setError("No hay benchmarks ESG disponibles en este momento");
          }
        }
      } else {
        throw new Error(
          result.message || result.error || "Error cargando benchmarks ESG"
        );
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Error desconocido";
      setError(errorMessage);
      console.error("Error cargando benchmarks ESG:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const searchBenchmarks = useCallback(
    async (keywords: string) => {
      if (!session?.accessToken || !keywords.trim()) return;

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/portfolios/benchmarks/search?keywords=${encodeURIComponent(keywords)}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.success) {
          setSearchResults(result.data || []);
        } else {
          throw new Error(
            result.message || result.error || "Error buscando benchmarks"
          );
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        setError(errorMessage);
        console.error("Error buscando benchmarks:", err);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  const getBenchmarkData = useCallback(
    async (symbol: string): Promise<BenchmarkData | null> => {
      if (!session?.accessToken) return null;

      try {
        const response = await fetch(`/api/portfolios/benchmarks/${symbol}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.success) {
          return result.data;
        } else {
          throw new Error(
            result.message ||
              result.error ||
              "Error obteniendo datos del benchmark"
          );
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Error desconocido";
        console.error(`Error obteniendo benchmark ${symbol}:`, err);
        return null;
      }
    },
    [session?.accessToken]
  );

  // NO cargar automáticamente para evitar consumir rate limit
  // useEffect(() => {
  //   if (session?.accessToken) {
  //     loadPopularBenchmarks();
  //   }
  // }, [session?.accessToken, loadPopularBenchmarks]);

  return {
    // Estado
    benchmarks,
    searchResults,
    loading,
    error,

    // Acciones
    loadPopularBenchmarks,
    loadESGBenchmarks,
    searchBenchmarks,
    getBenchmarkData,
    clearError,
  };
}
