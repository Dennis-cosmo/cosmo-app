import { Injectable, OnApplicationBootstrap, Logger } from "@nestjs/common";
import { TaxonomyLoaderService } from "./taxonomy/services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./taxonomy/services/latam-taxonomy.service";

@Injectable()
export class AppInitService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AppInitService.name);

  constructor(
    private readonly taxonomyLoaderService: TaxonomyLoaderService,
    private readonly latamTaxonomyService: LatamTaxonomyService
  ) {}

  async onApplicationBootstrap() {
    this.logger.log("🚀 Iniciando carga automática de taxonomías...");

    // Cargar taxonomía EU desde API externa
    try {
      this.logger.log("📊 Cargando taxonomía EU desde API externa...");
      const euResult = await this.taxonomyLoaderService.loadEUTaxonomy();
      if (euResult.success) {
        this.logger.log("✅ Taxonomía EU cargada exitosamente");
      } else {
        this.logger.warn("⚠️ Error cargando taxonomía EU:", euResult.message);
      }
    } catch (error) {
      this.logger.error("❌ Error cargando taxonomía EU:", error);
      // No fallar el inicio de la aplicación por esto
    }

    // Cargar taxonomías LATAM desde archivos JSON
    try {
      this.logger.log("🌎 Cargando taxonomías LATAM desde archivos JSON...");
      const latamResult =
        await this.latamTaxonomyService.loadAllLatamTaxonomies();
      if (latamResult.success) {
        this.logger.log("✅ Taxonomías LATAM cargadas exitosamente");
      } else {
        this.logger.warn(
          "⚠️ Error cargando taxonomías LATAM:",
          latamResult.message
        );
      }
    } catch (error) {
      this.logger.error("❌ Error cargando taxonomías LATAM:", error);
      // No fallar el inicio de la aplicación por esto
    }

    this.logger.log("🎯 Proceso de carga inicial de taxonomías completado");
    this.logger.log(
      "📚 Documentación disponible en: http://localhost:4000/api"
    );
  }
}
