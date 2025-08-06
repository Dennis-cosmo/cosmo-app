import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
} from "@cosmo/database";

interface UpdateCheckResult {
  needsUpdate: boolean;
  reason: string;
  lastSyncDate?: Date;
  daysSinceLastSync?: number;
  countriesToUpdate: string[];
}

@Injectable()
export class TaxonomyUpdateCheckerService {
  private readonly logger = new Logger(TaxonomyUpdateCheckerService.name);

  // Configuración de actualización
  private readonly UPDATE_THRESHOLD_DAYS = 7; // Actualizar cada 7 días

  // Conteos reales de los JSON para comparación
  private readonly EXPECTED_COUNTS: Record<
    string,
    { sectors: number; activities: number }
  > = {
    CO: { sectors: 7, activities: 47 },
    CR: { sectors: 6, activities: 56 },
    PA: { sectors: 8, activities: 65 },
  };

  constructor(
    @InjectRepository(TaxonomySector)
    private sectorRepository: Repository<TaxonomySector>,
    @InjectRepository(TaxonomyActivity)
    private activityRepository: Repository<TaxonomyActivity>,
    @InjectRepository(TaxonomySyncLog)
    private syncLogRepository: Repository<TaxonomySyncLog>
  ) {}

  /**
   * Verifica si las taxonomías necesitan actualización
   */
  async checkForUpdates(): Promise<UpdateCheckResult> {
    this.logger.log(
      "🔍 Verificando si las taxonomías necesitan actualización..."
    );

    const countries = ["EU", "CO", "CR", "PA"];
    const countriesToUpdate: string[] = [];
    const reasons: string[] = [];

    for (const country of countries) {
      const countryCheck = await this.checkCountryTaxonomy(country);

      if (countryCheck.needsUpdate) {
        countriesToUpdate.push(country);
        reasons.push(`${country}: ${countryCheck.reason}`);
      }
    }

    const needsUpdate = countriesToUpdate.length > 0;
    const reason = needsUpdate
      ? `Países que necesitan actualización: ${countriesToUpdate.join(", ")}. Razones: ${reasons.join("; ")}`
      : "Todas las taxonomías están actualizadas";

    return {
      needsUpdate,
      reason,
      countriesToUpdate,
    };
  }

  /**
   * Verifica la taxonomía de un país específico
   */
  async checkCountryTaxonomy(country: string): Promise<{
    needsUpdate: boolean;
    reason: string;
    lastSyncDate?: Date;
    daysSinceLastSync?: number;
  }> {
    // Obtener el último log de sincronización exitosa
    const lastSyncLog = await this.syncLogRepository.findOne({
      where: {
        country,
        status: "success",
      },
      order: { syncDate: "DESC" },
    });

    // Si no hay logs de sincronización, necesita actualización
    if (!lastSyncLog) {
      return {
        needsUpdate: true,
        reason: "No hay registros de sincronización previa",
      };
    }

    // Verificar si han pasado demasiados días desde la última sincronización
    const daysSinceLastSync = this.getDaysSince(lastSyncLog.syncDate);
    if (daysSinceLastSync > this.UPDATE_THRESHOLD_DAYS) {
      return {
        needsUpdate: true,
        reason: `Última sincronización hace ${daysSinceLastSync} días (umbral: ${this.UPDATE_THRESHOLD_DAYS} días)`,
        lastSyncDate: lastSyncLog.syncDate,
        daysSinceLastSync,
      };
    }

    // Verificar si hay datos en la base de datos
    const sectorCount = await this.sectorRepository.count({
      where: { country },
    });
    const activityCount = await this.activityRepository.count({
      where: { country },
    });

    // Para países LATAM, verificar contra conteos esperados
    if (this.EXPECTED_COUNTS[country]) {
      const expected = this.EXPECTED_COUNTS[country];
      if (
        sectorCount !== expected.sectors ||
        activityCount !== expected.activities
      ) {
        return {
          needsUpdate: true,
          reason: `Conteo incorrecto: ${sectorCount}/${expected.sectors} sectores, ${activityCount}/${expected.activities} actividades`,
          lastSyncDate: lastSyncLog.syncDate,
          daysSinceLastSync,
        };
      }
    }

    return {
      needsUpdate: false,
      reason: `Actualizada (última sincronización hace ${daysSinceLastSync} días)`,
      lastSyncDate: lastSyncLog.syncDate,
      daysSinceLastSync,
    };
  }

  /**
   * Obtiene el estado actual de todas las taxonomías
   */
  async getTaxonomyStatus(): Promise<{
    countries: Array<{
      country: string;
      sectorsCount: number;
      activitiesCount: number;
      lastSyncDate?: Date;
      daysSinceLastSync?: number;
      needsUpdate: boolean;
      reason: string;
    }>;
    summary: {
      totalCountries: number;
      countriesNeedingUpdate: number;
      totalSectors: number;
      totalActivities: number;
    };
  }> {
    const countries = ["EU", "CO", "CR", "PA"];
    const countryStatuses = [];

    let totalSectors = 0;
    let totalActivities = 0;
    let countriesNeedingUpdate = 0;

    for (const country of countries) {
      const sectorCount = await this.sectorRepository.count({
        where: { country },
      });
      const activityCount = await this.activityRepository.count({
        where: { country },
      });
      const updateCheck = await this.checkCountryTaxonomy(country);

      totalSectors += sectorCount;
      totalActivities += activityCount;
      if (updateCheck.needsUpdate) {
        countriesNeedingUpdate++;
      }

      countryStatuses.push({
        country,
        sectorsCount: sectorCount,
        activitiesCount: activityCount,
        lastSyncDate: updateCheck.lastSyncDate,
        daysSinceLastSync: updateCheck.daysSinceLastSync,
        needsUpdate: updateCheck.needsUpdate,
        reason: updateCheck.reason,
      });
    }

    return {
      countries: countryStatuses,
      summary: {
        totalCountries: countries.length,
        countriesNeedingUpdate,
        totalSectors,
        totalActivities,
      },
    };
  }

  /**
   * Calcula los días transcurridos desde una fecha
   */
  private getDaysSince(date: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  /**
   * Limpia logs antiguos (más de 30 días)
   */
  async cleanOldLogs(): Promise<{ deletedCount: number }> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await this.syncLogRepository.delete({
      syncDate: LessThan(thirtyDaysAgo),
    });

    this.logger.log(
      `🧹 Limpiados ${result.affected || 0} logs antiguos de taxonomías`
    );
    return { deletedCount: result.affected || 0 };
  }
}
