import { useState, useEffect } from "react";
import {
  CompanyProfile,
  PortfolioFilters,
} from "@cosmo/shared/src/types/portfolio.types";

interface UseAvailableCompaniesReturn {
  companies: CompanyProfile[];
  loading: boolean;
  error: string | null;
  refetch: (filters?: PortfolioFilters) => void;
}

export function useAvailableCompanies(
  initialFilters?: PortfolioFilters
): UseAvailableCompaniesReturn {
  const [companies, setCompanies] = useState<CompanyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompanies = async (filters?: PortfolioFilters) => {
    try {
      setLoading(true);
      setError(null);

      // Construir query parameters
      const params = new URLSearchParams();

      if (filters?.searchTerm) {
        params.append("searchTerm", filters.searchTerm);
      }

      if (filters?.countries && filters.countries.length > 0) {
        params.append("countries", filters.countries.join(","));
      }

      if (filters?.minScore) {
        params.append("minScore", filters.minScore.toString());
      }

      if (filters?.maxScore) {
        params.append("maxScore", filters.maxScore.toString());
      }

      if (filters?.minTaxonomyAlignment) {
        params.append(
          "minTaxonomyAlignment",
          filters.minTaxonomyAlignment.toString()
        );
      }

      if (
        filters?.sustainabilityLevel &&
        filters.sustainabilityLevel.length > 0
      ) {
        params.append(
          "sustainabilityLevel",
          filters.sustainabilityLevel.join(",")
        );
      }

      if (filters?.minAnnualRevenue) {
        params.append("minAnnualRevenue", filters.minAnnualRevenue.toString());
      }

      if (filters?.maxAnnualRevenue) {
        params.append("maxAnnualRevenue", filters.maxAnnualRevenue.toString());
      }

      if (filters?.minSustainableRevenueRatio) {
        params.append(
          "minSustainableRevenueRatio",
          filters.minSustainableRevenueRatio.toString()
        );
      }

      if (filters?.maxSustainableRevenueRatio) {
        params.append(
          "maxSustainableRevenueRatio",
          filters.maxSustainableRevenueRatio.toString()
        );
      }

      if (filters?.hasGreenFinancing) {
        params.append(
          "hasGreenFinancing",
          filters.hasGreenFinancing.toString()
        );
      }

      if (filters?.minGreenFinancingRatio) {
        params.append(
          "minGreenFinancingRatio",
          filters.minGreenFinancingRatio.toString()
        );
      }

      if (filters?.maxEsgRiskScore) {
        params.append("maxEsgRiskScore", filters.maxEsgRiskScore.toString());
      }

      if (filters?.hasEsgReport) {
        params.append("hasEsgReport", filters.hasEsgReport.toString());
      }

      if (filters?.minOverallESGScore) {
        params.append(
          "minOverallESGScore",
          filters.minOverallESGScore.toString()
        );
      }

      const response = await fetch(
        `/api/portfolios/available-companies?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`Error fetching companies: ${response.statusText}`);
      }

      const data = await response.json();
      setCompanies(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching companies");
      console.error("Error fetching available companies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies(initialFilters);
  }, []);

  const refetch = (filters?: PortfolioFilters) => {
    fetchCompanies(filters);
  };

  return {
    companies,
    loading,
    error,
    refetch,
  };
}


