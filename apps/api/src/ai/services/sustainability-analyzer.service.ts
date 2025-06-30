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
              maxTokens: 4000, // Más tokens para respuesta más detallada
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
      1. **PROCESAMIENTO DE DATOS**:
         - Usa TODO el array de expenses como contexto base
         - Para cada actividad económica en userContext.activities:
           a) Segmenta los gastos que corresponden a esa actividad específica
           b) Utiliza description, category y supplier para determinar la relación

      2. **CÁLCULOS FINANCIEROS POR ACTIVIDAD**:
         - IMPORTANTE: Los amounts pueden venir como strings, conviértelos a números antes de calcular
         - OpEx (Gastos Operativos): Suma de gastos recurrentes (servicios, salarios, mantenimiento, suministros)
         - CapEx (Gastos de Capital): Suma de inversiones (equipos, software, infraestructura, maquinaria)
         - Turnover (Facturación estimada): Calcula basado en proporción típica del sector (OpEx + CapEx) * 3
         - TODOS los valores deben ser números, NO strings

      3. **INDICADORES DNSH** (Do Not Significant Harm) como porcentajes 0-100:
         - climateChangeMitigation: % de gastos que contribuyen a mitigar cambio climático
         - climateChangeAdaptation: % que contribuyen a adaptación climática
         - circularEconomy: % que apoyan economía circular
         - water: % que contribuyen al uso sostenible del agua
         - pollution: % que ayudan a prevenir contaminación
         - biodiversity: % que protegen biodiversidad

      4. **CLASIFICACIÓN DE SOSTENIBILIDAD**:
         - Clasifica cada gasto como sostenible o no sostenible según taxonomía UE
         - Calcula totales y porcentajes por actividad

      5. **VALIDACIÓN DE DATOS**:
         - Asegúrate de que la suma de todos los gastos procesados = total de expenses
         - Verifica que cada actividad tenga al menos algunos gastos asignados
         - Si una actividad no tiene gastos relacionados, asigna valores 0

      FORMATO JSON REQUERIDO:
      {
        "activitiesResults": [
          {
            "activityId": "id_de_la_actividad",
            "activityName": "nombre_completo_actividad",
            "activityCode": "codigo_nace_si_disponible",
            "sectorName": "sector_economico",
            "opex": numero_euros,
            "capex": numero_euros,
            "turnover": numero_euros_estimado,
            "dnshIndicators": {
              "climateChangeMitigation": porcentaje_0_100,
              "climateChangeAdaptation": porcentaje_0_100,
              "circularEconomy": porcentaje_0_100,
              "water": porcentaje_0_100,
              "pollution": porcentaje_0_100,
              "biodiversity": porcentaje_0_100
            },
            "sustainableExpenses": [array_gastos_con_id_amount_reason],
            "nonSustainableExpenses": [array_gastos_con_id_amount_reason],
            "sustainableTotal": suma_gastos_sostenibles,
            "nonSustainableTotal": suma_gastos_no_sostenibles,
            "sustainablePercentage": porcentaje_sostenibilidad,
            "recommendations": ["rec1", "rec2", "rec3"]
          }
        ],
        "summary": {
          "totalActivities": numero_actividades_procesadas,
          "totalExpensesAnalyzed": total_gastos_input,
          "totalAmountAnalyzed": suma_total_euros,
          "overallSustainablePercentage": porcentaje_global
        }
      }

      REGLAS CRÍTICAS:
      - Responde ÚNICAMENTE con JSON válido
      - NO incluyas texto explicativo fuera del JSON
      - Asegúrate de procesar TODOS los gastos proporcionados
      - Los totales deben ser matemáticamente consistentes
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
