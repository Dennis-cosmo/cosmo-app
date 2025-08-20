import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TokenUsage, AiProviderType } from "@cosmo/database";
import { AiProviderResponse } from "../interfaces/ai-provider.interface";

export interface TokenUsageRecord {
  userId: string;
  analysisResultId?: string;
  jobId?: string;
  aiProvider: AiProviderType;
  aiModel: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd?: number;
  processingTimeMs: number;
  operationType: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class TokenUsageService {
  private readonly logger = new Logger(TokenUsageService.name);

  // Precios aproximados por 1000 tokens (en USD) - actualizar según precios actuales
  private readonly TOKEN_COSTS: Record<string, { input: number; output: number }> = {
    "gpt-4o": { input: 0.0025, output: 0.01 },
    "gpt-4": { input: 0.03, output: 0.06 },
    "gpt-3.5-turbo": { input: 0.0005, output: 0.0015 },
    "deepseek-chat": { input: 0.00014, output: 0.00028 },
    "deepseek-coder": { input: 0.00014, output: 0.00028 },
  };

  constructor(
    @InjectRepository(TokenUsage)
    private tokenUsageRepository: Repository<TokenUsage>
  ) {}

  /**
   * Registra el uso de tokens desde una respuesta de AI
   */
  async recordTokenUsage(record: TokenUsageRecord): Promise<TokenUsage> {
    try {
      const estimatedCost = this.calculateEstimatedCost(
        record.aiModel,
        record.promptTokens,
        record.completionTokens
      );

      const finalEstimatedCost = record.estimatedCostUsd ?? estimatedCost ?? undefined;
      
      const tokenUsage = this.tokenUsageRepository.create({
        ...record,
        estimatedCostUsd: finalEstimatedCost,
      });

      const savedRecord = await this.tokenUsageRepository.save(tokenUsage);
      
      // Asegurar que savedRecord sea un objeto individual
      const result = Array.isArray(savedRecord) ? savedRecord[0] : savedRecord;
      
      this.logger.debug(
        `Token usage recorded: ${record.totalTokens} tokens, ` +
        `$${estimatedCost?.toFixed(6)} estimated cost, ` +
        `provider: ${record.aiProvider}, model: ${record.aiModel}`
      );

      return result;
    } catch (error: any) {
      this.logger.error(
        `Error recording token usage: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Registra uso de tokens desde respuesta de AI provider
   */
  async recordFromAiResponse<T>(
    aiResponse: AiProviderResponse<T>,
    record: Omit<TokenUsageRecord, 'promptTokens' | 'completionTokens' | 'totalTokens' | 'processingTimeMs' | 'aiModel'>
  ): Promise<TokenUsage> {
    return this.recordTokenUsage({
      ...record,
      aiModel: aiResponse.model,
      promptTokens: aiResponse.usage.promptTokens,
      completionTokens: aiResponse.usage.completionTokens,
      totalTokens: aiResponse.usage.totalTokens,
      processingTimeMs: aiResponse.processingTime,
    });
  }

  /**
   * Calcula el costo estimado basado en el modelo y tokens utilizados
   */
  private calculateEstimatedCost(
    model: string,
    promptTokens: number,
    completionTokens: number
  ): number | null {
    const costs = this.TOKEN_COSTS[model];
    if (!costs) {
      this.logger.warn(`No cost data available for model: ${model}`);
      return null;
    }

    const inputCost = (promptTokens / 1000) * costs.input;
    const outputCost = (completionTokens / 1000) * costs.output;
    
    return inputCost + outputCost;
  }

  /**
   * Obtiene estadísticas de uso de tokens por usuario
   */
  async getUserTokenStats(userId: string, days: number = 30): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    topModels: Array<{ model: string; tokens: number; cost: number }>;
  }> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const query = this.tokenUsageRepository
      .createQueryBuilder("usage")
      .where("usage.userId = :userId", { userId })
      .andWhere("usage.createdAt >= :since", { since });

    const usageRecords = await query.getMany();

    const totalTokens = usageRecords.reduce((sum, record) => sum + record.totalTokens, 0);
    const totalCost = usageRecords.reduce(
      (sum, record) => sum + (record.estimatedCostUsd || 0), 
      0
    );

    // Agrupar por modelo
    const modelStats = usageRecords.reduce((acc, record) => {
      const key = record.aiModel;
      if (!acc[key]) {
        acc[key] = { model: key, tokens: 0, cost: 0 };
      }
      acc[key].tokens += record.totalTokens;
      acc[key].cost += record.estimatedCostUsd || 0;
      return acc;
    }, {} as Record<string, { model: string; tokens: number; cost: number }>);

    const topModels = Object.values(modelStats)
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, 5);

    return {
      totalTokens,
      totalCost,
      requestCount: usageRecords.length,
      topModels,
    };
  }

  /**
   * Obtiene estadísticas de uso de tokens por análisis
   */
  async getAnalysisTokenStats(analysisResultId: string): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    breakdown: Array<{ operationType: string; tokens: number; cost: number }>;
  }> {
    const usageRecords = await this.tokenUsageRepository.find({
      where: { analysisResultId },
    });

    const totalTokens = usageRecords.reduce((sum, record) => sum + record.totalTokens, 0);
    const totalCost = usageRecords.reduce(
      (sum, record) => sum + (record.estimatedCostUsd || 0), 
      0
    );

    // Agrupar por tipo de operación
    const operationStats = usageRecords.reduce((acc, record) => {
      const key = record.operationType;
      if (!acc[key]) {
        acc[key] = { operationType: key, tokens: 0, cost: 0 };
      }
      acc[key].tokens += record.totalTokens;
      acc[key].cost += record.estimatedCostUsd || 0;
      return acc;
    }, {} as Record<string, { operationType: string; tokens: number; cost: number }>);

    const breakdown = Object.values(operationStats);

    return {
      totalTokens,
      totalCost,
      requestCount: usageRecords.length,
      breakdown,
    };
  }

  /**
   * Obtiene estadísticas globales de uso de tokens por trabajo (job)
   */
  async getJobTokenStats(jobId: string): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    averageTokensPerRequest: number;
  }> {
    const usageRecords = await this.tokenUsageRepository.find({
      where: { jobId },
    });

    const totalTokens = usageRecords.reduce((sum, record) => sum + record.totalTokens, 0);
    const totalCost = usageRecords.reduce(
      (sum, record) => sum + (record.estimatedCostUsd || 0), 
      0
    );

    return {
      totalTokens,
      totalCost,
      requestCount: usageRecords.length,
      averageTokensPerRequest: usageRecords.length > 0 ? totalTokens / usageRecords.length : 0,
    };
  }
}