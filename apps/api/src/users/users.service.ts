import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { User } from "@cosmo/database";
import { OrganizationTaxonomyService } from "../taxonomy/organization-taxonomy.service";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private organizationTaxonomyService: OrganizationTaxonomyService
  ) {}

  async findOneById(id: string): Promise<any> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ["organization"],
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async getUserProfile(id: string): Promise<any> {
    const user = await this.findOneById(id);

    // Obtener las actividades económicas de la organización en lugar del usuario
    let taxonomyActivities = [];

    if (user.organization?.id) {
      try {
        const orgTaxonomies =
          await this.organizationTaxonomyService.getOrganizationTaxonomies(
            user.organization.id
          );

        // Procesar las actividades económicas de la organización
        taxonomyActivities = orgTaxonomies
          .filter((taxonomy: any) => taxonomy.isActive)
          .flatMap(
            (taxonomy: any) =>
              taxonomy.activities?.map((activity: any) => {
                // Determinar qué códigos usar según el país
                const isEU = activity.country === "EU";
                const codes = isEU ? activity.naceCodes : activity.ciiuCodes;
                const codesLabel = isEU ? "NACE" : "CIIU";

                return {
                  name:
                    activity.name +
                    (Array.isArray(codes) && codes.length > 0
                      ? `: ${codes.join(", ")}`
                      : ""),
                  sectorName: activity.sectorName || "",
                  naceCodes: isEU
                    ? Array.isArray(activity.naceCodes)
                      ? activity.naceCodes
                      : []
                    : [],
                  ciiuCodes: !isEU
                    ? Array.isArray(activity.ciiuCodes)
                      ? activity.ciiuCodes
                      : []
                    : [],
                  sectorId: activity.sectorId,
                  id: activity.id,
                  country: activity.country,
                  // Datos simulados para mantener la estructura existente del dashboard
                  opEx: "$0",
                  capEx: "$0",
                  turnover: "$0",
                  criteria: [
                    {
                      label: `Taxonomía ${isEU ? "EU" : activity.country}`,
                      color: "bg-eco-green/20 border-eco-green text-eco-green",
                    },
                  ],
                  minimumSafeguards: ["OECD"],
                  article: "SFDR: Article 8",
                };
              }) || []
          );
      } catch (error) {
        console.error(
          `Error obteniendo taxonomías de organización para usuario ${id}:`,
          error
        );
      }
    }

    console.log(
      `Usuario ${id}: Actividades de taxonomía encontradas: ${taxonomyActivities.length}`
    );

    return {
      ...user,
      taxonomyActivities,
    };
  }

  async deleteAccount(id: string): Promise<any> {
    // Verificar que el usuario existe
    const user = await this.usersRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    try {
      // Eliminar el usuario (esto eliminará automáticamente los datos relacionados si hay foreign keys con cascade)
      await this.usersRepository.remove(user);

      return {
        success: true,
        message: "Cuenta eliminada exitosamente",
        deletedUserId: id,
      };
    } catch (error) {
      console.error(`Error al eliminar cuenta del usuario ${id}:`, error);
      throw new Error(
        "Error al eliminar la cuenta. Por favor intenta nuevamente."
      );
    }
  }

  async saveQuickBooksTokens(
    userId: string,
    tokenData: {
      accessToken: string;
      refreshToken: string;
      companyId: string;
      expiresIn: number;
      tokenType: string;
    }
  ): Promise<void> {
    await this.usersRepository.update(userId, {
      quickbooksAccessToken: tokenData.accessToken,
      quickbooksRefreshToken: tokenData.refreshToken,
      quickbooksCompanyId: tokenData.companyId,
    });
  }

  // Aquí añadiríamos más métodos como:
  // - update para actualizar el perfil
  // - findAll para admin
  // - remove para eliminar usuarios
}
