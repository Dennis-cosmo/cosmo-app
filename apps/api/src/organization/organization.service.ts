import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Organization, OrganizationType, OrganizationStatus } from "@cosmo/database";
import { RegistrationType } from "../common";

@Injectable()
export class OrganizationService {
  private readonly logger = new Logger(OrganizationService.name);

  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>
  ) {}

  /**
   * Crear organización automáticamente durante el registro
   */
  async createOrganizationFromRegistration(
    userData: {
      organizationName: string;
      registrationType: RegistrationType;
      operatingCountries: string[];
      // Campos específicos por tipo de registro
      representativeName?: string;
      representativePosition?: string;
      // Campos específicos para bancos
      structuredProducts?: string[];
      regulatoryLicense?: string;
      // Campos específicos para inversiones
      investmentType?: string;
      legalEntityRegistration?: string;
      ultimateBeneficiaryOwner?: string;
      esgCertificationPath?: string;
    }
  ): Promise<Organization> {
    try {
      const organization = new Organization();
      
      // Mapear tipo de registro a tipo de organización
      organization.type = this.mapRegistrationTypeToOrganizationType(userData.registrationType);
      organization.status = OrganizationStatus.ACTIVE;
      
      // Datos básicos de registro
      organization.name = userData.organizationName;
      organization.operatingCountries = userData.operatingCountries;
      
      // Campos específicos por tipo de registro
      if (userData.registrationType === RegistrationType.BANK) {
        organization.representativeName = userData.representativeName;
        organization.representativePosition = userData.representativePosition;
        organization.structuredProducts = userData.structuredProducts;
        organization.regulatoryLicense = userData.regulatoryLicense;
      } else if (userData.registrationType === RegistrationType.INVESTMENT) {
        organization.representativeName = userData.representativeName;
        organization.investmentType = userData.investmentType;
        organization.legalEntityRegistration = userData.legalEntityRegistration;
        organization.ultimateBeneficiaryOwner = userData.ultimateBeneficiaryOwner;
        organization.esgCertificationPath = userData.esgCertificationPath;
      }

      // Metadatos
      organization.metadata = {
        createdFromRegistration: true,
        createdAt: new Date(),
      };

      const savedOrganization = await this.organizationRepository.save(organization);
      
      this.logger.log(
        `Organización creada: ${savedOrganization.id}`
      );

      return savedOrganization;
    } catch (error: any) {
      this.logger.error(
        `Error al crear organización: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Obtener organización por ID
   */
  async getOrganizationById(id: string): Promise<Organization | null> {
    try {
      return await this.organizationRepository.findOne({
        where: { id },
        relations: ["users"],
      });
    } catch (error: any) {
      this.logger.error(
        `Error al obtener organización ${id}: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Mapear RegistrationType a OrganizationType
   */
  private mapRegistrationTypeToOrganizationType(registrationType: RegistrationType): OrganizationType {
    switch (registrationType) {
      case RegistrationType.COMPANY:
        return OrganizationType.COMPANY;
      case RegistrationType.BANK:
        return OrganizationType.BANK;
      case RegistrationType.INVESTMENT:
        return OrganizationType.INVESTMENT;
      default:
        return OrganizationType.COMPANY;
    }
  }
} 