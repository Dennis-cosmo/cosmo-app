import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  TaxonomySector,
  TaxonomyActivity,
  TaxonomySyncLog,
  User,
} from "@cosmo/database";

@Injectable()
export class TaxonomyService {
  private readonly logger = new Logger(TaxonomyService.name);

  constructor(
    @InjectRepository(TaxonomySector)
    private sectorRepository: Repository<TaxonomySector>,
    @InjectRepository(TaxonomyActivity)
    private activityRepository: Repository<TaxonomyActivity>,
    @InjectRepository(TaxonomySyncLog)
    private syncLogRepository: Repository<TaxonomySyncLog>,
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  /**
   * Obtiene sectores por país
   */
  async getSectorsByCountry(country: string = "EU"): Promise<TaxonomySector[]> {
    try {
      return await this.sectorRepository.find({
        where: { country },
        order: { name: "ASC" },
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener sectores para ${country}: ${error.message}`
      );
      return [];
    }
  }

  /**
   * Obtiene actividades por país y sector
   */
  async getActivitiesByCountryAndSector(
    country: string = "EU",
    sectorId?: number
  ): Promise<TaxonomyActivity[]> {
    try {
      const where: any = { country };
      if (sectorId) {
        where.sectorId = sectorId;
      }

      return await this.activityRepository.find({
        where,
        relations: ["sector"],
        order: { name: "ASC" },
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener actividades para ${country}: ${error.message}`
      );
      return [];
    }
  }

  /**
   * Busca actividades por texto en múltiples países
   */
  async searchActivitiesByText(
    searchText: string,
    country: string = "EU"
  ): Promise<TaxonomyActivity[]> {
    try {
      const activities = await this.activityRepository
        .createQueryBuilder("activity")
        .leftJoinAndSelect("activity.sector", "sector")
        .where("activity.country = :country", { country })
        .andWhere(
          "(activity.name ILIKE :searchText OR activity.description ILIKE :searchText)",
          {
            searchText: `%${searchText}%`,
          }
        )
        .orderBy("activity.name", "ASC")
        .getMany();

      return activities;
    } catch (error: any) {
      this.logger.error(`Error al buscar actividades: ${error.message}`);
      return [];
    }
  }

  /**
   * Obtiene logs de sincronización por país
   */
  async getSyncLogs(
    country: string,
    limit: number = 10
  ): Promise<TaxonomySyncLog[]> {
    try {
      return await this.syncLogRepository.find({
        where: { country },
        order: { syncDate: "DESC" },
        take: limit,
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener logs de sincronización: ${error.message}`
      );
      return [];
    }
  }

  /**
   * Métodos legacy para mantener compatibilidad
   */
  async getSectors(): Promise<TaxonomySector[]> {
    return this.getSectorsByCountry("EU");
  }

  async getAllActivities(): Promise<TaxonomyActivity[]> {
    return this.getActivitiesByCountryAndSector("EU");
  }

  /**
   * Busca actividades por término
   */
  async searchActivities(query: string): Promise<TaxonomyActivity[]> {
    try {
      return await this.activityRepository
        .createQueryBuilder("activity")
        .innerJoinAndSelect("activity.sector", "sector")
        .where("activity.name ILIKE :query", { query: `%${query}%` })
        .orWhere("activity.naceCodes ILIKE :query", { query: `%${query}%` })
        .getMany();
    } catch (error: any) {
      this.logger.error(`Error al buscar actividades: ${error.message}`);
      return [];
    }
  }

  /**
   * Obtiene un usuario con su organización
   */
  async getUserWithOrganization(userId: string): Promise<User | null> {
    try {
      return await this.userRepository.findOne({
        where: { id: userId },
        relations: ['organization'],
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener usuario con organización: ${error.message}`
      );
      return null;
    }
  }
}
