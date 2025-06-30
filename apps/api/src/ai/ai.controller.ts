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

@ApiTags("ai")
@Controller("ai")
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(
    private readonly expenseClassifierService: ExpenseClassifierService,
    private readonly aiService: AiService,
    private readonly sustainabilityAnalyzer: SustainabilityAnalyzerService,
    private readonly sustainabilityResultsService: SustainabilityResultsService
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
    summary: "Analiza la sostenibilidad de un conjunto de gastos (asíncrono)",
  })
  @ApiResponse({
    status: 200,
    description: "Job creado para análisis de sostenibilidad",
    type: Object,
  })
  async analyzeSustainability(
    @Body() analysisDto: SustainabilityAnalysisDto
  ): Promise<{ jobId: string }> {
    this.logger.log(
      `Recibida solicitud para análisis de sostenibilidad de ${analysisDto.expenses.length} gastos (modo job)`
    );
    // Crear job
    const job = await SustainabilityJobRedisService.createJob();
    // Procesar en background
    (async () => {
      try {
        const result = await this.sustainabilityAnalyzer.analyzeSustainability(
          analysisDto.expenses,
          analysisDto.userContext,
          analysisDto.options
        );
        await SustainabilityJobRedisService.setJobResult(job.id, result);
      } catch (err: any) {
        await SustainabilityJobRedisService.setJobError(
          job.id,
          err.message || "Error desconocido"
        );
      }
    })();
    return { jobId: job.id };
  }

  @Get("analyze-sustainability-result")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary:
      "Consulta el estado y resultado de un análisis de sostenibilidad por jobId",
  })
  @ApiResponse({
    status: 200,
    description: "Estado y resultado del análisis",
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
      return { status: "done", result: job.result };
    }
    if (job.status === "error") {
      return { status: "error", error: job.error };
    }
    return { status: job.status };
  }

  @Post("analyze-sustainability-by-activities")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({
    summary: "Analiza sostenibilidad por actividades económicas (asíncrono)",
  })
  @ApiResponse({
    status: 200,
    description: "Job creado para análisis por actividades",
    type: Object,
  })
  async analyzeSustainabilityByActivities(
    @Body() analysisDto: SustainabilityAnalysisDto,
    @Request() req: any
  ): Promise<{ jobId: string }> {
    const userId = req.user.id;

    this.logger.log(
      `Análisis por actividades para ${analysisDto.expenses.length} gastos, usuario ${userId}`
    );

    const job = await SustainabilityJobRedisService.createJob();

    // Procesar en background
    (async () => {
      try {
        const result =
          await this.sustainabilityAnalyzer.analyzeSustainabilityByActivities(
            analysisDto.expenses,
            analysisDto.userContext,
            analysisDto.options
          );
        await SustainabilityJobRedisService.setJobResult(job.id, result);
      } catch (err: any) {
        await SustainabilityJobRedisService.setJobError(job.id, err.message);
      }
    })();

    return { jobId: job.id };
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
}
