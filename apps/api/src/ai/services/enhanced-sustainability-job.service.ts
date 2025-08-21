import { Injectable, Logger } from "@nestjs/common";
import Redis from "ioredis";
import { EmailService } from "../../common/services/email.service";
import { SustainabilityResultsService } from "./sustainability-results.service";

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

export type EnhancedJobStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

export interface EnhancedSustainabilityJob {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  status: EnhancedJobStatus;
  result?: any;
  error?: string;
  progress?: any;
  metadata: {
    totalExpenses: number;
    analysisType: "standard" | "activities";
    estimatedDuration: number;
    priority: "normal" | "high";
    autoSave: boolean;
    emailNotifications: boolean;
  };
  timestamps: {
    createdAt: number;
    startedAt?: number;
    completedAt?: number;
    lastUpdated: number;
  };
  savedAnalysisId?: string;
}

export interface JobNotificationData {
  jobId: string;
  userId: string;
  userEmail: string;
  userName: string;
  analysisType: string;
  totalExpenses: number;
  processingTime: number;
  savedAnalysisId?: string;
  dashboardUrl: string;
}

@Injectable()
export class EnhancedSustainabilityJobService {
  private readonly logger = new Logger(EnhancedSustainabilityJobService.name);
  private readonly JOB_TTL_SECONDS = 24 * 60 * 60; // 24 horas

  constructor(
    private readonly emailService: EmailService,
    private readonly sustainabilityResultsService: SustainabilityResultsService
  ) {}

  /**
   * Crea un nuevo job con metadatos enriquecidos
   */
  async createEnhancedJob(
    userId: string,
    userEmail: string,
    userName: string,
    metadata: Partial<EnhancedSustainabilityJob["metadata"]>
  ): Promise<EnhancedSustainabilityJob> {
    const id = this.generateJobId();
    const now = Date.now();

    const job: EnhancedSustainabilityJob = {
      id,
      userId,
      userEmail,
      userName,
      status: "pending",
      metadata: {
        totalExpenses: 0,
        analysisType: "standard",
        estimatedDuration: 300000, // 5 minutos por defecto
        priority: "normal",
        autoSave: false,
        emailNotifications: true,
        ...metadata,
      },
      timestamps: {
        createdAt: now,
        lastUpdated: now,
      },
    };

    await this.saveJob(job);

    this.logger.log(`🆕 Job creado: ${id} para usuario ${userId}`, {
      analysisType: job.metadata.analysisType,
      totalExpenses: job.metadata.totalExpenses,
      autoSave: job.metadata.autoSave,
      emailNotifications: job.metadata.emailNotifications,
    });

    return job;
  }

  /**
   * Actualiza el estado del job a "processing" y registra el inicio
   */
  async startJob(jobId: string): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    job.status = "processing";
    job.timestamps.startedAt = Date.now();
    job.timestamps.lastUpdated = Date.now();

    await this.saveJob(job);
    this.logger.log(`▶️ Job iniciado: ${jobId}`);
  }

  /**
   * Completa el job, guarda automáticamente si está configurado y envía notificación
   */
  async completeJob(
    jobId: string,
    result: any,
    autoSaveMetadata?: any
  ): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    const completedAt = Date.now();
    const processingTime = job.timestamps.startedAt
      ? completedAt - job.timestamps.startedAt
      : 0;

    job.status = "completed";
    job.result = result;
    job.timestamps.completedAt = completedAt;
    job.timestamps.lastUpdated = completedAt;

    this.logger.log(`✅ Job completado: ${jobId} en ${processingTime}ms`, {
      autoSave: job.metadata.autoSave,
      emailNotifications: job.metadata.emailNotifications,
    });

    // Auto-guardado si está habilitado
    if (job.metadata.autoSave) {
      try {
        const savedAnalysisId = await this.autoSaveAnalysis(
          job.userId,
          result,
          {
            jobId,
            processingTime,
            analysisType: job.metadata.analysisType,
            totalExpenses: job.metadata.totalExpenses,
            ...autoSaveMetadata,
          }
        );

        job.savedAnalysisId = savedAnalysisId;
        this.logger.log(`💾 Análisis auto-guardado: ${savedAnalysisId} para job ${jobId}`);
      } catch (error: any) {
        this.logger.error(`❌ Error en auto-guardado para job ${jobId}: ${error.message}`);
        // No fallar el job por error de guardado
      }
    }

    await this.saveJob(job);

    // Enviar notificación por email si está habilitado
    if (job.metadata.emailNotifications) {
      this.sendCompletionNotification(job, processingTime)
        .catch((error) => {
          this.logger.error(`❌ Error enviando notificación para job ${jobId}: ${error.message}`);
        });
    }
  }

  /**
   * Marca el job como fallido
   */
  async failJob(jobId: string, error: string): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    job.status = "failed";
    job.error = error;
    job.timestamps.completedAt = Date.now();
    job.timestamps.lastUpdated = Date.now();

    await this.saveJob(job);
    this.logger.error(`❌ Job fallido: ${jobId} - ${error}`);

    // Enviar notificación de error si está habilitado
    if (job.metadata.emailNotifications) {
      this.sendFailureNotification(job, error)
        .catch((notifError) => {
          this.logger.error(`❌ Error enviando notificación de fallo para job ${jobId}: ${notifError.message}`);
        });
    }
  }

  /**
   * Actualiza el progreso del job
   */
  async updateProgress(jobId: string, progress: any): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) {
      throw new Error(`Job ${jobId} no encontrado`);
    }

    job.progress = progress;
    job.timestamps.lastUpdated = Date.now();

    await this.saveJob(job);
  }

  /**
   * Obtiene un job por su ID
   */
  async getJob(jobId: string): Promise<EnhancedSustainabilityJob | null> {
    try {
      const data = await redis.hgetall(`enhanced-job:${jobId}`);
      if (!data || !data.status) return null;

      return {
        id: jobId,
        userId: data.userId,
        userEmail: data.userEmail,
        userName: data.userName,
        status: data.status as EnhancedJobStatus,
        result: data.result ? JSON.parse(data.result) : undefined,
        error: data.error,
        progress: data.progress ? JSON.parse(data.progress) : undefined,
        metadata: JSON.parse(data.metadata || "{}"),
        timestamps: JSON.parse(data.timestamps || "{}"),
        savedAnalysisId: data.savedAnalysisId,
      };
    } catch (error: any) {
      this.logger.error(`Error obteniendo job ${jobId}: ${error.message}`);
      return null;
    }
  }

  /**
   * Obtiene todos los jobs de un usuario
   */
  async getUserJobs(userId: string, limit: number = 10): Promise<EnhancedSustainabilityJob[]> {
    try {
      const keys = await redis.keys(`enhanced-job:*`);
      const jobs: EnhancedSustainabilityJob[] = [];

      for (const key of keys) {
        const jobId = key.replace("enhanced-job:", "");
        const job = await this.getJob(jobId);
        
        if (job && job.userId === userId) {
          jobs.push(job);
        }

        if (jobs.length >= limit) break;
      }

      // Ordenar por fecha de creación (más recientes primero)
      return jobs.sort((a, b) => b.timestamps.createdAt - a.timestamps.createdAt);
    } catch (error: any) {
      this.logger.error(`Error obteniendo jobs del usuario ${userId}: ${error.message}`);
      return [];
    }
  }

  /**
   * Limpia jobs antiguos (older than 24 hours)
   */
  async cleanupOldJobs(): Promise<number> {
    try {
      const keys = await redis.keys(`enhanced-job:*`);
      const now = Date.now();
      const maxAge = 24 * 60 * 60 * 1000; // 24 horas
      let cleaned = 0;

      for (const key of keys) {
        const jobId = key.replace("enhanced-job:", "");
        const job = await this.getJob(jobId);
        
        if (job && (now - job.timestamps.createdAt > maxAge)) {
          await redis.del(key);
          cleaned++;
        }
      }

      this.logger.log(`🧹 Limpiados ${cleaned} jobs antiguos`);
      return cleaned;
    } catch (error: any) {
      this.logger.error(`Error limpiando jobs antiguos: ${error.message}`);
      return 0;
    }
  }

  /**
   * Auto-guarda el análisis en la base de datos
   */
  private async autoSaveAnalysis(
    userId: string,
    analysisResult: any,
    metadata: any
  ): Promise<string> {
    try {
      const savedAnalysis = await this.sustainabilityResultsService.saveAnalysisResult(
        userId,
        analysisResult,
        {
          source: "auto-save-job",
          autoSaved: true,
          ...metadata,
        }
      );

      return savedAnalysis.id;
    } catch (error: any) {
      this.logger.error(`Error en auto-guardado: ${error.message}`);
      throw error;
    }
  }

  /**
   * Envía notificación de completion por email
   */
  private async sendCompletionNotification(
    job: EnhancedSustainabilityJob,
    processingTime: number
  ): Promise<void> {
    const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;
    
    const notificationData: JobNotificationData = {
      jobId: job.id,
      userId: job.userId,
      userEmail: job.userEmail,
      userName: job.userName,
      analysisType: job.metadata.analysisType === "activities" ? "por Actividades" : "Estándar",
      totalExpenses: job.metadata.totalExpenses,
      processingTime: Math.round(processingTime / 1000), // en segundos
      savedAnalysisId: job.savedAnalysisId,
      dashboardUrl,
    };

    const emailHtml = this.generateCompletionEmailTemplate(notificationData);

    const success = await this.emailService.sendEmail({
      to: job.userEmail,
      subject: "✅ Tu análisis de sostenibilidad está listo - Cosmo",
      html: emailHtml,
    });

    if (success) {
      this.logger.log(`📧 Notificación de completion enviada a ${job.userEmail} para job ${job.id}`);
    } else {
      this.logger.error(`❌ Error enviando notificación de completion para job ${job.id}`);
    }
  }

  /**
   * Envía notificación de fallo por email
   */
  private async sendFailureNotification(
    job: EnhancedSustainabilityJob,
    error: string
  ): Promise<void> {
    const supportEmail = "soporte@cosmo-app.com";
    const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;

    const emailHtml = this.generateFailureEmailTemplate({
      userName: job.userName,
      analysisType: job.metadata.analysisType === "activities" ? "por Actividades" : "Estándar",
      totalExpenses: job.metadata.totalExpenses,
      error,
      supportEmail,
      dashboardUrl,
    });

    const success = await this.emailService.sendEmail({
      to: job.userEmail,
      subject: "⚠️ Error en tu análisis de sostenibilidad - Cosmo",
      html: emailHtml,
    });

    if (success) {
      this.logger.log(`📧 Notificación de error enviada a ${job.userEmail} para job ${job.id}`);
    } else {
      this.logger.error(`❌ Error enviando notificación de error para job ${job.id}`);
    }
  }

  /**
   * Genera el template de email para análisis completado
   */
  private generateCompletionEmailTemplate(data: JobNotificationData): string {
    const cosmoLogo = `
    <svg width="200" height="45" viewBox="0 0 971.57 220.23" style="enable-background:new 0 0 971.57 220.23;" xml:space="preserve">
      <defs>
        <linearGradient id="cosmoGradientComplete" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
          <stop offset="0" style="stop-color:#66BC46"/>
          <stop offset="1" style="stop-color:#A5CE3A"/>
        </linearGradient>
      </defs>
      <path fill="url(#cosmoGradientComplete)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
    </svg>`;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Análisis de Sostenibilidad Completado - Cosmo</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                margin: 0;
                padding: 0;
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%);
                min-height: 100vh;
            }
            
            .email-wrapper {
                width: 100%;
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%);
                padding: 40px 20px;
                box-sizing: border-box;
            }
            
            .email-container {
                max-width: 600px;
                margin: 0 auto;
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 20px 40px rgba(102, 188, 70, 0.15);
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .header {
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
                padding: 40px 30px 20px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .success-banner {
                background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%);
                color: #000000;
                padding: 20px;
                text-align: center;
                font-weight: 600;
                font-size: 18px;
                margin: 0;
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
            }
            
            .content {
                padding: 40px 30px;
                color: #ffffff;
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
            }
            
            .greeting {
                color: #66BC46;
                font-size: 20px;
                font-weight: 500;
                margin-bottom: 20px;
            }
            
            .main-text {
                color: #e5e5e5;
                font-size: 16px;
                line-height: 1.6;
                margin-bottom: 30px;
            }
            
            .stats-container {
                background: rgba(0, 0, 0, 0.3);
                border-radius: 12px;
                padding: 25px;
                margin: 25px 0;
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .stats-title {
                color: #66BC46;
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 20px;
                text-align: center;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 20px;
                margin-bottom: 20px;
            }
            
            .stat-item {
                text-align: center;
                padding: 15px;
                background: rgba(102, 188, 70, 0.1);
                border-radius: 8px;
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .stat-number {
                font-size: 24px;
                font-weight: 700;
                color: #66BC46;
                display: block;
                margin-bottom: 5px;
            }
            
            .stat-label {
                font-size: 12px;
                color: #e5e5e5;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            
            .cta-container {
                text-align: center;
                margin: 40px 0;
            }
            
            .dashboard-button {
                display: inline-block;
                background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%);
                color: #000000;
                text-decoration: none;
                padding: 18px 40px;
                border-radius: 12px;
                font-weight: 600;
                font-size: 16px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                box-shadow: 0 8px 25px rgba(102, 188, 70, 0.3);
                transition: all 0.3s ease;
            }
            
            .dashboard-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 12px 30px rgba(102, 188, 70, 0.4);
            }
            
            .footer {
                background: #000000;
                padding: 30px;
                text-align: center;
                color: #888888;
                font-size: 14px;
                border-top: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .footer a {
                color: #66BC46;
                text-decoration: none;
            }
            
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    padding: 20px 10px;
                }
                .header, .content {
                    padding: 30px 20px;
                }
                .stats-grid {
                    grid-template-columns: 1fr;
                    gap: 15px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="email-container">
                <div class="header">
                    ${cosmoLogo}
                </div>

                <div class="success-banner">
                    ✅ ¡Tu análisis de sostenibilidad está listo!
                </div>

                <div class="content">
                    <div class="greeting">¡Hola ${data.userName}!</div>
                    
                    <div class="main-text">
                        Hemos completado tu <strong>Análisis ${data.analysisType}</strong> y los resultados están listos para revisar.
                        ${data.savedAnalysisId ? ' El análisis ha sido guardado automáticamente en tu cuenta.' : ''}
                    </div>

                    <div class="stats-container">
                        <div class="stats-title">📊 Resumen del Análisis</div>
                        <div class="stats-grid">
                            <div class="stat-item">
                                <span class="stat-number">${data.totalExpenses}</span>
                                <span class="stat-label">Gastos Analizados</span>
                            </div>
                            <div class="stat-item">
                                <span class="stat-number">${data.processingTime}s</span>
                                <span class="stat-label">Tiempo de Procesamiento</span>
                            </div>
                        </div>
                        ${data.savedAnalysisId ? `
                        <div style="text-align: center; color: #66BC46; font-size: 14px; font-weight: 500;">
                            💾 Guardado automáticamente (ID: ${data.savedAnalysisId.substring(0, 8)}...)
                        </div>
                        ` : ''}
                    </div>

                    <div class="main-text">
                        Revisa tus resultados, métricas de sostenibilidad y recomendaciones personalizadas en tu dashboard.
                    </div>

                    <div class="cta-container">
                        <a href="${data.dashboardUrl}" class="dashboard-button">
                            Ver Resultados
                        </a>
                    </div>
                </div>

                <div class="footer">
                    <p>Este análisis fue procesado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                    Si tienes preguntas, contáctanos en <a href="mailto:soporte@cosmo-app.com">soporte@cosmo-app.com</a></p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Genera el template de email para análisis fallido
   */
  private generateFailureEmailTemplate(data: any): string {
    const cosmoLogo = `
    <svg width="200" height="45" viewBox="0 0 971.57 220.23" style="enable-background:new 0 0 971.57 220.23;" xml:space="preserve">
      <defs>
        <linearGradient id="cosmoGradientError" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
          <stop offset="0" style="stop-color:#66BC46"/>
          <stop offset="1" style="stop-color:#A5CE3A"/>
        </linearGradient>
      </defs>
      <path fill="url(#cosmoGradientError)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
    </svg>`;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error en Análisis de Sostenibilidad - Cosmo</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                margin: 0;
                padding: 0;
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%);
                min-height: 100vh;
            }
            
            .email-wrapper {
                width: 100%;
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 50%, #000000 100%);
                padding: 40px 20px;
                box-sizing: border-box;
            }
            
            .email-container {
                max-width: 600px;
                margin: 0 auto;
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
                border-radius: 20px;
                overflow: hidden;
                box-shadow: 0 20px 40px rgba(220, 53, 69, 0.15);
                border: 1px solid rgba(220, 53, 69, 0.2);
            }
            
            .header {
                background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
                padding: 40px 30px 20px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .error-banner {
                background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
                color: #ffffff;
                padding: 20px;
                text-align: center;
                font-weight: 600;
                font-size: 18px;
                margin: 0;
            }
            
            .content {
                padding: 40px 30px;
                color: #ffffff;
                background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
            }
            
            .greeting {
                color: #66BC46;
                font-size: 20px;
                font-weight: 500;
                margin-bottom: 20px;
            }
            
            .main-text {
                color: #e5e5e5;
                font-size: 16px;
                line-height: 1.6;
                margin-bottom: 30px;
            }
            
            .error-details {
                background: rgba(220, 53, 69, 0.1);
                border: 1px solid rgba(220, 53, 69, 0.3);
                border-radius: 12px;
                padding: 20px;
                margin: 25px 0;
            }
            
            .error-title {
                color: #dc3545;
                font-size: 16px;
                font-weight: 600;
                margin-bottom: 10px;
            }
            
            .error-message {
                color: #e5e5e5;
                font-size: 14px;
                font-family: 'Courier New', monospace;
                background: rgba(0, 0, 0, 0.3);
                padding: 10px;
                border-radius: 6px;
            }
            
            .cta-container {
                text-align: center;
                margin: 40px 0;
            }
            
            .retry-button {
                display: inline-block;
                background: linear-gradient(135deg, #66BC46 0%, #A5CE3A 100%);
                color: #000000;
                text-decoration: none;
                padding: 18px 40px;
                border-radius: 12px;
                font-weight: 600;
                font-size: 16px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                box-shadow: 0 8px 25px rgba(102, 188, 70, 0.3);
                transition: all 0.3s ease;
                margin: 0 10px;
            }
            
            .support-button {
                display: inline-block;
                background: transparent;
                color: #66BC46;
                text-decoration: none;
                padding: 18px 30px;
                border: 2px solid #66BC46;
                border-radius: 12px;
                font-weight: 600;
                font-size: 14px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                transition: all 0.3s ease;
                margin: 0 10px;
            }
            
            .footer {
                background: #000000;
                padding: 30px;
                text-align: center;
                color: #888888;
                font-size: 14px;
                border-top: 1px solid rgba(220, 53, 69, 0.2);
            }
            
            .footer a {
                color: #66BC46;
                text-decoration: none;
            }
            
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    padding: 20px 10px;
                }
                .header, .content {
                    padding: 30px 20px;
                }
                .retry-button, .support-button {
                    display: block;
                    margin: 10px 0;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="email-container">
                <div class="header">
                    ${cosmoLogo}
                </div>

                <div class="error-banner">
                    ⚠️ Error en tu análisis de sostenibilidad
                </div>

                <div class="content">
                    <div class="greeting">Hola ${data.userName},</div>
                    
                    <div class="main-text">
                        Lamentamos informarte que hubo un problema procesando tu <strong>Análisis ${data.analysisType}</strong> de ${data.totalExpenses} gastos.
                    </div>

                    <div class="error-details">
                        <div class="error-title">📋 Detalles del Error</div>
                        <div class="error-message">${data.error}</div>
                    </div>

                    <div class="main-text">
                        Nuestro equipo técnico ha sido notificado automáticamente. Puedes intentar el análisis nuevamente o contactar soporte si el problema persiste.
                    </div>

                    <div class="cta-container">
                        <a href="${data.dashboardUrl}" class="retry-button">
                            Intentar de Nuevo
                        </a>
                        <a href="mailto:${data.supportEmail}" class="support-button">
                            Contactar Soporte
                        </a>
                    </div>
                </div>

                <div class="footer">
                    <p>Este mensaje fue enviado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                    Si necesitas ayuda inmediata, contáctanos en <a href="mailto:${data.supportEmail}">${data.supportEmail}</a></p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Guarda el job en Redis
   */
  private async saveJob(job: EnhancedSustainabilityJob): Promise<void> {
    await redis.hmset(`enhanced-job:${job.id}`, {
      userId: job.userId,
      userEmail: job.userEmail,
      userName: job.userName,
      status: job.status,
      result: job.result ? JSON.stringify(job.result) : "",
      error: job.error || "",
      progress: job.progress ? JSON.stringify(job.progress) : "",
      metadata: JSON.stringify(job.metadata),
      timestamps: JSON.stringify(job.timestamps),
      savedAnalysisId: job.savedAnalysisId || "",
    });
    
    await redis.expire(`enhanced-job:${job.id}`, this.JOB_TTL_SECONDS);
  }

  /**
   * Genera un ID único para el job
   */
  private generateJobId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
  }
}