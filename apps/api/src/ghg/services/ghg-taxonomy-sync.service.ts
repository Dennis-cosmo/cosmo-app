import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository, InjectDataSource } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { GhgActivityData, DataInputMethod, DataQuality } from "@cosmo/database/entities/ghg-activity-data.entity";
import { OrganizationTaxonomy } from "@cosmo/database/entities/organization-taxonomy.entity";
import { EmissionScope, EmissionCategory, Unit } from "@cosmo/database/entities/ghg-emission-factor.entity";

@Injectable()
export class GhgTaxonomySyncService {
  private readonly logger = new Logger(GhgTaxonomySyncService.name);

  constructor(
    @InjectRepository(GhgActivityData)
    private readonly activityDataRepository: Repository<GhgActivityData>,
    @InjectDataSource()
    private readonly dataSource: DataSource
  ) {}

  /**
   * Sincroniza automáticamente las actividades de taxonomía con datos GHG
   * Se ejecuta cuando se actualizan las taxonomías de una organización
   */
  async syncOrganizationTaxonomies(organizationId: string): Promise<{
    success: boolean;
    syncedCount: number;
    message: string;
  }> {
    try {
      this.logger.log(`Sincronizando taxonomías para organización ${organizationId}`);

      // Obtener usuarios de la organización
      const users = await this.dataSource
        .getRepository("User")
        .find({
          where: { organizationId },
          select: ["id"],
        });

      if (users.length === 0) {
        return {
          success: false,
          syncedCount: 0,
          message: "No se encontraron usuarios en la organización",
        };
      }

      let totalSynced = 0;

      // Sincronizar para cada usuario
      for (const user of users) {
        const result = await this.syncTaxonomyActivitiesToGhgData(user.id, organizationId);
        if (result.success) {
          totalSynced += result.syncedCount;
        }
      }

      return {
        success: true,
        syncedCount: totalSynced,
        message: `Sincronizadas ${totalSynced} actividades para ${users.length} usuarios`,
      };
    } catch (error: any) {
      this.logger.error(`Error sincronizando taxonomías de organización: ${error.message}`);
      return {
        success: false,
        syncedCount: 0,
        message: `Error: ${error.message}`,
      };
    }
  }

  /**
   * Sincroniza actividades de taxonomía de organización con datos de actividad GHG
   */
  async syncTaxonomyActivitiesToGhgData(
    userId: string,
    organizationId: string
  ): Promise<{
    success: boolean;
    syncedCount: number;
    message: string;
  }> {
    try {
      // Obtener taxonomías de la organización
      const organizationTaxonomies = await this.dataSource
        .getRepository("OrganizationTaxonomy")
        .find({
          where: { organizationId, isActive: true },
        });

      if (organizationTaxonomies.length === 0) {
        return {
          success: false,
          syncedCount: 0,
          message: "No se encontraron taxonomías configuradas para la organización",
        };
      }

      let totalSynced = 0;

      // Procesar cada taxonomía
      for (const taxonomy of organizationTaxonomies) {
        if (!taxonomy.activities || !Array.isArray(taxonomy.activities)) {
          continue;
        }

        // Obtener período de reporte actual
        const currentYear = new Date().getFullYear();
        const reportingPeriodStart = new Date(currentYear, 0, 1);
        const reportingPeriodEnd = new Date(currentYear, 11, 31);

        // Verificar si ya existen datos GHG para este período y actividad
        const existingData = await this.activityDataRepository.find({
          where: {
            userId,
            reportingPeriodStart,
            reportingPeriodEnd,
          },
        });

        // Convertir actividades de taxonomía a datos GHG
        const ghgActivityData = taxonomy.activities.map((activity: any) => {
          // Verificar si ya existe un registro para esta actividad
          const existingActivity = existingData.find(existing => 
            existing.metadata?.originalActivityId === activity.id &&
            existing.metadata?.taxonomyId === taxonomy.id
          );

          if (existingActivity) {
            // Actualizar actividad existente
            existingActivity.name = `Actividad GHG - ${activity.name}`;
            existingActivity.description = `Datos de actividad GHG generados automáticamente desde taxonomía ${taxonomy.source}`;
            existingActivity.metadata = {
              ...existingActivity.metadata,
              originalActivityName: activity.name,
              sectorId: activity.sectorId,
              sectorName: activity.sectorName,
              naceCodes: activity.naceCodes || [],
              ciiuCodes: activity.ciiuCodes || [],
              lastUpdated: new Date(),
            };
            return existingActivity;
          } else {
            // Crear nueva actividad
            const ghgData = new GhgActivityData();
            
            // Mapear campos básicos
            ghgData.name = `Actividad GHG - ${activity.name}`;
            ghgData.description = `Datos de actividad GHG generados automáticamente desde taxonomía ${taxonomy.source}`;
            ghgData.reportingPeriodStart = reportingPeriodStart;
            ghgData.reportingPeriodEnd = reportingPeriodEnd;
            ghgData.userId = userId;
            
            // Mapear scope y categoría basado en el sector
            const scopeMapping = this.mapSectorToScope(activity.sectorId, activity.sectorName);
            ghgData.scope = scopeMapping.scope;
            ghgData.category = scopeMapping.category;
            
            // Valores por defecto para actividad
            ghgData.activityAmount = 0;
            ghgData.activityUnit = Unit.LITERS;
            ghgData.activityUnitDescription = "Unidad por defecto - actualizar según necesidad";
            
            // Información de ubicación
            ghgData.country = taxonomy.country || "EU";
            ghgData.facilityName = "Instalación principal";
            ghgData.facilityLocation = "Ubicación por definir";
            
            // Calidad de datos
            ghgData.inputMethod = DataInputMethod.MANUAL;
            ghgData.dataQuality = DataQuality.ESTIMATED;
            
            // Metadatos
            ghgData.metadata = {
              source: "taxonomy_sync",
              taxonomyId: taxonomy.id,
              taxonomySource: taxonomy.source,
              originalActivityId: activity.id,
              originalActivityName: activity.name,
              sectorId: activity.sectorId,
              sectorName: activity.sectorName,
              naceCodes: activity.naceCodes || [],
              ciiuCodes: activity.ciiuCodes || [],
              syncedAt: new Date(),
            };

            return ghgData;
          }
        });

        // Guardar datos GHG
        if (ghgActivityData.length > 0) {
          const savedData = await this.activityDataRepository.save(ghgActivityData);
          totalSynced += savedData.length;
          
          this.logger.log(
            `Sincronizadas ${savedData.length} actividades de taxonomía ${taxonomy.source} a datos GHG`
          );
        }
      }

      return {
        success: true,
        syncedCount: totalSynced,
        message: `Sincronizadas ${totalSynced} actividades de taxonomía a datos GHG`,
      };
    } catch (error: any) {
      this.logger.error(`Error sincronizando actividades de taxonomía: ${error.message}`);
      return {
        success: false,
        syncedCount: 0,
        message: `Error: ${error.message}`,
      };
    }
  }

  /**
   * Mapea sector de taxonomía a scope y categoría GHG
   */
  private mapSectorToScope(sectorId: number, sectorName?: string): {
    scope: EmissionScope;
    category: EmissionCategory;
  } {
    const sectorNameLower = (sectorName || "").toLowerCase();
    
    // Scope 1 - Emisiones directas
    if (sectorId === 4 || sectorNameLower.includes("energía") || sectorNameLower.includes("energy")) {
      return { scope: EmissionScope.SCOPE_1, category: EmissionCategory.STATIONARY_COMBUSTION };
    }
    
    if (sectorId === 6 || sectorNameLower.includes("transporte") || sectorNameLower.includes("transport")) {
      return { scope: EmissionScope.SCOPE_1, category: EmissionCategory.MOBILE_COMBUSTION };
    }
    
    // Scope 2 - Energía indirecta
    if (sectorNameLower.includes("electricidad") || sectorNameLower.includes("electricity")) {
      return { scope: EmissionScope.SCOPE_2, category: EmissionCategory.PURCHASED_ELECTRICITY };
    }
    
    // Scope 3 - Otras indirectas (por defecto)
    return { scope: EmissionScope.SCOPE_3, category: EmissionCategory.PURCHASED_GOODS_SERVICES };
  }

  /**
   * Obtiene actividades de taxonomía de la organización y las convierte a formato GHG
   */
  async getTaxonomyActivitiesAsGhgData(
    userId: string,
    organizationId: string
  ): Promise<any[]> {
    try {
      // Obtener taxonomías de la organización
      const organizationTaxonomies = await this.dataSource
        .getRepository("OrganizationTaxonomy")
        .find({
          where: { organizationId, isActive: true },
        });

      const allActivities: any[] = [];

      for (const taxonomy of organizationTaxonomies) {
        if (taxonomy.activities && Array.isArray(taxonomy.activities)) {
          const activities = taxonomy.activities.map((activity: any) => {
            const scopeMapping = this.mapSectorToScope(activity.sectorId, activity.sectorName);
            return {
              id: `taxonomy_${taxonomy.id}_${activity.id}`,
              name: activity.name,
              description: `Actividad de taxonomía ${taxonomy.source}`,
              scope: scopeMapping.scope,
              category: scopeMapping.category,
              sectorId: activity.sectorId,
              sectorName: activity.sectorName,
              country: taxonomy.country,
              source: taxonomy.source,
              naceCodes: activity.naceCodes || [],
              ciiuCodes: activity.ciiuCodes || [],
              isFromTaxonomy: true,
              taxonomyId: taxonomy.id,
              originalActivityId: activity.id,
            };
          });
          
          allActivities.push(...activities);
        }
      }

      return allActivities;
    } catch (error: any) {
      this.logger.error(`Error obteniendo actividades de taxonomía: ${error.message}`);
      return [];
    }
  }

  /**
   * Limpia datos GHG obsoletos que ya no están en las taxonomías
   */
  async cleanObsoleteGhgData(userId: string, organizationId: string): Promise<{
    success: boolean;
    cleanedCount: number;
    message: string;
  }> {
    try {
      // Obtener taxonomías actuales
      const organizationTaxonomies = await this.dataSource
        .getRepository("OrganizationTaxonomy")
        .find({
          where: { organizationId, isActive: true },
        });

      // Obtener todos los IDs de actividades de taxonomía actuales
      const currentActivityIds = new Set<string>();
      organizationTaxonomies.forEach(taxonomy => {
        if (taxonomy.activities && Array.isArray(taxonomy.activities)) {
          taxonomy.activities.forEach((activity: any) => {
            currentActivityIds.add(`${taxonomy.id}_${activity.id}`);
          });
        }
      });

      // Obtener datos GHG del usuario
      const userGhgData = await this.activityDataRepository.find({
        where: { userId },
      });

      // Identificar datos obsoletos
      const obsoleteData = userGhgData.filter(ghgData => {
        if (ghgData.metadata?.source === "taxonomy_sync") {
          const activityKey = `${ghgData.metadata.taxonomyId}_${ghgData.metadata.originalActivityId}`;
          return !currentActivityIds.has(activityKey);
        }
        return false;
      });

      // Eliminar datos obsoletos
      if (obsoleteData.length > 0) {
        await this.activityDataRepository.remove(obsoleteData);
        
        this.logger.log(`Eliminados ${obsoleteData.length} datos GHG obsoletos para usuario ${userId}`);
        
        return {
          success: true,
          cleanedCount: obsoleteData.length,
          message: `Eliminados ${obsoleteData.length} datos GHG obsoletos`,
        };
      }

      return {
        success: true,
        cleanedCount: 0,
        message: "No se encontraron datos obsoletos para eliminar",
      };
    } catch (error: any) {
      this.logger.error(`Error limpiando datos GHG obsoletos: ${error.message}`);
      return {
        success: false,
        cleanedCount: 0,
        message: `Error: ${error.message}`,
      };
    }
  }
} 