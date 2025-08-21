import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { SustainabilityJob, SustainabilityJobStatus, SustainabilityJobType } from "@cosmo/database";
import { EmailService } from "../../common/services/email.service";
import { SustainabilityResultsService } from "./sustainability-results.service";
import { Cron, CronExpression } from "@nestjs/schedule";

export interface CreateJobOptions {
  userId: string;
  userEmail: string;
  userName: string;
  jobType: SustainabilityJobType;
  totalExpenses: number;
  autoSave?: boolean;
  emailNotifications?: boolean;
  estimatedDuration?: number;
  priority?: "low" | "normal" | "high";
  totalBatches?: number;
  batchSize?: number;
  processingMethod?: "standard" | "batch";
  aiModel?: string;
}

export interface UpdateJobProgressOptions {
  currentBatch?: number;
  progressPercentage?: number;
  metadata?: any;
}

@Injectable()
export class PersistentJobService {
  private readonly logger = new Logger(PersistentJobService.name);

  constructor(
    @InjectRepository(SustainabilityJob)
    private readonly jobRepository: Repository<SustainabilityJob>,
    private readonly emailService: EmailService,
    private readonly sustainabilityResultsService: SustainabilityResultsService
  ) {}

  /**
   * Crea un nuevo job persistente en la base de datos
   */
  async createJob(options: CreateJobOptions): Promise<SustainabilityJob> {
    const job = this.jobRepository.create({
      userId: options.userId,
      jobType: options.jobType,
      totalExpenses: options.totalExpenses,
      autoSave: true, // Siempre habilitado para análisis persistentes
      emailNotifications: options.emailNotifications ?? true,
      estimatedDuration: options.estimatedDuration,
      priority: options.priority ?? "normal",
      totalBatches: options.totalBatches ?? 1,
      metadata: {
        userEmail: options.userEmail,
        userName: options.userName,
        batchSize: options.batchSize,
        retryCount: 0,
        processingMethod: options.processingMethod ?? "standard",
        lastHeartbeat: new Date().toISOString(),
        aiModel: options.aiModel ?? "gpt-4",
        tokensUsed: 0,
      },
    });

    const savedJob = await this.jobRepository.save(job);

    this.logger.log(`🆕 Job persistente creado: ${savedJob.id} para usuario ${options.userId}`, {
      jobType: options.jobType,
      totalExpenses: options.totalExpenses,
      autoSave: options.autoSave,
      emailNotifications: options.emailNotifications,
    });

    return savedJob;
  }

  /**
   * Actualiza el estado del job a "processing"
   */
  async startJob(jobId: string): Promise<SustainabilityJob | null> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      this.logger.error(`Job ${jobId} no encontrado para iniciar`);
      return null;
    }

    if (job.status !== "pending") {
      this.logger.warn(`Job ${jobId} no está en estado pending (estado actual: ${job.status})`);
      return job;
    }

    job.status = "processing";
    job.startedAt = new Date();
    job.metadata = {
      ...job.metadata,
      lastHeartbeat: new Date().toISOString(),
    };

    const updatedJob = await this.jobRepository.save(job);
    this.logger.log(`▶️ Job iniciado: ${jobId}`);

    return updatedJob;
  }

  /**
   * Actualiza el progreso del job
   */
  async updateProgress(jobId: string, options: UpdateJobProgressOptions): Promise<SustainabilityJob | null> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      this.logger.error(`Job ${jobId} no encontrado para actualizar progreso`);
      return null;
    }

    if (options.currentBatch !== undefined) {
      job.currentBatch = options.currentBatch;
    }

    if (options.progressPercentage !== undefined) {
      job.progressPercentage = Math.min(100, Math.max(0, options.progressPercentage));
    }

    if (options.metadata) {
      job.metadata = {
        ...job.metadata,
        ...options.metadata,
        lastHeartbeat: new Date().toISOString(),
      };
    }

    const updatedJob = await this.jobRepository.save(job);
    
    this.logger.debug(`📊 Progreso actualizado - Job ${jobId}: ${job.progressPercentage}% (lote ${job.currentBatch}/${job.totalBatches})`);

    return updatedJob;
  }

  /**
   * Marca el job como completado y ejecuta auto-save/notificaciones
   */
  async completeJob(jobId: string, result: any): Promise<SustainabilityJob | null> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      this.logger.error(`Job ${jobId} no encontrado para completar`);
      return null;
    }

    const completedAt = new Date();
    
    job.status = "completed";
    job.result = result;
    job.completedAt = completedAt;
    job.progressPercentage = 100;
    job.metadata = {
      ...job.metadata,
      lastHeartbeat: completedAt.toISOString(),
    };

    // Auto-guardado si está habilitado
    if (job.autoSave) {
      try {
        const savedAnalysisId = await this.autoSaveAnalysis(job, result);
        job.savedAnalysisId = savedAnalysisId;
        this.logger.log(`💾 Análisis auto-guardado: ${savedAnalysisId} para job ${jobId}`);
      } catch (error: any) {
        this.logger.error(`❌ Error en auto-guardado para job ${jobId}: ${error.message}`);
        // No fallar el job por error de guardado
      }
    }

    const completedJob = await this.jobRepository.save(job);

    // Enviar notificación por email si está habilitado
    if (job.emailNotifications && !job.notificationSent) {
      this.sendCompletionNotification(completedJob)
        .then((sent) => {
          if (sent) {
            // Marcar como enviado para evitar duplicados
            this.jobRepository.update(jobId, { notificationSent: true });
          }
        })
        .catch((error) => {
          this.logger.error(`❌ Error enviando notificación para job ${jobId}: ${error.message}`);
        });
    }

    this.logger.log(`✅ Job completado: ${jobId} en ${job.processingTime}ms`);

    return completedJob;
  }

  /**
   * Marca el job como fallido
   */
  async failJob(jobId: string, error: string): Promise<SustainabilityJob | null> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      this.logger.error(`Job ${jobId} no encontrado para marcar como fallido`);
      return null;
    }

    job.status = "failed";
    job.error = error;
    job.completedAt = new Date();
    job.metadata = {
      ...job.metadata,
      lastHeartbeat: new Date().toISOString(),
    };

    const failedJob = await this.jobRepository.save(job);

    // Enviar notificación de error si está habilitado
    if (job.emailNotifications && !job.notificationSent) {
      this.sendFailureNotification(failedJob, error)
        .then((sent) => {
          if (sent) {
            this.jobRepository.update(jobId, { notificationSent: true });
          }
        })
        .catch((notifError) => {
          this.logger.error(`❌ Error enviando notificación de fallo para job ${jobId}: ${notifError.message}`);
        });
    }

    this.logger.error(`❌ Job fallido: ${jobId} - ${error}`);

    return failedJob;
  }

  /**
   * Obtiene un job por ID
   */
  async getJob(jobId: string): Promise<SustainabilityJob | null> {
    return this.jobRepository.findOne({ 
      where: { id: jobId },
      relations: ["user"],
    });
  }

  /**
   * Obtiene jobs activos de un usuario
   */
  async getActiveJobsForUser(userId: string): Promise<SustainabilityJob[]> {
    return this.jobRepository.find({
      where: {
        userId,
        status: In(["pending", "processing"]),
      },
      order: {
        createdAt: "DESC",
      },
    });
  }

  /**
   * Obtiene jobs del usuario con paginación
   */
  async getUserJobs(userId: string, limit: number = 10, offset: number = 0): Promise<{ jobs: SustainabilityJob[]; total: number }> {
    const [jobs, total] = await this.jobRepository.findAndCount({
      where: { userId },
      order: { createdAt: "DESC" },
      take: limit,
      skip: offset,
    });

    return { jobs, total };
  }

  /**
   * Verifica si un usuario tiene jobs activos
   */
  async hasActiveJobs(userId: string): Promise<boolean> {
    const count = await this.jobRepository.count({
      where: {
        userId,
        status: In(["pending", "processing"]),
      },
    });
    
    return count > 0;
  }

  /**
   * Cancela un job activo
   */
  async cancelJob(jobId: string, userId: string): Promise<boolean> {
    const job = await this.jobRepository.findOne({
      where: { id: jobId, userId },
    });

    if (!job) {
      this.logger.error(`Job ${jobId} no encontrado para cancelar por usuario ${userId}`);
      return false;
    }

    if (!["pending", "processing"].includes(job.status)) {
      this.logger.warn(`Job ${jobId} no puede ser cancelado (estado: ${job.status})`);
      return false;
    }

    job.status = "cancelled";
    job.completedAt = new Date();
    job.error = "Cancelado por el usuario";

    await this.jobRepository.save(job);
    this.logger.log(`🛑 Job cancelado: ${jobId} por usuario ${userId}`);

    return true;
  }

  /**
   * Heartbeat para jobs en procesamiento - evita timeouts
   */
  async updateHeartbeat(jobId: string): Promise<void> {
    await this.jobRepository.update(jobId, {
      metadata: () => `jsonb_set(metadata, '{lastHeartbeat}', '"${new Date().toISOString()}"')`,
    });
  }

  /**
   * Limpia jobs antiguos y detecta jobs orfanos
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupJobs(): Promise<void> {
    const now = new Date();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 días
    const staleThreshold = 10 * 60 * 1000; // 10 minutos sin heartbeat

    try {
      // Limpiar jobs completados/fallidos muy antiguos
      const cleanupResult = await this.jobRepository
        .createQueryBuilder()
        .delete()
        .where("status IN (:...statuses)", { statuses: ["completed", "failed", "cancelled"] })
        .andWhere("completed_at < :maxAge", { maxAge: new Date(now.getTime() - maxAge) })
        .execute();

      if (cleanupResult.affected && cleanupResult.affected > 0) {
        this.logger.log(`🧹 Limpiados ${cleanupResult.affected} jobs antiguos`);
      }

      // Detectar jobs huérfanos (sin heartbeat reciente)
      const staleJobs = await this.jobRepository
        .createQueryBuilder("job")
        .where("job.status IN (:...statuses)", { statuses: ["pending", "processing"] })
        .andWhere("job.metadata->>'lastHeartbeat' < :staleThreshold", {
          staleThreshold: new Date(now.getTime() - staleThreshold).toISOString(),
        })
        .getMany();

      for (const staleJob of staleJobs) {
        await this.failJob(staleJob.id, "Job huérfano - sin heartbeat reciente");
        this.logger.warn(`💔 Job huérfano detectado y marcado como fallido: ${staleJob.id}`);
      }

    } catch (error: any) {
      this.logger.error(`❌ Error en limpieza de jobs: ${error.message}`);
    }
  }

  /**
   * Auto-guarda el análisis en la base de datos
   */
  private async autoSaveAnalysis(job: SustainabilityJob, result: any): Promise<string> {
    const savedAnalysis = await this.sustainabilityResultsService.saveAnalysisResult(
      job.userId,
      result,
      {
        aiModel: job.metadata.aiModel || "unknown",
        processingTimeMs: job.processingTime || undefined,
        tokensUsed: job.metadata.tokensUsed || undefined,
      }
    );

    return savedAnalysis.id;
  }

  /**
   * Envía notificación de completion por email
   */
  private async sendCompletionNotification(job: SustainabilityJob): Promise<boolean> {
    const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;
    const processingTimeSeconds = job.processingTime ? Math.round(job.processingTime / 1000) : 0;

    const emailHtml = this.generateCompletionEmailTemplate({
      jobId: job.id,
      userId: job.userId,
      userEmail: job.metadata.userEmail,
      userName: job.metadata.userName,
      analysisType: job.jobType === "activities" ? "por Actividades" : "Estándar",
      totalExpenses: job.totalExpenses,
      processingTime: processingTimeSeconds,
      savedAnalysisId: job.savedAnalysisId,
      dashboardUrl,
    });

    return this.emailService.sendEmail({
      to: job.metadata.userEmail,
      subject: "✅ Tu análisis de sostenibilidad está listo - Cosmo",
      html: emailHtml,
    });
  }

  /**
   * Envía notificación de fallo por email
   */
  private async sendFailureNotification(job: SustainabilityJob, error: string): Promise<boolean> {
    const supportEmail = "soporte@cosmo-app.com";
    const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;

    const emailHtml = this.generateFailureEmailTemplate({
      userName: job.metadata.userName,
      analysisType: job.jobType === "activities" ? "por Actividades" : "Estándar",
      totalExpenses: job.totalExpenses,
      error,
      supportEmail,
      dashboardUrl,
    });

    return this.emailService.sendEmail({
      to: job.metadata.userEmail,
      subject: "⚠️ Error en tu análisis de sostenibilidad - Cosmo",
      html: emailHtml,
    });
  }

  /**
   * Template de email para análisis completado (reutilizado del servicio anterior)
   */
  private generateCompletionEmailTemplate(data: any): string {
    // Usar el mismo template del enhanced service pero actualizado
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Análisis Completado - Cosmo</title>
        <style>
            body { font-family: Arial, sans-serif; background: #000; color: #fff; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 12px; padding: 30px; border: 1px solid #66BC46; }
            .header { text-align: center; margin-bottom: 30px; }
            .success-banner { background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%); color: #000; padding: 20px; border-radius: 8px; font-weight: 600; text-align: center; margin-bottom: 30px; }
            .content { color: #e5e5e5; line-height: 1.6; }
            .stats { background: rgba(102, 188, 70, 0.1); border: 1px solid rgba(102, 188, 70, 0.3); border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
            .button { display: inline-block; background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%); color: #000; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; margin: 20px 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #333; color: #888; font-size: 14px; text-align: center; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="color: #66BC46;">COSMO</h1>
            </div>

            <div class="success-banner">
                ✅ ¡Tu análisis de sostenibilidad está listo!
            </div>

            <div class="content">
                <p><strong>¡Hola ${data.userName}!</strong></p>
                
                <p>Hemos completado tu <strong>Análisis ${data.analysisType}</strong> y los resultados están listos para revisar.
                ${data.savedAnalysisId ? ' El análisis ha sido guardado automáticamente en tu cuenta.' : ''}</p>

                <div class="stats">
                    <h3 style="color: #66BC46; margin-top: 0;">📊 Resumen del Análisis</h3>
                    <p><strong>${data.totalExpenses}</strong> gastos analizados</p>
                    <p><strong>${data.processingTime}s</strong> tiempo de procesamiento</p>
                    ${data.savedAnalysisId ? `<p style="color: #66BC46;">💾 Guardado automáticamente</p>` : ''}
                </div>

                <p>Revisa tus resultados, métricas de sostenibilidad y recomendaciones personalizadas en tu dashboard.</p>

                <div style="text-align: center;">
                    <a href="${data.dashboardUrl}" class="button">Ver Resultados</a>
                </div>
            </div>

            <div class="footer">
                <p>Este análisis fue procesado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                Si tienes preguntas, contáctanos en <a href="mailto:soporte@cosmo-app.com" style="color: #66BC46;">soporte@cosmo-app.com</a></p>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Template de email para análisis fallido
   */
  private generateFailureEmailTemplate(data: any): string {
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error en Análisis - Cosmo</title>
        <style>
            body { font-family: Arial, sans-serif; background: #000; color: #fff; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 12px; padding: 30px; border: 1px solid #dc3545; }
            .header { text-align: center; margin-bottom: 30px; }
            .error-banner { background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); color: #fff; padding: 20px; border-radius: 8px; font-weight: 600; text-align: center; margin-bottom: 30px; }
            .content { color: #e5e5e5; line-height: 1.6; }
            .error-details { background: rgba(220, 53, 69, 0.1); border: 1px solid rgba(220, 53, 69, 0.3); border-radius: 8px; padding: 20px; margin: 20px 0; }
            .button { display: inline-block; background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%); color: #000; text-decoration: none; padding: 15px 30px; border-radius: 8px; font-weight: 600; margin: 20px 10px; }
            .button-secondary { background: transparent; border: 2px solid #66BC46; color: #66BC46; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #333; color: #888; font-size: 14px; text-align: center; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="color: #66BC46;">COSMO</h1>
            </div>

            <div class="error-banner">
                ⚠️ Error en tu análisis de sostenibilidad
            </div>

            <div class="content">
                <p><strong>Hola ${data.userName},</strong></p>
                
                <p>Lamentamos informarte que hubo un problema procesando tu <strong>Análisis ${data.analysisType}</strong> de ${data.totalExpenses} gastos.</p>

                <div class="error-details">
                    <h4 style="color: #dc3545; margin-top: 0;">📋 Detalles del Error</h4>
                    <p style="font-family: monospace; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 4px;">${data.error}</p>
                </div>

                <p>Nuestro equipo técnico ha sido notificado automáticamente. Puedes intentar el análisis nuevamente o contactar soporte si el problema persiste.</p>

                <div style="text-align: center;">
                    <a href="${data.dashboardUrl}" class="button">Intentar de Nuevo</a>
                    <a href="mailto:${data.supportEmail}" class="button button-secondary">Contactar Soporte</a>
                </div>
            </div>

            <div class="footer">
                <p>Este mensaje fue enviado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                Si necesitas ayuda inmediata, contáctanos en <a href="mailto:${data.supportEmail}" style="color: #66BC46;">${data.supportEmail}</a></p>
            </div>
        </div>
    </body>
    </html>
    `;
  }
}