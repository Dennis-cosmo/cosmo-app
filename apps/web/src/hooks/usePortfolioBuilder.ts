"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import apiClient from "../lib/api";
import {
  Portfolio,
  CreatePortfolioDto,
  UpdatePortfolioDto,
  PortfolioFilters,
  PortfolioComparison,
} from "@cosmo/shared/src/types/portfolio.types";
import { CompanyProfile } from "./useCompanyProfile";

// Extender CompanyProfile para incluir propiedades específicas del portfolio
interface PortfolioCompany extends CompanyProfile {
  weight?: number;
  notes?: string;
}

interface UsePortfolioBuilderReturn {
  // Portfolios
  portfolios: Portfolio[];
  currentPortfolio: Portfolio | null;
  loading: boolean;
  error: string | null;

  // Companies
  availableCompanies: CompanyProfile[];
  selectedCompanies: PortfolioCompany[];
  companyFilters: PortfolioFilters;

  // Actions
  createPortfolio: (data: CreatePortfolioDto) => Promise<Portfolio>;
  updatePortfolio: (id: string, data: UpdatePortfolioDto) => Promise<Portfolio>;
  deletePortfolio: (id: string) => Promise<void>;
  getPortfolio: (id: string) => Promise<Portfolio>;
  loadPortfolios: () => Promise<void>;

  // Company management
  loadAvailableCompanies: (filters?: PortfolioFilters) => Promise<void>;
  addCompanyToSelection: (company: CompanyProfile) => void;
  removeCompanyFromSelection: (companyId: string) => void;
  updateCompanyWeight: (companyId: string, weight: number) => void;
  updateCompanyNotes: (companyId: string, notes: string) => void;
  clearSelectedCompanies: () => void;

  // Filters
  updateFilters: (filters: Partial<PortfolioFilters>) => void;
  clearFilters: () => void;

  // Portfolio comparison
  comparePortfolios: (portfolioIds: string[]) => Promise<PortfolioComparison>;

  // Contact
  contactCompanies: (
    portfolioId: string,
    companies: string[],
    message?: string
  ) => Promise<void>;
  contactAllPortfolioCompanies: (
    portfolioId: string,
    message?: string
  ) => Promise<void>;

  // Utilities
  calculateTotalWeight: () => number;
  normalizeWeights: () => void;
  validatePortfolio: () => { isValid: boolean; errors: string[] };
}

export const usePortfolioBuilder = (): UsePortfolioBuilderReturn => {
  const { data: session } = useSession();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [currentPortfolio, setCurrentPortfolio] = useState<Portfolio | null>(
    null
  );
  const [availableCompanies, setAvailableCompanies] = useState<
    CompanyProfile[]
  >([]);
  const [selectedCompanies, setSelectedCompanies] = useState<
    PortfolioCompany[]
  >([]);
  const [companyFilters, setCompanyFilters] = useState<PortfolioFilters>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load portfolios on mount
  useEffect(() => {
    if (session?.accessToken) {
      loadPortfolios();
    }
  }, [session?.accessToken]);

  // Load available companies on mount
  useEffect(() => {
    if (session?.accessToken) {
      loadAvailableCompanies();
    }
  }, [session?.accessToken]);

  const loadPortfolios = useCallback(async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get("/portfolios");
      setPortfolios(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Error loading portfolios");
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const getPortfolio = useCallback(
    async (id: string): Promise<Portfolio> => {
      if (!session?.accessToken) throw new Error("No session");

      const response = await apiClient.get(`/portfolios/${id}`);

      setCurrentPortfolio(response.data);
      return response.data;
    },
    [session?.accessToken]
  );

  const createPortfolio = useCallback(
    async (data: CreatePortfolioDto): Promise<Portfolio> => {
      if (!session?.accessToken) throw new Error("No session");

      setLoading(true);
      setError(null);

      try {
        const response = await apiClient.post("/portfolios", data);

        const newPortfolio = response.data;
        setPortfolios((prev) => [...prev, newPortfolio]);
        setCurrentPortfolio(newPortfolio);
        return newPortfolio;
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message || "Error creating portfolio";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  const updatePortfolio = useCallback(
    async (id: string, data: UpdatePortfolioDto): Promise<Portfolio> => {
      if (!session?.accessToken) throw new Error("No session");

      setLoading(true);
      setError(null);

      try {
        const response = await apiClient.put(`/portfolios/${id}`, data);

        const updatedPortfolio = response.data;
        setPortfolios((prev) =>
          prev.map((p) => (p.id === id ? updatedPortfolio : p))
        );
        setCurrentPortfolio(updatedPortfolio);
        return updatedPortfolio;
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message || "Error updating portfolio";
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  const deletePortfolio = useCallback(
    async (id: string): Promise<void> => {
      if (!session?.accessToken) throw new Error("No session");

      try {
        await apiClient.delete(`/portfolios/${id}`);

        setPortfolios((prev) => prev.filter((p) => p.id !== id));
        if (currentPortfolio?.id === id) {
          setCurrentPortfolio(null);
        }
      } catch (err: any) {
        const errorMessage =
          err.response?.data?.message || "Error deleting portfolio";
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    },
    [session?.accessToken, currentPortfolio?.id]
  );

  const loadAvailableCompanies = useCallback(
    async (filters?: PortfolioFilters) => {
      if (!session?.accessToken) return;

      try {
        const params = new URLSearchParams();
        if (filters) {
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              params.append(key, value.toString());
            }
          });
        }

        const response = await apiClient.get(
          `/portfolios/available-companies?${params}`
        );

        setAvailableCompanies(response.data);
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Error loading available companies"
        );
      }
    },
    [session?.accessToken]
  );

  const addCompanyToSelection = useCallback((company: CompanyProfile) => {
    setSelectedCompanies((prev) => {
      const exists = prev.find((c) => c.id === company.id);
      if (exists) return prev;

      return [...prev, { ...company, weight: 0, notes: "" }];
    });
  }, []);

  const removeCompanyFromSelection = useCallback((companyId: string) => {
    setSelectedCompanies((prev) => prev.filter((c) => c.id !== companyId));
  }, []);

  const updateCompanyWeight = useCallback(
    (companyId: string, weight: number) => {
      setSelectedCompanies((prev) =>
        prev.map((company) =>
          company.id === companyId
            ? { ...company, weight: Math.max(0, Math.min(100, weight)) }
            : company
        )
      );
    },
    []
  );

  const updateCompanyNotes = useCallback((companyId: string, notes: string) => {
    setSelectedCompanies((prev) =>
      prev.map((company) =>
        company.id === companyId ? { ...company, notes } : company
      )
    );
  }, []);

  const clearSelectedCompanies = useCallback(() => {
    setSelectedCompanies([]);
  }, []);

  const updateFilters = useCallback((filters: Partial<PortfolioFilters>) => {
    setCompanyFilters((prev) => ({ ...prev, ...filters }));
  }, []);

  const clearFilters = useCallback(() => {
    setCompanyFilters({});
  }, []);

  const calculateTotalWeight = useCallback(() => {
    return selectedCompanies.reduce(
      (sum, company) => sum + (company.weight || 0),
      0
    );
  }, [selectedCompanies]);

  const normalizeWeights = useCallback(() => {
    const totalWeight = calculateTotalWeight();
    if (totalWeight === 0) return;

    setSelectedCompanies((prev) =>
      prev.map((company) => ({
        ...company,
        weight: Math.round(((company.weight || 0) / totalWeight) * 100),
      }))
    );
  }, [calculateTotalWeight]);

  const validatePortfolio = useCallback(() => {
    const errors: string[] = [];

    if (selectedCompanies.length === 0) {
      errors.push("Debes seleccionar al menos una empresa");
    }

    const totalWeight = calculateTotalWeight();
    if (totalWeight !== 100) {
      errors.push(`Los pesos deben sumar 100% (actual: ${totalWeight}%)`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }, [selectedCompanies, calculateTotalWeight]);

  const comparePortfolios = useCallback(
    async (portfolioIds: string[]): Promise<PortfolioComparison> => {
      if (!session?.accessToken) throw new Error("No session");

      // For now, we'll implement a simple comparison
      // In the future, this could be a dedicated endpoint
      const portfolios = await Promise.all(
        portfolioIds.map((id) => getPortfolio(id))
      );

      const comparisonResults =
        portfolios[0]?.portfolioKPIs?.map((kpi) => ({
          kpiType: kpi.kpiType,
          values: portfolios.map((portfolio) => {
            const portfolioKpi = portfolio.portfolioKPIs?.find(
              (pk) => pk.kpiType === kpi.kpiType
            );
            return {
              portfolioId: portfolio.id,
              portfolioName: portfolio.name,
              value: portfolioKpi?.value || 0,
              unit: portfolioKpi?.unit,
            };
          }),
          bestValue: Math.max(
            ...portfolios.map(
              (p) =>
                p.portfolioKPIs?.find((pk) => pk.kpiType === kpi.kpiType)
                  ?.value || 0
            )
          ),
          worstValue: Math.min(
            ...portfolios.map(
              (p) =>
                p.portfolioKPIs?.find((pk) => pk.kpiType === kpi.kpiType)
                  ?.value || 0
            )
          ),
          averageValue:
            portfolios.reduce(
              (sum, p) =>
                sum +
                (p.portfolioKPIs?.find((pk) => pk.kpiType === kpi.kpiType)
                  ?.value || 0),
              0
            ) / portfolios.length,
        })) || [];

      return {
        id: `comparison-${Date.now()}`,
        name: `Comparison of ${portfolios.length} portfolios`,
        portfolios,
        comparisonResults,
        createdAt: new Date(),
      };
    },
    [session?.accessToken, getPortfolio]
  );

  const contactCompanies = useCallback(
    async (portfolioId: string, companies: string[], message?: string) => {
      if (!session?.accessToken) throw new Error("No session");

      // This would be implemented with a contact service
      console.log("Contacting companies:", { portfolioId, companies, message });

      // For now, just log the action
      // In the future, this would send emails or create contact requests
    },
    [session?.accessToken]
  );

  const contactAllPortfolioCompanies = useCallback(
    async (portfolioId: string, message?: string) => {
      const portfolio = await getPortfolio(portfolioId);
      const companyIds = portfolio.portfolioCompanies.map(
        (pc) => pc.companyProfileId
      );
      await contactCompanies(portfolioId, companyIds, message);
    },
    [getPortfolio, contactCompanies]
  );

  return {
    // State
    portfolios,
    currentPortfolio,
    loading,
    error,
    availableCompanies,
    selectedCompanies,
    companyFilters,

    // Actions
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
    getPortfolio,
    loadPortfolios,
    loadAvailableCompanies,

    // Company management
    addCompanyToSelection,
    removeCompanyFromSelection,
    updateCompanyWeight,
    updateCompanyNotes,
    clearSelectedCompanies,

    // Filters
    updateFilters,
    clearFilters,

    // Portfolio comparison
    comparePortfolios,

    // Contact
    contactCompanies,
    contactAllPortfolioCompanies,

    // Utilities
    calculateTotalWeight,
    normalizeWeights,
    validatePortfolio,
  };
};
