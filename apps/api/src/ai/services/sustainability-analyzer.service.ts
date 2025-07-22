import { Injectable, Logger } from "@nestjs/common";
import { AiService } from "./ai.service";
import { AiCacheService } from "./ai-cache.service";
import { SustainabilityAnalysisResultDto } from "../dto/sustainability-analysis.dto";

@Injectable()
export class SustainabilityAnalyzerService {
  private readonly logger = new Logger(SustainabilityAnalyzerService.name);

  constructor(
    private aiService: AiService,
    private aiCacheService: AiCacheService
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
          this.buildSustainabilityPrompt()
        );

      if (cachedResult) {
        this.logger.debug(
          "Usando resultado en caché para el análisis de sostenibilidad"
        );
        return cachedResult;
      }

      // Construir el prompt con instrucciones específicas
      const prompt = this.buildSustainabilityPrompt();

      // Sistema de instrucciones para el análisis de sostenibilidad
      const systemInstruction = `Eres un experto en finanzas sostenibles, taxonomía verde de la UE y análisis de gastos corporativos.
      Tu tarea es analizar una lista de gastos corporativos y determinar cuáles son sostenibles según criterios de la taxonomía verde de la UE.
      Debes considerar el sector y actividades económicas de la empresa para contextualizar tu análisis.
      Proporciona un resultado estructurado que clasifique cada gasto como sostenible o no sostenible, explicando brevemente las razones.`;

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
        userContext,
      };

      // Procesar con IA con timeout
      const IA_TIMEOUT_MS = 90000; // 90 segundos
      let resultRaw: any;
      try {
        resultRaw = await Promise.race([
          this.aiService.processWithAI<typeof requestData, any>(
            requestData,
            prompt,
            {
              ...options,
              systemInstruction,
              responseFormat: "json_object",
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
        this.buildActivitiesAnalysisPrompt()
      );

      if (cachedResult) {
        this.logger.debug(
          "Usando resultado en caché para el análisis por actividades"
        );
        return cachedResult;
      }

      // Construir el prompt dinámico por actividades
      const prompt = this.buildActivitiesAnalysisPrompt();
      const systemInstruction = this.buildActivitiesSystemInstruction();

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
          ...userContext,
          activities: userContext.euTaxonomyActivities.map((activity: any) => ({
            id: activity.id,
            name: activity.name,
            code: activity.code,
            sectorName: activity.sectorName,
            description: activity.description,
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
      const IA_TIMEOUT_MS = 120000; // 2 minutos para análisis más complejo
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
              responseFormat: "json_object",
              maxTokens: 7000, // Más tokens para respuesta más detallada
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
   * Construye el prompt para análisis de sostenibilidad
   */
  private buildSustainabilityPrompt(): string {
    return `
      Analiza la siguiente lista de gastos empresariales y determina cuáles son sostenibles según la taxonomía verde de la Unión Europea.

      Instrucciones:
      1. Utiliza la información del contexto del usuario (sector económico y actividades) para comprender mejor el tipo de empresa.
      2. Para cada gasto, evalúa:
         - Si contribuye positivamente a objetivos ambientales según la taxonomía UE.
         - Si cumple con el principio "no causar daño significativo" (DNSH).
         - Si está alineado con las actividades sostenibles del sector de la empresa.
      3. Clasifica cada gasto como "sostenible" o "no sostenible" según estos criterios.
      4. Para gastos sostenibles, identifica qué objetivos ambientales apoyan:
         - Mitigación del cambio climático
         - Adaptación al cambio climático
         - Uso sostenible del agua
         - Economía circular
         - Prevención de la contaminación
         - Protección de ecosistemas
      5. Para gastos no sostenibles, sugiere alternativas más sostenibles cuando sea posible.
      6. Calcula el total monetario y porcentaje para ambas categorías.
      7. Proporciona 3-5 recomendaciones específicas para mejorar la sostenibilidad de los gastos.

      IMPORTANTE:
      - Responde ÚNICAMENTE con un JSON válido, sin explicaciones ni texto adicional.
      - No incluyas ningún comentario ni explicación fuera del JSON.
      - No incluyas ningún texto antes o después del JSON.
      - El JSON debe tener la siguiente estructura exacta:
      {
        "sustainableExpenses": [array de gastos sostenibles con sus razones],
        "nonSustainableExpenses": [array de gastos no sostenibles con sus razones],
        "sustainableTotal": número (suma de gastos sostenibles),
        "nonSustainableTotal": número (suma de gastos no sostenibles),
        "sustainablePercentage": número (porcentaje de gastos sostenibles),
        "recommendations": [array de recomendaciones de mejora]
      }
    `;
  }

  /**
   * Construye el prompt para análisis por actividades económicas
   */
  private buildActivitiesAnalysisPrompt(): string {
    return `
      Realiza un análisis de sostenibilidad según la taxonomía verde de la UE para gastos empresariales organizados por actividades económicas.

      ENTRADA DE DATOS:
      - expenses: Array de objetos con { id, description, amount, date, category, currency, supplier }
      - userContext.activities: Array de actividades económicas de la empresa

      INSTRUCCIONES DETALLADAS:
      1. **ANÁLISIS DE ALINEACIÓN**:
         - Evalúa cada gasto para determinar si se relaciona con alguna de las actividades económicas
         - Un gasto está ALINEADO si su descripción, categoría o proveedor tienen relación directa o indirecta
         - Un gasto está NO ALINEADO si no encaja en ninguna actividad económica configurada
         - Sé estricto: solo asigna gastos que realmente tengan sentido para cada actividad

      2. **PROCESAMIENTO DE GASTOS ALINEADOS**:
         - Para gastos que SÍ se alinean con actividades:
           a) Asígnalos a la actividad más apropiada
           b) Calcula OpEx, CapEx y métricas por actividad
           c) Evalúa sostenibilidad según taxonomía UE
         - Para gastos que NO se alinean con ninguna actividad:
           a) Repórtalos en un array separado "unassignedExpenses"
           b) Explica por qué no se alinean
           c) Sugiere qué tipo de actividad económica necesitarían

      3. **CÁLCULOS FINANCIEROS POR ACTIVIDAD** (solo para gastos alineados):
         - OpEx (Gastos Operativos): Gastos recurrentes relacionados con la actividad
         - CapEx (Gastos de Capital): Inversiones relacionadas con la actividad
         - Turnover (Facturación estimada): (OpEx + CapEx) * 2.5 como estimación sectorial
         - Si una actividad no tiene gastos alineados, todos sus valores serán 0

      4. **INDICADORES DNSH** (Do Not Significant Harm) como porcentajes 0-100:
         - Calcula solo basado en los gastos realmente asignados a cada actividad
         - Si no hay gastos asignados, todos los indicadores serán 0

      5. **RECOMENDACIONES INTELIGENTES**:
         - Para actividades con gastos: recomienda mejoras de sostenibilidad
         - Para actividades sin gastos: sugiere qué tipos de gastos deberían tener
         - Para gastos no alineados: sugiere actividades económicas faltantes

      FORMATO JSON REQUERIDO:
      {
        "activitiesResults": [
          {
            "activityId": "id_de_la_actividad",
            "activityName": "nombre_completo_actividad", 
            "activityCode": "codigo_nace_si_disponible",
            "sectorName": "sector_economico",
            "opex": numero_o_0,
            "capex": numero_o_0,
            "turnover": numero_estimado_o_0,
            "dnshIndicators": {
              "climateChangeMitigation": porcentaje_0_100,
              "climateChangeAdaptation": porcentaje_0_100,
              "circularEconomy": porcentaje_0_100,
              "water": porcentaje_0_100,
              "pollution": porcentaje_0_100,
              "biodiversity": porcentaje_0_100
            },
            "sustainableExpenses": [gastos_sostenibles_asignados],
            "nonSustainableExpenses": [gastos_no_sostenibles_asignados],
            "sustainableTotal": suma_gastos_sostenibles,
            "nonSustainableTotal": suma_gastos_no_sostenibles,
            "sustainablePercentage": porcentaje_sostenibilidad,
            "recommendations": ["recomendaciones_especificas_para_esta_actividad"]
          }
        ],
        "unassignedExpenses": [
          {
            "id": "id_del_gasto",
            "description": "descripcion_gasto",
            "amount": monto_numerico,
            "currency": "moneda",
            "reason": "explicacion_por_que_no_se_alinea",
            "suggestedActivity": "tipo_de_actividad_economica_que_necesitaria"
          }
        ],
        "summary": {
          "totalActivities": numero_actividades_configuradas,
          "totalExpensesAnalyzed": total_gastos_input,
          "assignedExpenses": numero_gastos_asignados,
          "unassignedExpenses": numero_gastos_no_asignados,
          "totalAmountAnalyzed": suma_total_gastos_input,
          "assignedAmount": suma_gastos_asignados,
          "unassignedAmount": suma_gastos_no_asignados,
          "overallSustainablePercentage": "(suma_gastos_sostenibles_de_actividades / totalAmountAnalyzed) * 100",
          "alignmentPercentage": "(assignedAmount / totalAmountAnalyzed) * 100",
          "sustainableAmountFromActivities": suma_total_gastos_sostenibles_solo_de_actividades
        },
        "recommendations": {
          "forActivities": ["recomendaciones_para_actividades_actuales"],
          "forUnassignedExpenses": ["que_hacer_con_gastos_no_alineados"],
          "suggestedNewActivities": ["actividades_economicas_que_deberian_agregar"]
        }
      }

      REGLAS CRÍTICAS:
      - Responde ÚNICAMENTE con JSON válido
      - NO incluyas texto explicativo fuera del JSON
      - NO fuerces asignaciones que no tengan sentido
      - Es mejor reportar gastos como no alineados que hacer asignaciones forzadas incorrectas
      - La suma de assignedAmount + unassignedAmount = totalAmountAnalyzed
      - overallSustainablePercentage debe calcularse como: (gastos sostenibles de actividades / TODOS los gastos) * 100
      - alignmentPercentage debe calcularse como: (gastos asignados / TODOS los gastos) * 100
      - Los gastos no asignados se consideran NO sostenibles para el cálculo global
      - Sé honesto: si los gastos no encajan, repórtalos como unassigned
    `;
  }

  /**
   * Construye las instrucciones del sistema para análisis por actividades
   */
  private buildActivitiesSystemInstruction(): string {
    return `Eres un experto en finanzas sostenibles, taxonomía verde de la UE y análisis empresarial por actividades económicas.
    Tu especialidad es analizar gastos corporativos y relacionarlos con actividades económicas específicas según la taxonomía UE.
    Debes proporcionar análisis detallados por actividad, incluyendo métricas financieras (OpEx, CapEx, Turnover) y 
    indicadores DNSH (Do Not Significant Harm) como porcentajes precisos.
    Siempre respondes con JSON estructurado y datos cuantitativos específicos.`;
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
