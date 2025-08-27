import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  OrganizationTaxonomy,
  TaxonomySource,
  TaxonomyActivityData,
  TaxonomySectorData,
  TaxonomyMetadata,
} from "@cosmo/database";
import { Organization } from "@cosmo/database";
import { GhgTaxonomySyncService } from "../ghg/services/ghg-taxonomy-sync.service";

@Injectable()
export class OrganizationTaxonomyService {
  private readonly logger = new Logger(OrganizationTaxonomyService.name);

  constructor(
    @InjectRepository(OrganizationTaxonomy)
    private organizationTaxonomyRepository: Repository<OrganizationTaxonomy>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    private readonly ghgTaxonomySyncService: GhgTaxonomySyncService
  ) {}

  /**
   * Crear o actualizar taxonomías para una organización
   */
  async createOrUpdateTaxonomies(
    organizationId: string,
    taxonomyData: {
      selectedCountries: string[];
      sectorIds: number[];
      sectorNames: string[];
      activities: TaxonomyActivityData[];
    }
  ): Promise<OrganizationTaxonomy[]> {
    try {
      const { selectedCountries, sectorIds, sectorNames, activities } =
        taxonomyData;

      // Eliminar taxonomías existentes para esta organización
      await this.organizationTaxonomyRepository.delete({
        organizationId,
      });

      const taxonomies: OrganizationTaxonomy[] = [];

      // ✅ SOLUCIÓN: Crear taxonomías específicas por país
      // Distribuir sectores y actividades entre países de manera inteligente

      for (let i = 0; i < selectedCountries.length; i++) {
        const country = selectedCountries[i];

        // Calcular índices para este país
        const sectorsPerCountry = Math.ceil(
          sectorIds.length / selectedCountries.length
        );
        const activitiesPerCountry = Math.ceil(
          activities.length / selectedCountries.length
        );

        const sectorStartIndex = i * sectorsPerCountry;
        const sectorEndIndex = Math.min(
          sectorStartIndex + sectorsPerCountry,
          sectorIds.length
        );
        const activityStartIndex = i * activitiesPerCountry;
        const activityEndIndex = Math.min(
          activityStartIndex + activitiesPerCountry,
          activities.length
        );

        // Obtener sectores y actividades para este país
        const countrySectorIds = sectorIds.slice(
          sectorStartIndex,
          sectorEndIndex
        );
        const countrySectorNames = sectorNames.slice(
          sectorStartIndex,
          sectorEndIndex
        );
        const countryActivities = activities.slice(
          activityStartIndex,
          activityEndIndex
        );

        // Crear sectores específicos para este país
        const countrySectors = countrySectorIds.map((id, index) => ({
          id,
          name: countrySectorNames[index] || `Sector ${id}`,
          originalName: countrySectorNames[index] || `Sector ${id}`,
          country: country,
          source: this.mapCountryToSource(country),
          version: "1.0",
          lastUpdated: new Date(),
          isActive: true,
        }));

        // Crear actividades específicas para este país
        const countryActivitiesWithCountry = countryActivities.map(
          (activity) => ({
            ...activity,
            country: country,
            source: this.mapCountryToSource(country),
          })
        );

        // Solo crear taxonomía si hay sectores o actividades para este país
        if (
          countrySectors.length > 0 ||
          countryActivitiesWithCountry.length > 0
        ) {
          const taxonomy = new OrganizationTaxonomy();
          taxonomy.organizationId = organizationId;
          taxonomy.source = this.mapCountryToSource(country);
          taxonomy.country = country;
          taxonomy.sectors = countrySectors;
          taxonomy.activities = countryActivitiesWithCountry;
          taxonomy.isActive = true;

          // Crear metadatos específicos para este país
          taxonomy.metadata = {
            totalSectors: countrySectors.length,
            totalActivities: countryActivitiesWithCountry.length,
            countries: [country],
            lastSync: new Date(),
            version: "1.0",
          };

          taxonomies.push(taxonomy);
        } else {
          this.logger.log(
            `⚠️ No se creó taxonomía para país ${country} - no hay sectores ni actividades`
          );
        }
      }

      // Solo guardar si hay taxonomías para guardar
      if (taxonomies.length === 0) {
        this.logger.log(
          `⚠️ No hay taxonomías para guardar para organización ${organizationId}`
        );
        return [];
      }

      // Guardar todas las taxonomías
      const savedTaxonomies =
        await this.organizationTaxonomyRepository.save(taxonomies);

      this.logger.log(
        `Taxonomías creadas para organización ${organizationId}: ${savedTaxonomies.length} países`
      );

      // Sincronizar automáticamente con datos GHG
      try {
        const syncResult =
          await this.ghgTaxonomySyncService.syncOrganizationTaxonomies(
            organizationId
          );
        if (syncResult.success) {
          this.logger.log(
            `Sincronización GHG automática completada: ${syncResult.syncedCount} actividades`
          );
        } else {
          this.logger.warn(
            `Sincronización GHG automática falló: ${syncResult.message}`
          );
        }
      } catch (syncError: any) {
        this.logger.error(
          `Error en sincronización GHG automática: ${syncError.message}`
        );
        // No fallar la operación principal por error en sincronización
      }

      return savedTaxonomies;
    } catch (error: any) {
      this.logger.error(
        `Error al crear taxonomías para organización ${organizationId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Crear o actualizar taxonomías desde datos organizados por país
   */
  async createOrUpdateTaxonomiesFromCountryData(
    organizationId: string,
    selectedCountries: string[],
    taxonomyDataByCountry: {
      EU?: { sectorIds: number[]; sectorNames: string[]; activities: any[] };
      CO?: { sectorIds: number[]; sectorNames: string[]; activities: any[] };
      CR?: { sectorIds: number[]; sectorNames: string[]; activities: any[] };
      PA?: { sectorIds: number[]; sectorNames: string[]; activities: any[] };
    }
  ): Promise<OrganizationTaxonomy[]> {
    try {
      this.logger.log(
        `Creando taxonomías desde datos por país para organización ${organizationId}`
      );

      // Eliminar taxonomías existentes para esta organización
      await this.organizationTaxonomyRepository.delete({
        organizationId,
      });

      const taxonomies: OrganizationTaxonomy[] = [];

      // Crear taxonomías para cada país seleccionado
      for (const country of selectedCountries) {
        const countryData =
          taxonomyDataByCountry[country as keyof typeof taxonomyDataByCountry];

        if (!countryData) {
          this.logger.warn(`No hay datos de taxonomía para país ${country}`);
          continue;
        }

        const { sectorIds, sectorNames, activities } = countryData;

        // Solo crear taxonomía si hay sectores o actividades para este país
        if (sectorIds.length > 0 || activities.length > 0) {
          // Crear sectores específicos para este país
          const countrySectors = sectorIds.map((id, index) => ({
            id,
            name: sectorNames[index] || `Sector ${id}`,
            originalName: sectorNames[index] || `Sector ${id}`,
            country: country,
            source: this.mapCountryToSource(country),
            version: "1.0",
            lastUpdated: new Date(),
            isActive: true,
          }));

          // Crear actividades específicas para este país
          const countryActivitiesWithCountry = activities.map((activity) => ({
            ...activity,
            country: country,
            source: this.mapCountryToSource(country),
          }));

          const taxonomy = new OrganizationTaxonomy();
          taxonomy.organizationId = organizationId;
          taxonomy.source = this.mapCountryToSource(country);
          taxonomy.country = country;
          taxonomy.sectors = countrySectors;
          taxonomy.activities = countryActivitiesWithCountry;
          taxonomy.isActive = true;

          // Crear metadatos específicos para este país
          taxonomy.metadata = {
            totalSectors: countrySectors.length,
            totalActivities: countryActivitiesWithCountry.length,
            countries: [country],
            lastSync: new Date(),
            version: "1.0",
          };

          taxonomies.push(taxonomy);
          this.logger.log(
            `✅ Taxonomía creada para país ${country}: ${countrySectors.length} sectores, ${countryActivitiesWithCountry.length} actividades`
          );
        } else {
          this.logger.log(
            `⚠️ No se creó taxonomía para país ${country} - no hay sectores ni actividades`
          );
        }
      }

      // Solo guardar si hay taxonomías para guardar
      if (taxonomies.length === 0) {
        this.logger.log(
          `⚠️ No hay taxonomías para guardar para organización ${organizationId}`
        );
        return [];
      }

      // Guardar todas las taxonomías
      const savedTaxonomies =
        await this.organizationTaxonomyRepository.save(taxonomies);

      this.logger.log(
        `✅ Taxonomías creadas para organización ${organizationId}: ${savedTaxonomies.length} países`
      );

      return savedTaxonomies;
    } catch (error: any) {
      this.logger.error(
        `Error al crear taxonomías desde datos por país para organización ${organizationId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtener taxonomías de una organización
   */
  async getOrganizationTaxonomies(
    organizationId: string
  ): Promise<OrganizationTaxonomy[]> {
    try {
      return await this.organizationTaxonomyRepository.find({
        where: { organizationId, isActive: true },
        order: { createdAt: "DESC" },
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener taxonomías para organización ${organizationId}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Mapear código de país a TaxonomySource
   */
  private mapCountryToSource(country: string): TaxonomySource {
    switch (country.toUpperCase()) {
      case "EU":
        return TaxonomySource.EU;
      case "CO":
        return TaxonomySource.CO;
      case "CR":
        return TaxonomySource.CR;
      case "PA":
        return TaxonomySource.PA;
      default:
        return TaxonomySource.CUSTOM;
    }
  }

  /**
   * Desactivar taxonomías de una organización
   */
  async deactivateTaxonomies(organizationId: string): Promise<void> {
    try {
      await this.organizationTaxonomyRepository.update(
        { organizationId },
        { isActive: false }
      );

      this.logger.log(
        `Taxonomías desactivadas para organización ${organizationId}`
      );
    } catch (error: any) {
      this.logger.error(
        `Error al desactivar taxonomías para organización ${organizationId}: ${error.message}`
      );
      throw error;
    }
  }
}
