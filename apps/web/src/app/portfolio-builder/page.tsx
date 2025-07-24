'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '../../hooks/useTranslation';
import { 
  PlusIcon, 
  ChartBarIcon, 
  GlobeAltIcon, 
  ArrowRightIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  CogIcon
} from '@heroicons/react/24/outline';
import { usePortfolioBuilder } from '../../hooks/usePortfolioBuilder';
import { useCompanyFilters } from '../../hooks/useCompanyFilters';

export default function PortfolioBuilderPage() {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'create' | 'my-portfolios' | 'compare'>('overview');
  
  const {
    portfolios,
    loading,
    error,
    availableCompanies,
    selectedCompanies,
    createPortfolio,
    loadAvailableCompanies,
    addCompanyToSelection,
    removeCompanyFromSelection,
    updateCompanyWeight,
    updateCompanyNotes,
    clearSelectedCompanies,
    calculateTotalWeight,
    normalizeWeights,
    validatePortfolio,
  } = usePortfolioBuilder();

  const {
    filters,
    updateFilters,
    clearFilters,
    hasActiveFilters,
    getFilterSummary,
  } = useCompanyFilters();

  // Datos mock para portfolios existentes
  const mockPortfolios = [
    {
      id: "1",
      name: "Clean Energy Portfolio",
      description: "Portfolio enfocado en empresas de energía renovable y eficiencia energética",
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20'),
      visibility: "private",
      companies: 8,
      avgSustainabilityScore: 87.5,
      avgTaxonomyAlignment: 84.2,
      totalGreenInvestment: 12500000,
      sectorDistribution: {
        "Clean Energy": 60,
        "Transportation": 25,
        "Technology": 15
      },
      countryDistribution: {
        "Germany": 40,
        "Denmark": 30,
        "Netherlands": 20,
        "France": 10
      }
    },
    {
      id: "2",
      name: "Sustainable Infrastructure Fund",
      description: "Inversiones en infraestructura sostenible y proyectos de impacto ambiental",
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-18'),
      visibility: "public",
      companies: 12,
      avgSustainabilityScore: 91.2,
      avgTaxonomyAlignment: 88.7,
      totalGreenInvestment: 18500000,
      sectorDistribution: {
        "Infrastructure": 45,
        "Clean Energy": 35,
        "Construction": 20
      },
      countryDistribution: {
        "Netherlands": 35,
        "Germany": 30,
        "Denmark": 25,
        "Spain": 10
      }
    },
    {
      id: "3",
      name: "Green Tech Innovation",
      description: "Portfolio de startups tecnológicas con enfoque en sostenibilidad",
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-15'),
      visibility: "private",
      companies: 6,
      avgSustainabilityScore: 83.8,
      avgTaxonomyAlignment: 79.5,
      totalGreenInvestment: 8500000,
      sectorDistribution: {
        "Technology": 50,
        "Clean Energy": 30,
        "Transportation": 20
      },
      countryDistribution: {
        "Germany": 50,
        "France": 30,
        "Netherlands": 20
      }
    }
  ];

  // Datos mock para estadísticas
  const mockStats = {
    availableCompanies: 156,
    sectors: 12,
    averageScore: 85.3,
    calculatedKPIs: 8
  };

  // Redirect if not authenticated or not investor/bank
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-green mb-4">
            {t('portfolio_builder.restricted_access')}
          </h2>
          <p className="text-gray-400 mb-6">
            {t('portfolio_builder.restricted_message')}
          </p>
          <button
            onClick={() => router.push('/auth/signin')}
            className="bg-primary-green text-white px-6 py-3 rounded-lg hover:bg-primary-green-light transition-colors"
          >
            {t('common.sign_in')}
          </button>
        </div>
      </div>
    );
  }

  const isInvestorOrBank = session.user?.registrationType === 'investment' || session.user?.registrationType === 'bank';
  
  if (!isInvestorOrBank) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-primary-green mb-4">
            {t('portfolio_builder.restricted_access')}
          </h2>
          <p className="text-gray-400">
            {t('portfolio_builder.restricted_message')}
          </p>
        </div>
      </div>
    );
  }

  const handleCreatePortfolio = async () => {
    const validation = validatePortfolio();
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }

    try {
      const portfolioData = {
        name: `Portfolio ${portfolios.length + 1}`,
        description: 'Portfolio creado con Portfolio Builder',
        visibility: 'private' as const,
        companies: selectedCompanies.map(company => ({
          companyProfileId: company.id,
          weight: company.weight || 0,
          notes: company.notes || '',
        })),
      };

      await createPortfolio(portfolioData);
      clearSelectedCompanies();
      setActiveTab('my-portfolios');
    } catch (error) {
      console.error('Error creating portfolio:', error);
    }
  };

  const totalWeight = calculateTotalWeight();

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-950 via-gray-900 to-gray-950 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-primary-green">
                {t('portfolio_builder.title')}
              </h1>
              <p className="text-gray-400 mt-1">
                {t('portfolio_builder.description')}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setActiveTab('create')}
                className="bg-primary-green text-white px-4 py-2 rounded-lg hover:bg-primary-green-light transition-colors flex items-center space-x-2"
              >
                <PlusIcon className="h-5 w-5" />
                <span>{t('portfolio_builder.create_portfolio')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-gray-900 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: t('common.overview'), icon: ChartBarIcon },
              { id: 'create', label: t('portfolio_builder.create_portfolio'), icon: PlusIcon },
              { id: 'my-portfolios', label: t('portfolio_builder.my_portfolios'), icon: BuildingOfficeIcon },
              { id: 'compare', label: t('portfolio_builder.compare'), icon: CogIcon },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-primary-green text-primary-green'
                    : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto"></div>
            <p className="mt-4 text-gray-400">Cargando...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  title: t('portfolio_builder.stats.available_companies'),
                  value: mockStats.availableCompanies,
                  icon: BuildingOfficeIcon,
                  color: 'bg-accent-blue',
                },
                {
                  title: t('portfolio_builder.stats.sectors'),
                  value: mockStats.sectors,
                  icon: GlobeAltIcon,
                  color: 'bg-primary-green',
                },
                {
                  title: t('portfolio_builder.stats.average_score'),
                  value: mockStats.averageScore,
                  icon: ChartBarIcon,
                  color: 'bg-warning-yellow',
                },
                {
                  title: t('portfolio_builder.stats.calculated_kpis'),
                  value: mockStats.calculatedKPIs,
                  icon: CogIcon,
                  color: 'bg-error-red',
                },
              ].map((stat, index) => (
                <div key={index} className="bg-gray-900 rounded-lg border border-gray-700 p-6">
                  <div className="flex items-center">
                    <div className={`p-3 rounded-lg ${stat.color}`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-400">{stat.title}</p>
                      <p className="text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Features */}
            <div className="bg-gray-900 rounded-lg border border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-primary-green mb-4">
                {t('portfolio_builder.features.title')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  t('portfolio_builder.features.taxonomy_filters'),
                  t('portfolio_builder.features.automatic_kpis'),
                  t('portfolio_builder.features.weight_assignment'),
                  t('portfolio_builder.features.portfolio_comparison'),
                  t('portfolio_builder.features.automated_contact'),
                  t('portfolio_builder.features.sector_diversification'),
                ].map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-primary-green rounded-full"></div>
                    <span className="text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button
                onClick={() => setActiveTab('create')}
                className="bg-gray-900 rounded-lg border border-gray-700 p-6 hover:border-primary-green transition-colors text-left group"
              >
                <PlusIcon className="h-8 w-8 text-primary-green mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {t('portfolio_builder.create_portfolio')}
                </h3>
                <p className="text-gray-400 mb-4">
                  {t('portfolio_builder.create_description')}
                </p>
                <ArrowRightIcon className="h-5 w-5 text-primary-green group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setActiveTab('my-portfolios')}
                className="bg-gray-900 rounded-lg border border-gray-700 p-6 hover:border-accent-blue transition-colors text-left group"
              >
                <BuildingOfficeIcon className="h-8 w-8 text-accent-blue mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {t('portfolio_builder.my_portfolios')}
                </h3>
                <p className="text-gray-400 mb-4">
                  {t('portfolio_builder.my_portfolios_description')}
                </p>
                <ArrowRightIcon className="h-5 w-5 text-accent-blue group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setActiveTab('compare')}
                className="bg-gray-900 rounded-lg border border-gray-700 p-6 hover:border-warning-yellow transition-colors text-left group"
              >
                <CogIcon className="h-8 w-8 text-warning-yellow mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {t('portfolio_builder.compare')}
                </h3>
                <p className="text-gray-400 mb-4">
                  {t('portfolio_builder.compare_description')}
                </p>
                <ArrowRightIcon className="h-5 w-5 text-warning-yellow group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}

        {/* Create Portfolio Tab */}
        {activeTab === 'create' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                {t('portfolio_builder.select_companies')}
              </h2>
              
              {/* Filters */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-4">
                  <input
                    type="text"
                    placeholder={t('portfolio_builder.search_companies')}
                    value={filters.searchTerm || ''}
                    onChange={(e) => updateFilters({ searchTerm: e.target.value })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <select
                    value={filters.minScore || ''}
                    onChange={(e) => updateFilters({ minScore: e.target.value ? Number(e.target.value) : undefined })}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t('portfolio_builder.min_score')}</option>
                    <option value="70">70+</option>
                    <option value="80">80+</option>
                    <option value="90">90+</option>
                  </select>
                  <button
                    onClick={clearFilters}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    {t('portfolio_builder.clear_filters')}
                  </button>
                </div>
              </div>

              {/* Available Companies */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableCompanies.map((company) => (
                  <div key={company.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{company.companyName}</h3>
                      <button
                        onClick={() => addCompanyToSelection(company)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Agregar
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{company.industry} • {company.country}</p>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Score: {company.overallSustainabilityScore}%</span>
                      <span className="text-gray-500">Taxonomía: {company.taxonomyAlignmentPercentage}%</span>
                    </div>
                  </div>
                ))}
              </div>

              {availableCompanies.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">{t('portfolio_builder.no_companies_found')}</p>
                  <p className="text-sm text-gray-400 mt-1">{t('portfolio_builder.adjust_filters')}</p>
                </div>
              )}
            </div>

            {/* Selected Companies */}
            {selectedCompanies.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {t('portfolio_builder.configure_portfolio')}
                </h2>
                
                <div className="space-y-4">
                  {selectedCompanies.map((company) => (
                    <div key={company.id} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{company.companyName}</h3>
                        <p className="text-sm text-gray-600">{company.industry} • {company.country}</p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Peso (%)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={company.weight || 0}
                            onChange={(e) => updateCompanyWeight(company.id, Number(e.target.value))}
                            className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                          />
                        </div>
                        <button
                          onClick={() => removeCompanyFromSelection(company.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      Total: {totalWeight}%
                    </span>
                    {totalWeight !== 100 && (
                      <button
                        onClick={normalizeWeights}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        {t('portfolio_builder.normalize')}
                      </button>
                    )}
                  </div>
                  <button
                    onClick={handleCreatePortfolio}
                    disabled={totalWeight !== 100 || selectedCompanies.length === 0}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('portfolio_builder.save_portfolio')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* My Portfolios Tab */}
        {activeTab === 'my-portfolios' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">
                {t('portfolio_builder.my_portfolios')}
              </h2>
              <button
                onClick={() => setActiveTab('create')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t('portfolio_builder.create_portfolio')}
              </button>
            </div>

            {portfolios.length === 0 ? (
              <div className="text-center py-12">
                <BuildingOfficeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes portfolios</h3>
                <p className="text-gray-500 mb-4">Crea tu primer portfolio para empezar</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('portfolio_builder.create_portfolio')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portfolios.map((portfolio) => (
                  <div key={portfolio.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{portfolio.name}</h3>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        portfolio.visibility === 'public' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {portfolio.visibility}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-4">{portfolio.description}</p>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Empresas:</span>
                        <span className="font-medium">{portfolio.portfolioCompanies?.length || 0}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">KPIs:</span>
                        <span className="font-medium">{portfolio.portfolioKPIs?.length || 0}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => router.push(`/portfolio-builder/${portfolio.id}`)}
                      className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      Ver detalles
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Compare Tab */}
        {activeTab === 'compare' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              {t('portfolio_builder.compare')}
            </h2>
            <p className="text-gray-600 mb-6">
              Selecciona dos o más portfolios para comparar sus métricas de sostenibilidad.
            </p>
            
            {portfolios.length < 2 ? (
              <div className="text-center py-8">
                <CogIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Necesitas al menos 2 portfolios</h3>
                <p className="text-gray-500 mb-4">Crea más portfolios para poder compararlos</p>
                <button
                  onClick={() => setActiveTab('create')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('portfolio_builder.create_portfolio')}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Funcionalidad de comparación en desarrollo...
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 