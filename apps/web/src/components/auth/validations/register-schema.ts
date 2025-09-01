import { z } from "zod";
import { RegistrationType, InvestmentType } from "../enums/registration-types";

// Función auxiliar para validar URLs
export const urlValidator = (value: string) => {
  if (!value) return true;

  // Si ya tiene protocolo, validar directamente
  if (value.match(/^https?:\/\//i)) {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }

  // Si empieza con www o es un dominio simple, agregar https://
  try {
    new URL(`https://${value}`);
    return true;
  } catch {
    return false;
  }
};

// Esquemas de validación para nested DTOs
export const bankDetailsSchema = z.object({
  organizationName: z.string().min(2, "El nombre del banco es requerido"),
  representativePosition: z
    .string()
    .min(2, "El cargo del representante es requerido"),
  structuredProducts: z
    .array(z.string())
    .min(1, "Debe seleccionar al menos un producto"),
  regulatoryLicense: z.string().optional(),
});

export const investmentDetailsSchema = z.object({
  organizationName: z.string().min(2, "El nombre del fondo es requerido"),
  investmentType: z.nativeEnum(InvestmentType, {
    required_error: "El tipo de inversión es requerido",
  }),
  legalEntityRegistration: z.string().optional(),
  ultimateBeneficiaryOwner: z.string().optional(),
  esgCertificationPath: z.string().optional(),
});

// Esquema principal de registro con validaciones condicionales
export const createRegisterSchema = (
  registrationType: RegistrationType | "",
  t: (key: string) => string
) => {
  // Esquema base común para todos los tipos (sin refinements)
  const baseFields = {
    // Campos básicos comunes
    email: z
      .string()
      .email(t("auth.register_form.validation_errors.email_required")),
    password: z
      .string()
      .min(8, t("auth.register_form.validation_errors.password_min_length")),
    confirmPassword: z.string(),
    firstName: z
      .string()
      .min(2, t("auth.register_form.validation_errors.first_name_required")),
    lastName: z
      .string()
      .min(2, t("auth.register_form.validation_errors.last_name_required")),

    // Tipo de registro
    registrationType: z.nativeEnum(RegistrationType, {
      required_error: t(
        "auth.register_form.validation_errors.registration_type_required"
      ),
    }),

    // CAMPOS COMUNES PARA TODOS LOS TIPOS
    operatingCountries: z
      .array(z.string())
      .min(
        1,
        t("auth.register_form.validation_errors.operating_countries_required")
      ),

    // Verificación
    acceptTerms: z
      .boolean()
      .refine(
        (val) => val === true,
        t("auth.register_form.validation_errors.accept_terms_required")
      ),
    acceptPrivacy: z
      .boolean()
      .refine(
        (val) => val === true,
        t("auth.register_form.validation_errors.accept_privacy_required")
      ),
  };

  // Esquemas específicos según el tipo de registro
  if (registrationType === RegistrationType.COMPANY) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z
          .string()
          .min(
            2,
            t("auth.register_form.validation_errors.company_name_required")
          ),
        companyLegalName: z.string().optional(),
        taxId: z.string().optional(),
        companySize: z.string().optional(),
        companyType: z.string().min(1, "El tipo de empresa es requerido"),
        website: z
          .string()
          .refine(
            urlValidator,
            t("auth.register_form.validation_errors.invalid_url")
          )
          .optional()
          .or(z.literal("")),

        // Taxonomía multi-país (opcional para empresas)
        selectedTaxonomyCountries: z.array(z.string()).optional(),
        taxonomyDataByCountry: z
          .object({
            EU: z
              .object({
                sectorIds: z.array(z.number()),
                sectorNames: z.array(z.string()),
                activities: z.array(z.any()),
              })
              .optional(),
            CO: z
              .object({
                sectorIds: z.array(z.number()),
                sectorNames: z.array(z.string()),
                activities: z.array(z.any()),
              })
              .optional(),
            CR: z
              .object({
                sectorIds: z.array(z.number()),
                sectorNames: z.array(z.string()),
                activities: z.array(z.any()),
              })
              .optional(),
            PA: z
              .object({
                sectorIds: z.array(z.number()),
                sectorNames: z.array(z.string()),
                activities: z.array(z.any()),
              })
              .optional(),
          })
          .optional(),

        // Información de sostenibilidad (opcional para empresas)
        sustainabilityLevel: z.string().optional(),
        sustainabilityGoals: z.array(z.string()).optional(),
        certifications: z.array(z.string()).optional(),
        sustainabilityBudgetRange: z.string().optional(),
        sustainabilityNotes: z.string().optional(),

        // Campo no aplicable para empresa (debe ser opcional)
        authorizedRepresentative: z.string().optional(),

        // NOTA: bankDetails e investmentDetails NO se incluyen para tipo COMPANY
        // Esto es clave para evitar validaciones de campos irrelevantes
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: t("auth.register_form.validation_errors.passwords_not_match"),
        path: ["confirmPassword"],
      });
  }

  if (registrationType === RegistrationType.BANK) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z
          .string()
          .min(2, t("auth.register_form.validation_errors.bank_name_required")),

        // Campo requerido para banco
        authorizedRepresentative: z
          .string()
          .min(
            2,
            t(
              "auth.register_form.validation_errors.authorized_representative_required"
            )
          ),

        // Detalles del banco (requeridos)
        bankDetails: z.object({
          representativePosition: z
            .string()
            .min(
              2,
              t(
                "auth.register_form.validation_errors.representative_position_required"
              )
            ),
          structuredProducts: z
            .array(z.string())
            .min(
              1,
              t(
                "auth.register_form.validation_errors.structured_products_required"
              )
            ),
          regulatoryLicense: z.string().optional(),
        }),

        // NOTA: Los siguientes campos NO se incluyen para tipo BANK
        // organizationName, companyLegalName, taxId, companySize, industry, website, address
        // euTaxonomySectorIds, euTaxonomySectorNames, euTaxonomyActivities
        // sustainabilityLevel, sustainabilityGoals, certifications, sustainabilityBudgetRange, sustainabilityNotes
        // investmentDetails
        // Esto es clave para evitar validaciones de campos irrelevantes
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: t("auth.register_form.validation_errors.passwords_not_match"),
        path: ["confirmPassword"],
      });
  }

  if (registrationType === RegistrationType.INVESTMENT) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z
          .string()
          .min(2, t("auth.register_form.validation_errors.fund_name_required")),

        // Campo requerido para inversión
        authorizedRepresentative: z
          .string()
          .min(
            2,
            t(
              "auth.register_form.validation_errors.authorized_representative_required"
            )
          ),

        // Detalles de inversión (requeridos)
        investmentDetails: z.object({
          investmentType: z.nativeEnum(InvestmentType, {
            required_error: t(
              "auth.register_form.validation_errors.investment_type_required"
            ),
          }),
          legalEntityRegistration: z.string().optional(),
          ultimateBeneficiaryOwner: z.string().optional(),
          esgCertificationPath: z.string().optional(),
        }),

        // NOTA: Los siguientes campos NO se incluyen para tipo INVESTMENT
        // organizationName, companyLegalName, taxId, companySize, industry, website, address
        // euTaxonomySectorIds, euTaxonomySectorNames, euTaxonomyActivities
        // sustainabilityLevel, sustainabilityGoals, certifications, sustainabilityBudgetRange, sustainabilityNotes
        // bankDetails
        // Esto es clave para evitar validaciones de campos irrelevantes
      })
      .refine((data) => data.password === data.confirmPassword, {
        message: t("auth.register_form.validation_errors.passwords_not_match"),
        path: ["confirmPassword"],
      });
  }

  // Si no hay tipo seleccionado, devolver solo el esquema base
  // con todos los campos opcionales para permitir que el usuario complete el formulario
  return z
    .object({
      ...baseFields,
      // Hacer todos los campos específicos opcionales
      organizationName: z.string().optional(),
      authorizedRepresentative: z.string().optional(),
      companyLegalName: z.string().optional(),
      taxId: z.string().optional(),
      companySize: z.string().optional(),
      industry: z.string().optional(),
      website: z.string().optional(),
      euTaxonomySectorIds: z.array(z.number()).optional(),
      euTaxonomySectorNames: z.array(z.string()).optional(),
      euTaxonomyActivities: z.array(z.any()).optional(),
      sustainabilityLevel: z.string().optional(),
      sustainabilityGoals: z.array(z.string()).optional(),
      certifications: z.array(z.string()).optional(),
      sustainabilityBudgetRange: z.string().optional(),
      sustainabilityNotes: z.string().optional(),
      bankDetails: z
        .object({
          representativePosition: z.string().optional(),
          structuredProducts: z.array(z.string()).optional(),
          regulatoryLicense: z.string().optional(),
        })
        .optional(),
      investmentDetails: z
        .object({
          investmentType: z.string().optional(),
          legalEntityRegistration: z.string().optional(),
          ultimateBeneficiaryOwner: z.string().optional(),
          esgCertificationPath: z.string().optional(),
        })
        .optional(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("auth.register_form.validation_errors.passwords_not_match"),
      path: ["confirmPassword"],
    });
};
