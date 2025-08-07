import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
} from "@cosmo/database";

@Injectable()
export class EUTaxonomyCleanerService {
  private readonly logger = new Logger(EUTaxonomyCleanerService.name);

  constructor(
    @InjectRepository(TaxonomySector)
    private sectorRepository: Repository<TaxonomySector>,
    @InjectRepository(TaxonomyActivity)
    private activityRepository: Repository<TaxonomyActivity>,
    @InjectRepository(TaxonomySyncLog)
    private syncLogRepository: Repository<TaxonomySyncLog>
  ) {}

  /**
   * Limpia HTML de los datos de taxonomía EU existentes en la base de datos
   */
  async cleanEUTaxonomyData(): Promise<{ success: boolean; message: string }> {
    this.logger.log("Iniciando limpieza de datos de taxonomía EU...");

    const startTime = Date.now();

    try {
      // Obtener todas las actividades de EU
      const activities = await this.activityRepository.find({
        where: { country: "EU" },
      });

      this.logger.log(
        `Encontradas ${activities.length} actividades de EU para limpiar`
      );

      let cleanedCount = 0;

      // Limpiar HTML de las descripciones de actividades
      for (const activity of activities) {
        if (activity.description && this.containsHTML(activity.description)) {
          const originalDescription = activity.description;
          activity.description = this.cleanHTML(activity.description);

          await this.activityRepository.save(activity);
          cleanedCount++;

          this.logger.debug(
            `Limpieza actividad ${activity.id}: "${originalDescription.substring(0, 50)}..." -> "${activity.description.substring(0, 50)}..."`
          );
        }
      }

      // Obtener todos los sectores de EU
      const sectors = await this.sectorRepository.find({
        where: { country: "EU" },
      });

      this.logger.log(
        `Encontrados ${sectors.length} sectores de EU para limpiar`
      );

      // Limpiar HTML de los nombres de sectores
      for (const sector of sectors) {
        let sectorUpdated = false;

        // Limpiar name si contiene HTML
        if (sector.name && this.containsHTML(sector.name)) {
          const originalName = sector.name;
          sector.name = this.cleanHTML(sector.name);
          sectorUpdated = true;

          this.logger.debug(
            `Limpieza sector ${sector.id} name: "${originalName.substring(0, 50)}..." -> "${sector.name.substring(0, 50)}..."`
          );
        }

        // Limpiar originalName si contiene HTML
        if (sector.originalName && this.containsHTML(sector.originalName)) {
          const originalOriginalName = sector.originalName;
          sector.originalName = this.cleanHTML(sector.originalName);
          sectorUpdated = true;

          this.logger.debug(
            `Limpieza sector ${sector.id} originalName: "${originalOriginalName.substring(0, 50)}..." -> "${sector.originalName.substring(0, 50)}..."`
          );
        }

        // Guardar solo si se hizo algún cambio
        if (sectorUpdated) {
          await this.sectorRepository.save(sector);
          cleanedCount++;
        }
      }

      // Crear log de sincronización exitosa
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "eu_cleaner",
        country: "EU",
        sectorsCount: sectors.length,
        activitiesCount: activities.length,
        status: "success",
        duration,
        errorMessage: `Limpieza completada: ${cleanedCount} elementos limpiados`,
      });

      const message = `✅ EU: ${cleanedCount} elementos limpiados de HTML (${sectors.length} sectores, ${activities.length} actividades)`;
      this.logger.log(message);

      return { success: true, message };
    } catch (error: any) {
      this.logger.error(`Error limpiando taxonomía EU: ${error.message}`);

      // Crear log de error
      const duration = Date.now() - startTime;
      await this.syncLogRepository.save({
        source: "eu_cleaner",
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
   * Verifica si un texto contiene HTML
   */
  private containsHTML(text: string): boolean {
    const htmlRegex = /<[^>]*>/;
    return htmlRegex.test(text);
  }

  /**
   * Limpia HTML de un texto
   */
  private cleanHTML(text: string): string {
    if (!text) return "";

    // Remover tags HTML básicos
    let cleaned = text
      .replace(/<[^>]*>/g, "") // Remover todos los tags HTML
      .replace(/&nbsp;/g, " ") // Reemplazar &nbsp; con espacio
      .replace(/&amp;/g, "&") // Reemplazar &amp; con &
      .replace(/&lt;/g, "<") // Reemplazar &lt; con <
      .replace(/&gt;/g, ">") // Reemplazar &gt; con >
      .replace(/&quot;/g, '"') // Reemplazar &quot; con "
      .replace(/&#39;/g, "'") // Reemplazar &#39; con '
      .replace(/&apos;/g, "'"); // Reemplazar &apos; con '

    // Limpiar espacios extra
    cleaned = cleaned
      .replace(/\s+/g, " ") // Reemplazar múltiples espacios con uno solo
      .trim();

    return cleaned;
  }
}
