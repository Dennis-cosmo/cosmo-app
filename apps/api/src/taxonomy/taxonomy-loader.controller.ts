import { Controller, Post, Get, Param, Logger } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags, ApiParam } from "@nestjs/swagger";
import { TaxonomyLoaderService } from "./services/taxonomy-loader.service";
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";
import { AdminOnly } from "../auth/decorators/admin-only.decorator";
import { TaxonomySyncLog } from "@cosmo/database";

@ApiTags("taxonomy-loader")
@Controller("taxonomy/load")
export class TaxonomyLoaderController {
  private readonly logger = new Logger(TaxonomyLoaderController.name);

  constructor(
    private readonly taxonomyLoaderService: TaxonomyLoaderService,
    private readonly latamTaxonomyService: LatamTaxonomyService
  ) {}

  @AdminOnly()
  @Post("eu")
  @ApiOperation({
    summary: "Cargar taxonomía EU desde API externa",
    description:
      "Carga sectores y actividades de la taxonomía europea desde la API oficial",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomía EU cargada exitosamente",
  })
  async loadEUTaxonomy(): Promise<{ success: boolean; message: string }> {
    this.logger.log("Iniciando carga manual de taxonomía EU");
    return await this.taxonomyLoaderService.loadEUTaxonomy();
  }

  @AdminOnly()
  @Post("latam")
  @ApiOperation({
    summary: "Cargar todas las taxonomías LATAM desde JSON",
    description:
      "Carga taxonomías de todos los países LATAM (CO, CR, PA) desde archivos JSON",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomías LATAM cargadas exitosamente",
  })
  async loadAllLatamTaxonomies(): Promise<{
    success: boolean;
    message: string;
  }> {
    this.logger.log("Iniciando carga manual de taxonomías LATAM");
    return await this.latamTaxonomyService.loadAllLatamTaxonomies();
  }

  @AdminOnly()
  @Post("latam/:country")
  @ApiOperation({
    summary: "Cargar taxonomía de un país LATAM específico",
    description: "Carga la taxonomía de un país LATAM específico desde JSON",
  })
  @ApiParam({
    name: "country",
    description: "Código de país (CO, CR, PA)",
    example: "CO",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomía del país cargada exitosamente",
  })
  async loadCountryTaxonomy(
    @Param("country") country: string
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`Iniciando carga manual de taxonomía para ${country}`);

    if (!["CO", "CR", "PA"].includes(country.toUpperCase())) {
      return {
        success: false,
        message: `País no soportado: ${country}. Países disponibles: CO, CR, PA`,
      };
    }

    return await this.latamTaxonomyService.loadCountryTaxonomy(
      country.toUpperCase()
    );
  }

  @AdminOnly()
  @Post("all")
  @ApiOperation({
    summary: "Cargar todas las taxonomías (EU + LATAM)",
    description:
      "Carga todas las taxonomías disponibles: EU desde API y LATAM desde JSON",
  })
  @ApiResponse({
    status: 200,
    description: "Todas las taxonomías cargadas",
  })
  async loadAllTaxonomies(): Promise<{
    success: boolean;
    message: string;
    details: any[];
  }> {
    this.logger.log("Iniciando carga completa de todas las taxonomías");

    const results = [];

    // Cargar EU
    const euResult = await this.taxonomyLoaderService.loadEUTaxonomy();
    results.push({ region: "EU", ...euResult });

    // Cargar LATAM
    const latamResult =
      await this.latamTaxonomyService.loadAllLatamTaxonomies();
    results.push({ region: "LATAM", ...latamResult });

    const allSuccess = results.every((r) => r.success);
    const successCount = results.filter((r) => r.success).length;

    return {
      success: allSuccess,
      message: `✅ Carga completa: ${successCount}/${results.length} regiones cargadas exitosamente`,
      details: results,
    };
  }

  @Get("status")
  @ApiOperation({
    summary: "Obtener estado de las cargas de taxonomía",
    description: "Muestra el historial de cargas de taxonomías",
  })
  @ApiResponse({
    status: 200,
    description: "Estado de las cargas",
    type: TaxonomySyncLog,
    isArray: true,
  })
  async getLoadStatus(): Promise<TaxonomySyncLog[]> {
    return await this.taxonomyLoaderService.getLoadStatus();
  }

  @AdminOnly()
  @Post("clear/:country")
  @ApiOperation({
    summary: "Limpiar taxonomía de un país",
    description: "Elimina todos los datos de taxonomía de un país específico",
  })
  @ApiParam({
    name: "country",
    description: "Código de país (EU, CO, CR, PA)",
    example: "CO",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomía eliminada exitosamente",
  })
  async clearCountryTaxonomy(
    @Param("country") country: string
  ): Promise<{ success: boolean; message: string }> {
    this.logger.log(`Limpiando taxonomía para ${country}`);
    return await this.taxonomyLoaderService.clearCountryTaxonomy(
      country.toUpperCase()
    );
  }
}
