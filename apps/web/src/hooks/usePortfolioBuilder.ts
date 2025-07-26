import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { 
  Portfolio, 
  CreatePortfolioDto, 
  UpdatePortfolioDto, 
  PortfolioFilters,
  CompanyProfile,
  PortfolioComparison 
} from '@cosmo/shared/src/types/portfolio.types';

interface UsePortfolioBuilderReturn {
  // Portfolios
  portfolios: Portfolio[];
  currentPortfolio: Portfolio | null;
  loading: boolean;
  error: string | null;
  
  // Companies
  availableCompanies: CompanyProfile[];
  selectedCompanies: CompanyProfile[];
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
  contactCompanies: (portfolioId: string, companies: string[], message?: string) => Promise<void>;
  contactAllPortfolioCompanies: (portfolioId: string, message?: string) => Promise<void>;
  
  // Utilities
  calculateTotalWeight: () => number;
  normalizeWeights: () => void;
  validatePortfolio: () => { isValid: boolean; errors: string[] };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const usePortfolioBuilder = (): UsePortfolioBuilderReturn => {
  const { data: session } = useSession();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [currentPortfolio, setCurrentPortfolio] = useState<Portfolio | null>(null);
  const [availableCompanies, setAvailableCompanies] = useState<CompanyProfile[]>([]);
  const [selectedCompanies, setSelectedCompanies] = useState<CompanyProfile[]>([]);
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
      const response = await axios.get(`${API_BASE_URL}/portfolios`, {
        headers: { Authorization: `Bearer ${session.accessToken}` }
      });
      setPortfolios(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error loading portfolios');
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const getPortfolio = useCallback(async (id: string): Promise<Portfolio> => {
    if (!session?.accessToken) throw new Error('No session');
    
    const response = await axios.get(`${API_BASE_URL}/portfolios/${id}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` }
    });
    
    setCurrentPortfolio(response.data);
    return response.data;
  }, [session?.accessToken]);

  const createPortfolio = useCallback(async (data: CreatePortfolioDto): Promise<Portfolio> => {
    if (!session?.accessToken) throw new Error('No session');
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_BASE_URL}/portfolios`, data, {
        headers: { Authorization: `Bearer ${session.accessToken}` }
      });
      
      const newPortfolio = response.data;
      setPortfolios(prev => [newPortfolio, ...prev]);
      setCurrentPortfolio(newPortfolio);
      
      return newPortfolio;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Error creating portfolio';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const updatePortfolio = useCallback(async (id: string, data: UpdatePortfolioDto): Promise<Portfolio> => {
    if (!session?.accessToken) throw new Error('No session');
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.put(`${API_BASE_URL}/portfolios/${id}`, data, {
        headers: { Authorization: `Bearer ${session.accessToken}` }
      });
      
      const updatedPortfolio = response.data;
      setPortfolios(prev => prev.map(p => p.id === id ? updatedPortfolio : p));
      setCurrentPortfolio(updatedPortfolio);
      
      return updatedPortfolio;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Error updating portfolio';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const deletePortfolio = useCallback(async (id: string): Promise<void> => {
    if (!session?.accessToken) throw new Error('No session');
    
    setLoading(true);
    setError(null);
    
    try {
      await axios.delete(`${API_BASE_URL}/portfolios/${id}`, {
        headers: { Authorization: `Bearer ${session.accessToken}` }
      });
      
      setPortfolios(prev => prev.filter(p => p.id !== id));
      if (currentPortfolio?.id === id) {
        setCurrentPortfolio(null);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Error deleting portfolio';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken, currentPortfolio?.id]);

  const loadAvailableCompanies = useCallback(async (filters?: PortfolioFilters) => {
    if (!session?.accessToken) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              value.forEach(v => params.append(key, v.toString()));
            } else {
              params.append(key, value.toString());
            }
          }
        });
      }
      
      const response = await axios.get(`${API_BASE_URL}/portfolios/available-companies?${params}`, {
        headers: { Authorization: `Bearer ${session.accessToken}` }
      });
      
      setAvailableCompanies(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error loading companies');
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  const addCompanyToSelection = useCallback((company: CompanyProfile) => {
    setSelectedCompanies(prev => {
      const exists = prev.find(c => c.id === company.id);
      if (exists) return prev;
      return [...prev, { ...company, weight: 0, notes: '' }];
    });
  }, []);

  const removeCompanyFromSelection = useCallback((companyId: string) => {
    setSelectedCompanies(prev => prev.filter(c => c.id !== companyId));
  }, []);

  const updateCompanyWeight = useCallback((companyId: string, weight: number) => {
    setSelectedCompanies(prev => 
      prev.map(c => c.id === companyId ? { ...c, weight } : c)
    );
  }, []);

  const updateCompanyNotes = useCallback((companyId: string, notes: string) => {
    setSelectedCompanies(prev => 
      prev.map(c => c.id === companyId ? { ...c, notes } : c)
    );
  }, []);

  const clearSelectedCompanies = useCallback(() => {
    setSelectedCompanies([]);
  }, []);

  const updateFilters = useCallback((filters: Partial<PortfolioFilters>) => {
    setCompanyFilters(prev => ({ ...prev, ...filters }));
  }, []);

  const clearFilters = useCallback(() => {
    setCompanyFilters({});
  }, []);

  const calculateTotalWeight = useCallback(() => {
    return selectedCompanies.reduce((sum, company) => sum + (company.weight || 0), 0);
  }, [selectedCompanies]);

  const normalizeWeights = useCallback(() => {
    const totalWeight = calculateTotalWeight();
    if (totalWeight === 0) return;
    
    setSelectedCompanies(prev => 
      prev.map(company => ({
        ...company,
        weight: Math.round((company.weight / totalWeight) * 100)
      }))
    );
  }, [calculateTotalWeight]);

  const validatePortfolio = useCallback(() => {
    const errors: string[] = [];
    
    if (selectedCompanies.length === 0) {
      errors.push('Debes seleccionar al menos una empresa');
    }
    
    const totalWeight = calculateTotalWeight();
    if (totalWeight !== 100) {
      errors.push(`Los pesos deben sumar 100% (actual: ${totalWeight}%)`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }, [selectedCompanies, calculateTotalWeight]);

  const comparePortfolios = useCallback(async (portfolioIds: string[]): Promise<PortfolioComparison> => {
    if (!session?.accessToken) throw new Error('No session');
    
    // For now, we'll implement a simple comparison
    // In the future, this could be a dedicated endpoint
    const portfolios = await Promise.all(portfolioIds.map(id => getPortfolio(id)));
    
    const comparisonResults = portfolios[0]?.portfolioKPIs?.map(kpi => ({
      kpiType: kpi.kpiType,
      values: portfolios.map(portfolio => {
        const portfolioKpi = portfolio.portfolioKPIs?.find(pk => pk.kpiType === kpi.kpiType);
        return {
          portfolioId: portfolio.id,
          portfolioName: portfolio.name,
          value: portfolioKpi?.value || 0,
          unit: portfolioKpi?.unit
        };
      }),
      bestValue: Math.max(...portfolios.map(p => p.portfolioKPIs?.find(pk => pk.kpiType === kpi.kpiType)?.value || 0)),
      worstValue: Math.min(...portfolios.map(p => p.portfolioKPIs?.find(pk => pk.kpiType === kpi.kpiType)?.value || 0)),
      averageValue: portfolios.reduce((sum, p) => sum + (p.portfolioKPIs?.find(pk => pk.kpiType === kpi.kpiType)?.value || 0), 0) / portfolios.length
    })) || [];
    
    return {
      id: `comparison-${Date.now()}`,
      name: `Comparison of ${portfolios.length} portfolios`,
      portfolios,
      comparisonResults,
      createdAt: new Date()
    };
  }, [session?.accessToken, getPortfolio]);

  const contactCompanies = useCallback(async (portfolioId: string, companies: string[], message?: string) => {
    if (!session?.accessToken) throw new Error('No session');
    
    // This would be implemented with a contact service
    console.log('Contacting companies:', { portfolioId, companies, message });
    
    // For now, just log the action
    // In the future, this would send emails or create contact requests
  }, [session?.accessToken]);

  const contactAllPortfolioCompanies = useCallback(async (portfolioId: string, message?: string) => {
    const portfolio = await getPortfolio(portfolioId);
    const companyIds = portfolio.portfolioCompanies.map(pc => pc.companyProfileId);
    await contactCompanies(portfolioId, companyIds, message);
  }, [getPortfolio, contactCompanies]);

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
    
    // Company management
    loadAvailableCompanies,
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