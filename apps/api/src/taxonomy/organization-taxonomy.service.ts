import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { OrganizationTaxonomy, TaxonomySource, TaxonomyActivityData, TaxonomySectorData, TaxonomyMetadata } from "@cosmo/database";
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
      const { selectedCountries, sectorIds, sectorNames, activities } = taxonomyData;
      
      // Convertir sectorIds y sectorNames a la nueva estructura de sectores
      const sectors: TaxonomySectorData[] = sectorIds.map((id, index) => ({
        id,
        name: sectorNames[index] || `Sector ${id}`,
        originalName: sectorNames[index] || `Sector ${id}`,
        country: selectedCountries[0] || 'EU',
        source: this.mapCountryToSource(selectedCountries[0] || 'EU'),
        version: '1.0',
        lastUpdated: new Date(),
        isActive: true,
      }));
      
      // Eliminar taxonomías existentes para esta organización
      await this.organizationTaxonomyRepository.delete({
        organizationId,
      });

      const taxonomies: OrganizationTaxonomy[] = [];

      // Crear una taxonomía por cada país seleccionado
      for (const country of selectedCountries) {
        const taxonomy = new OrganizationTaxonomy();
        taxonomy.organizationId = organizationId;
        taxonomy.source = this.mapCountryToSource(country);
        taxonomy.country = country;
        taxonomy.sectors = sectors;
        taxonomy.activities = activities;
        taxonomy.isActive = true;

        // Crear metadatos
        taxonomy.metadata = {
          totalSectors: sectors.length,
          totalActivities: activities.length,
          countries: [country],
          lastSync: new Date(),
          version: "1.0",
        };

        taxonomies.push(taxonomy);
      }

      // Guardar todas las taxonomías
      const savedTaxonomies = await this.organizationTaxonomyRepository.save(taxonomies);
      
      this.logger.log(
        `Taxonomías creadas para organización ${organizationId}: ${savedTaxonomies.length} países`
      );

      // Sincronizar automáticamente con datos GHG
      try {
        const syncResult = await this.ghgTaxonomySyncService.syncOrganizationTaxonomies(organizationId);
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
   * Obtener taxonomías de una organización
   */
  async getOrganizationTaxonomies(organizationId: string): Promise<OrganizationTaxonomy[]> {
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