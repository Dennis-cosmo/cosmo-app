import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface VerificationEmailData {
  to: string;
  firstName: string;
  verificationUrl: string;
  organizationName?: string;
}

export interface VerificationReminderData {
  to: string;
  firstName: string;
  verificationUrl: string;
  organizationName?: string;
  daysLeft: number;
  isFinalReminder: boolean;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend?: Resend;
  private fromEmail!: string;
  private fromName!: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>("RESEND_API_KEY");

    if (!apiKey) {
      this.logger.warn(
        "RESEND_API_KEY no configurado. Los emails no se enviarán."
      );
      return;
    }

    this.resend = new Resend(apiKey);
    this.fromEmail =
      this.configService.get<string>("EMAIL_FROM") || "noreply@cosmo-app.com";
    this.fromName =
      this.configService.get<string>("EMAIL_FROM_NAME") || "Cosmo";

    this.logger.log(
      `EmailService inicializado. Enviando desde: ${this.fromName} <${this.fromEmail}>`
    );
  }

  /**
   * Envía un email genérico
   */
  async sendEmail(emailData: EmailData): Promise<boolean> {
    if (!this.resend) {
      this.logger.warn(
        `Email no enviado a ${emailData.to}: Resend no configurado`
      );
      return false;
    }

    try {
      const fromEmail =
        emailData.from || `${this.fromName} <${this.fromEmail}>`;
      this.logger.debug(
        `🚀 Enviando email a ${emailData.to} desde ${fromEmail}`
      );

      const result = await this.resend.emails.send({
        from: fromEmail,
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
      });

      this.logger.log(
        `📧 Respuesta completa de Resend:`,
        JSON.stringify(result, null, 2)
      );

      if (result.data?.id) {
        this.logger.log(
          `✅ Email enviado exitosamente a ${emailData.to}. ID: ${result.data.id}`
        );
        return true;
      } else {
        this.logger.error(
          `❌ Resend no devolvió ID válido para ${emailData.to}. Respuesta:`,
          result
        );
        return false;
      }
    } catch (error) {
      this.logger.error(`❌ Error enviando email a ${emailData.to}:`, error);
      if (error && typeof error === "object" && "response" in error) {
        this.logger.error(
          `❌ Respuesta de error de Resend:`,
          JSON.stringify((error as any).response, null, 2)
        );
      }
      return false;
    }
  }

  /**
   * Envía email de verificación con template personalizado
   */
  async sendVerificationEmail(data: VerificationEmailData): Promise<boolean> {
    const html = this.generateVerificationEmailTemplate(data);

    return this.sendEmail({
      to: data.to,
      subject: "Verifica tu cuenta en Cosmo",
      html,
    });
  }

  /**
   * Envía email de bienvenida (para después de verificar)
   */
  async sendWelcomeEmail(
    to: string,
    firstName: string,
    organizationName?: string
  ): Promise<boolean> {
    const html = this.generateWelcomeEmailTemplate(firstName, organizationName);

    return this.sendEmail({
      to,
      subject: "¡Bienvenido a Cosmo! Tu plataforma de sostenibilidad",
      html,
    });
  }

  /**
   * Envía email de recordatorio de verificación
   */
  async sendVerificationReminder(
    data: VerificationReminderData
  ): Promise<boolean> {
    const htmlContent = this.generateVerificationReminderTemplate(data);

    const subjectPrefix = data.isFinalReminder
      ? "⚠️ Último recordatorio"
      : "📧 Recordatorio";
    const subject = `${subjectPrefix}: Verifica tu cuenta en Cosmo`;

    return this.sendEmail({
      to: data.to,
      subject,
      html: htmlContent,
    });
  }

  /**
   * Template para email de verificación
   */
  private generateVerificationEmailTemplate(
    data: VerificationEmailData
  ): string {
    const cosmoLogo = `
    <svg width="200" height="45" viewBox="0 0 971.57 220.23" style="enable-background:new 0 0 971.57 220.23;" xml:space="preserve">
      <defs>
        <linearGradient id="cosmoGradient" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
          <stop offset="0" style="stop-color:#66BC46"/>
          <stop offset="1" style="stop-color:#A5CE3A"/>
        </linearGradient>
      </defs>
      <path fill="url(#cosmoGradient)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98 c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29 c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81 c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48 c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18 c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z M444.04,87.65c-7.22-2.56-16.67-5.02-28.35-7.4 c-8.4-1.64-15.03-3.19-19.86-4.65c-4.84-1.46-8.81-3.51-11.92-6.16c-3.11-2.65-4.66-6.16-4.66-10.55c0-5.66,2.69-10.14,8.08-13.42 c5.39-3.29,12.92-4.93,22.6-4.93c0.1,0,0.18,0.01,0.27,0.01V19.7c-10.78,0-20.32,1.64-28.63,4.93c-8.31,3.29-14.75,7.85-19.31,13.7 c-4.57,5.85-6.85,12.42-6.85,19.72c0,9.32,2.6,16.76,7.81,22.33c5.2,5.58,11.41,9.64,18.63,12.19c7.21,2.56,16.57,5.12,28.08,7.67 c8.67,1.64,15.39,3.37,20.14,5.21c4.75,1.83,8.63,4.38,11.64,7.67c3.01,3.28,4.52,7.58,4.52,12.88c0,6.03-2.78,10.78-8.35,14.25 c-5.57,3.47-13.24,5.21-23.01,5.21c-9.59,0-17.26-1.74-23.01-5.21c-5.75-3.47-8.63-8.22-8.63-14.25h-20.55 c0,8.58,2.69,16.12,8.08,22.6c5.39,6.48,12.79,11.5,22.19,15.06c9.4,3.56,20.42,5.34,33.05,5.34c12.81,0,24.02-1.78,33.64-5.34 c9.62-3.56,17.08-8.58,22.37-15.06c5.29-6.48,7.94-14.02,7.94-22.6c0-9.32-2.6-16.76-7.81-22.33 C467.31,95.29,458.26,91.84,444.04,87.65z M623.41,89.38c2.56-7.4,6.8-13.24,12.74-17.54c5.93-4.29,13.11-6.44,21.51-6.44 c8.04,0,15.12,2.15,21.24,6.44c6.12,4.3,10.46,10.14,13.01,17.54c2.56,7.4,3.83,15.85,3.83,25.34c0,9.49-1.28,17.94-3.83,25.34 c-2.56,7.4-6.89,13.24-13.01,17.54c-6.12,4.3-13.2,6.44-21.24,6.44c-8.4,0-15.58-2.15-21.51-6.44c-5.93-4.3-10.18-10.14-12.74-17.54 c-2.56-7.4-3.84-15.85-3.84-25.34C619.57,105.23,620.85,96.78,623.41,89.38z M657.67,40.55c-17.17,0-31.84,3.01-44.01,9.04 c-12.17,6.03-21.42,14.52-27.74,25.48c-6.31,10.96-9.47,23.74-9.47,38.36c0,14.61,3.15,27.4,9.47,38.36 c6.31,10.96,15.57,19.45,27.74,25.48c12.17,6.03,26.84,9.04,44.01,9.04s31.84-3.01,44.01-9.04c12.17-6.03,21.42-14.52,27.74-25.48 c6.31-10.96,9.47-23.74,9.47-38.36c0-14.61-3.15-27.4-9.47-38.36c-6.31-10.96-15.57-19.45-27.74-25.48 C689.51,43.56,674.84,40.55,657.67,40.55z M934.1,41.28c-6.03,0-11.32,1.09-15.89,3.28c-4.57,2.19-8.13,5.29-10.69,9.32 c-2.56,4.02-3.84,8.81-3.84,14.38c0,5.57,1.28,10.37,3.84,14.38c2.56,4.02,6.12,7.13,10.69,9.32c4.57,2.19,9.86,3.28,15.89,3.28 s11.32-1.09,15.89-3.28c4.57-2.19,8.13-5.29,10.69-9.32c2.56-4.02,3.84-8.81,3.84-14.38c0-5.57-1.28-10.37-3.84-14.38 c-2.56-4.02-6.12-7.13-10.69-9.32C945.42,42.37,940.13,41.28,934.1,41.28z M751.16,44.29v139.37h20.82V44.29H751.16z M808.01,44.29v139.37h20.82V44.29H808.01z M934.1,186.22c-11.69,0-21.78-2.01-30.27-6.03c-8.49-4.02-14.98-9.77-19.45-17.26 c-4.47-7.49-6.71-16.44-6.71-26.85c0-10.41,2.24-19.36,6.71-26.85c4.47-7.49,10.96-13.24,19.45-17.26 c8.49-4.02,18.58-6.03,30.27-6.03s21.78,2.01,30.27,6.03c8.49,4.02,14.98,9.77,19.45,17.26c4.47,7.49,6.71,16.44,6.71,26.85 c0,10.41-2.24,19.36-6.71,26.85c-4.47,7.49-10.96,13.24-19.45,17.26C955.88,184.21,945.79,186.22,934.1,186.22z"/>
    </svg>`;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verifica tu cuenta en Cosmo</title>
        <!--[if mso]>
        <noscript>
            <xml>
                <o:OfficeDocumentSettings>
                    <o:PixelsPerInch>96</o:PixelsPerInch>
                </o:OfficeDocumentSettings>
            </xml>
        </noscript>
        <![endif]-->
        <style>
            /* Reset styles */
            body, table, td, p, a, li, blockquote {
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
            }
            table, td {
                mso-table-lspace: 0pt;
                mso-table-rspace: 0pt;
            }
            img {
                -ms-interpolation-mode: bicubic;
                border: 0;
                height: auto;
                line-height: 100%;
                outline: none;
                text-decoration: none;
            }

            /* Main styles */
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
                padding: 40px 30px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(circle at 50% 50%, rgba(102, 188, 70, 0.1) 0%, transparent 70%);
                pointer-events: none;
            }
            
            .logo-container {
                position: relative;
                z-index: 2;
                margin-bottom: 20px;
            }
            
            .header h1 {
                color: #ffffff;
                font-size: 28px;
                font-weight: 600;
                margin: 0;
                text-shadow: 0 0 20px rgba(102, 188, 70, 0.3);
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
            
            .cta-container {
                text-align: center;
                margin: 40px 0;
            }
            
            .verification-button {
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
            
            .verification-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 12px 30px rgba(102, 188, 70, 0.4);
            }
            
            .features-section {
                background: rgba(0, 0, 0, 0.3);
                border-radius: 12px;
                padding: 30px;
                margin: 30px 0;
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .features-title {
                color: #66BC46;
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 20px;
                text-align: center;
            }
            
            .feature-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            
            .feature-item {
                display: flex;
                align-items: center;
                padding: 10px 0;
                color: #e5e5e5;
                font-size: 15px;
                border-bottom: 1px solid rgba(102, 188, 70, 0.1);
            }
            
            .feature-item:last-child {
                border-bottom: none;
            }
            
            .feature-icon {
                width: 24px;
                height: 24px;
                margin-right: 15px;
                flex-shrink: 0;
                font-size: 18px;
            }
            
            .link-backup {
                background: rgba(0, 0, 0, 0.5);
                border: 1px solid rgba(102, 188, 70, 0.3);
                border-radius: 8px;
                padding: 20px;
                margin-top: 30px;
                text-align: center;
            }
            
            .link-backup strong {
                color: #66BC46;
                display: block;
                margin-bottom: 10px;
            }
            
            .link-backup a {
                color: #A5CE3A;
                word-break: break-all;
                text-decoration: none;
                font-size: 12px;
            }
            
            .footer {
                background: #000000;
                padding: 30px;
                text-align: center;
                color: #888888;
                font-size: 14px;
                border-top: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .footer-logo {
                margin-bottom: 15px;
            }
            
            .footer a {
                color: #66BC46;
                text-decoration: none;
            }
            
            /* Responsive */
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    padding: 20px 10px;
                }
                .header, .content {
                    padding: 30px 20px;
                }
                .header h1 {
                    font-size: 24px;
                }
                .verification-button {
                    padding: 16px 30px;
                    font-size: 14px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="email-container">
                <div class="header">
                    <div class="logo-container">
                        ${cosmoLogo}
                    </div>
                    <h1>Verifica tu cuenta</h1>
                </div>

                <div class="content">
                    <div class="greeting">Hola ${data.firstName},</div>
                    
                    <div class="main-text">
                        Gracias por registrarte en <strong>Cosmo</strong>${data.organizationName ? ` para <strong>${data.organizationName}</strong>` : ""}. Para completar tu registro y acceder a todas las funcionalidades de nuestra plataforma de sostenibilidad, necesitas verificar tu dirección de email.
                    </div>

                    <div class="cta-container">
                        <a href="${data.verificationUrl}" class="verification-button">
                            Verificar mi cuenta
                        </a>
                    </div>

                    <div class="features-section">
                        <div class="features-title">🚀 ¿Qué puedes hacer con Cosmo?</div>
                        <ul class="feature-list">
                            <li class="feature-item">
                                <span class="feature-icon">📊</span>
                                <span>Análisis automático de sostenibilidad con IA</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">🌍</span>
                                <span>Reportes de taxonomía EU y LATAM</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">💼</span>
                                <span>Perfil visible para inversionistas</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">📈</span>
                                <span>Integración con sistemas ERP</span>
                            </li>
                        </ul>
                    </div>

                    <div style="color: #cccccc; font-size: 14px; margin: 20px 0;">
                        ⏰ <strong>Importante:</strong> El enlace de verificación es válido por 24 horas. Si no verificas tu cuenta en ese tiempo, puedes solicitar un nuevo enlace de verificación.
                    </div>

                    <div class="link-backup">
                        <strong>¿No funciona el botón?</strong>
                        Copia y pega este enlace en tu navegador:<br>
                        <a href="${data.verificationUrl}">${data.verificationUrl}</a>
                    </div>
                </div>

                <div class="footer">
                    <div class="footer-logo">
                        <svg width="120" height="27" viewBox="0 0 971.57 220.23">
                            <defs>
                                <linearGradient id="footerGradient" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
                                    <stop offset="0" style="stop-color:#66BC46"/>
                                    <stop offset="1" style="stop-color:#A5CE3A"/>
                                </linearGradient>
                            </defs>
                            <path fill="url(#footerGradient)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
                        </svg>
                    </div>
                    <p>Este email fue enviado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                    Si tienes preguntas, contáctanos en <a href="mailto:soporte@cosmo-app.com">soporte@cosmo-app.com</a></p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Template para email de recordatorio de verificación
   */
  private generateVerificationReminderTemplate(
    data: VerificationReminderData
  ): string {
    const urgencyColor = data.isFinalReminder ? "#dc3545" : "#f59e0b";
    const urgencyBg = data.isFinalReminder
      ? "rgba(220, 53, 69, 0.15)"
      : "rgba(245, 158, 11, 0.15)";
    const urgencyText = data.isFinalReminder
      ? "⚠️ ¡URGENTE! Tu cuenta será eliminada en 2 días"
      : "📧 Recordatorio: Verifica tu cuenta";

    const cosmoLogo = `
    <svg width="200" height="45" viewBox="0 0 971.57 220.23" style="enable-background:new 0 0 971.57 220.23;" xml:space="preserve">
      <defs>
        <linearGradient id="cosmoGradientReminder" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
          <stop offset="0" style="stop-color:#66BC46"/>
          <stop offset="1" style="stop-color:#A5CE3A"/>
        </linearGradient>
      </defs>
      <path fill="url(#cosmoGradientReminder)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98 c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29 c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81 c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48 c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18 c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
    </svg>`;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Recordatorio - Verifica tu cuenta en Cosmo</title>
        <!--[if mso]>
        <noscript>
            <xml>
                <o:OfficeDocumentSettings>
                    <o:PixelsPerInch>96</o:PixelsPerInch>
                </o:OfficeDocumentSettings>
            </xml>
        </noscript>
        <![endif]-->
        <style>
            /* Reset styles */
            body, table, td, p, a, li, blockquote {
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
            }
            table, td {
                mso-table-lspace: 0pt;
                mso-table-rspace: 0pt;
            }
            img {
                -ms-interpolation-mode: bicubic;
                border: 0;
                height: auto;
                line-height: 100%;
                outline: none;
                text-decoration: none;
            }

            /* Main styles */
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
            
            .header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(circle at 50% 50%, rgba(102, 188, 70, 0.1) 0%, transparent 70%);
                pointer-events: none;
            }
            
            .logo-container {
                position: relative;
                z-index: 2;
                margin-bottom: 20px;
            }
            
            .alert-banner {
                background: ${urgencyColor};
                background: linear-gradient(135deg, ${urgencyColor} 0%, ${urgencyColor}dd 100%);
                color: white;
                padding: 20px;
                text-align: center;
                font-weight: 600;
                font-size: 18px;
                text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
                border-radius: 0;
                margin: 0;
                box-shadow: 0 4px 15px ${urgencyBg};
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0% { box-shadow: 0 4px 15px ${urgencyBg}; }
                50% { box-shadow: 0 6px 25px ${urgencyBg}; }
                100% { box-shadow: 0 4px 15px ${urgencyBg}; }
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
            
            .countdown {
                background: ${urgencyBg};
                border: 2px solid ${urgencyColor};
                border-radius: 12px;
                padding: 20px;
                margin: 25px 0;
                text-align: center;
                color: #ffffff;
                font-weight: 600;
            }
            
            .countdown-number {
                font-size: 32px;
                color: ${urgencyColor};
                font-weight: 700;
                display: block;
                margin: 10px 0;
            }
            
            .cta-container {
                text-align: center;
                margin: 40px 0;
            }
            
            .verification-button {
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
            
            .verification-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 12px 30px rgba(102, 188, 70, 0.4);
            }
            
            .benefits-section {
                background: rgba(0, 0, 0, 0.3);
                border-radius: 12px;
                padding: 25px;
                margin: 30px 0;
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .benefits-title {
                color: #66BC46;
                font-size: 16px;
                font-weight: 600;
                margin-bottom: 15px;
                text-align: center;
            }
            
            .benefit-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            
            .benefit-item {
                display: flex;
                align-items: center;
                padding: 8px 0;
                color: #e5e5e5;
                font-size: 14px;
                border-bottom: 1px solid rgba(102, 188, 70, 0.1);
            }
            
            .benefit-item:last-child {
                border-bottom: none;
            }
            
            .benefit-icon {
                margin-right: 12px;
                font-size: 16px;
                width: 20px;
            }
            
            .link-backup {
                background: rgba(0, 0, 0, 0.5);
                border: 1px solid rgba(102, 188, 70, 0.3);
                border-radius: 8px;
                padding: 20px;
                margin-top: 30px;
                text-align: center;
            }
            
            .link-backup strong {
                color: #66BC46;
                display: block;
                margin-bottom: 10px;
            }
            
            .link-backup a {
                color: #A5CE3A;
                word-break: break-all;
                text-decoration: none;
                font-size: 12px;
            }
            
            .footer {
                background: #000000;
                padding: 30px;
                text-align: center;
                color: #888888;
                font-size: 14px;
                border-top: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .footer-logo {
                margin-bottom: 15px;
            }
            
            .footer a {
                color: #66BC46;
                text-decoration: none;
            }
            
            /* Responsive */
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    padding: 20px 10px;
                }
                .header, .content {
                    padding: 30px 20px;
                }
                .alert-banner {
                    font-size: 16px;
                    padding: 15px;
                }
                .verification-button {
                    padding: 16px 30px;
                    font-size: 14px;
                }
                .countdown-number {
                    font-size: 24px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="email-container">
                <div class="header">
                    <div class="logo-container">
                        ${cosmoLogo}
                    </div>
                </div>

                <div class="alert-banner">
                    ${urgencyText}
                </div>

                <div class="content">
                    <div class="greeting">Hola ${data.firstName},</div>
                    
                    <div class="main-text">
                        Te registraste en <strong>Cosmo</strong>${data.organizationName ? ` para <strong>${data.organizationName}</strong>` : ""}, pero aún no has verificado tu email. Tu cuenta está a punto de ser eliminada por razones de seguridad.
                    </div>

                    <div class="countdown">
                        ${
                          data.isFinalReminder
                            ? '<span class="countdown-number">2</span><strong>días restantes antes de que tu cuenta sea eliminada automáticamente</strong>'
                            : '<span class="countdown-number">' +
                              data.daysLeft +
                              "</span><strong>días restantes para verificar tu cuenta</strong>"
                        }
                    </div>

                    <div class="main-text">
                        Para completar tu registro y mantener tu cuenta activa, simplemente haz clic en el botón de abajo:
                    </div>

                    <div class="cta-container">
                        <a href="${data.verificationUrl}" class="verification-button">
                            Verificar mi cuenta ahora
                        </a>
                    </div>

                    <div class="benefits-section">
                        <div class="benefits-title">🚀 Lo que pierdes si no verificas tu cuenta:</div>
                        <ul class="benefit-list">
                            <li class="benefit-item">
                                <span class="benefit-icon">🔒</span>
                                <span>Protección de tu cuenta y datos</span>
                            </li>
                            <li class="benefit-item">
                                <span class="benefit-icon">📊</span>
                                <span>Análisis automático de sostenibilidad con IA</span>
                            </li>
                            <li class="benefit-item">
                                <span class="benefit-icon">🌍</span>
                                <span>Reportes de taxonomía EU y LATAM</span>
                            </li>
                            <li class="benefit-item">
                                <span class="benefit-icon">💼</span>
                                <span>Perfil visible para inversionistas</span>
                            </li>
                        </ul>
                    </div>

                    <div class="link-backup">
                        <strong>¿No funciona el botón?</strong>
                        Copia y pega este enlace en tu navegador:<br>
                        <a href="${data.verificationUrl}">${data.verificationUrl}</a>
                    </div>
                </div>

                <div class="footer">
                    <div class="footer-logo">
                        <svg width="120" height="27" viewBox="0 0 971.57 220.23">
                            <defs>
                                <linearGradient id="footerGradientReminder" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
                                    <stop offset="0" style="stop-color:#66BC46"/>
                                    <stop offset="1" style="stop-color:#A5CE3A"/>
                                </linearGradient>
                            </defs>
                            <path fill="url(#footerGradientReminder)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
                        </svg>
                    </div>
                    <p>Este email fue enviado por <strong>Cosmo</strong> - Plataforma de Sostenibilidad<br>
                    Si tienes preguntas, contáctanos en <a href="mailto:soporte@cosmo-app.com">soporte@cosmo-app.com</a></p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  }

  /**
   * Template para email de bienvenida
   */
  private generateWelcomeEmailTemplate(
    firstName: string,
    organizationName?: string
  ): string {
    const cosmoLogo = `
    <svg width="200" height="45" viewBox="0 0 971.57 220.23" style="enable-background:new 0 0 971.57 220.23;" xml:space="preserve">
      <defs>
        <linearGradient id="cosmoGradientWelcome" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
          <stop offset="0" style="stop-color:#66BC46"/>
          <stop offset="1" style="stop-color:#A5CE3A"/>
        </linearGradient>
      </defs>
      <path fill="url(#cosmoGradientWelcome)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98 c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29 c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81 c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48 c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18 c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
    </svg>`;

    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>¡Bienvenido a Cosmo!</title>
        <!--[if mso]>
        <noscript>
            <xml>
                <o:OfficeDocumentSettings>
                    <o:PixelsPerInch>96</o:PixelsPerInch>
                </o:OfficeDocumentSettings>
            </xml>
        </noscript>
        <![endif]-->
        <style>
            /* Reset styles */
            body, table, td, p, a, li, blockquote {
                -webkit-text-size-adjust: 100%;
                -ms-text-size-adjust: 100%;
            }
            table, td {
                mso-table-lspace: 0pt;
                mso-table-rspace: 0pt;
            }
            img {
                -ms-interpolation-mode: bicubic;
                border: 0;
                height: auto;
                line-height: 100%;
                outline: none;
                text-decoration: none;
            }

            /* Main styles */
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
                padding: 40px 30px;
                text-align: center;
                position: relative;
                overflow: hidden;
            }
            
            .header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(circle at 50% 50%, rgba(102, 188, 70, 0.1) 0%, transparent 70%);
                pointer-events: none;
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
            
            .logo-container {
                position: relative;
                z-index: 2;
                margin-bottom: 20px;
            }
            
            .header h1 {
                color: #ffffff;
                font-size: 28px;
                font-weight: 600;
                margin: 0;
                text-shadow: 0 0 20px rgba(102, 188, 70, 0.3);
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
            
            .success-message {
                background: rgba(102, 188, 70, 0.1);
                border: 1px solid rgba(102, 188, 70, 0.3);
                border-radius: 12px;
                padding: 25px;
                margin: 30px 0;
                text-align: center;
            }
            
            .success-icon {
                font-size: 48px;
                margin-bottom: 15px;
                display: block;
            }
            
            .success-text {
                color: #66BC46;
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 10px;
            }
            
            .features-section {
                background: rgba(0, 0, 0, 0.3);
                border-radius: 12px;
                padding: 30px;
                margin: 30px 0;
                border: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .features-title {
                color: #66BC46;
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 20px;
                text-align: center;
            }
            
            .feature-list {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            
            .feature-item {
                display: flex;
                align-items: center;
                padding: 12px 0;
                color: #e5e5e5;
                font-size: 15px;
                border-bottom: 1px solid rgba(102, 188, 70, 0.1);
            }
            
            .feature-item:last-child {
                border-bottom: none;
            }
            
            .feature-icon {
                width: 24px;
                height: 24px;
                margin-right: 15px;
                flex-shrink: 0;
                font-size: 18px;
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
            
            .support-section {
                background: rgba(0, 0, 0, 0.5);
                border: 1px solid rgba(102, 188, 70, 0.3);
                border-radius: 8px;
                padding: 20px;
                margin-top: 30px;
                text-align: center;
            }
            
            .support-section strong {
                color: #66BC46;
                display: block;
                margin-bottom: 10px;
            }
            
            .footer {
                background: #000000;
                padding: 30px;
                text-align: center;
                color: #888888;
                font-size: 14px;
                border-top: 1px solid rgba(102, 188, 70, 0.2);
            }
            
            .footer-logo {
                margin-bottom: 15px;
            }
            
            .footer a {
                color: #66BC46;
                text-decoration: none;
            }
            
            /* Responsive */
            @media only screen and (max-width: 600px) {
                .email-wrapper {
                    padding: 20px 10px;
                }
                .header, .content {
                    padding: 30px 20px;
                }
                .header h1 {
                    font-size: 24px;
                }
                .dashboard-button {
                    padding: 16px 30px;
                    font-size: 14px;
                }
                .success-icon {
                    font-size: 36px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-wrapper">
            <div class="email-container">
                <div class="header">
                    <div class="logo-container">
                        ${cosmoLogo}
                    </div>
                    <h1>¡Bienvenido a Cosmo!</h1>
                </div>

                <div class="success-banner">
                    🎉 ¡Tu cuenta ha sido verificada exitosamente!
                </div>

                <div class="content">
                    <div class="greeting">¡Hola ${firstName}!</div>
                    
                    <div class="success-message">
                        <span class="success-icon">✅</span>
                        <div class="success-text">Verificación completada</div>
                        <div style="color: #e5e5e5; font-size: 14px;">Tu cuenta está lista para usar</div>
                    </div>

                    <div class="main-text">
                        Ya puedes acceder a todas las funcionalidades de <strong>Cosmo</strong>${organizationName ? ` para <strong>${organizationName}</strong>` : ""} y comenzar tu journey hacia un futuro más sostenible.
                    </div>

                    <div class="cta-container">
                        <a href="${this.configService.get("FRONTEND_URL")}/dashboard" class="dashboard-button">
                            Ir al Dashboard
                        </a>
                    </div>

                    <div class="features-section">
                        <div class="features-title">🚀 Todo listo para empezar</div>
                        <ul class="feature-list">
                            <li class="feature-item">
                                <span class="feature-icon">📊</span>
                                <span>Análisis automático de sostenibilidad con IA</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">🌍</span>
                                <span>Reportes de taxonomía EU y LATAM</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">💼</span>
                                <span>Perfil visible para inversionistas</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">📈</span>
                                <span>Integración con sistemas ERP</span>
                            </li>
                            <li class="feature-item">
                                <span class="feature-icon">🔒</span>
                                <span>Datos seguros y protegidos</span>
                            </li>
                        </ul>
                    </div>

                    <div class="support-section">
                        <strong>💬 ¿Necesitas ayuda?</strong>
                        Nuestro equipo está aquí para apoyarte en tu journey de sostenibilidad. No dudes en contactarnos si tienes alguna pregunta.
                    </div>
                </div>

                <div class="footer">
                    <div class="footer-logo">
                        <svg width="120" height="27" viewBox="0 0 971.57 220.23">
                            <defs>
                                <linearGradient id="footerGradientWelcome" x1="35.7854" y1="110.1174" x2="935.7854" y2="110.1174" gradientUnits="userSpaceOnUse">
                                    <stop offset="0" style="stop-color:#66BC46"/>
                                    <stop offset="1" style="stop-color:#A5CE3A"/>
                                </linearGradient>
                            </defs>
                            <path fill="url(#footerGradientWelcome)" d="M323.54,54.49c6.03,10.96,9.04,23.29,9.04,36.99c0,13.7-3.01,26.02-9.04,36.98c-6.03,10.96-14.38,19.5-25.07,25.62c-10.65,6.1-22.7,9.15-36.16,9.17v-20.82c9.44-0.02,17.66-2.11,24.66-6.29c7.03-4.2,12.47-10.13,16.3-17.81c3.84-7.67,5.75-16.62,5.75-26.85c0-10.23-1.92-19.18-5.75-26.85c-3.83-7.67-9.27-13.61-16.3-17.81c-7.03-4.2-15.3-6.3-24.79-6.3c-9.31,0-17.49,2.1-24.52,6.3c-7.03,4.2-12.47,10.14-16.3,17.81c-0.75,1.51-1.37,3.1-1.98,4.71h-24.48c1.5-5.18,3.43-10.16,6.05-14.85c6.12-10.96,14.52-19.49,25.21-25.62c10.68-6.12,22.69-9.18,36.03-9.18c13.51,0,25.62,3.06,36.3,9.18C309.16,35,317.52,43.54,323.54,54.49z"/>
                        </svg>
                    </div>
                    <p>¡Gracias por elegir <strong>Cosmo</strong> para tu viaje de sostenibilidad!<br>
                    Si tienes preguntas, contáctanos en <a href="mailto:soporte@cosmo-app.com">soporte@cosmo-app.com</a></p>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
  }
}
