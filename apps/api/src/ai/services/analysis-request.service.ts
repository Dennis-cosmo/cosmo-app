import { Injectable, Logger, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AnalysisRequest, AnalysisRequestStatus, AnalysisRequestType, User } from "@cosmo/database";
import { EmailService } from "../../common/services/email.service";

export interface CreateAnalysisRequestDto {
  requestType: AnalysisRequestType;
  companyName?: string;
  businessJustification?: string;
  expectedExpenseCount?: number;
}

export interface ApproveAnalysisRequestDto {
  adminNotes?: string;
  analysisCountLimit?: number;
  expiryDays?: number;
}

@Injectable()
export class AnalysisRequestService {
  private readonly logger = new Logger(AnalysisRequestService.name);

  constructor(
    @InjectRepository(AnalysisRequest)
    private analysisRequestRepository: Repository<AnalysisRequest>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private emailService: EmailService
  ) {}

  /**
   * Crea una nueva solicitud de análisis y envía email al admin
   */
  async createRequest(
    userId: string, 
    dto: CreateAnalysisRequestDto
  ): Promise<AnalysisRequest> {
    // Verificar si ya tiene una solicitud activa pendiente
    const existingPendingRequest = await this.analysisRequestRepository.findOne({
      where: {
        userId,
        status: AnalysisRequestStatus.PENDING
      }
    });

    if (existingPendingRequest) {
      throw new BadRequestException('Ya tienes una solicitud pendiente de aprobación');
    }

    // Verificar si tiene acceso activo (solicitud aprobada y activa)
    const hasActiveAccess = await this.hasActiveAccess(userId);
    if (hasActiveAccess) {
      throw new BadRequestException('Ya tienes acceso activo al análisis. No necesitas crear una nueva solicitud.');
    }

    // Obtener datos del usuario
    const user = await this.userRepository.findOne({ 
      where: { id: userId },
      relations: ['organization']
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Crear la solicitud
    const request = this.analysisRequestRepository.create({
      userId,
      ...dto,
      companyName: dto.companyName || user.organization?.name || 'Sin especificar'
    });

    const savedRequest = await this.analysisRequestRepository.save(request);

    // Enviar email al admin
    try {
      await this.sendAdminNotificationEmail(savedRequest, user);
    } catch (error: any) {
      this.logger.warn(`Error enviando email de notificación: ${error.message}`);
      // No fallar la creación de request por error de email
    }

    this.logger.log(`Nueva solicitud de análisis creada para usuario ${user.email}`);

    return savedRequest;
  }

  /**
   * Aprueba una solicitud de análisis
   */
  async approveRequest(
    requestId: string,
    adminEmail: string,
    dto: ApproveAnalysisRequestDto = {}
  ): Promise<AnalysisRequest> {
    const request = await this.analysisRequestRepository.findOne({
      where: { id: requestId },
      relations: ['user']
    });

    if (!request) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    if (request.status !== AnalysisRequestStatus.PENDING) {
      throw new BadRequestException('La solicitud ya ha sido procesada');
    }

    // Configurar expiración según el tipo de request
    let expiresAt: Date | undefined;
    let analysisCountLimit: number | undefined;

    switch (request.requestType) {
      case AnalysisRequestType.ONE_TIME:
        analysisCountLimit = dto.analysisCountLimit || 1;
        expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (dto.expiryDays || 7)); // 7 días por defecto
        break;
        
      case AnalysisRequestType.MONTHLY:
        expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + (dto.expiryDays || 30)); // 30 días por defecto
        analysisCountLimit = dto.analysisCountLimit; // Sin límite por defecto para monthly
        break;
        
      case AnalysisRequestType.UNLIMITED:
        // Sin expiración ni límite
        expiresAt = undefined;
        analysisCountLimit = undefined;
        break;
    }

    // Actualizar la solicitud
    request.status = AnalysisRequestStatus.APPROVED;
    request.approvedBy = adminEmail;
    request.approvedAt = new Date();
    request.expiresAt = expiresAt;
    request.analysisCountLimit = analysisCountLimit;
    request.adminNotes = dto.adminNotes;

    const updatedRequest = await this.analysisRequestRepository.save(request);

    // Enviar email de confirmación al usuario
    try {
      await this.sendUserApprovalEmail(updatedRequest, updatedRequest.user);
    } catch (error: any) {
      this.logger.warn(`Error enviando email de aprobación: ${error.message}`);
    }

    this.logger.log(`Solicitud ${requestId} aprobada por ${adminEmail}`);

    return updatedRequest;
  }

  /**
   * Rechaza una solicitud de análisis
   */
  async rejectRequest(
    requestId: string,
    adminEmail: string,
    adminNotes?: string
  ): Promise<AnalysisRequest> {
    const request = await this.analysisRequestRepository.findOne({
      where: { id: requestId },
      relations: ['user']
    });

    if (!request) {
      throw new NotFoundException('Solicitud no encontrada');
    }

    request.status = AnalysisRequestStatus.REJECTED;
    request.approvedBy = adminEmail;
    request.adminNotes = adminNotes;

    const updatedRequest = await this.analysisRequestRepository.save(request);

    // Enviar email de rechazo al usuario
    try {
      await this.sendUserRejectionEmail(updatedRequest, updatedRequest.user);
    } catch (error: any) {
      this.logger.warn(`Error enviando email de rechazo: ${error.message}`);
    }

    this.logger.log(`Solicitud ${requestId} rechazada por ${adminEmail}`);

    return updatedRequest;
  }

  /**
   * Verifica si un usuario tiene acceso activo al análisis
   */
  async hasActiveAccess(userId: string): Promise<boolean> {
    const activeRequest = await this.analysisRequestRepository.findOne({
      where: {
        userId,
        status: AnalysisRequestStatus.APPROVED
      }
    });

    return activeRequest?.isActive || false;
  }

  /**
   * Registra el uso de análisis y tokens
   */
  async recordAnalysisUsage(
    userId: string,
    tokensUsed: number,
    estimatedCost: number
  ): Promise<void> {
    const activeRequest = await this.analysisRequestRepository.findOne({
      where: {
        userId,
        status: AnalysisRequestStatus.APPROVED
      }
    });

    if (activeRequest && activeRequest.isActive) {
      activeRequest.analysisCountUsed += 1;
      activeRequest.tokensUsed += tokensUsed;
      activeRequest.estimatedCostUsed = Number(activeRequest.estimatedCostUsed) + estimatedCost;

      await this.analysisRequestRepository.save(activeRequest);

      this.logger.debug(`Uso de análisis registrado para usuario ${userId}: ${tokensUsed} tokens, $${estimatedCost}`);
      
      // Log si la solicitud ahora está inactiva (ej: one-time usado completamente)
      if (!activeRequest.isActive) {
        this.logger.log(`Solicitud ${activeRequest.id} ahora está inactiva después del uso (${activeRequest.requestType})`);
      }
    }
  }

  /**
   * Obtiene solicitudes pendientes para admin
   */
  async getPendingRequests(): Promise<AnalysisRequest[]> {
    return this.analysisRequestRepository.find({
      where: { status: AnalysisRequestStatus.PENDING },
      relations: ['user', 'user.organization'],
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * Obtiene la solicitud activa del usuario
   */
  async getUserActiveRequest(userId: string): Promise<AnalysisRequest | null> {
    return this.analysisRequestRepository.findOne({
      where: {
        userId,
        status: AnalysisRequestStatus.APPROVED
      },
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * Envía email de notificación al admin
   */
  private async sendAdminNotificationEmail(
    request: AnalysisRequest,
    user: User
  ): Promise<void> {
    const subject = `🚨 Nueva Solicitud de Análisis - ${user.email}`;
    
    const html = `
      <h2>Nueva Solicitud de Análisis de Sostenibilidad</h2>
      
      <h3>👤 Información del Usuario:</h3>
      <ul>
        <li><strong>Email:</strong> ${user.email}</li>
        <li><strong>Nombre:</strong> ${user.fullName || 'Sin especificar'}</li>
        <li><strong>Empresa:</strong> ${request.companyName}</li>
        <li><strong>Fecha de solicitud:</strong> ${request.createdAt.toLocaleDateString()}</li>
      </ul>

      <h3>📋 Detalles de la Solicitud:</h3>
      <ul>
        <li><strong>Tipo:</strong> ${request.requestType}</li>
        <li><strong>Gastos estimados:</strong> ${request.expectedExpenseCount || 'Sin especificar'}</li>
        <li><strong>Justificación:</strong> ${request.businessJustification || 'Sin especificar'}</li>
      </ul>

      <h3>⚡ Acciones:</h3>
      <p>
        <a href="${process.env.FRONTEND_URL}/admin/analysis-requests/${request.id}?action=approve" 
           style="background: #22c55e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-right: 10px;">
          ✅ Aprobar
        </a>
        <a href="${process.env.FRONTEND_URL}/admin/analysis-requests/${request.id}?action=reject" 
           style="background: #ef4444; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          ❌ Rechazar
        </a>
      </p>
    `;

    await this.emailService.sendEmail({
      to: 'dennisarango@simplycosmo.com',
      subject,
      html
    });
  }

  /**
   * Envía email de aprobación al usuario
   */
  private async sendUserApprovalEmail(
    request: AnalysisRequest,
    user: User
  ): Promise<void> {
    const subject = '🎉 ¡Tu solicitud de análisis ha sido aprobada!';
    
    const html = `
      <h2>¡Excelentes noticias!</h2>
      
      <p>Tu solicitud de análisis de sostenibilidad ha sido <strong>aprobada</strong>.</p>

      <h3>📋 Detalles de tu acceso:</h3>
      <ul>
        <li><strong>Tipo de acceso:</strong> ${request.requestType}</li>
        ${request.analysisCountLimit ? `<li><strong>Límite de análisis:</strong> ${request.analysisCountLimit}</li>` : ''}
        ${request.expiresAt ? `<li><strong>Válido hasta:</strong> ${request.expiresAt.toLocaleDateString()}</li>` : '<li><strong>Acceso:</strong> Ilimitado</li>'}
      </ul>

      ${request.adminNotes ? `<p><strong>Notas del administrador:</strong> ${request.adminNotes}</p>` : ''}

      <p>
        <a href="${process.env.FRONTEND_URL}/expenses" 
           style="background: #22c55e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
          🚀 Comenzar Análisis
        </a>
      </p>

      <p><small>Este acceso será rastreado para facturación futura. Contáctanos si tienes preguntas.</small></p>
    `;

    await this.emailService.sendEmail({
      to: user.email,
      subject,
      html
    });
  }

  /**
   * Envía email de rechazo al usuario
   */
  private async sendUserRejectionEmail(
    request: AnalysisRequest,
    user: User
  ): Promise<void> {
    const subject = 'Actualización sobre tu solicitud de análisis';
    
    const html = `
      <h2>Actualización sobre tu solicitud</h2>
      
      <p>Gracias por tu interés en nuestro análisis de sostenibilidad.</p>

      <p>Actualmente estamos en proceso de implementar nuestro sistema de pagos y preferimos coordinar accesos de forma personalizada.</p>

      ${request.adminNotes ? `<p><strong>Mensaje:</strong> ${request.adminNotes}</p>` : ''}

      <p>Por favor contáctanos directamente a <strong>dennisarango@simplycosmo.com</strong> para coordinar tu acceso.</p>

      <p>¡Esperamos trabajar contigo pronto!</p>
    `;

    await this.emailService.sendEmail({
      to: user.email,
      subject,
      html
    });
  }

  /**
   * Obtiene todas las solicitudes del usuario
   */
  async getUserRequests(userId: string): Promise<AnalysisRequest[]> {
    return this.analysisRequestRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * Obtiene una solicitud por ID (para admin)
   */
  async getRequestById(requestId: string): Promise<AnalysisRequest | null> {
    return this.analysisRequestRepository.findOne({
      where: { id: requestId },
      relations: ['user']
    });
  }

  /**
   * Cancela una solicitud pendiente del usuario
   */
  async cancelRequest(requestId: string, userId: string): Promise<AnalysisRequest> {
    const request = await this.analysisRequestRepository.findOne({
      where: { 
        id: requestId, 
        userId,
        status: AnalysisRequestStatus.PENDING 
      }
    });

    if (!request) {
      throw new NotFoundException('Solicitud no encontrada o no se puede cancelar');
    }

    // Actualizar el estado a rechazada (para mantener el historial)
    request.status = AnalysisRequestStatus.REJECTED;
    request.adminNotes = 'Cancelada por el usuario';
    
    await this.analysisRequestRepository.save(request);

    this.logger.log(`Solicitud ${requestId} cancelada por el usuario ${userId}`);
    
    return request;
  }
}