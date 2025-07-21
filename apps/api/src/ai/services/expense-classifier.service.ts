import { Injectable, Logger } from "@nestjs/common";
import { AiService } from "./ai.service";
import { AiCacheService } from "./ai-cache.service";
import { TaxonomyClassificationResponse } from "../interfaces/ai-response.interface";
import { ExpenseClassificationRequest } from "../interfaces/ai-request.interface";
import { AI_PROMPTS, AI_SYSTEM_INSTRUCTIONS } from "@cosmo/shared";

@Injectable()
export class ExpenseClassifierService {
  private readonly logger = new Logger(ExpenseClassifierService.name);

  constructor(
    private aiService: AiService,
    private aiCacheService: AiCacheService
  ) {}

  /**
   * Clasifica un gasto según la taxonomía verde de la UE
   * @param expense Datos del gasto a clasificar
   * @returns Clasificación de taxonomía verde
   */
  async classifyExpense(
    request: ExpenseClassificationRequest
  ): Promise<TaxonomyClassificationResponse> {
    try {
      // Intentar obtener resultado del caché primero
      const cachedResult =
        await this.aiCacheService.getCachedResult<TaxonomyClassificationResponse>(
          request.expense,
          AI_PROMPTS.EXPENSE_CLASSIFICATION
        );

      if (cachedResult) {
        this.logger.debug(
          `Usando resultado en caché para el gasto ${request.expense.id}`
        );
        return cachedResult;
      }

      // Construir el prompt específico para clasificación de taxonomía verde
      const prompt = AI_PROMPTS.EXPENSE_CLASSIFICATION;

      // Sistema de instrucciones específico para análisis de taxonomía
      const systemInstruction = AI_SYSTEM_INSTRUCTIONS.CLASSIFICATION_EXPERT;

      // Procesar con IA
      const result = await this.aiService.processWithAI<
        typeof request.expense,
        TaxonomyClassificationResponse
      >(request.expense, prompt, {
        ...request.options,
        systemInstruction,
      });

      // Guardar resultado en caché
      await this.aiCacheService.cacheResult(
        request.expense,
        prompt,
        result,
        {
          promptTokens: result.usage?.promptTokens,
          completionTokens: result.usage?.completionTokens,
          totalTokens: result.usage?.totalTokens,
          model: result.model,
        },
        24 // TTL de 24 horas
      );

      return result;
    } catch (error: any) {
      this.logger.error(`Error al clasificar gasto: ${error.message}`);
      // En caso de error, devolver una respuesta básica
      return {
        isGreen: false,
        confidenceScore: 0,
        explanation: `Error al procesar: ${error.message}`,
        model: "error",
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
        },
      };
    }
  }

  /**
   * Clasifica múltiples gastos en lote
   * @param expenses Lista de gastos a clasificar
   * @returns Mapa de resultados de clasificación indexados por ID de gasto
   */
  async classifyExpenses(
    expenses: ExpenseClassificationRequest[]
  ): Promise<Record<string, TaxonomyClassificationResponse>> {
    const results: Record<string, TaxonomyClassificationResponse> = {};

    // Procesamiento secuencial para evitar saturar la API de OpenAI
    for (const request of expenses) {
      try {
        results[request.expense.id] = await this.classifyExpense(request);
      } catch (error: any) {
        this.logger.error(
          `Error al procesar gasto ${request.expense.id}: ${error.message}`
        );

        // En caso de error, incluir respuesta básica
        results[request.expense.id] = {
          isGreen: false,
          confidenceScore: 0,
          explanation: `Error al procesar: ${error.message}`,
          model: "error",
          usage: {
            promptTokens: 0,
            completionTokens: 0,
            totalTokens: 0,
          },
        };
      }
    }

    return results;
  }
}
