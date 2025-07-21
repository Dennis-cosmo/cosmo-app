import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { User } from "@cosmo/database";
import { Cron, CronExpression } from "@nestjs/schedule";
import { EmailService } from "../../common/services/email.service";

@Injectable()
export class AccountCleanupService {
  private readonly logger = new Logger(AccountCleanupService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private emailService: EmailService
  ) {}

  /**
   * Ejecuta diariamente a las 02:00 AM
   * Limpia cuentas no verificadas después de 7 días
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async cleanupUnverifiedAccounts() {
    try {
      this.logger.log("🧹 Iniciando limpieza de cuentas no verificadas...");

      // Fecha límite: 7 días atrás
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Buscar cuentas no verificadas creadas hace más de 7 días
      const unverifiedAccounts = await this.usersRepository.find({
        where: {
          emailVerified: false,
          createdAt: LessThan(sevenDaysAgo),
        },
      });

      if (unverifiedAccounts.length === 0) {
        this.logger.log("✅ No hay cuentas no verificadas para limpiar");
        return;
      }

      // Eliminar las cuentas
      const deletedCount =
        await this.usersRepository.remove(unverifiedAccounts);

      this.logger.log(
        `🗑️ Eliminadas ${deletedCount.length} cuentas no verificadas creadas antes del ${sevenDaysAgo.toISOString()}`
      );

      // Log de emails eliminados (para auditoria)
      const deletedEmails = unverifiedAccounts.map((user) => user.email);
      this.logger.debug(`Emails eliminados: ${deletedEmails.join(", ")}`);
    } catch (error) {
      this.logger.error(
        `❌ Error en limpieza de cuentas: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Ejecuta diariamente a las 10:00 AM
   * Envía recordatorios a cuentas no verificadas después de 3 días
   */
  @Cron(CronExpression.EVERY_DAY_AT_10AM)
  async sendVerificationReminders() {
    try {
      this.logger.log("📧 Enviando recordatorios de verificación...");

      // Cuentas creadas hace 3 días (para primer recordatorio)
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

      // Cuentas creadas hace 5 días (para segundo recordatorio)
      const fiveDaysAgo = new Date();
      fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);

      const fourDaysAgo = new Date();
      fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

      // Primer recordatorio (día 3)
      const firstReminder = await this.usersRepository.find({
        where: {
          emailVerified: false,
          createdAt: LessThan(threeDaysAgo),
        },
      });

      // Segundo recordatorio (día 5)
      const secondReminder = await this.usersRepository.find({
        where: {
          emailVerified: false,
          createdAt: LessThan(fiveDaysAgo),
        },
      });

      // Enviar recordatorios
      let remindersSent = 0;

      for (const user of firstReminder) {
        if (user.verificationToken) {
          await this.sendReminderEmail(user, "first");
          remindersSent++;
        }
      }

      for (const user of secondReminder) {
        if (user.verificationToken) {
          await this.sendReminderEmail(user, "final");
          remindersSent++;
        }
      }

      this.logger.log(
        `📨 Enviados ${remindersSent} recordatorios de verificación`
      );
    } catch (error) {
      this.logger.error(
        `❌ Error enviando recordatorios: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Envía email de recordatorio de verificación
   */
  private async sendReminderEmail(user: User, type: "first" | "final") {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL}/auth/verify-email?token=${user.verificationToken}`;

      const isFirstReminder = type === "first";
      const daysLeft = isFirstReminder ? 4 : 2;

      await this.emailService.sendVerificationReminder({
        to: user.email,
        firstName: user.firstName || "Usuario",
        verificationUrl,
        organizationName: user.organizationName,
        daysLeft,
        isFinalReminder: !isFirstReminder,
      });

      this.logger.debug(`📧 Recordatorio ${type} enviado a ${user.email}`);
    } catch (error) {
      this.logger.warn(
        `⚠️ No se pudo enviar recordatorio a ${user.email}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Método manual para limpiar cuentas (para testing/admin)
   */
  async manualCleanup(
    daysOld: number = 7
  ): Promise<{ deleted: number; emails: string[] }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const unverifiedAccounts = await this.usersRepository.find({
      where: {
        emailVerified: false,
        createdAt: LessThan(cutoffDate),
      },
    });

    const emails = unverifiedAccounts.map((user) => user.email);

    if (unverifiedAccounts.length > 0) {
      await this.usersRepository.remove(unverifiedAccounts);
    }

    return {
      deleted: unverifiedAccounts.length,
      emails,
    };
  }

  /**
   * Obtener estadísticas de cuentas no verificadas
   */
  async getUnverifiedAccountsStats() {
    const now = new Date();

    // Cuentas creadas en las últimas 24 horas
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const last3Days = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [total, last24hCount, last3DaysCount, last7DaysCount] =
      await Promise.all([
        this.usersRepository.count({ where: { emailVerified: false } }),
        this.usersRepository.count({
          where: {
            emailVerified: false,
            createdAt: LessThan(last24h),
          },
        }),
        this.usersRepository.count({
          where: {
            emailVerified: false,
            createdAt: LessThan(last3Days),
          },
        }),
        this.usersRepository.count({
          where: {
            emailVerified: false,
            createdAt: LessThan(last7Days),
          },
        }),
      ]);

    return {
      total,
      pendingCleanup: last7DaysCount, // Cuentas que serán eliminadas
      needingFirstReminder: last3DaysCount,
      recentUnverified: last24hCount,
    };
  }
}
