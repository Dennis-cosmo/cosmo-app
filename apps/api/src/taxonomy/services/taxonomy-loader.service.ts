import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import axios from "axios";

import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
} from "@cosmo/database";

/**
 * Función para limpiar HTML de texto
 */
function cleanHtmlText(text: string): string {
  if (!text) return "";
  
  return text
    // Remover tags HTML
    .replace(/<[^>]*>/g, "")
    // Remover entidades HTML comunes
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    // Limpiar caracteres de escape
    .replace(/\\n/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    // Limpiar espacios múltiples y saltos de línea
    .replace(/\s+/g, " ")
    .trim();
}

@Injectable()
export class TaxonomyLoaderService {
  private readonly logger = new Logger(TaxonomyLoaderService.name);
  private readonly euBaseUrl = "https://webgate.ec.europa.eu/sft/api/v1/en";

  constructor(
    @InjectRepository(TaxonomySector)
    private sectorRepository: Repository<TaxonomySector>,
    @InjectRepository(TaxonomyActivity)
    private activityRepository: Repository<TaxonomyActivity>,
    @InjectRepository(TaxonomySyncLog)
    private syncLogRepository: Repository<TaxonomySyncLog>
  ) {}

  /**
   * Carga la taxonomía EU desde la API externa
   */
  async loadEUTaxonomy(): Promise<{ success: boolean; message: string }> {
    this.logger.log("Iniciando carga de taxonomía EU...");

    const startTime = Date.now();

    try {
      // Limpiar datos anteriores de EU
      await this.activityRepository.delete({ country: "EU" });
      await this.sectorRepository.delete({ country: "EU" });

      // Cargar sectores
      const sectorsResult = await this.loadEUSectors();
      if (!sectorsResult.success) {
        throw new Error(sectorsResult.message);
      }

      // Cargar actividades
      const activitiesResult = await this.loadEUActivities();
      if (!activitiesResult.success) {
        throw new Error(activitiesResult.message);
      }

      // Crear log de sincronización exitosa
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "eu_api",
        country: "EU",
        sectorsCount: sectorsResult.count,
        activitiesCount: activitiesResult.count,
        status: "success",
        duration,
      });

      const message = `✅ EU: ${sectorsResult.count} sectores, ${activitiesResult.count} actividades`;
      this.logger.log(message);

      return { success: true, message };
    } catch (error: any) {
      this.logger.error(`Error cargando taxonomía EU: ${error.message}`);

      // Crear log de error
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "eu_api",
        country: "EU",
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
   * Carga sectores desde la API EU
   */
  private async loadEUSectors(): Promise<{
    success: boolean;
    count: number;
    message: string;
  }> {
    try {
      const response = await axios.get(
        `${this.euBaseUrl}/sectors/objective/41`,
        {
          timeout: 10000,
        }
      );

      if (!Array.isArray(response.data)) {
        throw new Error("La respuesta de sectores no es un array");
      }

      const sectors = response.data.map((sector) => {
        const originalName = sector.name;
        const cleanedName = cleanHtmlText(sector.name);
        
        // Log si se detectó HTML
        if (originalName !== cleanedName) {
          this.logger.log(`🧹 HTML limpiado en sector ${sector.id}: "${originalName}" -> "${cleanedName}"`);
        }
        
        return {
          id: sector.id,
          name: cleanedName,
          originalName: cleanedName,
          country: "EU",
        };
      });

      await this.sectorRepository.save(sectors);

      return {
        success: true,
        count: sectors.length,
        message: "Sectores cargados",
      };
    } catch (error: any) {
      this.logger.error(`Error cargando sectores EU: ${error.message}`);
      return { success: false, count: 0, message: error.message };
    }
  }

  /**
   * Carga actividades desde la API EU
   */
  private async loadEUActivities(): Promise<{
    success: boolean;
    count: number;
    message: string;
  }> {
    try {
      const response = await axios.get(`${this.euBaseUrl}/activities`, {
        timeout: 20000,
      });

      if (!Array.isArray(response.data)) {
        throw new Error("La respuesta de actividades no es un array");
      }

      // Obtener sectores existentes para validación
      const existingSectors = await this.sectorRepository.find({
        where: { country: "EU" },
      });
      const sectorIds = existingSectors.map((sector) => sector.id);

      const activities = response.data
        .map((item) => {
          const sectorData = item.sector || {};
          const sectorId = sectorData.id || 0;

          let naceCodes = [];
          if (item.naceCodes && Array.isArray(item.naceCodes)) {
            naceCodes = item.naceCodes;
          }

          const originalDescription = item.description || "";
          const originalName = item.name || "";
          let description = cleanHtmlText(originalDescription);
          let name = cleanHtmlText(originalName);

          // Log si se detectó HTML
          if (originalDescription !== description) {
            this.logger.log(`🧹 HTML limpiado en actividad ${item.id} description: "${originalDescription}" -> "${description}"`);
          }
          if (originalName !== name) {
            this.logger.log(`🧹 HTML limpiado en actividad ${item.id} name: "${originalName}" -> "${name}"`);
          }

          return {
            id: item.id,
            name: name,
            description: description,
            sectorId: sectorId,
            country: "EU",
            naceCodes: naceCodes,
            ciiuCodes: [],
          };
        })
        .filter((activity) => {
          return activity.sectorId && sectorIds.includes(activity.sectorId);
        });

      await this.activityRepository.save(activities);

      return {
        success: true,
        count: activities.length,
        message: "Actividades cargadas",
      };
    } catch (error: any) {
      this.logger.error(`Error cargando actividades EU: ${error.message}`);
      return { success: false, count: 0, message: error.message };
    }
  }

  /**
   * Obtiene el estado de las cargas de taxonomía
   */
  async getLoadStatus(): Promise<TaxonomySyncLog[]> {
    return await this.syncLogRepository.find({
      order: { syncDate: "DESC" },
      take: 10,
    });
  }

  /**
   * Limpia todas las taxonomías de un país específico
   */
  async clearCountryTaxonomy(
    country: string
  ): Promise<{ success: boolean; message: string }> {
    try {
      await this.activityRepository.delete({ country });
      await this.sectorRepository.delete({ country });

      const message = `✅ Taxonomía de ${country} eliminada`;
      this.logger.log(message);

      return { success: true, message };
    } catch (error: any) {
      this.logger.error(
        `Error eliminando taxonomía de ${country}: ${error.message}`
      );
      return { success: false, message: error.message };
    }
  }
}
