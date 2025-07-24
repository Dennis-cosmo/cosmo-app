import { useState, useCallback } from 'react';
import { PortfolioFilters } from '@cosmo/shared/src/types/portfolio.types';

interface UseCompanyFiltersReturn {
  filters: PortfolioFilters;
  updateFilters: (newFilters: Partial<PortfolioFilters>) => void;
  clearFilters: () => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  getFilterSummary: () => string[];
}

const defaultFilters: PortfolioFilters = {
  sectors: [],
  countries: [],
  minScore: undefined,
  maxScore: undefined,
  minTaxonomyAlignment: undefined,
  sustainabilityLevel: [],
  searchTerm: '',
};

export const useCompanyFilters = (): UseCompanyFiltersReturn => {
  const [filters, setFilters] = useState<PortfolioFilters>(defaultFilters);

  const updateFilters = useCallback((newFilters: Partial<PortfolioFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const hasActiveFilters = useCallback((): boolean => {
    return !!(
      (filters.sectors && filters.sectors.length > 0) ||
      (filters.countries && filters.countries.length > 0) ||
      filters.minScore !== undefined ||
      filters.maxScore !== undefined ||
      filters.minTaxonomyAlignment !== undefined ||
      (filters.sustainabilityLevel && filters.sustainabilityLevel.length > 0) ||
      (filters.searchTerm && filters.searchTerm.trim() !== '')
    );
  }, [filters]);

  const getFilterSummary = useCallback(() => {
    const summary: string[] = [];

    if (filters.sectors && filters.sectors.length > 0) {
      summary.push(`${filters.sectors.length} sector(es)`);
    }

    if (filters.countries && filters.countries.length > 0) {
      summary.push(`${filters.countries.length} país(es)`);
    }

    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      const scoreRange = [];
      if (filters.minScore !== undefined) scoreRange.push(`≥${filters.minScore}`);
      if (filters.maxScore !== undefined) scoreRange.push(`≤${filters.maxScore}`);
      summary.push(`Score: ${scoreRange.join(' - ')}`);
    }

    if (filters.minTaxonomyAlignment !== undefined) {
      summary.push(`Taxonomía ≥${filters.minTaxonomyAlignment}%`);
    }

    if (filters.sustainabilityLevel && filters.sustainabilityLevel.length > 0) {
      summary.push(`${filters.sustainabilityLevel.length} nivel(es) de sostenibilidad`);
    }

    if (filters.searchTerm && filters.searchTerm.trim() !== '') {
      summary.push(`Búsqueda: "${filters.searchTerm}"`);
    }

    return summary;
  }, [filters]);

  return {
    filters,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters: hasActiveFilters(),
    getFilterSummary,
  };
}; 