import { Injectable, Logger } from "@nestjs/common";
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import { RedisService } from "../../../redis/redis.service";
import {
  ApiConfig,
  BaseApiResponse,
  AlphaVantageError,
  CacheConfig,
  CacheEntry,
} from "../interfaces/alpha-vantage.interface";

@Injectable()
export class BaseApiService {
  private readonly logger = new Logger(BaseApiService.name);
  private readonly httpClient: AxiosInstance;
  private readonly config: ApiConfig;
  private readonly cache: Map<string, CacheEntry> = new Map();
  private readonly cacheConfig: CacheConfig;
  private rateLimitReached = false;
  private rateLimitTimestamp = 0;

  // Flag global para evitar llamadas cuando se alcanza el rate limit
  private static globalRateLimitReached = false;
  private static globalRateLimitTimestamp = 0;

  constructor(private readonly redisService: RedisService) {
    this.config = {
      baseUrl: "https://www.alphavantage.co/query",
      apiKey: process.env.ALPHA_VANTAGE_API_KEY || "",
      timeout: 10000,
      maxRetries: 3,
    };

    this.cacheConfig = {
      enabled: true,
      ttl: 3600, // 1 hora para reducir llamadas
      maxSize: 1000,
    };

    this.httpClient = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Cosmo-Web/1.0",
      },
    });

    this.setupInterceptors();
  }

  /**
   * Configurar interceptores para logging y manejo de errores
   */
  private setupInterceptors(): void {
    // Interceptor de request
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug(
          `🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`
        );
        return config;
      },
      (error) => {
        this.logger.error("❌ Request Error:", error);
        return Promise.reject(error);
      }
    );

    // Interceptor de response
    this.httpClient.interceptors.response.use(
      (response: AxiosResponse) => {
        this.logger.debug(
          `✅ API Response: ${response.status} ${response.config.url}`
        );
        return response;
      },
      (error) => {
        this.logger.error(
          "❌ Response Error:",
          error.response?.data || error.message
        );
        return Promise.reject(this.handleApiError(error));
      }
    );
  }

  /**
   * Realizar llamada genérica a la API con cache y retry
   */
  async makeRequest<T>(
    params: Record<string, any>,
    cacheKey?: string
  ): Promise<T> {
    try {
      // Verificar si ya se alcanzó el rate limit (global)
      if (BaseApiService.globalRateLimitReached) {
        const now = Date.now();
        const timeSinceRateLimit =
          now - BaseApiService.globalRateLimitTimestamp;
        const oneDayInMs = 24 * 60 * 60 * 1000; // 24 horas

        if (timeSinceRateLimit < oneDayInMs) {
          this.logger.warn("⚠️ Rate limit global aún activo, retornando null");
          throw this.createApiError("RATE_LIMIT", "Rate limit alcanzado");
        } else {
          // Reset rate limit después de 24 horas
          BaseApiService.globalRateLimitReached = false;
          BaseApiService.globalRateLimitTimestamp = 0;
        }
      }

      // Verificar cache
      if (cacheKey && this.cacheConfig.enabled) {
        const cachedData = await this.getFromCache(cacheKey);
        if (cachedData) {
          this.logger.debug(`📦 Cache hit for: ${cacheKey}`);
          return cachedData as T;
        }
      }

      // Realizar request con retry
      const response = await this.makeRequestWithRetry(params);

      // Validar respuesta
      const validatedData = this.validateResponse(response.data);

      // Guardar en cache
      if (cacheKey && this.cacheConfig.enabled) {
        await this.setCache(cacheKey, validatedData);
      }

      return validatedData as T;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Error desconocido";
      this.logger.error(`💥 Error in makeRequest: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * Realizar request con retry automático
   */
  private async makeRequestWithRetry(
    params: Record<string, any>,
    retryCount = 0
  ): Promise<AxiosResponse> {
    try {
      const config: AxiosRequestConfig = {
        params: {
          ...params,
          apikey: this.config.apiKey,
        },
      };

      return await this.httpClient.get("", config);
    } catch (error: any) {
      if (retryCount < this.config.maxRetries && this.shouldRetry(error)) {
        this.logger.warn(
          `🔄 Retry attempt ${retryCount + 1} for ${params.function}`
        );
        await this.delay(Math.pow(2, retryCount) * 1000); // Exponential backoff
        return this.makeRequestWithRetry(params, retryCount + 1);
      }
      throw error;
    }
  }

  /**
   * Determinar si se debe reintentar la llamada
   */
  private shouldRetry(error: any): boolean {
    const status = error.response?.status;
    const isRateLimit = status === 429;
    const isServerError = status >= 500 && status < 600;
    const isNetworkError = !error.response;

    return isRateLimit || isServerError || isNetworkError;
  }

  /**
   * Validar respuesta de la API
   */
  private validateResponse(data: any): any {
    // Verificar rate limit específico de Alpha Vantage
    if (data.code === "RATE_LIMIT") {
      this.logger.warn("⚠️ Rate limit alcanzado en Alpha Vantage");
      BaseApiService.globalRateLimitReached = true;
      BaseApiService.globalRateLimitTimestamp = Date.now();
      throw this.createApiError("RATE_LIMIT", data.message);
    }

    // Verificar errores de Alpha Vantage
    if (data["Error Message"]) {
      throw this.createApiError("API_ERROR", data["Error Message"]);
    }

    if (data["Note"]) {
      BaseApiService.globalRateLimitReached = true;
      BaseApiService.globalRateLimitTimestamp = Date.now();
      throw this.createApiError("RATE_LIMIT", data["Note"]);
    }

    if (data["Information"]) {
      throw this.createApiError("API_INFO", data["Information"]);
    }

    return data;
  }

  /**
   * Crear error estructurado
   */
  private createApiError(code: string, message: string): AlphaVantageError {
    return {
      code,
      message,
      details: { timestamp: new Date().toISOString() },
    };
  }

  /**
   * Manejar errores de la API
   */
  private handleApiError(error: any): AlphaVantageError {
    if (error.response?.status === 429) {
      return this.createApiError("RATE_LIMIT", "Rate limit exceeded");
    }

    if (error.response?.status >= 500) {
      return this.createApiError("SERVER_ERROR", "Alpha Vantage server error");
    }

    if (error.code === "ECONNABORTED") {
      return this.createApiError("TIMEOUT", "Request timeout");
    }

    return this.createApiError("NETWORK_ERROR", error.message);
  }

  /**
   * Obtener datos del cache (Redis + memoria)
   */
  private async getFromCache(key: string): Promise<any | null> {
    try {
      // Primero intentar Redis
      const redisData = await this.redisService.get(key);
      if (redisData) {
        this.logger.debug(`📦 Redis cache hit: ${key}`);
        return redisData;
      }

      // Fallback a cache en memoria
      const entry = this.cache.get(key);
      if (!entry) return null;

      const now = Date.now();
      if (now - entry.timestamp > entry.ttl * 1000) {
        this.cache.delete(key);
        return null;
      }

      return entry.data;
    } catch (error) {
      this.logger.warn(`Error obteniendo cache para ${key}:`, error);
      return null;
    }
  }

  /**
   * Guardar datos en cache (Redis + memoria)
   */
  private async setCache(key: string, data: any): Promise<void> {
    try {
      // Guardar en Redis (persistente)
      await this.redisService.set(key, data, this.cacheConfig.ttl);

      // También en memoria (fallback rápido)
      if (this.cache.size >= this.cacheConfig.maxSize) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey) {
          this.cache.delete(oldestKey);
        }
      }

      this.cache.set(key, {
        key,
        data,
        timestamp: Date.now(),
        ttl: this.cacheConfig.ttl,
      });
    } catch (error) {
      this.logger.warn(`Error guardando cache para ${key}:`, error);
      // Fallback solo a memoria si Redis falla
      if (this.cache.size >= this.cacheConfig.maxSize) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey) {
          this.cache.delete(oldestKey);
        }
      }

      this.cache.set(key, {
        key,
        data,
        timestamp: Date.now(),
        ttl: this.cacheConfig.ttl,
      });
    }
  }

  /**
   * Limpiar cache
   */
  clearCache(): void {
    this.cache.clear();
    this.logger.log("🗑️ Cache cleared");
  }

  /**
   * Limpiar cache Redis
   */
  async clearRedisCache(): Promise<void> {
    try {
      await this.redisService.flushAll();
      this.logger.log("🗑️ Redis cache cleared");
    } catch (error) {
      this.logger.error("Error limpiando cache Redis:", error);
      throw error;
    }
  }

  /**
   * Resetear rate limit global
   */
  static resetGlobalRateLimit(): void {
    BaseApiService.globalRateLimitReached = false;
    BaseApiService.globalRateLimitTimestamp = 0;
  }

  /**
   * Obtener estado del rate limit global
   */
  static getGlobalRateLimitStatus(): {
    isActive: boolean;
    timestamp: number;
    timeRemaining: number;
  } {
    if (!BaseApiService.globalRateLimitReached) {
      return { isActive: false, timestamp: 0, timeRemaining: 0 };
    }

    const now = Date.now();
    const timeSinceRateLimit = now - BaseApiService.globalRateLimitTimestamp;
    const oneDayInMs = 24 * 60 * 60 * 1000;
    const timeRemaining = Math.max(0, oneDayInMs - timeSinceRateLimit);

    return {
      isActive: true,
      timestamp: BaseApiService.globalRateLimitTimestamp,
      timeRemaining,
    };
  }

  /**
   * Obtener estadísticas del cache
   */
  async getCacheStats(): Promise<{
    memorySize: number;
    maxSize: number;
    redisStats?: { keys: number; memory: string };
    hitRate: number;
  }> {
    try {
      const redisStats = await this.redisService.getStats();
      return {
        memorySize: this.cache.size,
        maxSize: this.cacheConfig.maxSize,
        redisStats,
        hitRate: 0, // TODO: Implementar tracking de hit rate
      };
    } catch (error) {
      this.logger.warn("Error obteniendo stats de Redis:", error);
      return {
        memorySize: this.cache.size,
        maxSize: this.cacheConfig.maxSize,
        hitRate: 0,
      };
    }
  }

  /**
   * Delay para retry
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Generar clave de cache
   */
  generateCacheKey(functionName: string, params: Record<string, any>): string {
    const sortedParams = Object.keys(params)
      .sort()
      .map((key) => `${key}:${params[key]}`)
      .join("|");

    return `${functionName}:${sortedParams}`;
  }

  /**
   * Verificar si la API key está configurada
   */
  isApiKeyConfigured(): boolean {
    return !!this.config.apiKey && this.config.apiKey !== "demo";
  }

  /**
   * Obtener configuración
   */
  getConfig(): ApiConfig {
    return { ...this.config };
  }
}
