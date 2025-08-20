// ===== INTERFACES BASE =====
export interface BaseApiResponse {
  success: boolean;
  error?: string;
  data?: any;
}

export interface ApiConfig {
  baseUrl: string;
  apiKey: string;
  timeout: number;
  maxRetries: number;
}

// ===== INTERFACES DE DATOS FINANCIEROS =====
export interface StockQuote {
  symbol: string;
  open: number;
  high: number;
  low: number;
  price: number;
  volume: number;
  latestTradingDay: string;
  previousClose: number;
  change: number;
  changePercent: string;
}

export interface CompanyOverview {
  symbol: string;
  name: string;
  description: string;
  exchange: string;
  currency: string;
  country: string;
  sector: string;
  industry: string;
  marketCap: string;
  peRatio: string;
  dividendYield: string;
  eps: string;
  beta: string;
  fiftyTwoWeekHigh: string;
  fiftyTwoWeekLow: string;
}

export interface ESGScore {
  symbol: string;
  esgScore: number;
  environmentalScore: number;
  socialScore: number;
  governanceScore: number;
  controversyLevel: number;
  controversyScore: number;
  peerCount: number;
  peerGroup: string;
  peerEsgScorePerformance: string;
  peerGovernancePerformance: string;
  peerSocialPerformance: string;
  peerEnvironmentPerformance: string;
  peerHighestControversyPerformance: string;
  adjustedEsgScore: number;
  adjustedEnvironmentalScore: number;
  adjustedSocialScore: number;
  adjustedGovernanceScore: number;
  adjustedControversyScore: number;
  totalEsg: number;
  totalEsgPercentile: number;
  environmentPercentile: number;
  socialPercentile: number;
  governancePercentile: number;
  adult: number;
  alcoholic: number;
  animalTesting: number;
  catholic: number;
  controversialWeapons: number;
  smallArms: number;
  furLeather: number;
  gambling: number;
  gmo: number;
  militaryContract: number;
  nuclear: number;
  pesticides: number;
  tobacco: number;
  palmOil: number;
  coal: number;
  other: number;
  totalInsight: number;
  environmentInsight: number;
  socialInsight: number;
  governanceInsight: number;
}

// ===== INTERFACES DE SERIES TEMPORALES =====
export interface TimeSeriesData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjustedClose?: number;
  dividendAmount?: number;
  splitCoefficient?: number;
}

export interface TimeSeriesResponse {
  symbol: string;
  interval: string;
  data: TimeSeriesData[];
  metadata: {
    information: string;
    symbol: string;
    lastRefreshed: string;
    interval: string;
    outputSize: string;
    timeZone: string;
  };
}

// ===== INTERFACES DE MÉTRICAS FINANCIERAS =====
export interface FinancialMetrics {
  symbol: string;
  currentPrice: number;
  volatility: number;
  sharpeRatio: number;
  totalReturn: number;
  volume: number;
  marketCap: number;
  beta: number;
  peRatio: number;
  dividendYield: number;
}

// ===== INTERFACES DE BENCHMARKS =====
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

// ===== INTERFACES DE BÚSQUEDA =====
export interface SearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
  marketOpen: string;
  marketClose: string;
  timezone: string;
  currency: string;
  matchScore: number;
}

// ===== INTERFACES DE INDICADORES TÉCNICOS =====
export interface TechnicalIndicator {
  date: string;
  value: number;
  signal?: number;
  histogram?: number;
}

export interface TechnicalIndicatorResponse {
  symbol: string;
  indicator: string;
  interval: string;
  data: TechnicalIndicator[];
}

// ===== INTERFACES DE NOTICIAS Y SENTIMIENTOS =====
export interface NewsItem {
  title: string;
  url: string;
  timePublished: string;
  authors: string[];
  summary: string;
  bannerImage: string;
  source: string;
  categoryWithinSource: string;
  sourceDomain: string;
  topics: string[];
  overallSentimentScore: number;
  overallSentimentLabel: string;
  tickerSentiment: Array<{
    ticker: string;
    relevanceScore: number;
    tickerSentimentScore: number;
    tickerSentimentLabel: string;
  }>;
}

export interface NewsResponse {
  items: NewsItem[];
  sentimentScoreDefinition: string;
  relevanceScoreDefinition: string;
}

// ===== INTERFACES DE EARNINGS =====
export interface EarningsData {
  symbol: string;
  annualEarnings: Array<{
    fiscalDateEnding: string;
    reportedEPS: string;
  }>;
  quarterlyEarnings: Array<{
    fiscalDateEnding: string;
    reportedDate: string;
    reportedEPS: string;
    estimatedEPS: string;
    surprise: string;
    surprisePercentage: string;
  }>;
}

// ===== INTERFACES DE ETF =====
export interface ETFProfile {
  symbol: string;
  name: string;
  description: string;
  exchange: string;
  type: string;
  sector: string;
  industry: string;
  marketCap: string;
  peRatio: string;
  dividendYield: string;
  eps: string;
  beta: string;
  fiftyTwoWeekHigh: string;
  fiftyTwoWeekLow: string;
  holdings: Array<{
    ticker: string;
    name: string;
    weight: string;
  }>;
}

// ===== INTERFACES DE CONFIGURACIÓN =====
export interface AlphaVantageConfig {
  apiKey: string;
  baseUrl: string;
  timeout: number;
  maxRetries: number;
  rateLimit: {
    requestsPerMinute: number;
    requestsPerDay: number;
  };
}

// ===== INTERFACES DE ERROR =====
export interface AlphaVantageError {
  code: string;
  message: string;
  details?: any;
}

// ===== INTERFACES DE CACHE =====
export interface CacheConfig {
  enabled: boolean;
  ttl: number; // Time to live in seconds
  maxSize: number;
}

export interface CacheEntry {
  key: string;
  data: any;
  timestamp: number;
  ttl: number;
}
