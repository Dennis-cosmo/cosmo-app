import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { User, OrganizationTaxonomy } from "@cosmo/database";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import * as crypto from "crypto";
// Comentamos temporalmente argon2 hasta que Docker esté configurado correctamente
// import * as argon2 from "argon2";
import * as bcryptjs from "bcryptjs";
import { ConfigService } from "@nestjs/config";
import { createHash } from "crypto";
import { RegistrationType } from "../common";
import { OrganizationTaxonomyService } from "../taxonomy/organization-taxonomy.service";
import { OrganizationService } from "../organization/organization.service";
import { CompanyProfilesService } from "../company-profiles/company-profiles.service";
import { EmailService } from "../common/services/email.service";
import { LoginWith2FADto } from "./dto/login-with-2fa.dto";

// Definir tipo para los datos extendidos
type ExtendedUser = any;

// Valor fijo para identificar hash-sha256 legacy
const SHA256_PREFIX = "sha256$";
// Prefijo para identificar hashes bcrypt
const BCRYPT_PREFIX = "$2b$";

// Funciones de hash temporales para retrocompatibilidad
function hashPasswordSha256(password: string): string {
  const hash = createHash("sha256").update(password).digest("hex");
  return `${SHA256_PREFIX}${hash}`;
}

function comparePasswordSha256(
  password: string,
  hashedPassword: string
): boolean {
  if (!hashedPassword || !hashedPassword.startsWith(SHA256_PREFIX)) {
    return false;
  }
  const actualHash = hashedPassword.substring(SHA256_PREFIX.length);
  const hashed = createHash("sha256").update(password).digest("hex");
  return hashed === actualHash;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
    private organizationTaxonomyService: OrganizationTaxonomyService,
    private organizationService: OrganizationService,
    private companyProfilesService: CompanyProfilesService
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    try {
      // Normalizar el email
      const normalizedEmail = email.toLowerCase().trim();
      this.logger.log(`Intentando autenticar usuario: ${normalizedEmail}`);

      this.logger.debug(`Buscando usuario con email: ${normalizedEmail}`);

      // Buscar usuario con condiciones más flexibles y cargar relación con organización
      const user = await this.usersRepository.findOne({
        where: [
          { email: normalizedEmail },
          { email: email }, // También buscar sin normalizar por si hay diferencias
        ],
        relations: ["organization"], // Cargar la relación con organización para obtener organizationName
      });

      this.logger.debug(
        `Usuario encontrado: ${user ? `ID: ${user.id}, Email: ${user.email}, Tipo: ${user.registrationType}` : "null"}`
      );

      if (!user) {
        this.logger.warn(
          `Intento de login fallido para email inexistente: ${normalizedEmail}`
        );

        // Verificar si el usuario fue creado recientemente (última hora) para debug
        const recentUser = await this.usersRepository
          .createQueryBuilder("user")
          .where("LOWER(user.email) = LOWER(:email)", { email: email })
          .orWhere("user.email = :originalEmail", { originalEmail: email })
          .getOne();

        if (recentUser) {
          this.logger.error(
            `🔍 Usuario encontrado con query diferente: ${recentUser.email} (ID: ${recentUser.id})`
          );
        }

        // Usar un tiempo constante para evitar timing attacks
        await bcryptjs.compare(password, "$2a$12$" + "a".repeat(53));
        throw new UnauthorizedException("Email o contraseña incorrectos");
      }

      this.logger.log(`Usuario encontrado: ${normalizedEmail}, ID: ${user.id}`);
      this.logger.log(`Hash almacenado: ${user.passwordHash}`);

      // Verificar si el usuario está activo
      if (user.status !== "active") {
        this.logger.warn(
          `Intento de login para cuenta ${user.status}: ${normalizedEmail}`
        );
        throw new UnauthorizedException(
          user.status === "suspended"
            ? "Tu cuenta ha sido suspendida. Contacta con soporte."
            : "Tu cuenta no está activa."
        );
      }

      // Verificar si el email está verificado
      if (!user.emailVerified) {
        this.logger.warn(
          `Intento de login con email no verificado: ${normalizedEmail}`
        );
        throw new UnauthorizedException(
          "Debes verificar tu email antes de iniciar sesión. Revisa tu bandeja de entrada o solicita un nuevo enlace de verificación."
        );
      }

      let isPasswordValid = false;
      const hashedPassword = user.passwordHash;

      // Comprobar formato del hash
      if (hashedPassword.startsWith(SHA256_PREFIX)) {
        // Formato antiguo SHA-256 con prefijo
        this.logger.log(
          `Detectado hash SHA-256 antiguo para usuario ${user.id}`
        );
        isPasswordValid = comparePasswordSha256(password, hashedPassword);

        // Actualizar al nuevo formato si la contraseña es válida
        if (isPasswordValid) {
          await this.updatePasswordHash(user.id, password);
          this.logger.log(`Hash actualizado a bcrypt para usuario ${user.id}`);
        }
      } else if (
        hashedPassword.startsWith("$2a$") ||
        hashedPassword.startsWith("$2b$") ||
        hashedPassword.startsWith("$2y$")
      ) {
        // Formato bcrypt estándar con cualquier prefijo válido
        this.logger.log(
          `Comprobando con formato bcrypt estándar (prefijo: ${hashedPassword.substring(0, 4)})`
        );
        try {
          isPasswordValid = await bcryptjs.compare(password, hashedPassword);
          this.logger.log(
            `Resultado bcrypt estándar: ${isPasswordValid ? "VÁLIDO" : "INVÁLIDO"}`
          );
        } catch (error) {
          this.logger.error(
            `Error en bcrypt.compare: ${error instanceof Error ? error.message : String(error)}`
          );
          isPasswordValid = false;
        }
      } else if (hashedPassword.startsWith(BCRYPT_PREFIX)) {
        // Formato con prefijo bcrypt: (LEGACY - Por compatibilidad)
        try {
          const actualHash = hashedPassword.substring(BCRYPT_PREFIX.length);
          this.logger.log(`Quitando prefijo bcrypt: para usuario ${user.id}`);
          this.logger.log(`Hash original: ${hashedPassword}`);
          this.logger.log(`Hash sin prefijo: ${actualHash}`);

          isPasswordValid = await bcryptjs.compare(password, actualHash);
          this.logger.log(
            `Resultado de validación: ${isPasswordValid ? "VÁLIDO" : "INVÁLIDO"}`
          );

          // Actualizar al formato estándar si la autenticación es exitosa
          if (isPasswordValid) {
            await this.usersRepository.update(user.id, {
              passwordHash: actualHash,
            });
            this.logger.log(
              `Prefijo bcrypt: eliminado para usuario ${user.id}`
            );
          }
        } catch (error) {
          this.logger.error(
            `Error al verificar hash con prefijo bcrypt:: ${error instanceof Error ? error.message : String(error)}`
          );
          isPasswordValid = false;
        }
      } else {
        // Último recurso: probar si es un hash simple SHA-256 sin prefijo
        this.logger.log(`Probando formato hash desconocido o sin prefijo`);

        // Primero intentar bcrypt en caso de que el hash sea bcrypt pero no se reconozca por el formato
        try {
          isPasswordValid = await bcryptjs.compare(password, hashedPassword);
          this.logger.log(
            `Intento directo con bcrypt: ${isPasswordValid ? "VÁLIDO" : "INVÁLIDO"}`
          );
        } catch (error) {
          this.logger.log(
            `Error al intentar comparar con bcrypt, probando SHA-256: ${error instanceof Error ? error.message : String(error)}`
          );
          isPasswordValid = false;
        }

        // Si bcrypt falla, intentar con SHA-256
        if (!isPasswordValid) {
          const simpleSha256 = createHash("sha256")
            .update(password)
            .digest("hex");
          isPasswordValid = hashedPassword === simpleSha256;
          this.logger.log(
            `Intento con SHA-256 simple: ${isPasswordValid ? "VÁLIDO" : "INVÁLIDO"}`
          );

          // Actualizar si la autenticación es exitosa
          if (isPasswordValid) {
            await this.updatePasswordHash(user.id, password);
            this.logger.log(
              `Hash SHA-256 sin prefijo actualizado a bcrypt para usuario ${user.id}`
            );
          }
        }
      }

      if (!isPasswordValid) {
        this.logger.warn(
          `Contraseña inválida para usuario: ${normalizedEmail}`
        );
        throw new UnauthorizedException("Email o contraseña incorrectos");
      }

      // Login exitoso
      this.logger.log(`Login exitoso para usuario: ${normalizedEmail}`);
      const { passwordHash, ...result } = user;
      return result;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(
        `Error en autenticación: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new UnauthorizedException("Error en la autenticación");
    }
  }

  private async updatePasswordHash(
    userId: string,
    plainPassword: string
  ): Promise<void> {
    try {
      // Generar hash bcrypt sin prefijo (estándar)
      const salt = await bcryptjs.genSalt(12);
      const hash = await bcryptjs.hash(plainPassword, salt);
      await this.usersRepository.update(userId, { passwordHash: hash });
      this.logger.log(`Hash de contraseña actualizado para usuario ${userId}`);
    } catch (error) {
      this.logger.error(
        `Error al actualizar hash: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  async login(loginDto: LoginDto) {
    try {
      const user = await this.validateUser(loginDto.email, loginDto.password);

      // Verificar si el usuario tiene 2FA habilitado
      this.logger.log(
        `Verificando 2FA para usuario: ${user.email}, enabled=${user.twoFactorEnabled}, verified=${user.twoFactorVerified}`
      );
      if (user.twoFactorEnabled && user.twoFactorVerified) {
        this.logger.log(
          `Usuario ${user.email} tiene 2FA habilitado, requiere código`
        );
        // Si 2FA está habilitado, requerir código 2FA
        return {
          requiresTwoFactor: true,
          message: "Se requiere código de autenticación de dos factores",
          email: user.email,
        };
      }

      // Si no tiene 2FA, proceder con login normal
      const payload = {
        sub: user.id,
        email: user.email,
        isAdmin: user.isAdmin,
      };

      const expiresIn =
        this.configService.get<string>("JWT_EXPIRATION") || "7d";
      const accessToken = this.jwtService.sign(payload, { expiresIn });

      // Devolver información mínima necesaria incluyendo registrationType
      const extendedUser = user as ExtendedUser;
      const userResponse = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isAdmin: user.isAdmin,
        onboardingCompleted: extendedUser.onboardingCompleted || false,
        organizationName: user.organization?.name || "",
        registrationType: user.registrationType,
      };

      // Debug temporal - eliminar después
      this.logger.log(
        "🔍 DEBUG LOGIN RESPONSE:",
        JSON.stringify(
          {
            userResponse,
            userObject: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              registrationType: user.registrationType,
              organizationName: user.organizationName,
              organization: user.organization?.name,
            },
          },
          null,
          2
        )
      );

      return {
        accessToken,
        user: userResponse,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(
        `Error en login: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new UnauthorizedException("Error en el inicio de sesión");
    }
  }

  /**
   * Login con soporte para 2FA
   */
  async loginWith2FA(loginDto: LoginWith2FADto) {
    try {
      // Primero validar credenciales básicas
      const user = await this.validateUser(loginDto.email, loginDto.password);

      // Verificar si el usuario tiene 2FA habilitado
      if (user.twoFactorEnabled && user.twoFactorVerified) {
        // Si 2FA está habilitado, se requiere el token (a menos que ya haya sido verificado)
        if (!loginDto.twoFactorToken) {
          this.logger.log(`Usuario ${user.email} requiere verificación 2FA`);
          return {
            requiresTwoFactor: true,
            message: "Se requiere código de autenticación de dos factores",
            temporaryToken: this.generateTemporaryToken(user.id),
          };
        }

        // Verificar el token 2FA con el TwoFactorService
        this.logger.log(
          `Verificando token 2FA para usuario ${user.email}: ${loginDto.twoFactorToken}`
        );
        const twoFactorService = new (
          await import("./services/two-factor.service")
        ).TwoFactorService(this.usersRepository);

        const verification = await twoFactorService.verifyTwoFactorToken(
          user.id,
          loginDto.twoFactorToken
        );

        this.logger.log(
          `Resultado verificación 2FA: ${JSON.stringify(verification)}`
        );

        if (!verification.isValid) {
          this.logger.warn(
            `Token 2FA inválido para usuario ${user.email} - Token: ${loginDto.twoFactorToken}`
          );
          throw new UnauthorizedException(
            verification.usedBackupCode
              ? "Código de respaldo inválido"
              : "Código de autenticación inválido"
          );
        }

        // Si se usó un código de respaldo, informar al usuario
        if (verification.usedBackupCode) {
          this.logger.warn(
            `Usuario ${user.id} usó código de respaldo para login`
          );
        }

        this.logger.log(`Login 2FA exitoso para usuario ${user.email}`);
      } else {
        this.logger.log(
          `Usuario ${user.email} no tiene 2FA habilitado, procediendo con login normal`
        );
      }

      // Generar token JWT completo
      const payload = {
        sub: user.id,
        email: user.email,
        isAdmin: user.isAdmin,
      };

      const expiresIn =
        this.configService.get<string>("JWT_EXPIRATION") || "7d";
      const accessToken = this.jwtService.sign(payload, { expiresIn });

      // Devolver información completa del usuario
      const extendedUser = user as ExtendedUser;
      const response = {
        accessToken,
        requiresTwoFactor: false,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          isAdmin: user.isAdmin,
          onboardingCompleted: extendedUser.onboardingCompleted || false,
          organizationName: user.organizationName,
          registrationType: user.registrationType,
          twoFactorEnabled: user.twoFactorEnabled || false,
        },
      };

      this.logger.log(
        `Login 2FA completado exitosamente para ${user.email}. Respuesta: ${JSON.stringify({ ...response, accessToken: "[TOKEN]" })}`
      );
      return response;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(
        `Error en login 2FA: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new UnauthorizedException("Error en el inicio de sesión");
    }
  }

  /**
   * Genera un token temporal para el flujo de 2FA
   */
  private generateTemporaryToken(userId: string): string {
    const payload = {
      sub: userId,
      temporary: true,
      purpose: "2fa-verification",
    };

    // Token temporal válido por 5 minutos
    return this.jwtService.sign(payload, { expiresIn: "5m" });
  }

  async register(registerDto: RegisterDto) {
    try {
      // Verificamos si el usuario ya existe
      const existingUser = await this.usersRepository.findOne({
        where: { email: registerDto.email },
      });

      if (existingUser) {
        throw new ConflictException("Este email ya está registrado");
      }

      // Verificamos la aceptación de términos
      if (registerDto.acceptTerms === false) {
        throw new BadRequestException(
          "Debes aceptar los términos y condiciones para registrarte"
        );
      }

      // Crear hash bcrypt estándar (sin prefijo)
      let passwordHash;
      try {
        const salt = await bcryptjs.genSalt(12);
        passwordHash = await bcryptjs.hash(registerDto.password, salt);
      } catch (error) {
        this.logger.error(
          `Error al hashear contraseña: ${error instanceof Error ? error.message : String(error)}`
        );
        // En caso de error, usar SHA-256 como fallback (aún con prefijo para identificarlo)
        passwordHash = hashPasswordSha256(registerDto.password);
      }

      // Generar token de verificación
      const verificationToken = crypto.randomBytes(32).toString("hex");
      const verificationTokenExpiry = new Date();
      verificationTokenExpiry.setHours(verificationTokenExpiry.getHours() + 24);

      // Crear y guardar el usuario y organización
      try {
        // 1. Crear organización con solo datos de registro
        const organization =
          await this.organizationService.createOrganizationFromRegistration({
            organizationName: registerDto.organizationName,
            registrationType: registerDto.registrationType,
            operatingCountries: registerDto.operatingCountries,
            // Campos específicos por tipo
            representativeName: registerDto.authorizedRepresentative,
            // Campos específicos para bancos
            representativePosition:
              registerDto.bankDetails?.representativePosition,
            structuredProducts: registerDto.bankDetails?.structuredProducts,
            regulatoryLicense: registerDto.bankDetails?.regulatoryLicense,
            // Campos específicos para inversiones
            investmentType: registerDto.investmentDetails?.investmentType,
            legalEntityRegistration:
              registerDto.investmentDetails?.legalEntityRegistration,
            ultimateBeneficiaryOwner:
              registerDto.investmentDetails?.ultimateBeneficiaryOwner,
            esgCertificationPath:
              registerDto.investmentDetails?.esgCertificationPath,
          });

        // 2. Crear usuario y vincularlo a la organización
        const user = new User();
        user.email = registerDto.email;
        user.passwordHash = passwordHash;
        user.firstName = registerDto.firstName;
        user.lastName = registerDto.lastName;
        user.registrationType = registerDto.registrationType;
        user.organization = organization; // Vincular a la organización
        user.isAdmin = false;
        user.status = "active";
        user.emailVerified = false;
        user.verificationToken = verificationToken;
        user.verificationTokenExpiry = verificationTokenExpiry;
        user.onboardingCompleted = false;

        // Guardar usuario
        const savedUser = await this.usersRepository.save(user);

        // Guardar taxonomías multi-país si están presentes
        this.logger.log(`🔍 Verificando datos de taxonomía para registro:`, {
          selectedTaxonomyCountries: registerDto.selectedTaxonomyCountries,
          taxonomyDataByCountry: registerDto.taxonomyDataByCountry,
        });

        // Solo guardar taxonomías si hay países seleccionados Y hay datos de taxonomía
        const hasCountries =
          Array.isArray(registerDto.selectedTaxonomyCountries) &&
          registerDto.selectedTaxonomyCountries.length > 0;
        const hasTaxonomyData =
          registerDto.taxonomyDataByCountry &&
          Object.keys(registerDto.taxonomyDataByCountry).length > 0;

        if (hasCountries && hasTaxonomyData) {
          try {
            await this.organizationTaxonomyService.createOrUpdateTaxonomiesFromCountryData(
              organization.id,
              registerDto.selectedTaxonomyCountries || [],
              registerDto.taxonomyDataByCountry || {}
            );

            this.logger.log(
              `✅ Taxonomías multi-país guardadas para organización ${organization.id}: ${(registerDto.selectedTaxonomyCountries || []).join(", ")}`
            );
          } catch (error) {
            this.logger.error(
              `Error al guardar taxonomías multi-país: ${error instanceof Error ? error.message : String(error)}`
            );
            // No fallar el registro por error en taxonomías
          }
        } else {
          this.logger.log(
            `⚠️ No se guardaron taxonomías - países seleccionados: ${registerDto.selectedTaxonomyCountries || "ninguno"}, datos de taxonomía: ${hasTaxonomyData ? "sí" : "no"}`
          );
        }

        // Crear CompanyProfile si es una empresa y hay datos de perfil
        if (registerDto.registrationType === RegistrationType.COMPANY) {
          try {
            this.logger.log(
              `Iniciando creación de CompanyProfile para usuario: ${savedUser.id}`
            );

            // Crear DTO para CompanyProfile con los datos del registro
            const companyProfileDto = {
              companyName: organization.name,
              companyLegalName: registerDto.companyLegalName,
              taxId: registerDto.taxId,
              companySize: registerDto.companySize,
              companyType: registerDto.companyType,
              website: registerDto.website,
              address: registerDto.address,
              sustainabilityMaturityLevel:
                registerDto.sustainabilityLevel as any,
              sustainabilityGoals: registerDto.sustainabilityGoals,
              certifications: registerDto.certifications,
              sustainabilityBudgetRange: registerDto.sustainabilityBudgetRange,
              sustainabilityNotes: registerDto.sustainabilityNotes,
              euTaxonomySectorIds: registerDto.euTaxonomySectorIds,
              euTaxonomySectorNames: registerDto.euTaxonomySectorNames,
              euTaxonomyActivities: registerDto.euTaxonomyActivities,
              // Información de contacto del usuario
              contactEmail: savedUser.email,
              contactPerson: `${savedUser.firstName} ${savedUser.lastName}`,
              contactPosition: "Representante",
              // País de operación principal
              country: registerDto.operatingCountries?.[0] || "",
            };

            this.logger.log(
              `DTO de CompanyProfile preparado:`,
              JSON.stringify(companyProfileDto, null, 2)
            );

            await this.companyProfilesService.createProfile(
              savedUser.id,
              companyProfileDto
            );

            this.logger.log(
              `✅ CompanyProfile creado exitosamente para usuario: ${savedUser.id}`
            );
          } catch (error) {
            this.logger.error(
              `❌ Error al crear CompanyProfile: ${error instanceof Error ? error.message : String(error)}`
            );
            this.logger.error(
              `Stack trace: ${error instanceof Error ? error.stack : "No stack trace available"}`
            );
            // No fallar el registro por error en CompanyProfile
          }
        }

        // Loguear el registro exitoso
        this.logger.log(
          `Usuario ${registerDto.registrationType} registrado con éxito. Email: ${savedUser.email}, ID: ${savedUser.id}, Organización: ${organization.id}`
        );

        // Enviar email de verificación
        await this.sendVerificationEmail(
          savedUser.email,
          savedUser.firstName || "Usuario",
          verificationToken,
          savedUser.organizationName
        );

        // Devolver el usuario creado (sin la contraseña)
        const { passwordHash: _, ...result } = savedUser;
        return result;
      } catch (typeormError) {
        if (
          typeormError instanceof Error &&
          typeormError.message.includes("metadata")
        ) {
          throw new BadRequestException(
            `Error en la entidad User. Detalles: ${typeormError.message}`
          );
        }
        throw typeormError;
      }
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Error al crear usuario: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException(
        `Error al crear el usuario: ${error instanceof Error ? error.message : "Error desconocido"}`
      );
    }
  }

  // Método para verificar el email del usuario
  async verifyEmail(token: string) {
    try {
      // Usar SQL directo para evitar problemas de tipo
      const [user] = await this.usersRepository.query(
        `SELECT * FROM users WHERE "verificationToken" = $1 LIMIT 1`,
        [token]
      );

      if (!user) {
        throw new BadRequestException("Token de verificación inválido");
      }

      // Verificar si ya está verificado
      if (user.emailVerified) {
        throw new BadRequestException("El email ya ha sido verificado");
      }

      // Verificamos que el token no haya expirado
      const now = new Date();
      if (
        user.verificationTokenExpiry &&
        new Date(user.verificationTokenExpiry) < now
      ) {
        throw new BadRequestException("El token de verificación ha expirado");
      }

      // Actualizar directamente con SQL para evitar problemas de tipo
      await this.usersRepository.query(
        `UPDATE users SET "emailVerified" = true, "verificationToken" = NULL, "verificationTokenExpiry" = NULL WHERE id = $1`,
        [user.id]
      );

      // Enviar email de bienvenida tras verificar exitosamente
      try {
        await this.emailService.sendWelcomeEmail(
          user.email,
          user.firstName || "Usuario",
          user.organizationName
        );
      } catch (emailError) {
        this.logger.warn(
          `No se pudo enviar email de bienvenida a ${user.email}:`,
          emailError
        );
        // No fallar la verificación por un problema de email
      }

      return { success: true, message: "Email verificado correctamente" };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(
        `Error al verificar email: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al verificar email");
    }
  }

  /**
   * Reenvía el email de verificación para un usuario
   */
  async resendVerificationEmail(email: string) {
    try {
      // Buscar usuario por email
      const user = await this.usersRepository.findOne({
        where: { email: email.toLowerCase().trim() },
      });

      if (!user) {
        // Por seguridad, no revelamos si el email existe o no
        return {
          success: true,
          message:
            "Si el email existe en nuestro sistema, se ha enviado un nuevo enlace de verificación",
        };
      }

      // Verificar si ya está verificado
      if (user.emailVerified) {
        throw new BadRequestException("Este email ya ha sido verificado");
      }

      // Generar nuevo token de verificación
      const verificationToken = crypto.randomBytes(32).toString("hex");
      const verificationTokenExpiry = new Date();
      verificationTokenExpiry.setHours(verificationTokenExpiry.getHours() + 24);

      // Actualizar token en la base de datos
      await this.usersRepository.query(
        `UPDATE users SET "verificationToken" = $1, "verificationTokenExpiry" = $2 WHERE id = $3`,
        [verificationToken, verificationTokenExpiry, user.id]
      );

      // Enviar nuevo email de verificación
      await this.sendVerificationEmail(
        user.email,
        user.firstName || "Usuario",
        verificationToken,
        user.organizationName
      );

      this.logger.log(`✅ Email de verificación reenviado a ${email}`);

      return {
        success: true,
        message: "Se ha enviado un nuevo enlace de verificación a tu email",
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(
        `Error al reenviar email de verificación: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al reenviar email de verificación");
    }
  }

  // Método para completar el onboarding
  async completeOnboarding(userId: string, onboardingData: any) {
    try {
      const user = await this.usersRepository.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new BadRequestException("Usuario no encontrado");
      }

      // Construir la consulta SQL dinámica
      let query = `UPDATE users SET "onboardingCompleted" = true`;
      const values = [userId];
      let paramIndex = 2;

      // Añadir cada campo en onboardingData a la consulta
      Object.entries(onboardingData).forEach(([key, value]) => {
        query += `, "${key}" = $${paramIndex}`;
        values.push(value === undefined || value === null ? "" : String(value));
        paramIndex++;
      });

      // Completar la consulta con la condición WHERE
      query += ` WHERE id = $1`;

      // Ejecutar la consulta
      await this.usersRepository.query(query, values);

      return { success: true, message: "Onboarding completado correctamente" };
    } catch (error) {
      this.logger.error(
        `Error al completar onboarding: ${error instanceof Error ? error.message : String(error)}`
      );
      throw new BadRequestException("Error al completar onboarding");
    }
  }

  // Enviar email de verificación usando EmailService
  private async sendVerificationEmail(
    email: string,
    firstName: string,
    token: string,
    organizationName?: string
  ) {
    const verificationUrl = `${this.configService.get("FRONTEND_URL")}/auth/verify-email?token=${token}`;

    try {
      const emailSent = await this.emailService.sendVerificationEmail({
        to: email,
        firstName,
        verificationUrl,
        organizationName,
      });

      if (emailSent) {
        this.logger.log(`✅ Email de verificación enviado a ${email}`);
      } else {
        this.logger.warn(
          `⚠️ No se pudo enviar email de verificación a ${email}`
        );
      }
    } catch (error) {
      this.logger.error(
        `❌ Error enviando email de verificación a ${email}:`,
        error
      );
    }
  }
}
