import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { config } from "./config";

// Configuración del API para llamadas internas (server-side)
const INTERNAL_API_CONFIG = {
  baseURL:
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://api:4000/api",
  timeout: config.api.timeout,
  headers: {
    "Content-Type": "application/json",
  },
} as const;

// Configuración del API para llamadas externas (client-side)
const EXTERNAL_API_CONFIG = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
  timeout: config.api.timeout,
  headers: {
    "Content-Type": "application/json",
  },
} as const;

// Cliente HTTP base
class BaseApiClient {
  protected client: AxiosInstance;

  constructor(config: any) {
    this.client = axios.create(config);

    // Interceptor para agregar token de autorización
    this.client.interceptors.request.use(
      (config) => {
        // El token se agregará dinámicamente en cada petición
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para manejar errores
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error("API Error:", error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  // Método para hacer peticiones con token
  async request<T = any>(
    config: AxiosRequestConfig & { token?: string }
  ): Promise<T> {
    const { token, ...requestConfig } = config;

    if (token) {
      requestConfig.headers = {
        ...requestConfig.headers,
        Authorization: `Bearer ${token}`,
      };
    }

    try {
      const response = await this.client.request(requestConfig);
      return response.data;
    } catch (error: any) {
      console.error("❌ Error en request:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        url: `${this.client.defaults.baseURL}${requestConfig.url}`,
      });
      throw error;
    }
  }

  // Métodos genéricos
  async get<T = any>(url: string, token?: string): Promise<T> {
    return this.request({
      method: "GET",
      url,
      token,
    });
  }

  async post<T = any>(url: string, data?: any, token?: string): Promise<T> {
    return this.request({
      method: "POST",
      url,
      data,
      token,
    });
  }

  async put<T = any>(url: string, data?: any, token?: string): Promise<T> {
    return this.request({
      method: "PUT",
      url,
      data,
      token,
    });
  }

  async delete<T = any>(url: string, token?: string): Promise<T> {
    return this.request({
      method: "DELETE",
      url,
      token,
    });
  }
}

// Cliente para llamadas internas (server-side)
class InternalApiClient extends BaseApiClient {
  constructor() {
    super(INTERNAL_API_CONFIG);
  }

  // Métodos específicos para portfolios
  async getBenchmarks(token: string) {
    return this.request({
      method: "GET",
      url: "/portfolios/benchmarks",
      token,
    });
  }

  async comparePortfoliosWithBenchmarks(
    data: { portfolioIds: string[]; benchmarkIds?: string[] },
    token: string
  ) {
    return this.request({
      method: "POST",
      url: "/portfolios/compare-with-benchmarks",
      data,
      token,
    });
  }
}

// Cliente para llamadas externas (client-side)
class ExternalApiClient extends BaseApiClient {
  constructor() {
    super(EXTERNAL_API_CONFIG);
  }

  // Métodos específicos para portfolios
  async getBenchmarks(token: string) {
    return this.request({
      method: "GET",
      url: "/portfolios/benchmarks",
      token,
    });
  }

  async comparePortfoliosWithBenchmarks(
    data: { portfolioIds: string[]; benchmarkIds?: string[] },
    token: string
  ) {
    return this.request({
      method: "POST",
      url: "/portfolios/compare-with-benchmarks",
      data,
      token,
    });
  }
}

// Instancias singleton de los clientes
export const internalApiClient = new InternalApiClient();
export const externalApiClient = new ExternalApiClient();

// Para compatibilidad con código existente, exportar el cliente interno como default
export const apiClient = internalApiClient;

// Tipos para las respuestas
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
}

export interface Benchmark {
  id: string;
  name: string;
  description?: string;
  source?: string;
  lastUpdated?: string;
  metrics: {
    esgScore: number;
    taxonomyAlignment: number;
    carbonIntensity: number;
    volatility: number;
    sharpeRatio: number;
    totalReturn: number;
  };
  metadata?: {
    companiesCount?: number;
    marketCap?: string;
    region?: string;
    sector?: string;
  };
}

export interface PortfolioComparisonResult {
  portfolios: any[];
  benchmarks: any[];
  comparison: any;
}
