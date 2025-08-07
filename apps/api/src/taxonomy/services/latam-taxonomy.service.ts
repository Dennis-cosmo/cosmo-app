import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
} from "@cosmo/database";
import taxonomyCO from "@cosmo/shared/src/data/taxonomy-co.json";
import taxonomyCR from "@cosmo/shared/src/data/taxonomy-cr.json";
import taxonomyPA from "@cosmo/shared/src/data/taxonomy-pa.json";
// import taxonomyEU from "@cosmo/shared/src/data/taxonomy-eu.json"; // Comentado hasta que se genere

interface TaxonomyData {
  country: string;
  name: string;
  version: string;
  sectors: Array<{
    id: string | number;
    name: string;
    description: string;
  }>;
  activities: Array<{
    id: string | number;
    name: string;
    description: string;
    sectorId: string | number;
    ciiu?: string;
    cinu?: string;
  }>;
}

@Injectable()
export class LatamTaxonomyService {
  private readonly logger = new Logger(LatamTaxonomyService.name);

  private readonly taxonomyData: Record<string, TaxonomyData> = {
    CO: taxonomyCO,
    CR: taxonomyCR,
    PA: taxonomyPA,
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
   * Carga todas las taxonomías LATAM desde JSON
   */
  async loadAllLatamTaxonomies(): Promise<{
    success: boolean;
    message: string;
  }> {
    this.logger.log("Iniciando carga de todas las taxonomías LATAM...");

    const results = [];
    for (const [country, data] of Object.entries(this.taxonomyData)) {
      const result = await this.loadCountryTaxonomy(country, data);
      results.push(result);
    }

    const successCount = results.filter((r) => r.success).length;
    const message = `✅ LATAM: ${successCount}/${results.length} países cargados`;

    return {
      success: successCount === results.length,
      message,
    };
  }

  /**
   * Carga la taxonomía de un país específico
   */
  async loadCountryTaxonomy(
    country: string,
    data?: TaxonomyData
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`Cargando taxonomía para ${country}...`);

    const startTime = Date.now();
    const taxonomyInfo = data || this.taxonomyData[country];

    if (!taxonomyInfo) {
      const message = `❌ No hay datos disponibles para ${country}`;
      this.logger.error(message);
      return { success: false, message };
    }

    try {
      // Limpiar datos anteriores del país
      await this.activityRepository.delete({ country });
      await this.sectorRepository.delete({ country });

      // Cargar sectores
      const sectors = taxonomyInfo.sectors.map((sector) => ({
        id: this.generateSectorId(country, String(sector.id)),
        name: String(sector.name),
        originalName: String(sector.name),
        country,
      }));

      await this.sectorRepository.save(sectors);

      // Cargar actividades
      const activities = taxonomyInfo.activities.map((activity) => ({
        id: this.generateActivityId(country, String(activity.id)),
        name: activity.name,
        description: activity.description,
        sectorId: this.generateSectorId(country, String(activity.sectorId)),
        country,
        naceCodes: [], // Vacío para países LATAM
        ciiuCodes: [activity.ciiu, activity.cinu].filter(Boolean) as string[],
      }));

      await this.activityRepository.save(activities);

      // Crear log de sincronización
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "json_file",
        country,
        sectorsCount: sectors.length,
        activitiesCount: activities.length,
        status: "success",
        duration,
      });

      const message = `✅ ${country}: ${sectors.length} sectores, ${activities.length} actividades`;
      this.logger.log(message);

      return { success: true, message };
    } catch (error: any) {
      this.logger.error(`Error cargando taxonomía para ${country}:`, error);

      // Crear log de error
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "json_file",
        country,
        sectorsCount: 0,
        activitiesCount: 0,
        status: "failed",
        errorMessage: error.message,
        duration,
      });

      return { success: false, message: error.message };
    }
  }

  /**
   * Genera ID único para sectores usando hash más robusto
   */
  private generateSectorId(country: string, sectorId: string): number {
    // Crear string único combinando país y sectorId
    const uniqueString = `${country}-SECTOR-${sectorId}`;

    // Generar hash numérico más robusto
    let hash = 0;
    for (let i = 0; i < uniqueString.length; i++) {
      const char = uniqueString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convertir a 32bit integer
    }

    // Asegurar que sea positivo y en rango seguro
    return Math.abs(hash) % 1000000;
  }

  /**
   * Genera ID único para actividades usando hash más robusto
   */
  private generateActivityId(country: string, activityId: string): number {
    // Crear string único combinando país y activityId
    const uniqueString = `${country}-ACTIVITY-${activityId}`;

    // Generar hash numérico más robusto
    let hash = 0;
    for (let i = 0; i < uniqueString.length; i++) {
      const char = uniqueString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convertir a 32bit integer
    }

    // Asegurar que sea positivo y en rango seguro, diferente de sectores
    return (Math.abs(hash) % 1000000) + 1000000;
  }

  /**
   * Obtiene la lista de países LATAM soportados
   */
  getAvailableCountries(): string[] {
    return Object.keys(this.taxonomyData);
  }

  /**
   * Obtiene información de un país específico
   */
  getCountryInfo(country: string): TaxonomyData | null {
    return this.taxonomyData[country] || null;
  }
}
