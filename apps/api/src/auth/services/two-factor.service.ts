import { Injectable, BadRequestException, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "@cosmo/database";
import * as speakeasy from "speakeasy";
import * as QRCode from "qrcode";
import * as crypto from "crypto";

export interface TwoFactorSetupResult {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface TwoFactorValidationResult {
  isValid: boolean;
  usedBackupCode?: boolean;
}

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>
  ) {}

  /**
   * Genera un nuevo secreto 2FA y códigos QR para el usuario
   */
  async generateTwoFactorSecret(userId: string): Promise<TwoFactorSetupResult> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new BadRequestException("Usuario no encontrado");
      }

      // Generar secreto único
      const secret = speakeasy.generateSecret({
        name: `Cosmo (${user.email})`,
        issuer: "Cosmo App",
        length: 32,
      });

      // Generar códigos de respaldo
      const backupCodes = this.generateBackupCodes();

      // Guardar el secreto temporalmente (no activado aún)
      await this.usersRepository.update(userId, {
        twoFactorSecret: secret.base32,
        twoFactorBackupCodes: backupCodes,
        twoFactorVerified: false,
      });

      // Generar código QR
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

      this.logger.log(`Secreto 2FA generado para usuario ${userId}`);

      return {
        secret: secret.base32!,
        qrCodeUrl,
        backupCodes,
      };
    } catch (error) {
      this.logger.error(
        `Error generando secreto 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al generar configuración 2FA");
    }
  }

  /**
   * Verifica un token TOTP y activa 2FA si es la primera verificación
   */
  async verifyTwoFactorToken(
    userId: string,
    token: string,
    isSetup = false
  ): Promise<TwoFactorValidationResult> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });

      if (!user || !user.twoFactorSecret) {
        throw new BadRequestException("2FA no configurado para este usuario");
      }

      // Verificar si es un código de respaldo
      if (
        user.twoFactorBackupCodes &&
        user.twoFactorBackupCodes.includes(token)
      ) {
        // Usar código de respaldo
        const updatedBackupCodes = user.twoFactorBackupCodes.filter(
          (code) => code !== token
        );

        await this.usersRepository.update(userId, {
          twoFactorBackupCodes: updatedBackupCodes,
        });

        this.logger.log(`Código de respaldo usado por usuario ${userId}`);
        return { isValid: true, usedBackupCode: true };
      }

      // Verificar token TOTP
      const isValidToken = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: "base32",
        token,
        window: 2, // Permitir ±2 períodos de tiempo (60 segundos cada uno)
      });

      if (!isValidToken) {
        this.logger.warn(`Token 2FA inválido para usuario ${userId}`);
        return { isValid: false };
      }

      // Si es la configuración inicial, activar 2FA
      if (isSetup && !user.twoFactorVerified) {
        await this.usersRepository.update(userId, {
          twoFactorEnabled: true,
          twoFactorVerified: true,
        });
        this.logger.log(`2FA activado para usuario ${userId}`);
      }

      return { isValid: true };
    } catch (error) {
      this.logger.error(
        `Error verificando token 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al verificar token 2FA");
    }
  }

  /**
   * Activa 2FA para un usuario (después de la verificación exitosa)
   */
  async enableTwoFactor(userId: string): Promise<void> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });

      if (!user || !user.twoFactorSecret || !user.twoFactorVerified) {
        throw new BadRequestException(
          "2FA no está configurado o verificado para este usuario"
        );
      }

      await this.usersRepository.update(userId, {
        twoFactorEnabled: true,
      });

      this.logger.log(`2FA habilitado para usuario ${userId}`);
    } catch (error) {
      this.logger.error(
        `Error habilitando 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al habilitar 2FA");
    }
  }

  /**
   * Desactiva 2FA para un usuario
   */
  async disableTwoFactor(userId: string, token: string): Promise<void> {
    try {
      // Verificar que el token es válido antes de desactivar
      const validation = await this.verifyTwoFactorToken(userId, token);

      if (!validation.isValid) {
        throw new BadRequestException("Token 2FA inválido");
      }

      await this.usersRepository.update(userId, {
        twoFactorEnabled: false,
        twoFactorVerified: false,
        twoFactorSecret: undefined,
        twoFactorBackupCodes: undefined,
      });

      this.logger.log(`2FA deshabilitado para usuario ${userId}`);
    } catch (error) {
      this.logger.error(
        `Error deshabilitando 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al deshabilitar 2FA");
    }
  }

  /**
   * Regenera códigos de respaldo para un usuario
   */
  async regenerateBackupCodes(userId: string): Promise<string[]> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });

      if (!user || !user.twoFactorEnabled) {
        throw new BadRequestException(
          "2FA no está habilitado para este usuario"
        );
      }

      const newBackupCodes = this.generateBackupCodes();

      await this.usersRepository.update(userId, {
        twoFactorBackupCodes: newBackupCodes,
      });

      this.logger.log(`Códigos de respaldo regenerados para usuario ${userId}`);
      return newBackupCodes;
    } catch (error) {
      this.logger.error(
        `Error regenerando códigos de respaldo: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al regenerar códigos de respaldo");
    }
  }

  /**
   * Obtiene el estado de 2FA para un usuario
   */
  async getTwoFactorStatus(userId: string): Promise<{
    enabled: boolean;
    verified: boolean;
    hasBackupCodes: boolean;
    backupCodesCount: number;
  }> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
        select: [
          "id",
          "twoFactorEnabled",
          "twoFactorVerified",
          "twoFactorBackupCodes",
        ],
      });

      if (!user) {
        throw new BadRequestException("Usuario no encontrado");
      }

      return {
        enabled: user.twoFactorEnabled || false,
        verified: user.twoFactorVerified || false,
        hasBackupCodes: !!(
          user.twoFactorBackupCodes && user.twoFactorBackupCodes.length > 0
        ),
        backupCodesCount: user.twoFactorBackupCodes?.length || 0,
      };
    } catch (error) {
      this.logger.error(
        `Error obteniendo estado 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al obtener estado 2FA");
    }
  }

  /**
   * Genera códigos de respaldo aleatorios
   */
  private generateBackupCodes(count = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generar código de 8 dígitos
      const code = crypto.randomInt(10000000, 99999999).toString();
      codes.push(code);
    }
    return codes;
  }

  /**
   * Verifica si un usuario tiene 2FA habilitado
   */
  async userHasTwoFactorEnabled(userId: string): Promise<boolean> {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
        select: ["twoFactorEnabled"],
      });

      return user?.twoFactorEnabled || false;
    } catch (error) {
      this.logger.error(
        `Error verificando estado 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      return false;
    }
  }
}
