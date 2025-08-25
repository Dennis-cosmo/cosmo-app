import { Injectable, OnApplicationBootstrap, Logger } from "@nestjs/common";
import { TaxonomyLoaderService } from "./taxonomy/services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./taxonomy/services/latam-taxonomy.service";
import { TaxonomyUpdateCheckerService } from "./taxonomy/services/taxonomy-update-checker.service";

@Injectable()
export class AppInitService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AppInitService.name);

  constructor(
    private readonly taxonomyLoaderService: TaxonomyLoaderService,
    private readonly latamTaxonomyService: LatamTaxonomyService,
    private readonly taxonomyUpdateCheckerService: TaxonomyUpdateCheckerService
  ) {}

  async onApplicationBootstrap() {
    this.logger.log(
      "🚀 Iniciando verificación y carga automática de taxonomías..."
    );

    // Verificar si las taxonomías necesitan actualización
    try {
      this.logger.log("🔍 Verificando estado de taxonomías...");
      const updateCheck =
        await this.taxonomyUpdateCheckerService.checkForUpdates();

      if (updateCheck.needsUpdate) {
        this.logger.log(`🔄 Actualización necesaria: ${updateCheck.reason}`);

        // Cargar taxonomía EU si es necesario
        if (updateCheck.countriesToUpdate.includes("EU")) {
          try {
            this.logger.log("📊 Cargando taxonomía EU desde API externa...");
            const euResult = await this.taxonomyLoaderService.loadEUTaxonomy();
            if (euResult.success) {
              this.logger.log("✅ Taxonomía EU cargada exitosamente");
            } else {
              this.logger.warn(
                "⚠️ Error cargando taxonomía EU:",
                euResult.message
              );
            }
          } catch (error) {
            this.logger.error("❌ Error cargando taxonomía EU:", error);
          }
        }

        // Cargar taxonomías LATAM si es necesario
        const latamCountries = updateCheck.countriesToUpdate.filter((c) =>
          ["CO", "CR", "PA"].includes(c)
        );
        if (latamCountries.length > 0) {
          try {
            this.logger.log(
              "🌎 Cargando taxonomías LATAM desde archivos JSON..."
            );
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
          }
        }
      } else {
        this.logger.log("✅ Todas las taxonomías están actualizadas");
      }
    } catch (error) {
      this.logger.error("❌ Error verificando taxonomías:", error);

      // Fallback: cargar taxonomías básicas si la verificación falla
      this.logger.log("🔄 Cargando taxonomías básicas como fallback...");
      await this.loadBasicTaxonomies();
    }

    // Limpiar logs antiguos
    try {
      await this.taxonomyUpdateCheckerService.cleanOldLogs();
    } catch (error) {
      this.logger.warn("⚠️ Error limpiando logs antiguos:", error);
    }

    this.logger.log(
      "🎯 Proceso de verificación y carga de taxonomías completado"
    );
    const apiBaseUrl = process.env.NODE_ENV === 'production' 
      ? (process.env.NEXT_PUBLIC_API_URL || process.env.FRONTEND_URL || 'https://simplycosmo.com')
      : 'http://localhost:4000';
    this.logger.log(
      `📚 Documentación disponible en: ${apiBaseUrl}/api`
    );
  }

  /**
   * Método de fallback para cargar taxonomías básicas
   */
  private async loadBasicTaxonomies() {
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
    }
  }
}
