import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsUrl,
  IsBoolean,
  IsNumber,
  ValidateNested,
  ArrayMaxSize,
  ValidateIf,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  ArrayMinSize,
} from "class-validator";
import { Type } from "class-transformer";
import {
  RegistrationType,
  SustainabilityLevel,
  InvestmentType,
} from "@cosmo/api/common/enums";
import { CompanyType } from "@cosmo/shared";

// Decorador personalizado para validar el tipo de registro
export function ValidateRegistrationType(
  validationOptions?: ValidationOptions
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "validateRegistrationType",
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const obj = args.object as RegisterDto;

          const nameValid =
            obj.firstName?.length >= 2 && obj.lastName?.length >= 2;
          const countriesValid = obj.operatingCountries?.length >= 1;

          switch (obj.registrationType) {
            case RegistrationType.COMPANY:
              return nameValid && countriesValid && !!obj.organizationName;

            case RegistrationType.BANK:
              return (
                nameValid &&
                countriesValid &&
                !!obj.organizationName &&
                !!obj.authorizedRepresentative &&
                !!obj.bankDetails?.representativePosition
              );

            case RegistrationType.INVESTMENT:
              return (
                nameValid &&
                countriesValid &&
                !!obj.organizationName &&
                !!obj.authorizedRepresentative &&
                !!obj.investmentDetails?.investmentType
              );

            default:
              return false;
          }
        },
        defaultMessage(args: ValidationArguments) {
          const obj = args.object as RegisterDto;

          if (!obj.firstName || obj.firstName.length < 2)
            return "El nombre debe tener al menos 2 caracteres";

          if (!obj.lastName || obj.lastName.length < 2)
            return "El apellido debe tener al menos 2 caracteres";

          if (!obj.operatingCountries || obj.operatingCountries.length < 1)
            return "Debe especificar al menos un país de operación";

          switch (obj.registrationType) {
            case RegistrationType.COMPANY:
              return !obj.organizationName
                ? "El nombre de la empresa es requerido"
                : "Falta información para registro de empresa";

            case RegistrationType.BANK:
              if (!obj.organizationName)
                return "El nombre del banco es requerido";
              if (!obj.authorizedRepresentative)
                return "El representante autorizado es requerido";
              if (!obj.bankDetails?.representativePosition)
                return "El cargo del representante es requerido";
              return "Faltan detalles bancarios";

            case RegistrationType.INVESTMENT:
              if (!obj.organizationName)
                return "El nombre del fondo es requerido";
              if (!obj.authorizedRepresentative)
                return "El representante autorizado es requerido";
              if (!obj.investmentDetails?.investmentType)
                return "El tipo de inversión es requerido";
              return "Faltan detalles de inversión";

            default:
              return "Tipo de registro no válido";
          }
        },
      },
    });
  };
}

export class BankRegistrationDto {
  @IsNotEmpty({ message: "El cargo del representante es requerido" })
  @IsString({ message: "El cargo debe ser texto" })
  representativePosition!: string;

  @IsArray({
    message: "Los tipos de productos estructurados deben ser un array",
  })
  @IsString({ each: true, message: "Cada producto debe ser texto" })
  structuredProducts!: string[];

  @IsOptional()
  @IsString({ message: "La licencia o registro regulatorio debe ser texto" })
  regulatoryLicense?: string;
}

export class InvestmentRegistrationDto {
  @IsNotEmpty({ message: "El tipo de inversión es requerido" })
  @IsEnum(InvestmentType, {
    message: 'El tipo debe ser "Sostenible" o "Transición"',
  })
  investmentType!: InvestmentType;

  @IsOptional()
  @IsString({ message: "La ruta de registro de entidad legal debe ser texto" })
  legalEntityRegistration?: string;

  @IsOptional()
  @IsString({
    message:
      "La ruta de identificación del beneficiario final (UBO) debe ser texto",
  })
  ultimateBeneficiaryOwner?: string;

  @IsOptional()
  @IsString({ message: "La ruta de certificación ESG debe ser texto" })
  esgCertificationPath?: string;
}

export class EconomicActivityDto {
  @IsNumber({}, { message: "El ID de la actividad debe ser un número" })
  id!: number;

  @IsString({
    message: "El nombre de la actividad debe ser una cadena de texto",
  })
  name!: string;

  @IsOptional()
  @IsArray({ message: "Los códigos NACE deben ser un array" })
  naceCodes?: string[];

  @IsNumber({}, { message: "El ID del sector debe ser un número" })
  sectorId!: number;

  @IsOptional()
  @IsString({ message: "El nombre del sector debe ser una cadena de texto" })
  sectorName?: string;
}

export class RegisterDto {
  // Campos básicos del usuario
  @IsEmail({}, { message: "El email debe ser válido" })
  @IsNotEmpty({ message: "El email es requerido" })
  email!: string;

  @IsNotEmpty({ message: "La contraseña es requerida" })
  @MinLength(8, { message: "La contraseña debe tener al menos 8 caracteres" })
  password!: string;

  @IsNotEmpty({ message: "El nombre es requerido" })
  @IsString({ message: "El nombre debe ser una cadena de texto" })
  @MinLength(2, { message: "El nombre debe tener al menos 2 caracteres" })
  firstName!: string;

  @IsNotEmpty({ message: "El apellido es requerido" })
  @IsString({ message: "El apellido debe ser una cadena de texto" })
  @MinLength(2, { message: "El apellido debe tener al menos 2 caracteres" })
  lastName!: string;

  @IsNotEmpty({ message: "El tipo de registro es requerido" })
  @IsEnum(RegistrationType, {
    message: "El tipo de registro debe ser: company, bank o investment",
  })
  @ValidateRegistrationType()
  registrationType!: RegistrationType;

  // Campos básicos de la organización
  @IsNotEmpty({ message: "El nombre de la organización es requerido" })
  @IsString({
    message: "El nombre de la organización debe ser una cadena de texto",
  })
  @MinLength(2, {
    message: "El nombre de la organización debe tener al menos 2 caracteres",
  })
  organizationName!: string;

  @IsArray({ message: "Los países de operación deben ser un array" })
  @ArrayMinSize(1, { message: "Debe tener al menos un país de operación" })
  @IsString({ each: true, message: "Cada país debe ser texto" })
  operatingCountries!: string[];

  // Campo común para Bank e Investment
  @ValidateIf(
    (o) =>
      o.registrationType === RegistrationType.BANK ||
      o.registrationType === RegistrationType.INVESTMENT
  )
  @IsNotEmpty({ message: "El nombre del representante es requerido" })
  @IsString({ message: "El nombre del representante debe ser texto" })
  authorizedRepresentative?: string;

  // Detalles específicos por tipo
  @ValidateIf((o) => o.registrationType === RegistrationType.BANK)
  @ValidateNested()
  @Type(() => BankRegistrationDto)
  bankDetails?: BankRegistrationDto;

  @ValidateIf((o) => o.registrationType === RegistrationType.INVESTMENT)
  @ValidateNested()
  @Type(() => InvestmentRegistrationDto)
  investmentDetails?: InvestmentRegistrationDto;

  // Campos de taxonomía (se guardarán en OrganizationTaxonomy)
  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Los países de taxonomía deben ser un array" })
  @IsString({ each: true, message: "Cada país debe ser texto" })
  selectedTaxonomyCountries?: string[];

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  taxonomyDataByCountry?: {
    EU?: {
      sectorIds: number[];
      sectorNames: string[];
      activities: any[];
    };
    CO?: {
      sectorIds: number[];
      sectorNames: string[];
      activities: any[];
    };
    CR?: {
      sectorIds: number[];
      sectorNames: string[];
      activities: any[];
    };
    PA?: {
      sectorIds: number[];
      sectorNames: string[];
      activities: any[];
    };
  };

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Los IDs de sectores deben ser un array" })
  euTaxonomySectorIds?: number[];

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Los nombres de sectores deben ser un array" })
  euTaxonomySectorNames?: string[];

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Las actividades económicas deben ser un array" })
  @ValidateNested({ each: true })
  @Type(() => EconomicActivityDto)
  euTaxonomyActivities?: EconomicActivityDto[];

  // Campos de perfil (se guardarán en CompanyProfile después del registro)
  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "El nombre legal debe ser texto" })
  companyLegalName?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "El ID fiscal debe ser texto" })
  taxId?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "El tamaño de la empresa debe ser texto" })
  companySize?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsEnum(CompanyType, { message: "El tipo de empresa debe ser válido" })
  companyType?: CompanyType;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsUrl({}, { message: "El sitio web debe ser una URL válida" })
  website?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "La dirección debe ser texto" })
  address?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsEnum(SustainabilityLevel, {
    message: "El nivel de sostenibilidad debe ser válido",
  })
  sustainabilityLevel?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Los objetivos de sostenibilidad deben ser un array" })
  sustainabilityGoals?: string[];

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsArray({ message: "Las certificaciones deben ser un array" })
  certifications?: string[];

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "El rango de presupuesto debe ser texto" })
  sustainabilityBudgetRange?: string;

  @ValidateIf((o) => o.registrationType === RegistrationType.COMPANY)
  @IsOptional()
  @IsString({ message: "Las notas de sostenibilidad deben ser texto" })
  sustainabilityNotes?: string;

  @IsOptional()
  @IsBoolean({ message: "La aceptación de términos debe ser un booleano" })
  acceptTerms?: boolean;
}
