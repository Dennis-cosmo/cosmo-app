import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SustainabilityAnalysisResult } from "@cosmo/database";
import { CompanyProfile } from "../../company-profiles/entities/company-profile.entity";

export interface ValidationResult {
  isValid: boolean;
  inconsistencies: string[];
  warnings: string[];
  recommendations: string[];
  details: {
    profileExists: boolean;
    analysisExists: boolean;
    scoresMatch: boolean;
    datesConsistent: boolean;
    analysisCountCorrect: boolean;
  };
}

export interface ValidationReport {
  userId: string;
  profileId?: string;
  latestAnalysisId?: string;
  validationResult: ValidationResult;
  timestamp: Date;
  severity: "info" | "warning" | "error" | "critical";
}

@Injectable()
export class ProfileSyncValidatorService {
  private readonly logger = new Logger(ProfileSyncValidatorService.name);

  constructor(
    @InjectRepository(SustainabilityAnalysisResult)
    private sustainabilityResultsRepository: Repository<SustainabilityAnalysisResult>,
    @InjectRepository(CompanyProfile)
    private companyProfileRepository: Repository<CompanyProfile>
  ) {}

  /**
   * Valida la sincronización entre un perfil y sus análisis
   */
  async validateProfileSync(userId: string): Promise<ValidationReport> {
    const startTime = Date.now();
    this.logger.debug(`🔍 Iniciando validación para usuario ${userId}`);

    try {
      // 1. Obtener perfil y análisis
      const profile = await this.companyProfileRepository.findOne({
        where: { userId },
      });

      const latestAnalysis = await this.sustainabilityResultsRepository.findOne(
        {
          where: { userId },
          order: { analysisDate: "DESC" },
        }
      );

      const allAnalyses = await this.sustainabilityResultsRepository.find({
        where: { userId },
        order: { analysisDate: "DESC" },
      });

      // 2. Realizar validaciones
      const validationResult = this.performValidations(
        profile,
        latestAnalysis,
        allAnalyses
      );

      // 3. Determinar severidad
      const severity = this.determineSeverity(validationResult);

      // 4. Log detallado
      const duration = Date.now() - startTime;
      this.logValidationResults(userId, validationResult, severity, duration);

      const report: ValidationReport = {
        userId,
        profileId: profile?.id,
        latestAnalysisId: latestAnalysis?.id,
        validationResult,
        timestamp: new Date(),
        severity,
      };

      return report;
    } catch (error: any) {
      this.logger.error(
        `❌ Error validando usuario ${userId}: ${error.message}`,
        error.stack
      );

      return {
        userId,
        validationResult: {
          isValid: false,
          inconsistencies: [`Error de validación: ${error.message}`],
          warnings: [],
          recommendations: ["Revisar logs del servidor para más detalles"],
          details: {
            profileExists: false,
            analysisExists: false,
            scoresMatch: false,
            datesConsistent: false,
            analysisCountCorrect: false,
          },
        },
        timestamp: new Date(),
        severity: "critical",
      };
    }
  }

  /**
   * Valida masivamente múltiples usuarios
   */
  async validateMultipleProfiles(
    userIds: string[]
  ): Promise<ValidationReport[]> {
    this.logger.log(`🔍 Validando ${userIds.length} perfiles masivamente`);

    const reports: ValidationReport[] = [];
    let validCount = 0;
    let invalidCount = 0;

    for (const userId of userIds) {
      try {
        const report = await this.validateProfileSync(userId);
        reports.push(report);

        if (report.validationResult.isValid) {
          validCount++;
        } else {
          invalidCount++;
        }

        // Pausa para no sobrecargar la base de datos
        await new Promise((resolve) => setTimeout(resolve, 50));
      } catch (error: any) {
        this.logger.error(
          `❌ Error validando usuario ${userId}: ${error.message}`
        );
        invalidCount++;
      }
    }

    this.logger.log(
      `✅ Validación masiva completada: ${validCount} válidos, ${invalidCount} inválidos`
    );
    return reports;
  }

  /**
   * Encuentra todos los perfiles con inconsistencias
   */
  async findInconsistentProfiles(): Promise<ValidationReport[]> {
    this.logger.log("🔍 Buscando perfiles con inconsistencias...");

    // Obtener todos los perfiles que tienen análisis
    const profilesWithAnalyses = await this.companyProfileRepository
      .createQueryBuilder("profile")
      .innerJoin(
        "sustainability_analysis_results",
        "analysis",
        "analysis.user_id = profile.user_id"
      )
      .select("DISTINCT profile.user_id", "userId")
      .getRawMany();

    const userIds = profilesWithAnalyses.map((p) => p.userId);
    const reports = await this.validateMultipleProfiles(userIds);

    // Filtrar solo los que tienen inconsistencias
    const inconsistentReports = reports.filter(
      (report) => !report.validationResult.isValid
    );

    this.logger.log(
      `🚨 Encontrados ${inconsistentReports.length} perfiles con inconsistencias de ${userIds.length} total`
    );

    return inconsistentReports;
  }

  /**
   * Realiza todas las validaciones necesarias
   */
  private performValidations(
    profile: CompanyProfile | null,
    latestAnalysis: SustainabilityAnalysisResult | null,
    allAnalyses: SustainabilityAnalysisResult[]
  ): ValidationResult {
    const inconsistencies: string[] = [];
    const warnings: string[] = [];
    const recommendations: string[] = [];

    // Validación 1: Existencia de perfil
    const profileExists = profile !== null;
    if (!profileExists) {
      inconsistencies.push("Perfil de empresa no existe");
      recommendations.push("Crear perfil de empresa básico");
    }

    // Validación 2: Existencia de análisis
    const analysisExists = latestAnalysis !== null;
    if (!analysisExists) {
      warnings.push("No hay análisis de sostenibilidad");
      recommendations.push("Realizar primer análisis de sostenibilidad");
    }

    // Validación 3: Consistencia de scores
    let scoresMatch = true;
    if (profile && latestAnalysis) {
      const profileScore = profile.overallSustainabilityScore || 0;
      const analysisScore =
        (latestAnalysis as any).overallSustainabilityScore || 0;

      const scoreDifference = Math.abs(profileScore - analysisScore);
      if (scoreDifference > 1) {
        // Tolerancia de 1%
        scoresMatch = false;
        inconsistencies.push(
          `Score de sostenibilidad inconsistente: Perfil ${profileScore}% vs Análisis ${analysisScore}%`
        );
        recommendations.push("Sincronizar perfil con último análisis");
      }
    }

    // Validación 4: Consistencia de fechas
    let datesConsistent = true;
    if (profile && latestAnalysis) {
      if (profile.latestAnalysisId !== latestAnalysis.id) {
        datesConsistent = false;
        inconsistencies.push(
          `ID de análisis inconsistente: Perfil ${profile.latestAnalysisId} vs Último ${latestAnalysis.id}`
        );
      }

      if (
        profile.latestAnalysisDate &&
        profile.latestAnalysisDate < latestAnalysis.analysisDate
      ) {
        datesConsistent = false;
        inconsistencies.push(
          `Fecha de último análisis desactualizada en el perfil`
        );
      }
    }

    // Validación 5: Contador de análisis
    let analysisCountCorrect = true;
    if (profile) {
      const expectedCount = allAnalyses.length;
      const actualCount = profile.totalAnalysesCompleted || 0;

      if (actualCount !== expectedCount) {
        analysisCountCorrect = false;
        inconsistencies.push(
          `Contador de análisis incorrecto: Esperado ${expectedCount}, Actual ${actualCount}`
        );
        recommendations.push("Recalcular contador de análisis completados");
      }
    }

    // Validaciones adicionales (warnings)
    if (profile) {
      if (
        profile.profileCompletionPercentage &&
        profile.profileCompletionPercentage < 50
      ) {
        warnings.push("Perfil de empresa incompleto (< 50%)");
        recommendations.push(
          "Completar información del perfil para mejor visibilidad"
        );
      }

      if (profile.overallSustainabilityScore === 0 && allAnalyses.length > 0) {
        warnings.push("Score de sostenibilidad en 0 a pesar de tener análisis");
        recommendations.push("Verificar cálculo de score de sostenibilidad");
      }

      if (
        !profile.euTaxonomyActivities ||
        profile.euTaxonomyActivities.length === 0
      ) {
        warnings.push("Sin actividades de taxonomía EU configuradas");
        recommendations.push("Configurar actividades económicas EU Taxonomy");
      }
    }

    const isValid = inconsistencies.length === 0;

    return {
      isValid,
      inconsistencies,
      warnings,
      recommendations,
      details: {
        profileExists,
        analysisExists,
        scoresMatch,
        datesConsistent,
        analysisCountCorrect,
      },
    };
  }

  /**
   * Determina la severidad basada en los resultados de validación
   */
  private determineSeverity(
    validationResult: ValidationResult
  ): "info" | "warning" | "error" | "critical" {
    if (
      !validationResult.details.profileExists ||
      !validationResult.details.analysisExists
    ) {
      return "critical";
    }

    if (validationResult.inconsistencies.length > 2) {
      return "error";
    }

    if (validationResult.inconsistencies.length > 0) {
      return "warning";
    }

    return "info";
  }

  /**
   * Log detallado de los resultados de validación
   */
  private logValidationResults(
    userId: string,
    validationResult: ValidationResult,
    severity: string,
    duration: number
  ): void {
    const logData = {
      userId,
      severity,
      duration: `${duration}ms`,
      isValid: validationResult.isValid,
      inconsistenciesCount: validationResult.inconsistencies.length,
      warningsCount: validationResult.warnings.length,
      details: validationResult.details,
    };

    if (validationResult.isValid) {
      this.logger.debug(
        `✅ Validación exitosa para usuario ${userId}`,
        logData
      );
    } else {
      this.logger.warn(
        `⚠️ Inconsistencias encontradas para usuario ${userId}`,
        {
          ...logData,
          inconsistencies: validationResult.inconsistencies,
          recommendations: validationResult.recommendations,
        }
      );
    }

    if (validationResult.warnings.length > 0) {
      this.logger.log(
        `📝 Advertencias para usuario ${userId}:`,
        validationResult.warnings
      );
    }
  }

  /**
   * Genera un reporte de salud del sistema
   */
  async generateHealthReport(): Promise<{
    totalProfiles: number;
    validProfiles: number;
    invalidProfiles: number;
    criticalIssues: number;
    warnings: number;
    recommendations: string[];
  }> {
    this.logger.log("📊 Generando reporte de salud del sistema...");

    const inconsistentReports = await this.findInconsistentProfiles();
    const totalProfiles = await this.companyProfileRepository.count();

    const criticalIssues = inconsistentReports.filter(
      (r) => r.severity === "critical"
    ).length;
    const warnings = inconsistentReports.filter(
      (r) => r.severity === "warning"
    ).length;

    // Recopilar recomendaciones más comunes
    const allRecommendations = inconsistentReports.flatMap(
      (r) => r.validationResult.recommendations
    );

    const recommendationCounts = allRecommendations.reduce(
      (acc, rec) => {
        acc[rec] = (acc[rec] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const topRecommendations = Object.entries(recommendationCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([rec, count]) => `${rec} (${count} casos)`);

    const healthReport = {
      totalProfiles,
      validProfiles: totalProfiles - inconsistentReports.length,
      invalidProfiles: inconsistentReports.length,
      criticalIssues,
      warnings,
      recommendations: topRecommendations,
    };

    this.logger.log("📊 Reporte de salud generado:", healthReport);
    return healthReport;
  }
}
