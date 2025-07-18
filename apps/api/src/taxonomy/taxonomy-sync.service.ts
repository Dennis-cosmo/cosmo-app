import { Injectable, Logger } from "@nestjs/common";
import { TaxonomyLoaderService } from "./services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";

@Injectable()
export class TaxonomySyncService {
  private readonly logger = new Logger(TaxonomySyncService.name);

  constructor(
    private readonly taxonomyLoaderService: TaxonomyLoaderService,
    private readonly latamTaxonomyService: LatamTaxonomyService
  ) {}

  /**
   * Sincroniza taxonomía de un país específico
   */
  async syncCountryTaxonomy(
    country: string
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`Iniciando sincronización para país: ${country}`);

    try {
      if (country === "EU") {
        return await this.taxonomyLoaderService.loadEUTaxonomy();
      } else {
        return await this.latamTaxonomyService.loadCountryTaxonomy(country);
      }
    } catch (error: any) {
      const message = `Error sincronizando ${country}: ${error.message}`;
      this.logger.error(message);
      return { success: false, message };
    }
  }

  /**
   * Sincroniza taxonomías de todos los países
   */
  async syncAllCountries(): Promise<{
    success: boolean;
    message: string;
    results: any[];
  }> {
    this.logger.log("Iniciando sincronización de todos los países...");

    const results = [];

    try {
      // Sincronizar EU
      const euResult = await this.taxonomyLoaderService.loadEUTaxonomy();
      results.push({ country: "EU", ...euResult });

      // Sincronizar LATAM
      const latamResult =
        await this.latamTaxonomyService.loadAllLatamTaxonomies();
      results.push({ country: "LATAM", ...latamResult });

      const allSuccess = results.every((r) => r.success);
      const message = allSuccess
        ? "Todos los países sincronizados exitosamente"
        : "Algunos países tuvieron errores";

      return { success: allSuccess, message, results };
    } catch (error: any) {
      const message = `Error en sincronización general: ${error.message}`;
      this.logger.error(message);
      return { success: false, message, results };
    }
  }
}
