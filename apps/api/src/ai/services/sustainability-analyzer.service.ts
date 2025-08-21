import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AiService } from "./ai.service";
import { AiCacheService } from "./ai-cache.service";
import { SustainabilityAnalysisResultDto } from "../dto/sustainability-analysis.dto";
import { AI_PROMPTS, AI_SYSTEM_INSTRUCTIONS, AI_CONFIG } from "@cosmo/shared";
import { OrganizationTaxonomy, TaxonomyActivity, User } from "@cosmo/database";

@Injectable()
export class SustainabilityAnalyzerService {
  private readonly logger = new Logger(SustainabilityAnalyzerService.name);

  constructor(
    private aiService: AiService,
    private aiCacheService: AiCacheService,
    @InjectRepository(OrganizationTaxonomy)
    private organizationTaxonomyRepository: Repository<OrganizationTaxonomy>,
    @InjectRepository(TaxonomyActivity)
    private taxonomyActivityRepository: Repository<TaxonomyActivity>,
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  /**
   * Analiza gastos para determinar cuáles son sostenibles según la taxonomía verde EU
   * @param expenses Lista de gastos a analizar
   * @param userContext Contexto del usuario (sectores, actividades económicas, etc.)
   * @param options Opciones adicionales para la IA
   * @returns Análisis de sostenibilidad de los gastos
   */
  async analyzeSustainability(
    expenses: any[],
    userContext: any,
    options?: any
  ): Promise<SustainabilityAnalysisResultDto> {
    try {
      // Validar datos de entrada
      if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
        throw new Error("La lista de gastos está vacía o es inválida");
      }

      if (!userContext) {
        throw new Error("El contexto del usuario es requerido");
      }

      // Intentar obtener resultado del caché
      const cachedResult =
        await this.aiCacheService.getCachedResult<SustainabilityAnalysisResultDto>(
          { expenses, userContext },
          AI_PROMPTS.SUSTAINABILITY_ANALYSIS
        );

      if (cachedResult) {
        this.logger.debug(
          "Usando resultado en caché para el análisis de sostenibilidad"
        );
        return cachedResult;
      }

      // Determinar la taxonomía principal del usuario
      const primaryTaxonomyCountry = userContext.primaryTaxonomyCountry || "EU";
      const taxonomySource = this.getTaxonomySource(primaryTaxonomyCountry);
      
      // Enriquecer contexto del usuario con descripciones detalladas de taxonomía
      const enrichedUserContext = await this.enrichUserContextWithTaxonomyDescriptions(userContext);
      
      // Preparar contexto de taxonomía multi-país
      const multiCountryContext = this.prepareMultiCountryTaxonomyContext(enrichedUserContext, primaryTaxonomyCountry);

      // Construir el prompt con instrucciones específicas según el país
      const prompt = this.getPromptForCountry(primaryTaxonomyCountry, "SUSTAINABILITY_ANALYSIS");

      // Sistema de instrucciones para el análisis de sostenibilidad
      const systemInstruction = AI_SYSTEM_INSTRUCTIONS.SUSTAINABILITY_EXPERT;

      // Preparar los datos para el análisis
      const expensesForAI = expenses.map((exp: any) => ({
        id: exp.id,
        description: String(exp.description ?? ""),
        date: String(exp.date ?? ""),
        amount: String(exp.amount ?? ""),
        currency: String(exp.currency ?? ""),
        category: String(exp.category ?? ""),
        supplier: String(exp.supplier ?? ""),
        notes: String(exp.notes ?? ""),
        paymentMethod: String(exp.paymentMethod ?? ""),
      }));

      const requestData = {
        expenses: expensesForAI,
        userContext: {
          ...enrichedUserContext,
          primaryTaxonomyCountry,
          taxonomySource,
          multiCountryContext,
        },
      };

      // Procesar con IA con timeout
      const IA_TIMEOUT_MS = AI_CONFIG.DEFAULT_TIMEOUT; // 90 segundos
      let resultRaw: any;
      try {
        resultRaw = await Promise.race([
          this.aiService.processWithAI<typeof requestData, any>(
            requestData,
            prompt,
            {
              ...options,
              systemInstruction,
              responseFormat: AI_CONFIG.RESPONSE_FORMAT,
            }
          ),
          new Promise((_, reject) =>
            setTimeout(
              () =>
                reject(
                  new Error("Timeout: la IA tardó demasiado en responder")
                ),
              IA_TIMEOUT_MS
            )
          ),
        ]);
      } catch (err) {
        const errMsg =
          err && typeof err === "object" && "message" in err
            ? (err as any).message
            : String(err);
        this.logger.error(`Error o timeout en la llamada a la IA: ${errMsg}`);
        throw new Error(
          "El análisis de sostenibilidad tardó demasiado o falló. Intenta de nuevo más tarde."
        );
      }

      // Loguear la respuesta cruda de la IA para depuración (sin backticks)
      let rawLog =
        typeof resultRaw === "string" ? resultRaw : JSON.stringify(resultRaw);
      rawLog = rawLog.replace(/^```json|```$/g, "").trim();
      this.logger.log(`Respuesta cruda de la IA: ${rawLog}`);

      // Si la respuesta ya es un objeto válido, usarlo directamente
      let result = resultRaw;
      if (typeof resultRaw === "string") {
        // Intentar extraer JSON del texto
        const extracted = this.extractJsonFromText(resultRaw);
        if (!extracted) {
          this.logger.error(
            `Respuesta IA no contiene JSON válido: ${resultRaw}`
          );
          throw new Error(
            "La respuesta de la IA no tiene el formato esperado (no se pudo extraer JSON)"
          );
        }
        result = extracted;
      }

      // Validar la estructura de la respuesta
      if (!this.isValidAnalysisResult(result)) {
        this.logger.error(
          `Respuesta IA con formato incorrecto: ${JSON.stringify(result)}`
        );
        throw new Error("La respuesta de la IA no tiene el formato esperado");
      }

      // Asegurar que usage y model existan para evitar errores en el frontend
      if (!("usage" in result)) result.usage = {};
      if (!("model" in result)) result.model = null;

      // Guardar resultado en caché
      await this.aiCacheService.cacheResult(
        { expenses, userContext },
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
      this.logger.error(
        `Error al analizar sostenibilidad: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Analiza gastos por actividades económicas específicas del usuario
   * @param expenses Lista de gastos a analizar
   * @param userContext Contexto del usuario con actividades económicas
   * @param options Opciones adicionales para la IA
   * @returns Análisis de sostenibilidad organizado por actividades económicas
   */
  async analyzeSustainabilityByActivities(
    expenses: any[],
    userContext: any,
    options?: any
  ): Promise<any> {
    try {
      // Validar datos de entrada
      if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
        throw new Error("La lista de gastos está vacía o es inválida");
      }

      if (
        !userContext?.euTaxonomyActivities ||
        userContext.euTaxonomyActivities.length === 0
      ) {
        throw new Error(
          "No se encontraron actividades económicas para el usuario"
        );
      }

      // Intentar obtener resultado del caché
      const cacheKey = { expenses, userContext, version: "v2_activities" };
      const cachedResult = await this.aiCacheService.getCachedResult<any>(
        cacheKey,
        AI_PROMPTS.ACTIVITIES_ANALYSIS
      );

      if (cachedResult) {
        this.logger.debug(
          "Usando resultado en caché para el análisis por actividades"
        );
        return cachedResult;
      }

      // Determinar la taxonomía principal del usuario
      const primaryTaxonomyCountry = userContext.primaryTaxonomyCountry || "EU";
      
      // Enriquecer contexto del usuario con descripciones detalladas de taxonomía
      const enrichedUserContext = await this.enrichUserContextWithTaxonomyDescriptions(userContext);
      
      // Construir el prompt dinámico por actividades según el país
      const prompt = this.getPromptForCountry(primaryTaxonomyCountry, "ACTIVITIES_ANALYSIS");
      const systemInstruction = AI_SYSTEM_INSTRUCTIONS.ACTIVITIES_EXPERT;

      // Preparar datos para IA
      const requestData = {
        expenses: expenses.map((exp) => ({
          id: exp.id,
          description: String(exp.description ?? ""),
          date: String(exp.date ?? ""),
          amount: exp.amount, // Mantener como viene para la IA
          currency: String(exp.currency ?? ""),
          category: String(exp.category ?? ""),
          supplier: String(exp.supplier ?? ""),
        })),
        userContext: {
          ...enrichedUserContext,
          activities: enrichedUserContext.euTaxonomyActivities.map((activity: any) => ({
            id: activity.id,
            name: activity.name,
            code: activity.code,
            sectorName: activity.sectorName,
            description: activity.description, // Ahora incluye la descripción completa de la taxonomía
          })),
        },
      };

      // Logging detallado para debugging
      this.logger.log(`🔍 Datos preparados para análisis:`, {
        totalExpenses: requestData.expenses.length,
        totalActivities: requestData.userContext.activities.length,
        expensesSample: requestData.expenses.slice(0, 3),
        activitiesList: requestData.userContext.activities.map(
          (a: any) => a.name
        ),
        totalAmount: requestData.expenses.reduce(
          (sum, exp) => sum + parseFloat(exp.amount),
          0
        ),
      });

      // Procesar con IA
      const IA_TIMEOUT_MS = AI_CONFIG.ACTIVITIES_TIMEOUT; // 2 minutos para análisis más complejo
      let resultRaw: any;

      this.logger.log(`🤖 Enviando solicitud a IA...`, {
        promptLength: prompt.length,
        dataSize: JSON.stringify(requestData).length,
        maxTokens: options?.maxTokens || 4000,
      });

      try {
        resultRaw = await Promise.race([
          this.aiService.processWithAI<typeof requestData, any>(
            requestData,
            prompt,
            {
              ...options,
              systemInstruction,
              responseFormat: AI_CONFIG.RESPONSE_FORMAT,
              maxTokens: AI_CONFIG.ACTIVITIES_MAX_TOKENS, // Más tokens para respuesta más detallada
            }
          ),
          new Promise((_, reject) =>
            setTimeout(
              () =>
                reject(
                  new Error("Timeout: análisis por actividades tardó demasiado")
                ),
              IA_TIMEOUT_MS
            )
          ),
        ]);

        this.logger.log(`🎯 Respuesta cruda de IA recibida:`, {
          type: typeof resultRaw,
          keys:
            resultRaw && typeof resultRaw === "object"
              ? Object.keys(resultRaw)
              : "N/A",
          resultPreview: JSON.stringify(resultRaw).substring(0, 500) + "...",
        });
      } catch (err) {
        this.logger.error(`❌ Error en análisis por actividades: ${err}`);
        throw new Error("El análisis por actividades falló. Intenta de nuevo.");
      }

      // Procesar y validar respuesta
      this.logger.log(`🔄 Procesando respuesta de IA...`);
      const result = this.processActivitiesAnalysisResult(resultRaw);

      this.logger.log(`✅ Resultado procesado:`, {
        hasActivitiesResults: !!result.activitiesResults,
        activitiesCount: result.activitiesResults?.length || 0,
        hasSummary: !!result.summary,
        summaryKeys: result.summary ? Object.keys(result.summary) : "N/A",
        totalExpensesInSummary: result.summary?.totalExpensesAnalyzed || 0,
        totalAmountInSummary: result.summary?.totalAmountAnalyzed || 0,
      });

      // Guardar en caché
      await this.aiCacheService.cacheResult(
        cacheKey,
        prompt,
        result,
        {
          promptTokens: result.usage?.promptTokens,
          completionTokens: result.usage?.completionTokens,
          totalTokens: result.usage?.totalTokens,
          model: result.model,
        },
        24
      );

      return result;
    } catch (error: any) {
      this.logger.error(
        `Error en análisis por actividades: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Valida que la respuesta tenga la estructura esperada
   */
  private isValidAnalysisResult(result: any): boolean {
    return (
      result &&
      Array.isArray(result.sustainableExpenses) &&
      Array.isArray(result.nonSustainableExpenses) &&
      typeof result.sustainableTotal === "number" &&
      typeof result.nonSustainableTotal === "number" &&
      typeof result.sustainablePercentage === "number" &&
      Array.isArray(result.recommendations)
    );
  }

  /**
   * Procesa y valida el resultado del análisis por actividades
   */
  private processActivitiesAnalysisResult(resultRaw: any): any {
    this.logger.log(`🔍 Procesando resultado crudo:`, {
      type: typeof resultRaw,
      isString: typeof resultRaw === "string",
      contentPreview:
        typeof resultRaw === "string"
          ? resultRaw.substring(0, 200)
          : JSON.stringify(resultRaw).substring(0, 200),
    });

    // Extraer JSON si viene como string
    let result = resultRaw;
    if (typeof resultRaw === "string") {
      this.logger.log(`📝 Extrayendo JSON de string...`);
      const extracted = this.extractJsonFromText(resultRaw);
      if (!extracted) {
        this.logger.error(
          `❌ No se pudo extraer JSON válido de la respuesta:`,
          resultRaw
        );
        throw new Error(
          "Respuesta de IA no contiene JSON válido para análisis por actividades"
        );
      }
      result = extracted;
      this.logger.log(`✅ JSON extraído correctamente:`, {
        keys: Object.keys(result),
        hasActivitiesResults: !!result.activitiesResults,
      });
    }

    // Validar estructura
    if (!result.activitiesResults || !Array.isArray(result.activitiesResults)) {
      this.logger.error(`❌ Estructura inválida:`, {
        hasActivitiesResults: !!result.activitiesResults,
        isArray: Array.isArray(result.activitiesResults),
        resultKeys: Object.keys(result || {}),
        activitiesType: typeof result.activitiesResults,
      });
      throw new Error(
        "Respuesta de IA no tiene el formato esperado (falta activitiesResults)"
      );
    }

    this.logger.log(`✅ Estructura validada:`, {
      activitiesCount: result.activitiesResults.length,
      firstActivityKeys: result.activitiesResults[0]
        ? Object.keys(result.activitiesResults[0])
        : "N/A",
      hasSummary: !!result.summary,
    });

    // VALIDACIÓN MATEMÁTICA Y DETECCIÓN DE VALORES EN 0
    this.logger.log(`🔢 Validación matemática:`, {
      totalActivities: result.activitiesResults.length,
      activitiesWithZeroOpex: result.activitiesResults.filter(
        (a: any) => a.opex === 0
      ).length,
      activitiesWithZeroCapex: result.activitiesResults.filter(
        (a: any) => a.capex === 0
      ).length,
      totalOpexSum: result.activitiesResults.reduce(
        (sum: number, a: any) => sum + (a.opex || 0),
        0
      ),
      totalCapexSum: result.activitiesResults.reduce(
        (sum: number, a: any) => sum + (a.capex || 0),
        0
      ),
      summaryTotalAmount: result.summary?.totalAmountAnalyzed || 0,
      hasUnassignedExpenses: !!result.unassignedExpenses,
      unassignedExpensesCount: result.unassignedExpenses?.length || 0,
      unassignedAmount: result.summary?.unassignedAmount || 0,
      assignedAmount: result.summary?.assignedAmount || 0,
    });

    // Verificar si todos los valores están en 0
    const allActivitiesEmpty = result.activitiesResults.every(
      (activity: any) =>
        activity.opex === 0 && activity.capex === 0 && activity.turnover === 0
    );

    if (allActivitiesEmpty) {
      this.logger.warn(
        `⚠️  ADVERTENCIA: Todas las actividades tienen valores en 0`
      );

      if (result.unassignedExpenses && result.unassignedExpenses.length > 0) {
        this.logger.log(`📋 Gastos no alineados detectados:`, {
          count: result.unassignedExpenses.length,
          totalUnassigned: result.summary?.unassignedAmount || 0,
          examples: result.unassignedExpenses.slice(0, 3).map((exp: any) => ({
            description: exp.description,
            amount: exp.amount,
            reason: exp.reason,
          })),
        });
      } else {
        this.logger.warn(
          `Esto indica que la IA no logró asignar gastos a las actividades`
        );
        this.logger.warn(
          `Resultado será devuelto tal como está para debugging`
        );
      }
    }

    // Log detallado de cada actividad para debugging
    result.activitiesResults.forEach((activity: any, index: number) => {
      this.logger.log(`📊 Actividad ${index + 1}:`, {
        name: activity.activityName,
        opex: activity.opex,
        capex: activity.capex,
        turnover: activity.turnover,
        sustainableExpensesCount: activity.sustainableExpenses?.length || 0,
        nonSustainableExpensesCount:
          activity.nonSustainableExpenses?.length || 0,
        sustainableTotal: activity.sustainableTotal,
        nonSustainableTotal: activity.nonSustainableTotal,
        hasRecommendations: activity.recommendations?.length > 0,
      });
    });

    // Log de recomendaciones generales si existen
    if (result.recommendations) {
      this.logger.log(`💡 Recomendaciones generales disponibles:`, {
        forActivities: result.recommendations.forActivities?.length || 0,
        forUnassignedExpenses:
          result.recommendations.forUnassignedExpenses?.length || 0,
        suggestedNewActivities:
          result.recommendations.suggestedNewActivities?.length || 0,
      });
    }

    // Asegurar campos requeridos
    if (!result.usage) result.usage = {};
    if (!result.model) result.model = null;

    return result;
  }

  /**
   * Extrae el primer bloque JSON válido de un texto
   */
  private extractJsonFromText(text: string): any | null {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch (e) {
      // Aquí podrías intentar limpiar el texto o usar una librería como 'jsonrepair'
      return null;
    }
  }

  /**
   * Obtiene la fuente de taxonomía basada en el país
   */
  private getTaxonomySource(country: string): string {
    const taxonomySources: Record<string, string> = {
      EU: "eu-taxonomy",
      CO: "co-taxonomy",
      CR: "cr-taxonomy", 
      PA: "pa-taxonomy",
    };
    return taxonomySources[country] || "eu-taxonomy";
  }

  /**
   * Prepara el contexto de taxonomía multi-país para el análisis
   */
  private prepareMultiCountryTaxonomyContext(userContext: any, primaryCountry: string): any {
    const context: any = {
      primaryCountry,
      availableCountries: [],
      taxonomies: {},
    };

    // Agregar taxonomías disponibles
    if (userContext.taxonomyData) {
      context.taxonomies = userContext.taxonomyData;
      context.availableCountries = Object.keys(userContext.taxonomyData);
    } else if (userContext.multiCountryTaxonomies) {
      context.taxonomies = userContext.multiCountryTaxonomies;
      context.availableCountries = Object.keys(userContext.multiCountryTaxonomies);
    } else {
      // Fallback a EU Taxonomy legacy
      context.taxonomies = {
        EU: {
          sectors: userContext.euTaxonomySectorIds || [],
          activities: userContext.euTaxonomyActivities || [],
          alignment: userContext.taxonomyAlignmentPercentage || 0,
        },
      };
      context.availableCountries = ["EU"];
    }

    return context;
  }

  /**
   * Enriquece el contexto del usuario con descripciones detalladas de taxonomía desde la base de datos
   */
  private async enrichUserContextWithTaxonomyDescriptions(userContext: any): Promise<any> {
    try {
      this.logger.log(`🔍 Enriqueciendo contexto del usuario...`);
      
      // Si no hay usuario, retornar contexto original
      if (!userContext.userId) {
        this.logger.warn(`⚠️ No se encontró userId en el contexto`);
        return userContext;
      }

      // Buscar usuario con su organización
      const user = await this.userRepository.findOne({
        where: { id: userContext.userId },
        relations: ['organization']
      });

      if (!user || !user.organizationId) {
        this.logger.warn(`⚠️ Usuario o organizationId no encontrado para userId: ${userContext.userId}`);
        return userContext;
      }

      // Buscar taxonomías de la organización
      const organizationTaxonomies = await this.organizationTaxonomyRepository.find({
        where: { 
          organizationId: user.organizationId,
          isActive: true 
        }
      });

      if (!organizationTaxonomies || organizationTaxonomies.length === 0) {
        this.logger.warn(`⚠️ No se encontraron taxonomías para organizationId: ${user.organizationId}`);
        return userContext;
      }

      // Enriquecer actividades con descripciones de la base de datos
      const enrichedActivities = [];
      
      for (const orgTaxonomy of organizationTaxonomies) {
        if (orgTaxonomy.activities && Array.isArray(orgTaxonomy.activities)) {
          
          for (const activity of orgTaxonomy.activities) {
            // Buscar la descripción completa en la tabla taxonomy_activity
            const taxonomyActivity = await this.taxonomyActivityRepository.findOne({
              where: { 
                id: activity.id,
                country: orgTaxonomy.source,
                isActive: true
              }
            });

            if (taxonomyActivity) {
              enrichedActivities.push({
                ...activity,
                description: taxonomyActivity.description || activity.description || '',
                detailedDescription: taxonomyActivity.description || 'No description available',
                source: orgTaxonomy.source,
                country: taxonomyActivity.country,
                naceCodes: taxonomyActivity.naceCodes || [],
                ciiuCodes: taxonomyActivity.ciiuCodes || [],
              });

              this.logger.log(`✅ Actividad enriquecida: ${activity.name}`, {
                id: activity.id,
                hasDescription: !!taxonomyActivity.description,
                source: orgTaxonomy.source,
                descriptionLength: taxonomyActivity.description?.length || 0
              });
            } else {
              // Si no se encuentra en la base de datos, mantener datos originales
              enrichedActivities.push({
                ...activity,
                description: activity.description || '',
                detailedDescription: 'Description not found in taxonomy database',
                source: orgTaxonomy.source,
              });
              
              this.logger.warn(`⚠️ No se encontró descripción para actividad ID: ${activity.id} en source: ${orgTaxonomy.source}`);
            }
          }
        }
      }

      const enrichedContext = {
        ...userContext,
        euTaxonomyActivities: enrichedActivities,
        taxonomyEnrichmentInfo: {
          totalActivitiesEnriched: enrichedActivities.length,
          activitiesWithDescriptions: enrichedActivities.filter(a => a.detailedDescription && a.detailedDescription !== 'Description not found in taxonomy database').length,
          taxonomySources: organizationTaxonomies.map(t => t.source),
          enrichedAt: new Date().toISOString()
        }
      };

      this.logger.log(`✅ Contexto enriquecido:`, {
        originalActivities: userContext.euTaxonomyActivities?.length || 0,
        enrichedActivities: enrichedActivities.length,
        activitiesWithDescriptions: enrichedActivities.filter(a => a.detailedDescription && a.detailedDescription !== 'Description not found in taxonomy database').length,
        taxonomySources: organizationTaxonomies.map(t => t.source)
      });

      return enrichedContext;

    } catch (error: any) {
      this.logger.error(`❌ Error enriqueciendo contexto: ${error.message}`, error.stack);
      // En caso de error, retornar contexto original para no bloquear el análisis
      return userContext;
    }
  }

  /**
   * Obtiene el prompt correcto según el país y tipo de análisis
   */
  private getPromptForCountry(country: string, analysisType: string): string {
    const promptMap: Record<string, Record<string, string>> = {
      EU: {
        SUSTAINABILITY_ANALYSIS: AI_PROMPTS.SUSTAINABILITY_ANALYSIS,
        ACTIVITIES_ANALYSIS: AI_PROMPTS.ACTIVITIES_ANALYSIS,
      },
      CO: {
        SUSTAINABILITY_ANALYSIS: AI_PROMPTS.SUSTAINABILITY_ANALYSIS_CO,
        ACTIVITIES_ANALYSIS: AI_PROMPTS.ACTIVITIES_ANALYSIS_CO,
      },
      CR: {
        SUSTAINABILITY_ANALYSIS: AI_PROMPTS.SUSTAINABILITY_ANALYSIS_CR,
        ACTIVITIES_ANALYSIS: AI_PROMPTS.ACTIVITIES_ANALYSIS_CR,
      },
      PA: {
        SUSTAINABILITY_ANALYSIS: AI_PROMPTS.SUSTAINABILITY_ANALYSIS_PA,
        ACTIVITIES_ANALYSIS: AI_PROMPTS.ACTIVITIES_ANALYSIS_PA,
      },
    };

    return promptMap[country]?.[analysisType] || promptMap.EU[analysisType];
  }
}

// --- Job system in-memory ---
export type SustainabilityJobStatus = "pending" | "done" | "error";
export interface SustainabilityJob {
  id: string;
  status: SustainabilityJobStatus;
  result?: SustainabilityAnalysisResultDto;
  error?: string;
  createdAt: number;
}

const jobs: Record<string, SustainabilityJob> = {};

function generateJobId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}

export class SustainabilityJobService {
  static createJob(): SustainabilityJob {
    const id = generateJobId();
    const job: SustainabilityJob = {
      id,
      status: "pending",
      createdAt: Date.now(),
    };
    jobs[id] = job;
    return job;
  }

  static setJobResult(id: string, result: SustainabilityAnalysisResultDto) {
    if (jobs[id]) {
      jobs[id].status = "done";
      jobs[id].result = result;
    }
  }

  static setJobError(id: string, error: string) {
    if (jobs[id]) {
      jobs[id].status = "error";
      jobs[id].error = error;
    }
  }

  static getJob(id: string): SustainabilityJob | undefined {
    return jobs[id];
  }

  // Limpieza de jobs viejos (opcional)
  static cleanupOldJobs(maxAgeMs = 1000 * 60 * 60) {
    const now = Date.now();
    for (const id in jobs) {
      if (now - jobs[id].createdAt > maxAgeMs) {
        delete jobs[id];
      }
    }
  }
}
