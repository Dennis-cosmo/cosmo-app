import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly redis: Redis;

  constructor(private configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL');
    const redisHost = this.configService.get<string>('REDIS_HOST', 'redis');
    const redisPort = this.configService.get<number>('REDIS_PORT', 6379);
    const redisPassword = this.configService.get<string>('REDIS_PASSWORD');

    if (redisUrl) {
      this.redis = new Redis(redisUrl);
    } else {
      this.redis = new Redis({
        host: redisHost,
        port: redisPort,
        password: redisPassword,
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        connectTimeout: 10000,
        commandTimeout: 5000,
      });
    }

    this.redis.on('connect', () => {
      this.logger.log('🔗 Conectado a Redis');
    });

    this.redis.on('error', (error) => {
      this.logger.error('❌ Error de conexión Redis:', error);
    });
  }

  /**
   * Obtener valor del cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      if (!value) return null;
      
      return JSON.parse(value) as T;
    } catch (error) {
      this.logger.warn(`Error obteniendo cache para ${key}:`, error);
      return null;
    }
  }

  /**
   * Guardar valor en cache con TTL
   */
  async set(key: string, value: any, ttlSeconds: number = 3600): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.redis.setex(key, ttlSeconds, serializedValue);
      this.logger.debug(`💾 Cache guardado: ${key} (TTL: ${ttlSeconds}s)`);
    } catch (error) {
      this.logger.warn(`Error guardando cache para ${key}:`, error);
    }
  }

  /**
   * Eliminar clave del cache
   */
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
      this.logger.debug(`🗑️ Cache eliminado: ${key}`);
    } catch (error) {
      this.logger.warn(`Error eliminando cache para ${key}:`, error);
    }
  }

  /**
   * Obtener TTL de una clave
   */
  async ttl(key: string): Promise<number> {
    try {
      return await this.redis.ttl(key);
    } catch (error) {
      this.logger.warn(`Error obteniendo TTL para ${key}:`, error);
      return -1;
    }
  }

  /**
   * Verificar si existe una clave
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.warn(`Error verificando existencia de ${key}:`, error);
      return false;
    }
  }

  /**
   * Limpiar todo el cache (solo para desarrollo)
   */
  async flushAll(): Promise<void> {
    try {
      await this.redis.flushall();
      this.logger.warn('🧹 Cache Redis limpiado completamente');
    } catch (error) {
      this.logger.error('Error limpiando cache Redis:', error);
    }
  }

  /**
   * Obtener estadísticas del cache
   */
  async getStats(): Promise<{ keys: number; memory: string }> {
    try {
      const info = await this.redis.info('memory');
      const keys = await this.redis.dbsize();
      
      // Extraer memoria usada del info
      const memoryMatch = info.match(/used_memory_human:(\S+)/);
      const memory = memoryMatch ? memoryMatch[1] : 'N/A';
      
      return { keys, memory };
    } catch (error) {
      this.logger.warn('Error obteniendo stats de Redis:', error);
      return { keys: 0, memory: 'N/A' };
    }
  }

  async onModuleDestroy() {
    if (this.redis) {
      await this.redis.quit();
      this.logger.log('🔌 Conexión Redis cerrada');
    }
  }
}
