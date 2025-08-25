import {
  Controller,
  Get,
  Query,
  Post,
  Put,
  Logger,
  Param,
  Request,
  UseGuards,
  Body,
} from "@nestjs/common";
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiParam,
} from "@nestjs/swagger";
import { TaxonomyService } from "./taxonomy.service";
import { TaxonomySyncService } from "./taxonomy-sync.service";
import { LatamTaxonomyService } from "./services/latam-taxonomy.service";
import { OrganizationTaxonomyService } from "./organization-taxonomy.service";
import { Public } from "../auth/decorators/public.decorator";
import { AdminOnly } from "../auth/decorators/admin-only.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
} from "@cosmo/database";

@ApiTags("taxonomia")
@Controller("taxonomy")
export class TaxonomyController {
  private readonly logger = new Logger(TaxonomyController.name);

  constructor(
    private readonly taxonomyService: TaxonomyService,
    private readonly taxonomySyncService: TaxonomySyncService,
    private readonly latamTaxonomyService: LatamTaxonomyService,
    private readonly organizationTaxonomyService: OrganizationTaxonomyService
  ) {}

  // Endpoints legacy para mantener compatibilidad
  @Public()
  @Get("sectors")
  @ApiOperation({
    summary: "Obtener todos los sectores de taxonomía (EU por defecto)",
  })
  @ApiQuery({
    name: "country",
    required: false,
    description: "Código de país (EU, CO, CR, PA)",
    example: "EU",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de sectores de taxonomía",
    type: TaxonomySector,
    isArray: true,
  })
  async getSectors(
    @Query("country") country: string = "EU"
  ): Promise<TaxonomySector[]> {
    return this.taxonomyService.getSectorsByCountry(country);
  }

  // Nuevo endpoint específico por país
  @Public()
  @Get("countries/:country/sectors")
  @ApiOperation({
    summary: "Obtener sectores por país específico",
  })
  @ApiParam({
    name: "country",
    description: "Código de país (EU, CO, CR, PA)",
    example: "CO",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de sectores de taxonomía del país",
    type: TaxonomySector,
    isArray: true,
  })
  async getSectorsByCountryParam(
    @Param("country") country: string
  ): Promise<TaxonomySector[]> {
    return this.taxonomyService.getSectorsByCountry(country);
  }

  @Public()
  @Get("activities/all")
  @ApiOperation({
    summary: "Obtener todas las actividades de taxonomía (EU por defecto)",
  })
  @ApiQuery({
    name: "country",
    required: false,
    description: "Código de país (EU, CO, CR, PA)",
    example: "EU",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de todas las actividades de taxonomía",
    type: TaxonomyActivity,
    isArray: true,
  })
  async getAllActivities(
    @Query("country") country: string = "EU"
  ): Promise<TaxonomyActivity[]> {
    return this.taxonomyService.getActivitiesByCountryAndSector(country);
  }

  // Nuevos endpoints multi-país
  @Public()
  @Get("countries/:country/sectors")
  @ApiOperation({ summary: "Obtener sectores por país" })
  @ApiParam({
    name: "country",
    description: "Código del país (EU, CR, CO, PA)",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de sectores del país especificado",
    type: TaxonomySector,
    isArray: true,
  })
  async getSectorsByCountry(
    @Param("country") country: string
  ): Promise<TaxonomySector[]> {
    return this.taxonomyService.getSectorsByCountry(country);
  }

  @Public()
  @Get("countries/:country/activities")
  @ApiOperation({ summary: "Obtener actividades por país" })
  @ApiParam({
    name: "country",
    description: "Código del país (EU, CR, CO, PA)",
  })
  @ApiQuery({
    name: "sectorId",
    required: false,
    description: "ID del sector para filtrar",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de actividades del país especificado",
    type: TaxonomyActivity,
    isArray: true,
  })
  async getActivitiesByCountry(
    @Param("country") country: string,
    @Query("sectorId") sectorId?: number
  ): Promise<TaxonomyActivity[]> {
    return this.taxonomyService.getActivitiesByCountryAndSector(
      country,
      sectorId
    );
  }

  @Public()
  @Get("countries/:country/activities/search")
  @ApiOperation({
    summary: "Buscar actividades por texto en un país específico",
  })
  @ApiParam({
    name: "country",
    description: "Código del país (EU, CR, CO, PA)",
  })
  @ApiQuery({
    name: "query",
    required: true,
    description: "Término de búsqueda",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de actividades que coinciden con la búsqueda",
    type: TaxonomyActivity,
    isArray: true,
  })
  async searchActivitiesByCountry(
    @Param("country") country: string,
    @Query("query") query: string
  ): Promise<TaxonomyActivity[]> {
    return this.taxonomyService.searchActivitiesByText(query, country);
  }

  @Public()
  @Get("activities/search")
  @ApiOperation({ summary: "Buscar actividades por término (EU por defecto)" })
  @ApiQuery({
    name: "query",
    required: true,
    description: "Término de búsqueda",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de actividades que coinciden con la búsqueda",
    type: TaxonomyActivity,
    isArray: true,
  })
  async searchActivities(
    @Query("query") query: string
  ): Promise<TaxonomyActivity[]> {
    return this.taxonomyService.searchActivitiesByText(query, "EU");
  }

  // Endpoints de sincronización
  @AdminOnly()
  @Post("sync")
  @ApiOperation({
    summary: "Sincronizar datos de taxonomía desde la API externa (EU)",
    description:
      "Actualiza la base de datos local con los datos más recientes de la API de taxonomía EU. Solo administradores.",
  })
  @ApiResponse({
    status: 200,
    description: "Sincronización completada correctamente",
  })
  async syncTaxonomyData(): Promise<{ message: string }> {
    try {
      await this.taxonomySyncService.syncCountryTaxonomy("EU");
      return { message: "Datos de taxonomía EU sincronizados correctamente" };
    } catch (error: any) {
      this.logger.error(
        `Error en sincronización de taxonomía: ${error.message}`
      );
      throw error;
    }
  }

  @Public()
  @Post("sync/latam")
  @ApiOperation({
    summary: "Cargar taxonomías LATAM desde JSON",
    description:
      "Carga los datos de taxonomía para países LATAM (CO, CR, PA) desde archivos JSON.",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomías LATAM cargadas correctamente",
  })
  async syncLatamTaxonomies(): Promise<{
    message: string;
    countries: string[];
  }> {
    try {
      await this.latamTaxonomyService.loadAllLatamTaxonomies();
      const countries = this.latamTaxonomyService.getAvailableCountries();
      return {
        message: "Taxonomías LATAM cargadas correctamente",
        countries,
      };
    } catch (error: any) {
      this.logger.error(`Error cargando taxonomías LATAM: ${error.message}`);
      throw error;
    }
  }

  @AdminOnly()
  @Post("sync/:country")
  @ApiOperation({
    summary: "Sincronizar datos de taxonomía para un país específico",
    description:
      "Actualiza la base de datos local con los datos de taxonomía del país especificado. Solo administradores.",
  })
  @ApiParam({
    name: "country",
    description: "Código del país (EU, CR, CO, PA)",
  })
  @ApiResponse({
    status: 200,
    description: "Sincronización completada correctamente",
  })
  async syncCountryTaxonomy(
    @Param("country") country: string
  ): Promise<{ message: string }> {
    try {
      await this.taxonomySyncService.syncCountryTaxonomy(country);
      return {
        message: `Datos de taxonomía ${country} sincronizados correctamente`,
      };
    } catch (error: any) {
      this.logger.error(
        `Error en sincronización de taxonomía ${country}: ${error.message}`
      );
      throw error;
    }
  }

  @AdminOnly()
  @Post("sync/all")
  @ApiOperation({
    summary: "Sincronizar datos de taxonomía para todos los países",
    description:
      "Actualiza la base de datos local con los datos de taxonomía de todos los países soportados. Solo administradores.",
  })
  @ApiResponse({
    status: 200,
    description: "Sincronización completada correctamente",
  })
  async syncAllCountries(): Promise<{ message: string; results: any[] }> {
    try {
      const syncResult = await this.taxonomySyncService.syncAllCountries();
      return {
        message: syncResult.message,
        results: syncResult.results,
      };
    } catch (error: any) {
      this.logger.error(
        `Error en sincronización de todos los países: ${error.message}`
      );
      throw error;
    }
  }

  @AdminOnly()
  @Get("sync/logs/:country")
  @ApiOperation({ summary: "Obtener logs de sincronización por país" })
  @ApiParam({
    name: "country",
    description: "Código del país (EU, CR, CO, PA)",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    description: "Límite de resultados (default: 10)",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de logs de sincronización",
    type: TaxonomySyncLog,
    isArray: true,
  })
  async getSyncLogs(
    @Param("country") country: string,
    @Query("limit") limit?: number
  ): Promise<TaxonomySyncLog[]> {
    return this.taxonomyService.getSyncLogs(country, limit || 10);
  }

  @Public()
  @Get("countries")
  @ApiOperation({
    summary: "Obtener países disponibles con taxonomías",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de países disponibles",
  })
  async getAvailableCountries(): Promise<{
    countries: Array<{
      code: string;
      name: string;
      flag: string;
      description: string;
    }>;
  }> {
    const countries = [
      {
        code: "EU",
        name: "Unión Europea",
        flag: "🇪🇺",
        description: "Taxonomía de la Unión Europea",
      },
      {
        code: "CO",
        name: "Colombia",
        flag: "🇨🇴",
        description: "Taxonomía de Colombia",
      },
      {
        code: "CR",
        name: "Costa Rica",
        flag: "🇨🇷",
        description: "Taxonomía de Costa Rica",
      },
      {
        code: "PA",
        name: "Panamá",
        flag: "🇵🇦",
        description: "Taxonomía de Panamá",
      },
    ];

    return { countries };
  }

  @UseGuards(JwtAuthGuard)
  @Get("organization")
  @ApiOperation({
    summary: "Obtener taxonomías de la organización del usuario autenticado",
    description:
      "Retorna todas las taxonomías configuradas para la organización del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomías de la organización",
  })
  async getOrganizationTaxonomies(@Request() req: any): Promise<{
    organizationId: string;
    taxonomies: any[];
    summary: {
      totalCountries: number;
      totalSectors: number;
      totalActivities: number;
    };
  }> {
    try {
      const userId = req.user.id;

      // Obtener el usuario con su organización
      const user = await this.taxonomyService.getUserWithOrganization(userId);
      if (!user?.organization?.id) {
        throw new Error("Usuario no tiene organización asociada");
      }

      const organizationId = user.organization.id;
      const organizationTaxonomies =
        await this.organizationTaxonomyService.getOrganizationTaxonomies(
          organizationId
        );

      // Procesar las taxonomías para el frontend
      const processedTaxonomies = organizationTaxonomies.map((taxonomy) => ({
        id: taxonomy.id,
        source: taxonomy.source,
        country: taxonomy.country,
        sectors: taxonomy.sectors || [],
        activities: taxonomy.activities || [],
        alignmentPercentage: taxonomy.alignmentPercentage,
        metadata: taxonomy.metadata,
        isActive: taxonomy.isActive,
        createdAt: taxonomy.createdAt,
        updatedAt: taxonomy.updatedAt,
      }));

      // Calcular resumen
      const totalCountries = processedTaxonomies.length;
      const totalSectors = processedTaxonomies.reduce(
        (sum, tax) => sum + (tax.sectors?.length || 0),
        0
      );
      const totalActivities = processedTaxonomies.reduce(
        (sum, tax) => sum + (tax.activities?.length || 0),
        0
      );

      return {
        organizationId,
        taxonomies: processedTaxonomies,
        summary: {
          totalCountries,
          totalSectors,
          totalActivities,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `Error obteniendo taxonomías de organización: ${error.message}`
      );
      throw error;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Put("organization")
  @ApiOperation({
    summary: "Actualizar taxonomías de la organización del usuario autenticado",
    description:
      "Actualiza las taxonomías configuradas para la organización del usuario",
  })
  @ApiResponse({
    status: 200,
    description: "Taxonomías actualizadas correctamente",
  })
  async updateOrganizationTaxonomies(
    @Request() req: any,
    @Body() taxonomyData: {
      selectedCountries: string[];
      sectorIds: number[];
      sectorNames: string[];
      activities: any[];
    }
  ): Promise<{
    message: string;
    taxonomies: any[];
    summary: {
      totalCountries: number;
      totalSectors: number;
      totalActivities: number;
    };
  }> {
    try {
      const userId = req.user.id;

      // Obtener el usuario con su organización
      const user = await this.taxonomyService.getUserWithOrganization(userId);
      if (!user?.organization?.id) {
        throw new Error("Usuario no tiene organización asociada");
      }

      const organizationId = user.organization.id;

      // Actualizar taxonomías usando el servicio existente
      const updatedTaxonomies = await this.organizationTaxonomyService.createOrUpdateTaxonomies(
        organizationId,
        taxonomyData
      );

      // Procesar las taxonomías para el frontend
      const processedTaxonomies = updatedTaxonomies.map((taxonomy) => ({
        id: taxonomy.id,
        source: taxonomy.source,
        country: taxonomy.country,
        sectors: taxonomy.sectors || [],
        activities: taxonomy.activities || [],
        alignmentPercentage: taxonomy.alignmentPercentage,
        metadata: taxonomy.metadata,
        isActive: taxonomy.isActive,
        createdAt: taxonomy.createdAt,
        updatedAt: taxonomy.updatedAt,
      }));

      // Calcular resumen
      const totalCountries = processedTaxonomies.length;
      const totalSectors = processedTaxonomies.reduce(
        (sum, tax) => sum + (tax.sectors?.length || 0),
        0
      );
      const totalActivities = processedTaxonomies.reduce(
        (sum, tax) => sum + (tax.activities?.length || 0),
        0
      );

      return {
        message: "Taxonomías actualizadas correctamente",
        taxonomies: processedTaxonomies,
        summary: {
          totalCountries,
          totalSectors,
          totalActivities,
        },
      };
    } catch (error: any) {
      this.logger.error(
        `Error actualizando taxonomías de organización: ${error.message}`
      );
      throw error;
    }
  }
}
