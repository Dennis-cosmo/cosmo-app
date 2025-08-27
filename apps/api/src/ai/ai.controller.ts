import {
  Body,
  Controller,
  Post,
  UseGuards,
  Get,
  Logger,
  Query,
  Request,
  Param,
} from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiQuery,
  ApiParam,
} from "@nestjs/swagger";
import { ModuleRef } from "@nestjs/core";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { ExpenseClassifierService } from "./services/expense-classifier.service";
import { ExpenseClassificationDto } from "./dto/expense-classification.dto";
import { TaxonomyClassificationResponse } from "./interfaces/ai-response.interface";
import { AiService } from "./services/ai.service";
import { AiProviderType } from "./services/ai-provider.factory";
import { SustainabilityAnalyzerService } from "./services/sustainability-analyzer.service";
import { SustainabilityAnalysisDto } from "./dto/sustainability-analysis.dto";
import { SustainabilityJobRedisService } from "./services/sustainability-job-redis.service";
import { SustainabilityResultsService } from "./services/sustainability-results.service";
import { BatchAnalyzerService } from "./services/batch-analyzer.service";
import { EnhancedSustainabilityJobService } from "./services/enhanced-sustainability-job.service";
import { PersistentJobService } from "./services/persistent-job.service";
import { EnhancedBatchAnalyzerService } from "./services/enhanced-batch-analyzer.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";
import { ProfileSyncService } from "./services/profile-sync.service";
import { ProfileSyncValidatorService } from "./services/profile-sync-validator.service";
import { TokenUsageService } from "./services/token-usage.service";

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
    private readonly companyProfilesService: CompanyProfilesService,
    private readonly profileSyncService: ProfileSyncService,
    private readonly enhancedJobService: EnhancedSustainabilityJobService,
    private readonly persistentJobService: PersistentJobService,
    private readonly enhancedBatchAnalyzer: EnhancedBatchAnalyzerService,
    private readonly tokenUsageService: TokenUsageService,
    private readonly profileSyncValidator: ProfileSyncValidatorService, // Nueva dependencia
    private readonly moduleRef: ModuleRef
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

  @Post("analyze-sustainability-persistent")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Análisis de sostenibilidad completamente persistente en base de datos con recuperación automática",
  })
  @ApiResponse({
    status: 200,
    description: "Job persistente creado para análisis robusto",
    type: Object,
  })
  async analyzeSustainabilityPersistent(
    @Body()
    analysisDto: SustainabilityAnalysisDto & {
      autoSave?: boolean;
      emailNotifications?: boolean;
      analysisType?: "standard" | "activities";
    },
    @Request() req: any
  ): Promise<{
    jobId: string;
    processingMethod: string;
    estimatedBatches?: number;
    autoSave: boolean;
    emailNotifications: boolean;
    isPersistent: boolean;
  }> {
    const user = req.user;
    const expensesCount = analysisDto.expenses.length;
    const BATCH_THRESHOLD = 30; // Umbral para usar lotes

    this.logger.log(
      `🚀 Análisis persistente solicitado: ${expensesCount} gastos por ${user.firstName} (${user.email})`
    );

    // Verificar si el usuario ya tiene jobs activos
    const hasActiveJobs = await this.persistentJobService.hasActiveJobs(
      user.id
    );
    if (hasActiveJobs) {
      const activeJobs = await this.persistentJobService.getActiveJobsForUser(
        user.id
      );
      const activeJobTypes = activeJobs.map((job) => job.jobType).join(", ");
      throw new Error(
        `Ya tienes un análisis en progreso (${activeJobTypes}). Espera a que termine o cancélalo antes de iniciar uno nuevo.`
      );
    }

    const useBatchProcessing = expensesCount > BATCH_THRESHOLD;
    const batchSize = analysisDto.analysisType === "activities" ? 20 : 25;
    const estimatedBatches = useBatchProcessing
      ? Math.ceil(expensesCount / batchSize)
      : 1;
    const estimatedDuration = useBatchProcessing
      ? estimatedBatches * 30000 // 30s por lote
      : Math.min(expensesCount * 500, 60000); // 500ms por gasto, máximo 1 min

    // Crear job persistente en base de datos
    const job = await this.persistentJobService.createJob({
      userId: user.id,
      userEmail: user.email,
      userName: user.firstName || user.name || "Usuario",
      jobType: analysisDto.analysisType || "standard",
      totalExpenses: expensesCount,
      autoSave: analysisDto.autoSave !== false,
      emailNotifications: analysisDto.emailNotifications !== false,
      estimatedDuration,
      priority: expensesCount > 100 ? "high" : "normal",
      totalBatches: estimatedBatches,
      batchSize,
      processingMethod: useBatchProcessing ? "batch" : "standard",
      aiModel: analysisDto.options?.model || "gpt-4",
    });

    const processingMethod = useBatchProcessing ? "batch" : "standard";

    this.logger.log(
      `📊 Job persistente creado: ${job.id} - Método: ${processingMethod}, Auto-save: ${job.autoSave}, Email: ${job.emailNotifications}`
    );

    // Procesar en background completamente asíncrono
    setImmediate(async () => {
      try {
        let result;

        if (useBatchProcessing) {
          this.logger.log(
            `🔄 Procesamiento persistente por lotes: ${expensesCount} gastos`
          );

          if (analysisDto.analysisType === "activities") {
            result =
              await this.enhancedBatchAnalyzer.analyzeSustainabilityByActivitiesInBatches(
                job.id,
                analysisDto.expenses,
                {
                  userContext: analysisDto.userContext,
                  options: analysisDto.options,
                  batchSize: 20,
                  maxRetries: 3,
                  delayBetweenBatches: 3000,
                }
              );
          } else {
            result =
              await this.enhancedBatchAnalyzer.analyzeSustainabilityInBatches(
                job.id,
                analysisDto.expenses,
                {
                  userContext: analysisDto.userContext,
                  options: analysisDto.options,
                  batchSize: 25,
                  maxRetries: 3,
                  delayBetweenBatches: 2000,
                }
              );
          }
        } else {
          this.logger.log(
            `⚡ Procesamiento persistente estándar: ${expensesCount} gastos`
          );

          // Actualizar job a processing
          await this.persistentJobService.startJob(job.id);

          if (analysisDto.analysisType === "activities") {
            result =
              await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
                analysisDto.expenses,
                analysisDto.userContext,
                analysisDto.options
              );
          } else {
            result = await this.sustainabilityAnalyzer.analyzeSustainability(
              analysisDto.expenses,
              analysisDto.userContext,
              analysisDto.options
            );
          }

          // Completar job manualmente para procesamiento no-batch
          await this.persistentJobService.completeJob(job.id, result);
        }

        this.logger.log(`✅ Análisis persistente completado: ${job.id}`);
      } catch (err: any) {
        this.logger.error(
          `❌ Error en análisis persistente ${job.id}: ${err.message}`
        );

        // El job ya será marcado como fallido por el enhanced batch analyzer
        // o lo marcamos aquí si es procesamiento estándar
        const currentJob = await this.persistentJobService.getJob(job.id);
        if (currentJob?.status === "processing") {
          await this.persistentJobService.failJob(job.id, err.message);
        }
      }
    });

    // Respuesta inmediata al cliente
    const response: any = {
      jobId: job.id,
      processingMethod,
      autoSave: job.autoSave,
      emailNotifications: job.emailNotifications,
      isPersistent: true,
    };

    if (useBatchProcessing) {
      response.estimatedBatches = estimatedBatches;
      response.batchSize = batchSize;
      response.estimatedDuration = Math.ceil(estimatedBatches * 30); // 30s por lote
    } else {
      response.estimatedDuration = Math.ceil(expensesCount * 0.5); // 0.5s por gasto
    }

    return response;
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
  ): Promise<{ success: boolean; analysisId: string; syncResult?: any }> {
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

      // 1. Guardar el análisis en la base de datos
      const saved = await this.sustainabilityResultsService.saveAnalysisResult(
        userId,
        data.analysisResult,
        data.metadata || {}
      );

      this.logger.log(
        `✅ Análisis guardado exitosamente: ${saved.id} para usuario ${userId}`
      );

      // 2. Sincronizar automáticamente el perfil de empresa usando el nuevo servicio
      let syncResult;
      try {
        // Actualizar campos financieros del CompanyProfile basado en el análisis
        const companyProfilesService = this.moduleRef.get(
          "CompanyProfilesService"
        );
        syncResult =
          await companyProfilesService.updateFinancialFieldsFromAnalysis(
            userId,
            data.analysisResult
          );
        await this.profileSyncService.syncProfileWithLatestAnalysis(
          userId,
          saved.id
        );

        if (syncResult.success) {
          this.logger.log(
            `🔄 Perfil sincronizado exitosamente para usuario ${userId}`,
            {
              action: syncResult.action,
              profileId: syncResult.profileId,
              newScore: syncResult.metrics?.overallSustainabilityScore,
            }
          );
        } else {
          this.logger.warn(
            `⚠️ Falló la sincronización del perfil para usuario ${userId}: ${syncResult.message}`
          );
          // No fallar el guardado del análisis si falla la sincronización
        }
      } catch (syncError: any) {
        this.logger.error(
          `❌ Error en sincronización del perfil para usuario ${userId}: ${syncError.message}`,
          syncError.stack
        );
        syncResult = {
          success: false,
          action: "failed",
          message: `Error en sincronización: ${syncError.message}`,
        };
        // No fallar el guardado del análisis si falla la sincronización
      }

      return {
        success: true,
        analysisId: saved.id,
        syncResult: syncResult || {
          success: false,
          message: "No se ejecutó sincronización",
        },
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
        return latestAnalysis;
      } else {
        this.logger.log(
          `No se encontró análisis previo para usuario ${userId}`
        );
        return { 
          message: "No analysis found",
          data: null 
        };
      }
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

  @Get("activity-history/:activityCode")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene el historial de análisis para una actividad específica",
  })
  @ApiResponse({
    status: 200,
    description: "Historial de análisis para la actividad",
    type: Object,
  })
  @ApiParam({
    name: "activityCode",
    description: "Código o índice de la actividad económica",
    type: "string",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Número máximo de análisis a devolver (por defecto 10)",
  })
  async getActivityAnalysisHistory(
    @Request() req: any,
    @Param("activityCode") activityCode: string,
    @Query("limit") limit?: string
  ): Promise<any> {
    const userId = req.user.id;
    const limitNumber = limit ? parseInt(limit, 10) : 10;

    try {
      this.logger.log(
        `📋 Obteniendo historial de actividad ${activityCode} para usuario ${userId} (límite: ${limitNumber})`
      );

      const history =
        await this.sustainabilityResultsService.getActivityAnalysisHistory(
          userId,
          activityCode,
          limitNumber
        );

      this.logger.log(
        `✅ Historial obtenido para actividad ${activityCode}: ${history.totalAnalyses} análisis`
      );

      return history;
    } catch (error: any) {
      this.logger.error(
        `❌ Error al obtener historial de actividad ${activityCode} para usuario ${userId}: ${error.message}`,
        error.stack
      );
      throw new Error(
        `Error al obtener historial de actividad: ${error.message}`
      );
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
   * MÉTODO DEPRECADO - Reemplazado por ProfileSyncService
   * Mantenido para compatibilidad, pero ahora solo llama al servicio de sincronización
   */
  private async updateCompanyProfileMetrics(
    userId: string,
    analysisResult: any
  ): Promise<void> {
    this.logger.warn(
      `⚠️ updateCompanyProfileMetrics está deprecado. Usando ProfileSyncService en su lugar para usuario ${userId}`
    );

    try {
      const syncResult =
        await this.profileSyncService.syncProfileWithLatestAnalysis(userId);
      if (!syncResult.success) {
        throw new Error(syncResult.message);
      }
    } catch (error: any) {
      this.logger.error(
        `❌ Error en método deprecado updateCompanyProfileMetrics: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Endpoint para sincronizar manualmente un perfil de empresa específico
   * Útil para corregir desincronizaciones
   */
  @Post("sync-profile")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Sincroniza manualmente el perfil de empresa con el último análisis",
  })
  @ApiResponse({
    status: 200,
    description: "Sincronización completada",
    type: Object,
  })
  async syncProfileManually(
    @Request() req: any,
    @Body() body?: { analysisId?: string }
  ): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(
        `🔄 Sincronización manual solicitada para usuario ${userId}`
      );

      const syncResult =
        await this.profileSyncService.syncProfileWithLatestAnalysis(
          userId,
          body?.analysisId
        );

      if (syncResult.success) {
        this.logger.log(
          `✅ Sincronización manual exitosa para usuario ${userId}`
        );
      } else {
        this.logger.warn(
          `⚠️ Sincronización manual falló para usuario ${userId}: ${syncResult.message}`
        );
      }

      return {
        success: syncResult.success,
        message: syncResult.message,
        action: syncResult.action,
        profileId: syncResult.profileId,
        analysisId: syncResult.analysisId,
        metrics: syncResult.metrics,
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error en sincronización manual para usuario ${userId}: ${error.message}`
      );
      throw new Error(`Error en sincronización manual: ${error.message}`);
    }
  }

  /**
   * Endpoint administrativo para sincronizar masivamente perfiles desactualizados
   * Solo para administradores
   */
  @Post("sync-all-profiles")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Sincroniza masivamente todos los perfiles desactualizados (Admin)",
  })
  @ApiResponse({
    status: 200,
    description: "Sincronización masiva completada",
    type: Object,
  })
  async syncAllProfilesMassively(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    // TODO: Agregar verificación de rol de administrador
    this.logger.log(
      `🔄 Sincronización masiva solicitada por usuario ${userId}`
    );

    try {
      const result = await this.profileSyncService.syncAllOutdatedProfiles();

      this.logger.log(
        `✅ Sincronización masiva completada: ${result.success}/${result.total} perfiles sincronizados`
      );

      return {
        success: true,
        message: `Sincronización masiva completada: ${result.success} éxitos, ${result.failed} fallos de ${result.total} perfiles`,
        statistics: result,
      };
    } catch (error: any) {
      this.logger.error(`❌ Error en sincronización masiva: ${error.message}`);
      throw new Error(`Error en sincronización masiva: ${error.message}`);
    }
  }

  /**
   * Endpoint para verificar el estado de sincronización de un perfil
   */
  @Get("sync-status")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Verifica el estado de sincronización del perfil de empresa",
  })
  @ApiResponse({
    status: 200,
    description: "Estado de sincronización",
    type: Object,
  })
  async getSyncStatus(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      // Obtener el último análisis
      const latestAnalysis =
        await this.sustainabilityResultsService.getLatestAnalysisForUser(
          userId
        );

      if (!latestAnalysis) {
        return {
          isSynced: false,
          message: "No hay análisis de sostenibilidad disponibles",
          hasAnalysis: false,
          hasProfile: false,
        };
      }

      // Obtener el perfil
      let profile;
      try {
        profile = await this.companyProfilesService.getProfileByUserId(userId);
      } catch (error) {
        return {
          isSynced: false,
          message: "Perfil de empresa no encontrado",
          hasAnalysis: true,
          hasProfile: false,
          latestAnalysisId: latestAnalysis.id,
          latestAnalysisDate: latestAnalysis.analysisDate,
        };
      }

      // Verificar sincronización
      const isSynced =
        profile.latestAnalysisId === latestAnalysis.id &&
        profile.latestAnalysisDate !== null &&
        profile.latestAnalysisDate !== undefined &&
        profile.latestAnalysisDate >= latestAnalysis.analysisDate;

      return {
        isSynced,
        message: isSynced
          ? "Perfil sincronizado correctamente"
          : "Perfil desincronizado",
        hasAnalysis: true,
        hasProfile: true,
        profileInfo: {
          id: profile.id,
          latestAnalysisId: profile.latestAnalysisId,
          latestAnalysisDate: profile.latestAnalysisDate,
          overallSustainabilityScore: profile.overallSustainabilityScore,
          globalAverageSustainabilityScore:
            profile.globalAverageSustainabilityScore,
          totalAnalysesCompleted: profile.totalAnalysesCompleted,
        },
        latestAnalysisInfo: {
          id: latestAnalysis.id,
          analysisDate: latestAnalysis.analysisDate,
          overallSustainabilityScore: (latestAnalysis as any)
            .overallSustainabilityScore,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error verificando estado de sincronización para usuario ${userId}: ${error.message}`
      );
      throw new Error(`Error verificando sincronización: ${error.message}`);
    }
  }

  /**
   * Endpoint para validar la sincronización de un perfil específico
   */
  @Get("validate-sync")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Valida la sincronización entre perfil y análisis de sostenibilidad",
  })
  @ApiResponse({
    status: 200,
    description: "Reporte de validación",
    type: Object,
  })
  async validateProfileSync(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(
        `🔍 Validación de sincronización solicitada para usuario ${userId}`
      );

      const validationReport =
        await this.profileSyncValidator.validateProfileSync(userId);

      this.logger.log(
        `✅ Validación completada para usuario ${userId}: ${validationReport.validationResult.isValid ? "VÁLIDO" : "INVÁLIDO"}`
      );

      return {
        success: true,
        validation: validationReport,
        summary: {
          isValid: validationReport.validationResult.isValid,
          severity: validationReport.severity,
          issuesCount: validationReport.validationResult.inconsistencies.length,
          warningsCount: validationReport.validationResult.warnings.length,
          recommendationsCount:
            validationReport.validationResult.recommendations.length,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error en validación para usuario ${userId}: ${error.message}`
      );
      throw new Error(`Error en validación: ${error.message}`);
    }
  }

  /**
   * Endpoint administrativo para generar reporte de salud del sistema
   */
  @Get("system-health")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Genera reporte de salud del sistema de sincronización (Admin)",
  })
  @ApiResponse({
    status: 200,
    description: "Reporte de salud del sistema",
    type: Object,
  })
  async getSystemHealth(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    // TODO: Agregar verificación de rol de administrador
    this.logger.log(
      `📊 Reporte de salud del sistema solicitado por usuario ${userId}`
    );

    try {
      const healthReport =
        await this.profileSyncValidator.generateHealthReport();

      this.logger.log(
        `✅ Reporte de salud generado: ${healthReport.validProfiles}/${healthReport.totalProfiles} perfiles válidos`
      );

      return {
        success: true,
        health: healthReport,
        status:
          healthReport.criticalIssues === 0 ? "healthy" : "needs_attention",
        lastChecked: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error generando reporte de salud: ${error.message}`
      );
      throw new Error(`Error en reporte de salud: ${error.message}`);
    }
  }

  @Get("persistent-job-status")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Consulta el estado detallado de un job persistente en base de datos con recuperación automática",
  })
  @ApiResponse({
    status: 200,
    description: "Estado detallado del job persistente",
    type: Object,
  })
  async getPersistentJobStatus(
    @Query("jobId") jobId: string,
    @Request() req: any
  ): Promise<any> {
    const userId = req.user.id;

    const job = await this.persistentJobService.getJob(jobId);
    if (!job) {
      return { status: "not_found", message: "Job no encontrado" };
    }

    // Verificar que el job pertenece al usuario
    if (job.userId !== userId) {
      return {
        status: "forbidden",
        message: "No tienes permiso para ver este job",
      };
    }

    const now = new Date();
    const response: any = {
      jobId: job.id,
      status: job.status,
      jobType: job.jobType,
      totalExpenses: job.totalExpenses,
      autoSave: job.autoSave,
      emailNotifications: job.emailNotifications,
      priority: job.priority,
      progress: {
        currentBatch: job.currentBatch,
        totalBatches: job.totalBatches,
        progressPercentage: job.progressPercentage,
      },
      timestamps: {
        createdAt: job.createdAt.getTime(),
        startedAt: job.startedAt?.getTime() || null,
        completedAt: job.completedAt?.getTime() || null,
        updatedAt: job.updatedAt.getTime(),
        currentTime: now.getTime(),
      },
      result: job.result,
      error: job.error,
      metadata: job.metadata,
      savedAnalysisId: job.savedAnalysisId,
      notificationSent: job.notificationSent,
      isPersistent: true,
    };

    // Calcular tiempos de procesamiento
    if (job.startedAt) {
      const endTime = job.completedAt || now;
      response.elapsedTime = endTime.getTime() - job.startedAt.getTime();
    }

    if (job.completedAt && job.startedAt) {
      response.totalProcessingTime =
        job.completedAt.getTime() - job.startedAt.getTime();
    }

    // Calcular tiempo estimado restante
    if (job.status === "processing" && job.estimatedDuration && job.startedAt) {
      const elapsed = now.getTime() - job.startedAt.getTime();
      const remaining = Math.max(0, job.estimatedDuration - elapsed);
      response.estimatedTimeRemaining = remaining;
    }

    return response;
  }

  @Get("persistent-user-jobs")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Obtiene los jobs persistentes del usuario con información detallada y paginación",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de jobs persistentes del usuario",
    type: Object,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Número máximo de jobs a retornar (por defecto 10)",
  })
  @ApiQuery({
    name: "offset",
    required: false,
    description: "Número de jobs a omitir para paginación (por defecto 0)",
  })
  async getPersistentUserJobs(
    @Request() req: any,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<any> {
    const userId = req.user.id;
    const limitNumber = limit ? parseInt(limit, 10) : 10;
    const offsetNumber = offset ? parseInt(offset, 10) : 0;

    try {
      const { jobs, total } = await this.persistentJobService.getUserJobs(
        userId,
        limitNumber,
        offsetNumber
      );

      const processedJobs = jobs.map((job) => ({
        jobId: job.id,
        status: job.status,
        jobType: job.jobType,
        totalExpenses: job.totalExpenses,
        autoSave: job.autoSave,
        emailNotifications: job.emailNotifications,
        priority: job.priority,
        savedAnalysisId: job.savedAnalysisId,
        notificationSent: job.notificationSent,
        timestamps: {
          createdAt: job.createdAt.getTime(),
          startedAt: job.startedAt?.getTime() || null,
          completedAt: job.completedAt?.getTime() || null,
          updatedAt: job.updatedAt.getTime(),
        },
        progress: {
          currentBatch: job.currentBatch,
          totalBatches: job.totalBatches,
          progressPercentage: job.progressPercentage,
        },
        error: job.error,
        metadata: job.metadata,
        processingTime: job.processingTime,
        elapsedTime: job.elapsedTime,
        isActive: job.isActive,
        isPersistent: true,
      }));

      return {
        jobs: processedJobs,
        total,
        limit: limitNumber,
        offset: offsetNumber,
        hasMore: offsetNumber + limitNumber < total,
        user: {
          id: userId,
          email: req.user.email,
          name: req.user.firstName || req.user.name,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error obteniendo jobs persistentes del usuario ${userId}: ${error.message}`
      );
      throw new Error(`Error obteniendo jobs: ${error.message}`);
    }
  }

  @Post("cancel-persistent-job")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Cancela un job persistente activo del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Job cancelado exitosamente",
    type: Object,
  })
  async cancelPersistentJob(
    @Body("jobId") jobId: string,
    @Request() req: any
  ): Promise<any> {
    const userId = req.user.id;

    try {
      const cancelled = await this.persistentJobService.cancelJob(
        jobId,
        userId
      );

      if (cancelled) {
        this.logger.log(
          `🛑 Job persistente cancelado: ${jobId} por usuario ${userId}`
        );

        return {
          success: true,
          message: "Job cancelado exitosamente",
          jobId,
          cancelledBy: userId,
          timestamp: new Date().toISOString(),
        };
      } else {
        return {
          success: false,
          message:
            "No se pudo cancelar el job. Puede que no exista o ya esté completado.",
          jobId,
        };
      }
    } catch (error: any) {
      this.logger.error(
        `❌ Error cancelando job persistente ${jobId}: ${error.message}`
      );
      throw new Error(`Error cancelando job: ${error.message}`);
    }
  }

  @Get("active-jobs")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Obtiene todos los jobs activos del usuario para recuperación automática",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de jobs activos del usuario",
    type: Object,
  })
  async getActiveJobs(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      const activeJobs =
        await this.persistentJobService.getActiveJobsForUser(userId);

      const processedJobs = activeJobs.map((job) => ({
        jobId: job.id,
        status: job.status,
        jobType: job.jobType,
        totalExpenses: job.totalExpenses,
        autoSave: job.autoSave,
        emailNotifications: job.emailNotifications,
        progress: {
          currentBatch: job.currentBatch,
          totalBatches: job.totalBatches,
          progressPercentage: job.progressPercentage,
        },
        timestamps: {
          createdAt: job.createdAt.getTime(),
          startedAt: job.startedAt?.getTime() || null,
          updatedAt: job.updatedAt.getTime(),
        },
        elapsedTime: job.elapsedTime,
        metadata: job.metadata,
        isPersistent: true,
      }));

      this.logger.log(
        `🔍 Jobs activos obtenidos para usuario ${userId}: ${activeJobs.length} jobs`
      );

      return {
        activeJobs: processedJobs,
        count: activeJobs.length,
        hasActiveJobs: activeJobs.length > 0,
        user: {
          id: userId,
          email: req.user.email,
          name: req.user.firstName || req.user.name,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error obteniendo jobs activos para usuario ${userId}: ${error.message}`
      );
      throw new Error(`Error obteniendo jobs activos: ${error.message}`);
    }
  }

  /**
   * Endpoint para encontrar y corregir automáticamente inconsistencias
   */
  @Post("fix-inconsistencies")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Encuentra y corrige automáticamente inconsistencias de sincronización (Admin)",
  })
  @ApiResponse({
    status: 200,
    description: "Resultado de corrección de inconsistencias",
    type: Object,
  })
  async fixInconsistencies(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    // TODO: Agregar verificación de rol de administrador
    this.logger.log(
      `🔧 Corrección de inconsistencias solicitada por usuario ${userId}`
    );

    try {
      // 1. Encontrar perfiles inconsistentes
      const inconsistentReports =
        await this.profileSyncValidator.findInconsistentProfiles();

      if (inconsistentReports.length === 0) {
        return {
          success: true,
          message: "No se encontraron inconsistencias en el sistema",
          fixed: 0,
          total: 0,
        };
      }

      this.logger.log(
        `🔧 Encontradas ${inconsistentReports.length} inconsistencias, iniciando corrección...`
      );

      // 2. Intentar corregir cada inconsistencia
      let fixedCount = 0;
      let failedCount = 0;
      const fixResults: any[] = [];

      for (const report of inconsistentReports) {
        try {
          // Intentar sincronizar cada perfil inconsistente
          const syncResult =
            await this.profileSyncService.syncProfileWithLatestAnalysis(
              report.userId
            );

          if (syncResult.success) {
            fixedCount++;
            fixResults.push({
              userId: report.userId,
              status: "fixed",
              action: syncResult.action,
              message: syncResult.message,
            });
          } else {
            failedCount++;
            fixResults.push({
              userId: report.userId,
              status: "failed",
              message: syncResult.message,
            });
          }
        } catch (error: any) {
          failedCount++;
          fixResults.push({
            userId: report.userId,
            status: "error",
            message: error.message,
          });
        }

        // Pausa para no sobrecargar el sistema
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      this.logger.log(
        `✅ Corrección completada: ${fixedCount} corregidas, ${failedCount} fallaron`
      );

      return {
        success: true,
        message: `Corrección completada: ${fixedCount} perfiles corregidos, ${failedCount} fallaron`,
        fixed: fixedCount,
        failed: failedCount,
        total: inconsistentReports.length,
        details: fixResults,
      };
    } catch (error: any) {
      this.logger.error(
        `❌ Error en corrección de inconsistencias: ${error.message}`
      );
      throw new Error(`Error en corrección: ${error.message}`);
    }
  }

  @Get("data-consistency-check")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Verifica la consistencia entre datos del dashboard y perfil de inversionistas",
  })
  @ApiResponse({
    status: 200,
    description: "Reporte detallado de consistencia de datos",
    type: Object,
  })
  async checkDataConsistency(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(
        `🔍 Verificando consistencia de datos para usuario ${userId}`
      );

      // 1. Obtener estadísticas del dashboard (datos dinámicos)
      const dashboardStats =
        await this.sustainabilityResultsService.getAnalysisStats(userId);

      // 2. Obtener perfil de empresa (datos estáticos)
      let investorProfile;
      try {
        investorProfile =
          await this.companyProfilesService.getProfileByUserId(userId);
      } catch (error) {
        investorProfile = null;
      }

      // 3. Obtener último análisis
      const latestAnalysis =
        await this.sustainabilityResultsService.getLatestAnalysisForUser(
          userId
        );

      // 4. Obtener todos los análisis para cálculo manual
      const allAnalyses =
        await this.sustainabilityResultsService.getAllAnalysesForUser(
          userId,
          100
        );

      // 5. Calcular datos para comparación
      const dashboardData = {
        source: "Dashboard (datos dinámicos)",
        totalAnalyses: dashboardStats.totalAnalyses,
        averageSustainabilityScore: dashboardStats.averageSustainabilityScore,
        latestAnalysisDate: dashboardStats.latestAnalysisDate,
        totalExpensesAnalyzed: dashboardStats.totalExpensesAnalyzed,
        totalAmountAnalyzed: dashboardStats.totalAmountAnalyzed,
      };

      const investorData = investorProfile
        ? {
            source: "Perfil de inversionistas (datos estáticos)",
            totalAnalyses: investorProfile.totalAnalysesCompleted,
            overallSustainabilityScore:
              investorProfile.overallSustainabilityScore,
            latestAnalysisId: investorProfile.latestAnalysisId,
            latestAnalysisDate: investorProfile.latestAnalysisDate,
            taxonomyAlignmentPercentage:
              investorProfile.taxonomyAlignmentPercentage,
            profileCompletionPercentage:
              investorProfile.profileCompletionPercentage,
          }
        : {
            source: "Perfil de inversionistas (NO EXISTE)",
            message: "El perfil de empresa no ha sido creado",
          };

      const latestAnalysisData = latestAnalysis
        ? {
            source: "Último análisis (fuente de verdad)",
            id: latestAnalysis.id,
            analysisDate: latestAnalysis.analysisDate,
            overallSustainabilityScore: (latestAnalysis as any)
              .overallSustainabilityScore,
            totalExpensesAnalyzed: latestAnalysis.totalExpensesAnalyzed,
            totalAmountAnalyzed: latestAnalysis.totalAmountAnalyzed,
            activitiesCount: latestAnalysis.activitiesAnalysis?.length || 0,
          }
        : {
            source: "Último análisis (NO EXISTE)",
            message: "No hay análisis de sostenibilidad",
          };

      // 6. Detectar inconsistencias
      const inconsistencies = [];
      const recommendations = [];

      if (!investorProfile) {
        inconsistencies.push(
          "CRÍTICO: No existe perfil de empresa - los inversionistas no pueden ver la empresa"
        );
        recommendations.push(
          "Ejecutar sincronización automática para crear el perfil"
        );
      }

      if (!latestAnalysis) {
        inconsistencies.push(
          "INFO: No hay análisis de sostenibilidad disponibles"
        );
        recommendations.push(
          "Realizar un análisis de sostenibilidad para generar datos"
        );
      }

      if (investorProfile && latestAnalysis) {
        // Comparar scores
        const profileScore = investorProfile.overallSustainabilityScore || 0;
        const analysisScore =
          (latestAnalysis as any).overallSustainabilityScore || 0;
        const scoreDifference = Math.abs(profileScore - analysisScore);

        if (scoreDifference > 1) {
          inconsistencies.push(
            `INCONSISTENCIA: Score de sostenibilidad difiere - Perfil: ${profileScore}% vs Último análisis: ${analysisScore}%`
          );
          recommendations.push("Sincronizar perfil con último análisis");
        }

        // Comparar contadores de análisis
        if (
          investorProfile.totalAnalysesCompleted !==
          dashboardStats.totalAnalyses
        ) {
          inconsistencies.push(
            `INCONSISTENCIA: Contador de análisis - Perfil: ${investorProfile.totalAnalysesCompleted} vs Dashboard: ${dashboardStats.totalAnalyses}`
          );
          recommendations.push("Recalcular contador de análisis completados");
        }

        // Comparar referencia al último análisis
        if (investorProfile.latestAnalysisId !== latestAnalysis.id) {
          inconsistencies.push(
            `INCONSISTENCIA: Referencia a último análisis - Perfil: ${investorProfile.latestAnalysisId} vs Real: ${latestAnalysis.id}`
          );
          recommendations.push(
            "Actualizar referencia del último análisis en el perfil"
          );
        }
      }

      // 7. Determinar diferencia entre promedio (dashboard) y último análisis
      if (latestAnalysis && dashboardStats.totalAnalyses > 1) {
        const avgScore = dashboardStats.averageSustainabilityScore;
        const lastScore =
          (latestAnalysis as any).overallSustainabilityScore || 0;
        const difference = Math.abs(avgScore - lastScore);

        if (difference > 5) {
          inconsistencies.push(
            `DIFERENCIA NOTABLE: Dashboard muestra promedio (${avgScore.toFixed(1)}%) vs Inversionistas último análisis (${lastScore.toFixed(1)}%) - diferencia de ${difference.toFixed(1)}%`
          );
          recommendations.push(
            "Esta diferencia es normal si hay múltiples análisis con scores diferentes"
          );
        }
      }

      // 8. Estado de sincronización
      const syncStatus =
        investorProfile && latestAnalysis
          ? {
              isSynced:
                investorProfile.latestAnalysisId === latestAnalysis.id &&
                investorProfile.latestAnalysisDate !== null &&
                investorProfile.latestAnalysisDate !== undefined &&
                investorProfile.latestAnalysisDate >=
                  latestAnalysis.analysisDate,
              profileLastSync: investorProfile.latestAnalysisDate,
              analysisDate: latestAnalysis.analysisDate,
            }
          : {
              isSynced: false,
              reason: !investorProfile ? "Sin perfil" : "Sin análisis",
            };

      const result = {
        userId,
        timestamp: new Date(),
        summary: {
          hasProfile: !!investorProfile,
          hasAnalyses: !!latestAnalysis,
          totalInconsistencies: inconsistencies.length,
          isSynced: syncStatus.isSynced,
        },
        data: {
          dashboard: dashboardData,
          investor: investorData,
          latestAnalysis: latestAnalysisData,
        },
        syncStatus,
        inconsistencies,
        recommendations,
        actions: {
          canSyncProfile: !!latestAnalysis,
          canCreateProfile: !investorProfile && !!latestAnalysis,
          needsAnalysis: !latestAnalysis,
        },
      };

      this.logger.log(
        `✅ Verificación de consistencia completada para usuario ${userId}: ${inconsistencies.length} inconsistencias encontradas`
      );

      return result;
    } catch (error: any) {
      this.logger.error(
        `❌ Error verificando consistencia para usuario ${userId}: ${error.message}`
      );
      throw new Error(
        `Error en verificación de consistencia: ${error.message}`
      );
    }
  }

  @Post("fix-data-inconsistencies")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Corrige automáticamente las inconsistencias de datos detectadas",
  })
  @ApiResponse({
    status: 200,
    description: "Inconsistencias corregidas",
    type: Object,
  })
  async fixDataInconsistencies(@Request() req: any): Promise<any> {
    const userId = req.user.id;

    try {
      this.logger.log(
        `🔧 Iniciando corrección de inconsistencias para usuario ${userId}`
      );

      // 1. Ejecutar sincronización automática
      const syncResult =
        await this.profileSyncService.syncProfileWithLatestAnalysis(userId);

      // 2. Verificar resultado de la sincronización
      const verification = await this.checkDataConsistency(req);

      const result = {
        userId,
        timestamp: new Date(),
        syncResult,
        afterFix: {
          inconsistenciesRemaining: verification.inconsistencies.length,
          isSynced: verification.summary.isSynced,
          hasProfile: verification.summary.hasProfile,
        },
        actions: [
          syncResult.success
            ? "✅ Sincronización ejecutada"
            : "❌ Sincronización falló",
          verification.summary.hasProfile
            ? "✅ Perfil existe"
            : "❌ Perfil faltante",
          verification.summary.isSynced
            ? "✅ Datos sincronizados"
            : "⚠️ Datos aún inconsistentes",
        ],
        remainingIssues: verification.inconsistencies,
        recommendations: verification.recommendations,
      };

      this.logger.log(`✅ Corrección completada para usuario ${userId}`, {
        syncSuccess: syncResult.success,
        remainingInconsistencies: verification.inconsistencies.length,
      });

      return result;
    } catch (error: any) {
      this.logger.error(
        `❌ Error corrigiendo inconsistencias para usuario ${userId}: ${error.message}`
      );
      throw new Error(
        `Error en corrección de inconsistencias: ${error.message}`
      );
    }
  }

  @Get("token-usage/user")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene estadísticas de uso de tokens del usuario",
  })
  @ApiQuery({
    name: "days",
    required: false,
    description:
      "Número de días hacia atrás para calcular estadísticas (por defecto 30)",
  })
  @ApiResponse({
    status: 200,
    description: "Estadísticas de uso de tokens del usuario",
    type: Object,
  })
  async getUserTokenUsage(
    @Request() req: any,
    @Query("days") days?: string
  ): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    topModels: Array<{ model: string; tokens: number; cost: number }>;
    period: string;
  }> {
    const userId = req.user.id;
    const daysPeriod = days ? parseInt(days) : 30;

    const stats = await this.tokenUsageService.getUserTokenStats(
      userId,
      daysPeriod
    );

    return {
      ...stats,
      period: `${daysPeriod} días`,
    };
  }

  @Get("token-usage/analysis/:analysisId")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Obtiene estadísticas de uso de tokens para un análisis específico",
  })
  @ApiParam({
    name: "analysisId",
    description: "ID del análisis de sostenibilidad",
  })
  @ApiResponse({
    status: 200,
    description: "Estadísticas de uso de tokens del análisis",
    type: Object,
  })
  async getAnalysisTokenUsage(
    @Param("analysisId") analysisId: string,
    @Request() req: any
  ): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    breakdown: Array<{ operationType: string; tokens: number; cost: number }>;
  }> {
    const userId = req.user.id;

    // Verificar que el análisis pertenece al usuario
    const analysis = await this.sustainabilityResultsService.getAnalysisById(
      analysisId,
      userId
    );
    if (!analysis) {
      throw new Error("Análisis no encontrado o no autorizado");
    }

    return this.tokenUsageService.getAnalysisTokenStats(analysisId);
  }

  @Get("token-usage/job/:jobId")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Obtiene estadísticas de uso de tokens para un trabajo específico",
  })
  @ApiParam({
    name: "jobId",
    description: "ID del trabajo de análisis",
  })
  @ApiResponse({
    status: 200,
    description: "Estadísticas de uso de tokens del trabajo",
    type: Object,
  })
  async getJobTokenUsage(
    @Param("jobId") jobId: string,
    @Request() req: any
  ): Promise<{
    totalTokens: number;
    totalCost: number;
    requestCount: number;
    averageTokensPerRequest: number;
  }> {
    const userId = req.user.id;

    // Verificar que el job pertenece al usuario
    const job = await this.persistentJobService.getJob(jobId);
    if (!job || job.userId !== userId) {
      throw new Error("Trabajo no encontrado o no autorizado");
    }

    return this.tokenUsageService.getJobTokenStats(jobId);
  }
}
