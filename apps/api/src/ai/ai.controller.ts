import {
  Body,
  Controller,
  Post,
  UseGuards,
  Get,
  Logger,
  Query,
  Request,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags, ApiQuery } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ExpenseClassifierService } from "./services/expense-classifier.service";
import { ExpenseClassificationDto } from "./dto/expense-classification.dto";
import { TaxonomyClassificationResponse } from "./interfaces/ai-response.interface";
import { AiService } from "./services/ai.service";
import { AiProviderType } from "./services/ai-provider.factory";
import {
  SustainabilityAnalyzerService,
  SustainabilityJobService,
} from "./services/sustainability-analyzer.service";
import {
  SustainabilityAnalysisDto,
  SustainabilityAnalysisResultDto,
} from "./dto/sustainability-analysis.dto";
import { SustainabilityJobRedisService } from "./services/sustainability-job-redis.service";
import { SustainabilityResultsService } from "./services/sustainability-results.service";
import { BatchAnalyzerService } from "./services/batch-analyzer.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";

@ApiTags("ai")
@Controller("ai")
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(
    private readonly expenseClassifierService: ExpenseClassifierService,
    private readonly aiService: AiService,
    private readonly sustainabilityAnalyzer: SustainabilityAnalyzerService,
    private readonly sustainabilityResultsService: SustainabilityResultsService,
    private readonly batchAnalyzer: BatchAnalyzerService,
    private readonly companyProfilesService: CompanyProfilesService
  ) {}

  @Post("classify-expense")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Clasifica un gasto según la taxonomía verde de la UE",
  })
  @ApiResponse({
    status: 200,
    description: "El gasto ha sido clasificado exitosamente",
    type: Object,
  })
  async classifyExpense(
    @Body() dto: ExpenseClassificationDto
  ): Promise<TaxonomyClassificationResponse> {
    this.logger.log(
      `Recibida solicitud para clasificar gasto: ${dto.expense.id}`
    );
    return this.expenseClassifierService.classifyExpense(dto);
  }

  @Post("classify-expenses")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Clasifica múltiples gastos según la taxonomía verde de la UE",
  })
  @ApiResponse({
    status: 200,
    description: "Los gastos han sido clasificados exitosamente",
    type: Object,
  })
  async classifyExpenses(
    @Body() dtos: ExpenseClassificationDto[]
  ): Promise<Record<string, TaxonomyClassificationResponse>> {
    this.logger.log(`Recibida solicitud para clasificar ${dtos.length} gastos`);
    return this.expenseClassifierService.classifyExpenses(dtos);
  }

  @Post("analyze-sustainability")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Analiza la sostenibilidad de un conjunto de gastos (asíncrono con procesamiento por lotes para grandes volúmenes)",
  })
  @ApiResponse({
    status: 200,
    description: "Job creado para análisis de sostenibilidad",
    type: Object,
  })
  async analyzeSustainability(
    @Body() analysisDto: SustainabilityAnalysisDto
  ): Promise<{
    jobId: string;
    processingMethod: string;
    estimatedBatches?: number;
  }> {
    const expensesCount = analysisDto.expenses.length;
    const BATCH_THRESHOLD = 30; // Umbral para usar procesamiento por lotes

    this.logger.log(
      `Recibida solicitud para análisis de sostenibilidad de ${expensesCount} gastos`
    );

    // Crear job
    const job = await SustainabilityJobRedisService.createJob();

    // Determinar método de procesamiento
    const useBatchProcessing = expensesCount > BATCH_THRESHOLD;
    const processingMethod = useBatchProcessing ? "batch" : "standard";

    this.logger.log(
      `📊 Método seleccionado: ${processingMethod} (umbral: ${BATCH_THRESHOLD} gastos)`
    );

    // Procesar en background
    (async () => {
      try {
        let result;

        if (useBatchProcessing) {
          this.logger.log(`🔄 Procesando ${expensesCount} gastos por lotes...`);
          result = await this.batchAnalyzer.analyzeSustainabilityInBatches(
            job.id,
            analysisDto.expenses,
            {
              userContext: analysisDto.userContext,
              options: analysisDto.options,
              batchSize: 25, // Tamaño optimizado para análisis estándar
              maxRetries: 3,
            }
          );
        } else {
          this.logger.log(
            `⚡ Procesamiento estándar para ${expensesCount} gastos...`
          );
          result = await this.sustainabilityAnalyzer.analyzeSustainability(
            analysisDto.expenses,
            analysisDto.userContext,
            analysisDto.options
          );
        }

        await SustainabilityJobRedisService.setJobResult(job.id, result);
      } catch (err: any) {
        this.logger.error(`❌ Error en análisis: ${err.message}`);
        await SustainabilityJobRedisService.setJobError(
          job.id,
          err.message || "Error desconocido en análisis de sostenibilidad"
        );
      }
    })();

    const response: any = {
      jobId: job.id,
      processingMethod,
    };

    if (useBatchProcessing) {
      const estimatedBatches = Math.ceil(expensesCount / 25);
      response.estimatedBatches = estimatedBatches;
      response.batchSize = 25;
    }

    return response;
  }

  @Get("analyze-sustainability-result")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Consulta el estado y resultado de un análisis de sostenibilidad por jobId (incluye progreso para procesamiento por lotes)",
  })
  @ApiResponse({
    status: 200,
    description: "Estado y resultado del análisis con información de progreso",
    type: Object,
  })
  async getSustainabilityAnalysisResult(
    @Query("jobId") jobId: string
  ): Promise<any> {
    const job = await SustainabilityJobRedisService.getJob(jobId);
    if (!job) {
      return { status: "not_found" };
    }

    if (job.status === "done") {
      return {
        status: "done",
        result: job.result,
        progress: job.progress, // Incluir progreso final si existe
      };
    }

    if (job.status === "error") {
      return {
        status: "error",
        error: job.error,
        progress: job.progress, // Incluir progreso hasta el punto de error
      };
    }

    // Job pendiente - incluir progreso si está disponible
    const response: any = { status: job.status };

    if (job.progress) {
      response.progress = job.progress;

      // Calcular porcentaje de progreso para el frontend
      if (
        job.progress.totalBatches &&
        job.progress.completedBatches !== undefined
      ) {
        response.progressPercentage = Math.round(
          (job.progress.completedBatches / job.progress.totalBatches) * 100
        );
      }
    }

    return response;
  }

  @Post("analyze-sustainability-batch")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Procesa un lote individual de gastos para análisis de sostenibilidad por actividades",
  })
  @ApiResponse({
    status: 200,
    description: "Lote procesado exitosamente",
    type: Object,
  })
  async analyzeSustainabilityBatch(
    @Body()
    batchDto: {
      batchId: string;
      expenses: any[];
      userContext: any;
      batchInfo: {
        batchNumber: number;
        totalBatches: number;
        batchSize: number;
      };
      options?: any;
    },
    @Request() req: any
  ): Promise<any> {
    const userId = req.user.id;
    const { batchId, expenses, userContext, batchInfo, options } = batchDto;

    this.logger.log(
      `🔄 Procesando lote ${batchInfo.batchNumber}/${batchInfo.totalBatches} (${expenses.length} gastos) para usuario ${userId}`
    );

    try {
      // Procesar este lote específico
      const batchResult =
        await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
          expenses,
          userContext,
          {
            ...options,
            // Configuración optimizada para lotes desde frontend
            maxTokens: Math.min(options?.maxTokens || 4000, 5000),
            temperature: 0.2, // Más determinístico para consistencia entre lotes
          }
        );

      // Añadir metadatos del lote al resultado
      return {
        batchId,
        batchInfo,
        result: batchResult,
        processingTime: Date.now(),
        status: "completed",
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error procesando lote ${batchInfo.batchNumber}: ${error.message}`
      );

      return {
        batchId,
        batchInfo,
        result: null,
        error: error.message,
        status: "error",
      };
    }
  }

  @Post("analyze-sustainability-by-activities")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Analiza sostenibilidad por actividades económicas (asíncrono con procesamiento por lotes para grandes volúmenes)",
  })
  @ApiResponse({
    status: 200,
    description: "Job creado para análisis por actividades",
    type: Object,
  })
  async analyzeSustainabilityByActivities(
    @Body() analysisDto: SustainabilityAnalysisDto,
    @Request() req: any
  ): Promise<{
    jobId: string;
    processingMethod: string;
    estimatedBatches?: number;
  }> {
    const userId = req.user.id;
    const expensesCount = analysisDto.expenses.length;
    const BATCH_THRESHOLD_ACTIVITIES = 25; // Umbral más bajo para análisis por actividades (más complejo)

    this.logger.log(
      `Análisis por actividades para ${expensesCount} gastos, usuario ${userId}`
    );

    const job = await SustainabilityJobRedisService.createJob();

    // Determinar método de procesamiento
    const useBatchProcessing = expensesCount > BATCH_THRESHOLD_ACTIVITIES;
    const processingMethod = useBatchProcessing ? "batch" : "standard";

    this.logger.log(
      `📊 Método seleccionado para actividades: ${processingMethod} (umbral: ${BATCH_THRESHOLD_ACTIVITIES} gastos)`
    );

    // Procesar en background
    (async () => {
      try {
        let result;

        if (useBatchProcessing) {
          this.logger.log(
            `🔄 Procesando ${expensesCount} gastos por lotes (actividades)...`
          );
          result =
            await this.batchAnalyzer.analyzeSustainabilityByActivitiesInBatches(
              job.id,
              analysisDto.expenses,
              {
                userContext: analysisDto.userContext,
                options: analysisDto.options,
                batchSize: 20, // Tamaño optimizado para análisis por actividades
                maxRetries: 3,
              }
            );
        } else {
          this.logger.log(
            `⚡ Procesamiento estándar para ${expensesCount} gastos (actividades)...`
          );
          result =
            await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
              analysisDto.expenses,
              analysisDto.userContext,
              analysisDto.options
            );
        }

        await SustainabilityJobRedisService.setJobResult(job.id, result);
      } catch (err: any) {
        this.logger.error(
          `❌ Error en análisis por actividades: ${err.message}`
        );
        await SustainabilityJobRedisService.setJobError(job.id, err.message);
      }
    })();

    const response: any = {
      jobId: job.id,
      processingMethod,
    };

    if (useBatchProcessing) {
      const estimatedBatches = Math.ceil(expensesCount / 20);
      response.estimatedBatches = estimatedBatches;
      response.batchSize = 20;
    }

    return response;
  }

  @Post("save-sustainability-analysis")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Guarda un análisis de sostenibilidad en la base de datos",
  })
  @ApiResponse({
    status: 200,
    description: "Análisis guardado exitosamente",
    type: Object,
  })
  async saveSustainabilityAnalysis(
    @Body() data: { analysisResult: any; metadata?: any },
    @Request() req: any
  ): Promise<{ success: boolean; analysisId: string }> {
    const userId = req.user.id;

    try {
      // Validar datos de entrada
      if (!data.analysisResult) {
        this.logger.error("Datos de análisis faltantes o inválidos");
        throw new Error("analysisResult es requerido");
      }

      if (
        !data.analysisResult.activitiesResults ||
        !Array.isArray(data.analysisResult.activitiesResults)
      ) {
        this.logger.error("activitiesResults faltante o no es array");
        throw new Error("activitiesResults debe ser un array");
      }

      this.logger.log(
        `💾 Iniciando guardado de análisis para usuario ${userId}`,
        {
          activitiesCount: data.analysisResult.activitiesResults.length,
          totalExpenses:
            data.analysisResult.summary?.totalExpensesAnalyzed || 0,
        }
      );

      const saved = await this.sustainabilityResultsService.saveAnalysisResult(
        userId,
        data.analysisResult,
        data.metadata || {}
      );

      this.logger.log(
        `✅ Análisis guardado exitosamente: ${saved.id} para usuario ${userId}`
      );

      // Actualizar perfil de empresa con métricas del nuevo análisis
      try {
        // Pasar el ID del análisis guardado
        const analysisResultWithId = {
          ...data.analysisResult,
          id: saved.id,
        };

        await this.updateCompanyProfileMetrics(userId, analysisResultWithId);

        // Actualizar el latestAnalysisId con el ID real del análisis guardado
        await this.companyProfilesService.updateSustainabilityMetrics(userId, {
          latestAnalysisId: saved.id,
        });

        this.logger.log(
          `📊 Perfil de empresa actualizado para usuario ${userId} con análisis ID ${saved.id}`
        );
      } catch (profileError: any) {
        this.logger.warn(
          `⚠️ No se pudo actualizar el perfil de empresa: ${profileError.message}`
        );
        // No fallar el guardado del análisis si falla la actualización del perfil
      }

      return {
        success: true,
        analysisId: saved.id,
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error al guardar análisis para usuario ${userId}: ${error.message}`,
        error.stack
      );
      throw new Error(`Error al guardar análisis: ${error.message}`);
    }
  }

  @Get("latest-sustainability-analysis")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene el análisis de sostenibilidad más reciente del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Análisis más reciente o null si no existe",
    type: Object,
  })
  async getLatestSustainabilityAnalysis(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      const latestAnalysis =
        await this.sustainabilityResultsService.getLatestAnalysisForUser(
          userId
        );

      if (latestAnalysis) {
        this.logger.log(
          `Obtenido análisis más reciente para usuario ${userId}: ${latestAnalysis.id}`
        );
      } else {
        this.logger.log(
          `No se encontró análisis previo para usuario ${userId}`
        );
      }

      return latestAnalysis;
    } catch (error: any) {
      this.logger.error(
        `Error al obtener análisis más reciente: ${error.message}`
      );
      throw error;
    }
  }

  @Get("sustainability-analyses")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene todos los análisis de sostenibilidad del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de análisis del usuario",
    type: Object,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Número máximo de resultados (por defecto 10)",
  })
  async getAllSustainabilityAnalyses(
    @Request() req: any,
    @Query("limit") limit?: string
  ): Promise<any[]> {
    const userId = req.user.id;
    const limitNumber = limit ? parseInt(limit, 10) : 10;

    try {
      this.logger.log(
        `📚 Cargando análisis para usuario ${userId} (límite: ${limitNumber})`
      );

      const analyses =
        await this.sustainabilityResultsService.getAllAnalysesForUser(
          userId,
          limitNumber
        );

      this.logger.log(
        `✅ Obtenidos ${analyses.length} análisis para usuario ${userId}`
      );

      return analyses;
    } catch (error: any) {
      this.logger.error(
        `❌ Error al obtener análisis del usuario ${userId}: ${error.message}`,
        error.stack
      );
      throw new Error(`Error al obtener análisis: ${error.message}`);
    }
  }

  @Get("sustainability-analysis-stats")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene estadísticas de análisis de sostenibilidad del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Estadísticas de análisis del usuario",
    type: Object,
  })
  async getSustainabilityAnalysisStats(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      const stats =
        await this.sustainabilityResultsService.getAnalysisStats(userId);

      this.logger.log(
        `Calculadas estadísticas para usuario ${userId}: ${stats.totalAnalyses} análisis`
      );

      return stats;
    } catch (error: any) {
      this.logger.error(`Error al calcular estadísticas: ${error.message}`);
      throw error;
    }
  }

  @Get("test")
  @ApiOperation({
    summary: "Prueba de conexión con IA (OpenAI o DeepSeek)",
  })
  @ApiResponse({
    status: 200,
    description: "Prueba de IA ejecutada correctamente",
    type: Object,
  })
  @ApiQuery({
    name: "provider",
    required: false,
    enum: ["openai", "deepseek", "mock"],
    description: "Proveedor de IA a utilizar",
  })
  async testAi(
    @Query("provider") provider?: "openai" | "deepseek" | "mock"
  ): Promise<{ success: boolean; result: any }> {
    try {
      this.logger.log(
        `Iniciando prueba de conexión con IA. Proveedor: ${provider || "predeterminado"}`
      );

      // Si se solicita respuesta simulada, evitamos llamadas a la API
      if (provider === "mock") {
        // Simulación de respuesta para evitar llamadas reales a las API
        const mockResponse = {
          isGreen: true,
          taxonomyCategory: "Energía renovable",
          taxonomyCode: "4.1",
          confidenceScore: 0.95,
          explanation: "Respuesta simulada para prueba del módulo de IA",
          sustainableDevelopmentGoals: [
            "ODS 7: Energía asequible y no contaminante",
            "ODS 13: Acción por el clima",
          ],
          model: "mock-model",
          usage: {
            promptTokens: 150,
            completionTokens: 100,
            totalTokens: 250,
          },
          processingTime: 500,
        };

        this.logger.log(
          "Utilizando respuesta simulada para evitar límites de API."
        );
        return {
          success: true,
          result: mockResponse,
        };
      }

      // Configuración de la consulta real con el proveedor seleccionado
      const testData = {
        query:
          "¿Cuáles son los principales objetivos de la taxonomía verde de la UE?",
      };

      const prompt =
        "Responde la siguiente pregunta con un breve resumen informativo de 3-5 puntos clave:";

      // Usar el proveedor específico si se proporciona, o el predeterminado si no
      const providerType =
        provider === "openai" || provider === "deepseek"
          ? (provider as AiProviderType)
          : undefined;

      const result = await this.aiService.processWithAI(
        testData,
        prompt,
        {
          systemInstruction:
            "Eres un experto en sostenibilidad y finanzas verdes. Proporciona información precisa y concisa.",
          temperature: 0.3,
          maxTokens: 500,
        },
        providerType
      );

      this.logger.log(
        `Respuesta de ${providerType || "IA predeterminada"} recibida.`
      );

      return {
        success: true,
        result,
      };
    } catch (error: any) {
      this.logger.error(`Error al probar la conexión con IA: ${error.message}`);
      return {
        success: false,
        result: { error: error.message },
      };
    }
  }

  @Get("providers")
  @ApiOperation({
    summary: "Lista los proveedores de IA disponibles",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de proveedores disponibles",
    type: Object,
  })
  getAvailableProviders(): { providers: string[] } {
    const providers = this.aiService.getAvailableProviders();
    return { providers };
  }

  /**
   * Actualiza las métricas del perfil de empresa basado en el análisis de sostenibilidad
   */
  private async updateCompanyProfileMetrics(
    userId: string,
    analysisResult: any
  ): Promise<void> {
    try {
      this.logger.log(
        `🔄 Iniciando actualización de métricas de perfil para usuario ${userId}`,
        {
          hasAnalysisId: !!analysisResult.id,
          analysisId: analysisResult.id,
          hasActivitiesResults: !!analysisResult.activitiesResults,
          activitiesCount: analysisResult.activitiesResults?.length || 0,
          hasSummary: !!analysisResult.summary,
        }
      );

      // Si tenemos un análisis guardado, obtener el score desde ahí
      let overallSustainabilityScore = 0;

      if (analysisResult.id) {
        // Obtener el análisis guardado para obtener el score real
        const savedAnalysis =
          await this.sustainabilityResultsService.getAnalysisById(
            analysisResult.id,
            userId
          );

        if (
          savedAnalysis &&
          (savedAnalysis as any).overallSustainabilityScore !== undefined
        ) {
          overallSustainabilityScore = Number(
            (savedAnalysis as any).overallSustainabilityScore
          );
          this.logger.log(
            `📊 Score obtenido del análisis guardado: ${overallSustainabilityScore}%`
          );
        } else {
          this.logger.warn(
            `⚠️ No se pudo obtener el score del análisis guardado ${analysisResult.id}`
          );
        }
      }

      // Fallback: calcular desde el summary si no tenemos el análisis guardado
      if (
        overallSustainabilityScore === 0 &&
        analysisResult.summary?.overallSustainablePercentage !== undefined
      ) {
        overallSustainabilityScore = Number(
          analysisResult.summary.overallSustainablePercentage
        );
        this.logger.log(
          `📊 Score obtenido del summary: ${overallSustainabilityScore}%`
        );
      }

      // Extraer actividades y calcular métricas adicionales
      const activitiesResults = analysisResult.activitiesResults || [];

      // Calcular alineación con taxonomía EU
      const totalActivities = activitiesResults.length;
      const activitiesWithGastos = activitiesResults.filter(
        (activity: any) => (activity.opex || 0) + (activity.capex || 0) > 0
      ).length;

      const taxonomyAlignmentPercentage =
        totalActivities > 0
          ? (activitiesWithGastos / totalActivities) * 100
          : 0;

      // Calcular métricas de huella de carbono, energía y agua
      const carbonFootprint =
        activitiesResults.reduce((sum: number, activity: any) => {
          const dnsh = activity.dnshIndicators || {};
          return sum + (Number(dnsh.climateChangeMitigation) || 0);
        }, 0) / Math.max(activitiesResults.length, 1);

      const energyConsumption =
        activitiesResults.reduce(
          (sum: number, activity: any) => sum + (activity.opex || 0),
          0
        ) * 0.0001; // Estimación rough

      const waterConsumption =
        activitiesResults.reduce(
          (sum: number, activity: any) => sum + (activity.capex || 0),
          0
        ) * 0.00001; // Estimación rough

      // Extraer sectores y actividades EU
      const euTaxonomySectorIds: number[] = Array.from(
        new Set(
          activitiesResults
            .map((activity: any) => activity.sectorId)
            .filter(Boolean)
            .map(Number)
            .filter((id: number) => !isNaN(id))
        )
      );

      const euTaxonomySectorNames: string[] = Array.from(
        new Set(
          activitiesResults
            .map((activity: any) => activity.sectorName)
            .filter(Boolean)
            .filter((name: any) => typeof name === "string")
        )
      );

      // Preparar métricas para actualización
      const metrics = {
        overallSustainabilityScore:
          Math.round(overallSustainabilityScore * 100) / 100,
        taxonomyAlignmentPercentage:
          Math.round(taxonomyAlignmentPercentage * 100) / 100,
        latestAnalysisId: analysisResult.id || null, // Usar el ID real del análisis
        totalAnalysesCompleted: 1, // Incrementar en el servicio
        carbonFootprint: Math.round(carbonFootprint),
        energyConsumption: Math.round(energyConsumption),
        waterConsumption: Math.round(waterConsumption),
        euTaxonomySectorIds,
        euTaxonomySectorNames,
        euTaxonomyActivities: activitiesResults.map((activity: any) => ({
          activityName: activity.activityName,
          sustainablePercentage: Number(activity.sustainablePercentage) || 0,
          sustainableTotal: Number(activity.sustainableTotal) || 0,
          nonSustainableTotal: Number(activity.nonSustainableTotal) || 0,
        })),
      };

      this.logger.log(`📊 Métricas calculadas para actualización:`, {
        overallSustainabilityScore: metrics.overallSustainabilityScore,
        taxonomyAlignmentPercentage: metrics.taxonomyAlignmentPercentage,
        latestAnalysisId: metrics.latestAnalysisId,
        activitiesCount: metrics.euTaxonomyActivities.length,
        sectorsCount: euTaxonomySectorIds.length,
      });

      // Actualizar perfil de empresa
      const updatedProfile =
        await this.companyProfilesService.updateSustainabilityMetrics(
          userId,
          metrics
        );

      if (updatedProfile) {
        this.logger.log(
          `✅ Perfil actualizado exitosamente para usuario ${userId}`,
          {
            newScore: updatedProfile.overallSustainabilityScore,
            profileId: updatedProfile.id,
            analysisId: updatedProfile.latestAnalysisId,
            completionPercentage: updatedProfile.profileCompletionPercentage,
          }
        );
      } else {
        this.logger.warn(
          `⚠️ No se encontró perfil para usuario ${userId}, se debe crear antes de hacer análisis`
        );
      }
    } catch (error: any) {
      this.logger.error(
        `❌ Error actualizando métricas de perfil para usuario ${userId}: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }
}
