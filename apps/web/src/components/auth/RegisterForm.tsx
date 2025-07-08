"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import EUTaxonomySelector from "../ui/EUTaxonomySelector";
import { TaxonomyActivity } from "../../data/taxonomyData";
import { TermsModal } from "../modals/TermsModal";
import { PrivacyModal } from "../modals/PrivacyModal";
import { Button } from "../ui/Button";
import { useI18n } from "../../providers/I18nProvider";

// Enums para tipos de registro
enum RegistrationType {
  COMPANY = "company",
  BANK = "bank",
  INVESTMENT = "investment",
}

enum InvestmentType {
  SUSTAINABLE = "Sostenible",
  TRANSITION = "Transición",
}

// Función auxiliar para validar URLs
const urlValidator = (value: string) => {
  if (!value) return true;
  if (value.match(/^https?:\/\//i)) {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }
  try {
    new URL(`https://${value}`);
    return true;
  } catch {
    return false;
  }
};

// Esquemas de validación para nested DTOs
const bankDetailsSchema = z.object({
  organizationName: z.string().min(2, "El nombre del banco es requerido"),
  representativePosition: z
    .string()
    .min(2, "El cargo del representante es requerido"),
  structuredProducts: z
    .array(z.string())
    .min(1, "Debe seleccionar al menos un producto"),
  regulatoryLicense: z.string().optional(),
});

const investmentDetailsSchema = z.object({
  organizationName: z.string().min(2, "El nombre del fondo es requerido"),
  investmentType: z.nativeEnum(InvestmentType, {
    required_error: "El tipo de inversión es requerido",
  }),
  legalEntityRegistration: z.string().optional(),
  ultimateBeneficiaryOwner: z.string().optional(),
  esgCertificationPath: z.string().optional(),
});

// Esquema principal de registro con validaciones condicionales
const createRegisterSchema = (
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
        industry: z.string().optional(),
        website: z
          .string()
          .refine(
            urlValidator,
            t("auth.register_form.validation_errors.invalid_url")
          )
          .optional()
          .or(z.literal("")),
        address: z.string().optional(),

        // Taxonomía EU (opcional para empresas)
        euTaxonomySectorIds: z.array(z.number()).optional(),
        euTaxonomySectorNames: z.array(z.string()).optional(),
        euTaxonomyActivities: z
          .array(
            z.object({
              id: z.number(),
              name: z.string(),
              sectorId: z.number(),
              sectorName: z.string().optional(),
              naceCodes: z.array(z.string()).optional(),
            })
          )
          .max(3, "Solo puedes seleccionar hasta 3 actividades")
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
      address: z.string().optional(),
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

export default function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState(1);

  // Functions to get translated options (moved inside component to access t hook)
  const getCompanySizeOptions = () => [
    { value: "", label: t("auth.register_form.options.company_sizes.select") },
    {
      value: "1-10",
      label: t("auth.register_form.options.company_sizes.1-10"),
    },
    {
      value: "11-50",
      label: t("auth.register_form.options.company_sizes.11-50"),
    },
    {
      value: "51-200",
      label: t("auth.register_form.options.company_sizes.51-200"),
    },
    {
      value: "201-1000",
      label: t("auth.register_form.options.company_sizes.201-1000"),
    },
    {
      value: "1000+",
      label: t("auth.register_form.options.company_sizes.1000+"),
    },
  ];

  const getIndustryOptions = () => [
    { value: "", label: t("auth.register_form.options.industries.select") },
    {
      value: "technology",
      label: t("auth.register_form.options.industries.technology"),
    },
    {
      value: "manufacturing",
      label: t("auth.register_form.options.industries.manufacturing"),
    },
    {
      value: "retail",
      label: t("auth.register_form.options.industries.retail"),
    },
    {
      value: "finance",
      label: t("auth.register_form.options.industries.finance"),
    },
    {
      value: "healthcare",
      label: t("auth.register_form.options.industries.healthcare"),
    },
    {
      value: "education",
      label: t("auth.register_form.options.industries.education"),
    },
    {
      value: "energy",
      label: t("auth.register_form.options.industries.energy"),
    },
    {
      value: "transportation",
      label: t("auth.register_form.options.industries.transportation"),
    },
    {
      value: "agriculture",
      label: t("auth.register_form.options.industries.agriculture"),
    },
    {
      value: "construction",
      label: t("auth.register_form.options.industries.construction"),
    },
    {
      value: "consulting",
      label: t("auth.register_form.options.industries.consulting"),
    },
    { value: "other", label: t("auth.register_form.options.industries.other") },
  ];

  const getOperatingCountryOptions = () => [
    { value: "spain", label: t("auth.register_form.options.countries.spain") },
    {
      value: "france",
      label: t("auth.register_form.options.countries.france"),
    },
    {
      value: "germany",
      label: t("auth.register_form.options.countries.germany"),
    },
    { value: "italy", label: t("auth.register_form.options.countries.italy") },
    {
      value: "portugal",
      label: t("auth.register_form.options.countries.portugal"),
    },
    {
      value: "netherlands",
      label: t("auth.register_form.options.countries.netherlands"),
    },
    {
      value: "belgium",
      label: t("auth.register_form.options.countries.belgium"),
    },
    {
      value: "austria",
      label: t("auth.register_form.options.countries.austria"),
    },
    {
      value: "poland",
      label: t("auth.register_form.options.countries.poland"),
    },
    {
      value: "colombia",
      label: t("auth.register_form.options.countries.colombia"),
    },
    {
      value: "costa_rica",
      label: t("auth.register_form.options.countries.costa_rica"),
    },
    {
      value: "panama",
      label: t("auth.register_form.options.countries.panama"),
    },
    {
      value: "mexico",
      label: t("auth.register_form.options.countries.mexico"),
    },
    { value: "other", label: t("auth.register_form.options.countries.other") },
  ];

  const getStructuredProductsOptions = () => [
    {
      value: "green_bonds",
      label: t("auth.register_form.options.structured_products.green_bonds"),
    },
    {
      value: "sustainability_loans",
      label: t(
        "auth.register_form.options.structured_products.sustainability_loans"
      ),
    },
    {
      value: "esg_funds",
      label: t("auth.register_form.options.structured_products.esg_funds"),
    },
    {
      value: "carbon_credits",
      label: t("auth.register_form.options.structured_products.carbon_credits"),
    },
    {
      value: "impact_investments",
      label: t(
        "auth.register_form.options.structured_products.impact_investments"
      ),
    },
    {
      value: "sustainable_derivatives",
      label: t(
        "auth.register_form.options.structured_products.sustainable_derivatives"
      ),
    },
  ];

  const getSustainabilityLevelOptions = () => [
    {
      value: "",
      label: t("auth.register_form.options.sustainability_levels.select"),
    },
    {
      value: "beginner",
      label: t("auth.register_form.options.sustainability_levels.beginner"),
    },
    {
      value: "intermediate",
      label: t("auth.register_form.options.sustainability_levels.intermediate"),
    },
    {
      value: "advanced",
      label: t("auth.register_form.options.sustainability_levels.advanced"),
    },
    {
      value: "leader",
      label: t("auth.register_form.options.sustainability_levels.leader"),
    },
  ];

  const getSustainabilityGoalsOptions = () => [
    {
      value: "carbon_reduction",
      label: t(
        "auth.register_form.options.sustainability_goals.carbon_reduction"
      ),
    },
    {
      value: "waste_reduction",
      label: t(
        "auth.register_form.options.sustainability_goals.waste_reduction"
      ),
    },
    {
      value: "renewable_energy",
      label: t(
        "auth.register_form.options.sustainability_goals.renewable_energy"
      ),
    },
    {
      value: "water_conservation",
      label: t(
        "auth.register_form.options.sustainability_goals.water_conservation"
      ),
    },
    {
      value: "sustainable_supply",
      label: t(
        "auth.register_form.options.sustainability_goals.sustainable_supply"
      ),
    },
    {
      value: "circular_economy",
      label: t(
        "auth.register_form.options.sustainability_goals.circular_economy"
      ),
    },
    {
      value: "esg_reporting",
      label: t("auth.register_form.options.sustainability_goals.esg_reporting"),
    },
    {
      value: "employee_wellbeing",
      label: t(
        "auth.register_form.options.sustainability_goals.employee_wellbeing"
      ),
    },
    {
      value: "community_impact",
      label: t(
        "auth.register_form.options.sustainability_goals.community_impact"
      ),
    },
  ];

  const getCertificationsOptions = () => [
    {
      value: "iso14001",
      label: t("auth.register_form.options.certifications.iso14001"),
    },
    {
      value: "bcorp",
      label: t("auth.register_form.options.certifications.bcorp"),
    },
    {
      value: "iso50001",
      label: t("auth.register_form.options.certifications.iso50001"),
    },
    {
      value: "ecolabel",
      label: t("auth.register_form.options.certifications.ecolabel"),
    },
    {
      value: "fairtrade",
      label: t("auth.register_form.options.certifications.fairtrade"),
    },
    {
      value: "leed",
      label: t("auth.register_form.options.certifications.leed"),
    },
    {
      value: "energy_star",
      label: t("auth.register_form.options.certifications.energy_star"),
    },
    {
      value: "greenguard",
      label: t("auth.register_form.options.certifications.greenguard"),
    },
    { value: "fsc", label: t("auth.register_form.options.certifications.fsc") },
  ];

  const getBudgetRangeOptions = () => [
    { value: "", label: t("auth.register_form.options.budget_ranges.select") },
    {
      value: "less_5000",
      label: t("auth.register_form.options.budget_ranges.less_5000"),
    },
    {
      value: "5000_20000",
      label: t("auth.register_form.options.budget_ranges.5000_20000"),
    },
    {
      value: "20000_50000",
      label: t("auth.register_form.options.budget_ranges.20000_50000"),
    },
    {
      value: "50000_100000",
      label: t("auth.register_form.options.budget_ranges.50000_100000"),
    },
    {
      value: "more_100000",
      label: t("auth.register_form.options.budget_ranges.more_100000"),
    },
  ];

  // Títulos y descripciones para cada tipo de registro
  const getRegistrationTypeInfo = () => ({
    [RegistrationType.COMPANY]: {
      title: t("auth.register_form.registration_types.company.title"),
      description: t(
        "auth.register_form.registration_types.company.description"
      ),
      icon: (
        <svg
          className="w-8 h-8 text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
    [RegistrationType.BANK]: {
      title: t("auth.register_form.registration_types.bank.title"),
      description: t("auth.register_form.registration_types.bank.description"),
      icon: (
        <svg
          className="w-8 h-8 text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M4 7l8-4 8 4M6 7v14M18 7v14"
          />
        </svg>
      ),
    },
    [RegistrationType.INVESTMENT]: {
      title: t("auth.register_form.registration_types.investment.title"),
      description: t(
        "auth.register_form.registration_types.investment.description"
      ),
      icon: (
        <svg
          className="w-8 h-8 text-emerald-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      ),
    },
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);

  // Estado para los datos del formulario (refactorizado según el nuevo DTO)
  const [formData, setFormData] = useState({
    // Campos básicos comunes
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    registrationType: "" as RegistrationType | "",
    organizationName: "",
    operatingCountries: [] as string[],

    // Campo común para Bank e Investment
    authorizedRepresentative: "",

    // Campos específicos para Company
    companyLegalName: "",
    taxId: "",
    companySize: "",
    industry: "",
    website: "",
    address: "",

    // Taxonomía EU (solo para empresas)
    euTaxonomySectorIds: [] as number[],
    euTaxonomySectorNames: [] as string[],
    euTaxonomyActivities: [] as TaxonomyActivity[],

    // Información de sostenibilidad (solo para empresas)
    sustainabilityLevel: "",
    sustainabilityGoals: [] as string[],
    certifications: [] as string[],
    sustainabilityBudgetRange: "",
    sustainabilityNotes: "",

    // Nested DTOs para tipos específicos
    bankDetails: {
      representativePosition: "",
      structuredProducts: [] as string[],
      regulatoryLicense: "",
    },
    investmentDetails: {
      investmentType: "" as InvestmentType | "",
      legalEntityRegistration: "",
      ultimateBeneficiaryOwner: "",
      esgCertificationPath: "",
    },

    // Verificación
    acceptTerms: false,
    acceptPrivacy: false,
  });

  // Log de depuración para monitorear cambios en el formulario
  useEffect(() => {
    console.log("📝 Estado del formulario actualizado:", {
      step,
      registrationType: formData.registrationType,
      hasErrors: Object.keys(errors).length > 0,
      errors,
      formData: {
        ...formData,
        // No logear las contraseñas por seguridad
        password: formData.password ? "[****]" : "",
        confirmPassword: formData.confirmPassword ? "[****]" : "",
      },
    });
  }, [step, formData, errors]);

  // Función para actualizar el estado del formulario
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Función para manejar cambios en nested objects
  const handleNestedChange = (
    parentKey: "bankDetails" | "investmentDetails",
    fieldName: string,
    value: string | string[]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [fieldName]: value,
      },
    }));

    const errorKey = `${parentKey}.${fieldName}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  // Manejar cambios en selecciones múltiples
  const handleMultiSelect = (
    name: string,
    value: string,
    isChecked: boolean,
    isNested?: { parent: "bankDetails" | "investmentDetails"; field: string }
  ) => {
    if (isNested) {
      const currentValues = (formData[isNested.parent] as any)[
        isNested.field
      ] as string[];
      const newValues = isChecked
        ? [...currentValues, value]
        : currentValues.filter((v) => v !== value);

      handleNestedChange(isNested.parent, isNested.field, newValues);
    } else {
      setFormData((prev) => {
        const currentValues = prev[name as keyof typeof prev] as string[];
        const newValues = isChecked
          ? [...currentValues, value]
          : currentValues.filter((v) => v !== value);

        return {
          ...prev,
          [name]: newValues,
        };
      });
    }
  };

  // Manejador para el cambio de sectores de taxonomía
  const handleSectorsChange = (sectorIds: number[], sectorNames: string[]) => {
    setFormData({
      ...formData,
      euTaxonomySectorIds: sectorIds,
      euTaxonomySectorNames: sectorNames,
    });
  };

  // Manejador para el cambio de actividades de taxonomía
  const handleActivitiesChange = (activities: TaxonomyActivity[]) => {
    setFormData({
      ...formData,
      euTaxonomyActivities: activities,
    });
  };

  // Lógica para determinar los pasos según el tipo de registro
  const getStepsForType = (type: RegistrationType | "") => {
    if (!type) {
      return [
        {
          number: 1,
          title: t("auth.register_form.step_titles.type"),
          description: t("auth.register_form.step_descriptions.type"),
        },
      ];
    }

    switch (type) {
      case RegistrationType.COMPANY:
        return [
          {
            number: 1,
            title: t("auth.register_form.step_titles.type"),
            description: t("auth.register_form.step_descriptions.type"),
          },
          {
            number: 2,
            title: t("auth.register_form.step_titles.account"),
            description: t("auth.register_form.step_descriptions.account"),
          },
          {
            number: 3,
            title: t("auth.register_form.step_titles.company"),
            description: t("auth.register_form.step_descriptions.company"),
          },
          {
            number: 4,
            title: t("auth.register_form.step_titles.taxonomy"),
            description: t("auth.register_form.step_descriptions.taxonomy"),
          },
          {
            number: 5,
            title: t("auth.register_form.step_titles.sustainability"),
            description: t(
              "auth.register_form.step_descriptions.sustainability"
            ),
          },
          {
            number: 6,
            title: t("auth.register_form.step_titles.verification"),
            description: t("auth.register_form.step_descriptions.verification"),
          },
        ];
      case RegistrationType.BANK:
        return [
          {
            number: 1,
            title: t("auth.register_form.step_titles.type"),
            description: t("auth.register_form.step_descriptions.type"),
          },
          {
            number: 2,
            title: t("auth.register_form.step_titles.account"),
            description: t("auth.register_form.step_descriptions.account"),
          },
          {
            number: 3,
            title: t("auth.register_form.step_titles.bank"),
            description: t("auth.register_form.step_descriptions.bank"),
          },
          {
            number: 4,
            title: t("auth.register_form.step_titles.products"),
            description: t("auth.register_form.step_descriptions.products"),
          },
          {
            number: 5,
            title: t("auth.register_form.step_titles.verification"),
            description: t("auth.register_form.step_descriptions.verification"),
          },
        ];
      case RegistrationType.INVESTMENT:
        return [
          {
            number: 1,
            title: t("auth.register_form.step_titles.type"),
            description: t("auth.register_form.step_descriptions.type"),
          },
          {
            number: 2,
            title: t("auth.register_form.step_titles.account"),
            description: t("auth.register_form.step_descriptions.account"),
          },
          {
            number: 3,
            title: t("auth.register_form.step_titles.investment"),
            description: t("auth.register_form.step_descriptions.investment"),
          },
          {
            number: 4,
            title: t("auth.register_form.step_titles.documentation"),
            description: t(
              "auth.register_form.step_descriptions.documentation"
            ),
          },
          {
            number: 5,
            title: t("auth.register_form.step_titles.verification"),
            description: t("auth.register_form.step_descriptions.verification"),
          },
        ];
      default:
        return [
          {
            number: 1,
            title: t("auth.register_form.step_titles.type"),
            description: t("auth.register_form.step_descriptions.type"),
          },
        ];
    }
  };

  const steps = getStepsForType(formData.registrationType);
  const maxStep = steps.length;

  // Validar el paso actual
  const validateCurrentStep = () => {
    try {
      const currentStepData = getCurrentStepData();
      const currentSchema = getCurrentStepSchema();

      if (currentSchema) {
        currentSchema.parse(currentStepData);
        console.log("✅ Validación del paso exitosa");
      }
      setErrors({});
      return true;
    } catch (error) {
      console.error(`❌ Error en validación del paso ${step}:`);
      console.error("Error completo:", error);

      if (error instanceof z.ZodError) {
        console.error("Errores de Zod en el paso:");
        error.errors.forEach((err, index) => {
          console.error(`Error ${index + 1}:`, {
            path: err.path,
            message: err.message,
            code: err.code,
          });
        });

        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (typeof err.path[0] === "string") {
            const path = err.path.join(".");
            newErrors[path] = err.message;
            console.error(`❌ Campo ${path}: ${err.message}`);
          }
        });
        setErrors(newErrors);
        console.error("Errores establecidos para el paso:", newErrors);
      }
      return false;
    }
  };

  const getCurrentStepData = () => {
    switch (step) {
      case 1:
        // Paso de selección de tipo
        return { registrationType: formData.registrationType };

      case 2:
        // Paso de información básica (común para todos)
        return {
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          firstName: formData.firstName,
          lastName: formData.lastName,
          operatingCountries: formData.operatingCountries,
        };

      case 3:
        // Paso específico según tipo de registro
        if (formData.registrationType === RegistrationType.COMPANY) {
          return {
            organizationName: formData.organizationName,
            companyLegalName: formData.companyLegalName,
            taxId: formData.taxId,
            companySize: formData.companySize,
            industry: formData.industry,
            website: formData.website,
            address: formData.address,
          };
        } else if (formData.registrationType === RegistrationType.BANK) {
          return {
            organizationName: formData.organizationName,
            authorizedRepresentative: formData.authorizedRepresentative,
            bankDetails: formData.bankDetails,
          };
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return {
            organizationName: formData.organizationName,
            authorizedRepresentative: formData.authorizedRepresentative,
            investmentDetails: formData.investmentDetails,
          };
        }
        break;

      case 4:
        if (formData.registrationType === RegistrationType.COMPANY) {
          // Taxonomía para empresas
          return {
            euTaxonomySectorIds: formData.euTaxonomySectorIds,
            euTaxonomyActivities: formData.euTaxonomyActivities,
          };
        } else if (formData.registrationType === RegistrationType.BANK) {
          // Productos estructurados para bancos
          return {
            bankDetails: {
              structuredProducts: formData.bankDetails.structuredProducts,
              regulatoryLicense: formData.bankDetails.regulatoryLicense,
            },
          };
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          // Documentación KYC para inversiones
          return {
            investmentDetails: {
              legalEntityRegistration:
                formData.investmentDetails.legalEntityRegistration,
              ultimateBeneficiaryOwner:
                formData.investmentDetails.ultimateBeneficiaryOwner,
              esgCertificationPath:
                formData.investmentDetails.esgCertificationPath,
            },
          };
        }
        break;

      case 5:
        if (formData.registrationType === RegistrationType.COMPANY) {
          // Sostenibilidad para empresas
          return {
            sustainabilityLevel: formData.sustainabilityLevel,
            sustainabilityGoals: formData.sustainabilityGoals,
            certifications: formData.certifications,
            sustainabilityBudgetRange: formData.sustainabilityBudgetRange,
            sustainabilityNotes: formData.sustainabilityNotes,
          };
        } else {
          // Verificación para Bank y Investment
          return {
            acceptTerms: formData.acceptTerms,
            acceptPrivacy: formData.acceptPrivacy,
          };
        }
        break;

      case 6:
        // Solo para empresas - verificación
        return {
          acceptTerms: formData.acceptTerms,
          acceptPrivacy: formData.acceptPrivacy,
        };

      default:
        return formData;
    }
    return formData;
  };

  const getCurrentStepSchema = () => {
    switch (step) {
      case 1:
        // Paso de selección de tipo
        return z.object({
          registrationType: z.nativeEnum(RegistrationType, {
            required_error: t(
              "auth.register_form.validation_errors.registration_type_required"
            ),
          }),
        });

      case 2:
        // Paso de información básica (común para todos)
        return z
          .object({
            email: z
              .string()
              .email(t("auth.register_form.validation_errors.email_required")),
            password: z
              .string()
              .min(
                8,
                t("auth.register_form.validation_errors.password_min_length")
              ),
            confirmPassword: z.string(),
            firstName: z
              .string()
              .min(
                2,
                t("auth.register_form.validation_errors.first_name_required")
              ),
            lastName: z
              .string()
              .min(
                2,
                t("auth.register_form.validation_errors.last_name_required")
              ),
            operatingCountries: z
              .array(z.string())
              .min(
                1,
                t(
                  "auth.register_form.validation_errors.operating_countries_required"
                )
              ),
          })
          .refine((data) => data.password === data.confirmPassword, {
            message: t(
              "auth.register_form.validation_errors.passwords_not_match"
            ),
            path: ["confirmPassword"],
          });

      case 3:
        // Paso específico según tipo de registro
        if (formData.registrationType === RegistrationType.COMPANY) {
          return z.object({
            organizationName: z
              .string()
              .min(
                2,
                t("auth.register_form.validation_errors.company_name_required")
              ),
            companyLegalName: z.string().optional(),
            taxId: z.string().optional(),
            companySize: z.string().optional(),
            industry: z.string().optional(),
            website: z
              .string()
              .refine(
                urlValidator,
                t("auth.register_form.validation_errors.invalid_url")
              )
              .optional()
              .or(z.literal("")),
            address: z.string().optional(),
          });
        } else if (formData.registrationType === RegistrationType.BANK) {
          return z.object({
            organizationName: z
              .string()
              .min(
                2,
                t("auth.register_form.validation_errors.bank_name_required")
              ),
            authorizedRepresentative: z
              .string()
              .min(
                2,
                t(
                  "auth.register_form.validation_errors.authorized_representative_required"
                )
              ),
            bankDetails: z
              .object({
                representativePosition: z
                  .string()
                  .min(
                    2,
                    t(
                      "auth.register_form.validation_errors.representative_position_required"
                    )
                  ),
              })
              .partial(),
          });
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return z.object({
            organizationName: z
              .string()
              .min(
                2,
                t("auth.register_form.validation_errors.fund_name_required")
              ),
            authorizedRepresentative: z
              .string()
              .min(
                2,
                t(
                  "auth.register_form.validation_errors.authorized_representative_required"
                )
              ),
            investmentDetails: z
              .object({
                investmentType: z.nativeEnum(InvestmentType, {
                  required_error: t(
                    "auth.register_form.validation_errors.investment_type_required"
                  ),
                }),
              })
              .partial(),
          });
        }
        return z.object({});

      case 4:
        if (formData.registrationType === RegistrationType.COMPANY) {
          // Taxonomía para empresas (opcional)
          return z.object({
            euTaxonomySectorIds: z.array(z.number()).optional(),
            euTaxonomyActivities: z.array(z.any()).optional(),
          });
        } else if (formData.registrationType === RegistrationType.BANK) {
          // Productos estructurados para bancos
          return z.object({
            bankDetails: z.object({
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
          });
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          // Documentación KYC para inversiones (todo opcional)
          return z.object({
            investmentDetails: z.object({
              legalEntityRegistration: z.string().optional(),
              ultimateBeneficiaryOwner: z.string().optional(),
              esgCertificationPath: z.string().optional(),
            }),
          });
        }
        return z.object({});

      case 5:
        if (formData.registrationType === RegistrationType.COMPANY) {
          // Sostenibilidad para empresas (todo opcional)
          return z.object({
            sustainabilityLevel: z.string().optional(),
            sustainabilityGoals: z.array(z.string()).optional(),
            certifications: z.array(z.string()).optional(),
            sustainabilityBudgetRange: z.string().optional(),
            sustainabilityNotes: z.string().optional(),
          });
        } else {
          // Verificación para Bank y Investment
          return z.object({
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
                t(
                  "auth.register_form.validation_errors.accept_privacy_required"
                )
              ),
          });
        }
        break;

      case 6:
        // Solo para empresas - verificación
        return z.object({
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
        });

      default:
        return z.object({});
    }
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (step < maxStep) setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) setStep(step - 1);
  };

  // Función para cambiar el tipo de registro (resetea el formulario)
  const handleChangeRegistrationType = (newType: RegistrationType) => {
    setFormData((prev) => ({
      ...prev,
      registrationType: newType,
      // Resetear campos específicos cuando se cambia el tipo
      organizationName: "",
      companyLegalName: "",
      taxId: "",
      companySize: "",
      industry: "",
      website: "",
      address: "",
      authorizedRepresentative: "",
      euTaxonomySectorIds: [],
      euTaxonomySectorNames: [],
      euTaxonomyActivities: [],
      sustainabilityLevel: "",
      sustainabilityGoals: [],
      certifications: [],
      sustainabilityBudgetRange: "",
      sustainabilityNotes: "",
      bankDetails: {
        representativePosition: "",
        structuredProducts: [],
        regulatoryLicense: "",
      },
      investmentDetails: {
        investmentType: "" as InvestmentType | "",
        legalEntityRegistration: "",
        ultimateBeneficiaryOwner: "",
        esgCertificationPath: "",
      },
    }));

    // Limpiar errores
    setErrors({});

    // Avanzar al siguiente paso si estamos en el paso 1
    if (step === 1) {
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      setGeneralError("");
      console.log("=== INICIANDO VALIDACIÓN DE REGISTRO ===");
      console.log("Datos del formulario:", formData);

      // Validar todos los datos con el esquema condicional
      console.log(
        "Validando con schema específico para:",
        formData.registrationType
      );
      const registerSchema = createRegisterSchema(formData.registrationType, t);
      const validatedData = registerSchema.parse(formData);
      console.log("✅ Validación exitosa:", validatedData);

      // Preparar datos para enviar según el nuevo DTO
      // Solo incluir campos que están presentes en los datos validados
      const registrationData: any = {
        email: validatedData.email,
        password: validatedData.password,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        registrationType: validatedData.registrationType,
        organizationName: validatedData.organizationName,
        operatingCountries: validatedData.operatingCountries,
        acceptTerms: validatedData.acceptTerms,
      };

      // Incluir campos específicos solo si están presentes en los datos validados
      if (
        "authorizedRepresentative" in validatedData &&
        validatedData.authorizedRepresentative
      ) {
        registrationData.authorizedRepresentative =
          validatedData.authorizedRepresentative;
      }
      if (
        "companyLegalName" in validatedData &&
        validatedData.companyLegalName
      ) {
        registrationData.companyLegalName = validatedData.companyLegalName;
      }
      if ("taxId" in validatedData && validatedData.taxId) {
        registrationData.taxId = validatedData.taxId;
      }
      if ("companySize" in validatedData && validatedData.companySize) {
        registrationData.companySize = validatedData.companySize;
      }
      if ("industry" in validatedData && validatedData.industry) {
        registrationData.industry = validatedData.industry;
      }
      if ("website" in validatedData && validatedData.website) {
        registrationData.website = validatedData.website;
      }
      if ("address" in validatedData && validatedData.address) {
        registrationData.address = validatedData.address;
      }
      if (
        "euTaxonomySectorIds" in validatedData &&
        validatedData.euTaxonomySectorIds
      ) {
        registrationData.euTaxonomySectorIds =
          validatedData.euTaxonomySectorIds;
      }
      if (
        "euTaxonomySectorNames" in validatedData &&
        validatedData.euTaxonomySectorNames
      ) {
        registrationData.euTaxonomySectorNames =
          validatedData.euTaxonomySectorNames;
      }
      if (
        "euTaxonomyActivities" in validatedData &&
        validatedData.euTaxonomyActivities
      ) {
        registrationData.euTaxonomyActivities =
          validatedData.euTaxonomyActivities;
      }
      if (
        "sustainabilityLevel" in validatedData &&
        validatedData.sustainabilityLevel
      ) {
        registrationData.sustainabilityLevel =
          validatedData.sustainabilityLevel;
      }
      if (
        "sustainabilityGoals" in validatedData &&
        validatedData.sustainabilityGoals
      ) {
        registrationData.sustainabilityGoals =
          validatedData.sustainabilityGoals;
      }
      if ("certifications" in validatedData && validatedData.certifications) {
        registrationData.certifications = validatedData.certifications;
      }
      if (
        "sustainabilityBudgetRange" in validatedData &&
        validatedData.sustainabilityBudgetRange
      ) {
        registrationData.sustainabilityBudgetRange =
          validatedData.sustainabilityBudgetRange;
      }
      if (
        "sustainabilityNotes" in validatedData &&
        validatedData.sustainabilityNotes
      ) {
        registrationData.sustainabilityNotes =
          validatedData.sustainabilityNotes;
      }
      if ("bankDetails" in validatedData && validatedData.bankDetails) {
        registrationData.bankDetails = validatedData.bankDetails;
      }
      if (
        "investmentDetails" in validatedData &&
        validatedData.investmentDetails
      ) {
        registrationData.investmentDetails = validatedData.investmentDetails;
      }

      console.log("Datos preparados para envío:", registrationData);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("❌ Error en el registro:", result);
        setGeneralError(result.message || "Error en el registro");
        return;
      }

      console.log("✅ Registro exitoso:", result);

      // En lugar de hacer auto-login (que puede fallar), ir directamente a página de éxito
      // El usuario puede hacer login desde ahí con el botón proporcionado
      console.log("✅ Redirigiendo a página de registro exitoso");
      router.push("/auth/register-success");
    } catch (error) {
      console.error("=== ERROR EN VALIDACIÓN/REGISTRO ===");
      console.error("Error completo:", error);

      if (error instanceof z.ZodError) {
        console.error("❌ Errores de validación de Zod:");
        error.errors.forEach((err, index) => {
          console.error(`Error ${index + 1}:`, {
            path: err.path,
            message: err.message,
            code: err.code,
          });
        });

        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path.join(".");
          newErrors[path] = err.message;
          console.error(`❌ ${path}: ${err.message}`);
        });

        setErrors(newErrors);
        console.error("Errores establecidos en el estado:", newErrors);
        setGeneralError(
          `Por favor, revisa los siguientes errores: ${Object.keys(newErrors).join(", ")}`
        );
      } else {
        console.error("❌ Error inesperado:", error);
        setGeneralError("Error inesperado en el registro");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar el paso del selector de tipo de registro
  const renderRegistrationTypeStep = () => {
    const registrationTypeInfo = getRegistrationTypeInfo();

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            {t("auth.register_form.step_content.type_selection.title")}
          </h2>
          <p className="text-white/70 text-lg">
            {t("auth.register_form.step_content.type_selection.description")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {Object.entries(registrationTypeInfo).map(([key, info]) => (
            <div
              key={key}
              className={`border-2 rounded-xl p-8 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 ${
                formData.registrationType === key
                  ? "border-emerald-400 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 shadow-emerald-500/25 shadow-xl"
                  : "border-emerald-900/30 hover:border-emerald-500/50 bg-cosmo-800/40 backdrop-blur-sm"
              }`}
              onClick={() => {
                handleChangeRegistrationType(key as RegistrationType);
              }}
            >
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div
                    className={`p-4 rounded-xl ${formData.registrationType === key ? "bg-emerald-500/20" : "bg-emerald-900/20"}`}
                  >
                    {info.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {info.title}
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  {info.description}
                </p>
              </div>
              <div className="mt-6 flex justify-center">
                <div
                  className={`w-5 h-5 rounded-full border-2 transition-all duration-200 ${
                    formData.registrationType === key
                      ? "bg-emerald-400 border-emerald-400 shadow-lg shadow-emerald-400/30"
                      : "border-emerald-700/50"
                  }`}
                >
                  {formData.registrationType === key && (
                    <div className="w-full h-full rounded-full bg-white scale-50 transition-transform duration-200"></div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {errors.registrationType && (
          <p className="text-red-400 text-sm mt-4 text-center">
            {errors.registrationType}
          </p>
        )}
      </div>
    );
  };

  // Renderizar paso de información básica
  const renderBasicInfoStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          {t("auth.register_form.step_content.basic_info.title")}
        </h2>
        <p className="text-white/70 text-lg">
          {t("auth.register_form.step_content.basic_info.description")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.first_name")} *
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.firstName ? "border-red-500/50" : ""
            }`}
            placeholder={t("auth.register_form.placeholders.first_name")}
          />
          {errors.firstName && (
            <p className="text-red-400 text-sm mt-1">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.last_name")} *
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.lastName ? "border-red-500/50" : ""
            }`}
            placeholder={t("auth.register_form.placeholders.last_name")}
          />
          {errors.lastName && (
            <p className="text-red-400 text-sm mt-1">{errors.lastName}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          {t("auth.register_form.form_labels.email")} *
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
            errors.email ? "border-red-500/50" : ""
          }`}
          placeholder={t("auth.register_form.placeholders.email")}
        />
        {errors.email && (
          <p className="text-red-400 text-sm mt-1">{errors.email}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.password")} *
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.password ? "border-red-500/50" : ""
            }`}
            placeholder={t("auth.register_form.placeholders.password")}
          />
          {errors.password && (
            <p className="text-red-400 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.confirm_password")} *
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.confirmPassword ? "border-red-500/50" : ""
            }`}
            placeholder={t("auth.register_form.placeholders.password")}
          />
          {errors.confirmPassword && (
            <p className="text-red-400 text-sm mt-1">
              {errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          {t("auth.register_form.form_labels.operating_countries")} *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto bg-cosmo-800/30 border border-emerald-900/20 rounded-lg p-3">
          {getOperatingCountryOptions().map((country) => (
            <label key={country.value} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.operatingCountries.includes(country.value)}
                onChange={(e) =>
                  handleMultiSelect(
                    "operatingCountries",
                    country.value,
                    e.target.checked
                  )
                }
                className="w-4 h-4 text-emerald-500 bg-transparent border border-emerald-700/40 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-sm text-white/80">{country.label}</span>
            </label>
          ))}
        </div>
        {errors.operatingCountries && (
          <p className="text-red-400 text-sm mt-1">
            {errors.operatingCountries}
          </p>
        )}
      </div>
    </div>
  );

  // Renderizar paso de información específica de empresa
  const renderCompanyStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          {t("auth.register_form.step_content.company_info.title")}
        </h2>
        <p className="text-white/70 text-lg">
          {t("auth.register_form.step_content.company_info.description")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {formData.registrationType === RegistrationType.COMPANY
              ? t("auth.register_form.form_labels.company_name")
              : formData.registrationType === RegistrationType.BANK
                ? t("auth.register_form.form_labels.bank_name")
                : t("auth.register_form.form_labels.fund_name")}{" "}
            *
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.organizationName ? "border-red-500/50" : ""
            }`}
            placeholder={
              formData.registrationType === RegistrationType.COMPANY
                ? t("auth.register_form.placeholders.company_name")
                : formData.registrationType === RegistrationType.BANK
                  ? t("auth.register_form.placeholders.bank_name")
                  : t("auth.register_form.placeholders.fund_name")
            }
          />
          {errors.organizationName && (
            <p className="text-red-400 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.company_legal_name")}
          </label>
          <input
            type="text"
            name="companyLegalName"
            value={formData.companyLegalName}
            onChange={handleChange}
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
            placeholder={t("auth.register_form.placeholders.legal_name")}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.tax_id")}
          </label>
          <input
            type="text"
            name="taxId"
            value={formData.taxId}
            onChange={handleChange}
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
            placeholder={t("auth.register_form.placeholders.tax_id")}
          />
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.company_size")}
          </label>
          <select
            name="companySize"
            value={formData.companySize}
            onChange={handleChange}
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
          >
            {getCompanySizeOptions().map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-cosmo-800 text-white"
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.industry")}
          </label>
          <select
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
          >
            {getIndustryOptions().map((option) => (
              <option
                key={option.value}
                value={option.value}
                className="bg-cosmo-800 text-white"
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            {t("auth.register_form.form_labels.website")}
          </label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.website ? "border-red-500/50" : ""
            }`}
            placeholder={t("auth.register_form.placeholders.website")}
          />
          {errors.website && (
            <p className="text-red-400 text-sm mt-1">{errors.website}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Dirección
        </label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Dirección completa de la empresa"
        />
      </div>

      {/* Países de operación */}
      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Países de operación *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {getOperatingCountryOptions().map((country) => (
            <label
              key={country.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                name="operatingCountries"
                value={country.value}
                checked={formData.operatingCountries.includes(country.value)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const value = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    operatingCountries: checked
                      ? [...prev.operatingCountries, value]
                      : prev.operatingCountries.filter((c) => c !== value),
                  }));
                }}
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm">{country.label}</span>
            </label>
          ))}
        </div>
        {errors.operatingCountries && (
          <p className="text-red-400 text-sm mt-2">
            {errors.operatingCountries}
          </p>
        )}
      </div>
    </div>
  );

  // Renderizar paso de información específica de banco
  const renderBankStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Información del banco
        </h2>
        <p className="text-white/70 text-lg">
          Proporciona los detalles de tu institución financiera
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Nombre del banco *
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.organizationName ? "border-red-500/50" : ""
            }`}
            placeholder="Nombre del banco"
          />
          {errors.organizationName && (
            <p className="text-red-400 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Representante autorizado *
          </label>
          <input
            type="text"
            name="authorizedRepresentative"
            value={formData.authorizedRepresentative}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.authorizedRepresentative ? "border-red-500/50" : ""
            }`}
            placeholder="Nombre del representante autorizado"
          />
          {errors.authorizedRepresentative && (
            <p className="text-red-400 text-sm mt-1">
              {errors.authorizedRepresentative}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Cargo del representante *
          </label>
          <input
            type="text"
            value={formData.bankDetails.representativePosition}
            onChange={(e) =>
              handleNestedChange(
                "bankDetails",
                "representativePosition",
                e.target.value
              )
            }
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors["bankDetails.representativePosition"]
                ? "border-red-500/50"
                : ""
            }`}
            placeholder="Director, Gerente, etc."
          />
          {errors["bankDetails.representativePosition"] && (
            <p className="text-red-400 text-sm mt-1">
              {errors["bankDetails.representativePosition"]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Licencia regulatoria
          </label>
          <input
            type="text"
            value={formData.bankDetails.regulatoryLicense}
            onChange={(e) =>
              handleNestedChange(
                "bankDetails",
                "regulatoryLicense",
                e.target.value
              )
            }
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
            placeholder="Número de licencia o autorización"
          />
        </div>
      </div>

      {/* Países de operación */}
      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Países de operación *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {getOperatingCountryOptions().map((country) => (
            <label
              key={country.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                name="operatingCountries"
                value={country.value}
                checked={formData.operatingCountries.includes(country.value)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const value = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    operatingCountries: checked
                      ? [...prev.operatingCountries, value]
                      : prev.operatingCountries.filter((c) => c !== value),
                  }));
                }}
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm">{country.label}</span>
            </label>
          ))}
        </div>
        {errors.operatingCountries && (
          <p className="text-red-400 text-sm mt-2">
            {errors.operatingCountries}
          </p>
        )}
      </div>
    </div>
  );

  // Renderizar paso de información específica de inversión
  const renderInvestmentStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Información de inversión
        </h2>
        <p className="text-white/70 text-lg">
          Proporciona los detalles de tu fondo de inversión
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Nombre del fondo *
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.organizationName ? "border-red-500/50" : ""
            }`}
            placeholder="Nombre del fondo de inversión"
          />
          {errors.organizationName && (
            <p className="text-red-400 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Representante autorizado *
          </label>
          <input
            type="text"
            name="authorizedRepresentative"
            value={formData.authorizedRepresentative}
            onChange={handleChange}
            className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30 ${
              errors.authorizedRepresentative ? "border-red-500/50" : ""
            }`}
            placeholder="Nombre del representante autorizado"
          />
          {errors.authorizedRepresentative && (
            <p className="text-red-400 text-sm mt-1">
              {errors.authorizedRepresentative}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Tipo de inversión *
        </label>
        <select
          value={formData.investmentDetails.investmentType}
          onChange={(e) =>
            handleNestedChange(
              "investmentDetails",
              "investmentType",
              e.target.value
            )
          }
          className={`w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm ${
            errors["investmentDetails.investmentType"]
              ? "border-red-500/50"
              : ""
          }`}
        >
          <option value="" className="bg-cosmo-800 text-white">
            Seleccionar...
          </option>
          {Object.values(InvestmentType).map((type) => (
            <option key={type} value={type} className="bg-cosmo-800 text-white">
              {type}
            </option>
          ))}
        </select>
        {errors["investmentDetails.investmentType"] && (
          <p className="text-red-400 text-sm mt-1">
            {errors["investmentDetails.investmentType"]}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Registro de entidad legal
          </label>
          <input
            type="text"
            value={formData.investmentDetails.legalEntityRegistration}
            onChange={(e) =>
              handleNestedChange(
                "investmentDetails",
                "legalEntityRegistration",
                e.target.value
              )
            }
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
            placeholder="Número de registro legal"
          />
        </div>

        <div>
          <label className="block text-white/80 text-sm font-medium mb-2">
            Beneficiario final último
          </label>
          <input
            type="text"
            value={formData.investmentDetails.ultimateBeneficiaryOwner}
            onChange={(e) =>
              handleNestedChange(
                "investmentDetails",
                "ultimateBeneficiaryOwner",
                e.target.value
              )
            }
            className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
            placeholder="Nombre del beneficiario final"
          />
        </div>
      </div>

      {/* Países de operación */}
      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Países de operación *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {getOperatingCountryOptions().map((country) => (
            <label
              key={country.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                name="operatingCountries"
                value={country.value}
                checked={formData.operatingCountries.includes(country.value)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  const value = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    operatingCountries: checked
                      ? [...prev.operatingCountries, value]
                      : prev.operatingCountries.filter((c) => c !== value),
                  }));
                }}
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm">{country.label}</span>
            </label>
          ))}
        </div>
        {errors.operatingCountries && (
          <p className="text-red-400 text-sm mt-2">
            {errors.operatingCountries}
          </p>
        )}
      </div>
    </div>
  );

  // Renderizar paso de taxonomía de la UE (solo para empresas)
  const renderTaxonomyStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Taxonomía de la UE
        </h2>
        <p className="text-white/70 text-lg">
          Clasifica las actividades de tu empresa según la taxonomía de la UE
        </p>
      </div>

      <div>
        <EUTaxonomySelector
          selectedSectorIds={formData.euTaxonomySectorIds}
          selectedActivities={formData.euTaxonomyActivities}
          onSectorsChange={handleSectorsChange}
          onActivitiesChange={handleActivitiesChange}
          maxActivities={3}
        />
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-emerald-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-white">
              Información sobre la taxonomía
            </h3>
            <div className="mt-2 text-white/80">
              <p>
                Puedes seleccionar hasta 3 actividades que mejor describan las
                operaciones principales de tu empresa. Esto nos ayudará a
                proporcionarte informes más precisos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Renderizar paso de productos estructurados (solo para bancos)
  const renderStructuredProductsStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Productos estructurados
        </h2>
        <p className="text-white/70 text-lg">
          Selecciona los productos sostenibles que ofreces
        </p>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-4">
          Productos estructurados sostenibles *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getStructuredProductsOptions().map((product) => (
            <label
              key={product.value}
              className="flex items-center space-x-3 p-4 border border-emerald-900/20 rounded-lg hover:bg-emerald-500/10 cursor-pointer transition-all duration-200 bg-cosmo-800/30 backdrop-blur-sm"
            >
              <input
                type="checkbox"
                checked={formData.bankDetails.structuredProducts.includes(
                  product.value
                )}
                onChange={(e) =>
                  handleMultiSelect(
                    "structuredProducts",
                    product.value,
                    e.target.checked,
                    {
                      parent: "bankDetails",
                      field: "structuredProducts",
                    }
                  )
                }
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm font-medium">
                {product.label}
              </span>
            </label>
          ))}
        </div>
        {errors["bankDetails.structuredProducts"] && (
          <p className="text-red-400 text-sm mt-2">
            {errors["bankDetails.structuredProducts"]}
          </p>
        )}
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Licencia regulatoria adicional
        </label>
        <textarea
          value={formData.bankDetails.regulatoryLicense}
          onChange={(e) =>
            handleNestedChange(
              "bankDetails",
              "regulatoryLicense",
              e.target.value
            )
          }
          rows={3}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Información adicional sobre licencias o certificaciones regulatorias"
        />
      </div>
    </div>
  );

  // Renderizar paso de documentación KYC (solo para inversiones)
  const renderKYCStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Documentación y certificaciones
        </h2>
        <p className="text-white/70 text-lg">
          Información adicional para verificación KYC
        </p>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Registro de entidad legal
        </label>
        <input
          type="text"
          value={formData.investmentDetails.legalEntityRegistration}
          onChange={(e) =>
            handleNestedChange(
              "investmentDetails",
              "legalEntityRegistration",
              e.target.value
            )
          }
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Número de registro en el regulador correspondiente"
        />
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Beneficiario final último
        </label>
        <input
          type="text"
          value={formData.investmentDetails.ultimateBeneficiaryOwner}
          onChange={(e) =>
            handleNestedChange(
              "investmentDetails",
              "ultimateBeneficiaryOwner",
              e.target.value
            )
          }
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Nombre completo del beneficiario final"
        />
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Ruta de certificación ESG
        </label>
        <textarea
          value={formData.investmentDetails.esgCertificationPath}
          onChange={(e) =>
            handleNestedChange(
              "investmentDetails",
              "esgCertificationPath",
              e.target.value
            )
          }
          rows={3}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Describe tu estrategia de certificación ESG y los estándares que sigues"
        />
      </div>

      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-amber-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-white">
              Verificación de documentos
            </h3>
            <div className="mt-2 text-white/80">
              <p>
                Es posible que necesitemos verificar algunos de estos documentos
                durante el proceso de revisión de la cuenta.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Renderizar paso de sostenibilidad (solo para empresas)
  const renderSustainabilityStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Objetivos de sostenibilidad
        </h2>
        <p className="text-white/70 text-lg">
          Cuéntanos sobre tus iniciativas de sostenibilidad
        </p>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Nivel de madurez en sostenibilidad
        </label>
        <select
          name="sustainabilityLevel"
          value={formData.sustainabilityLevel}
          onChange={handleChange}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
        >
          {getSustainabilityLevelOptions().map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-cosmo-800 text-white"
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-4">
          Objetivos de sostenibilidad
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getSustainabilityGoalsOptions().map((goal) => (
            <label
              key={goal.value}
              className="flex items-center space-x-3 p-4 border border-emerald-900/20 rounded-lg hover:bg-emerald-500/10 cursor-pointer transition-all duration-200 bg-cosmo-800/30 backdrop-blur-sm"
            >
              <input
                type="checkbox"
                checked={formData.sustainabilityGoals.includes(goal.value)}
                onChange={(e) =>
                  handleMultiSelect(
                    "sustainabilityGoals",
                    goal.value,
                    e.target.checked
                  )
                }
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm">{goal.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-4">
          Certificaciones actuales
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {getCertificationsOptions().map((cert) => (
            <label
              key={cert.value}
              className="flex items-center space-x-3 p-4 border border-emerald-900/20 rounded-lg hover:bg-emerald-500/10 cursor-pointer transition-all duration-200 bg-cosmo-800/30 backdrop-blur-sm"
            >
              <input
                type="checkbox"
                checked={formData.certifications.includes(cert.value)}
                onChange={(e) =>
                  handleMultiSelect(
                    "certifications",
                    cert.value,
                    e.target.checked
                  )
                }
                className="w-4 h-4 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2"
              />
              <span className="text-white/80 text-sm">{cert.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Presupuesto anual para sostenibilidad
        </label>
        <select
          name="sustainabilityBudgetRange"
          value={formData.sustainabilityBudgetRange}
          onChange={handleChange}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
        >
          {getBudgetRangeOptions().map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-cosmo-800 text-white"
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-white/80 text-sm font-medium mb-2">
          Notas adicionales
        </label>
        <textarea
          name="sustainabilityNotes"
          value={formData.sustainabilityNotes}
          onChange={handleChange}
          rows={4}
          className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
          placeholder="Cuéntanos más sobre tus iniciativas de sostenibilidad, desafíos o planes futuros..."
        />
      </div>
    </div>
  );

  // Renderizar paso de verificación (términos y condiciones)
  const renderVerificationStep = () => (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Verificación y términos
        </h2>
        <p className="text-white/70 text-lg">
          Acepta los términos para completar el registro
        </p>
      </div>

      <div className="bg-cosmo-800/40 border border-emerald-900/20 rounded-xl p-8 backdrop-blur-sm">
        <h3 className="text-xl font-semibold text-white mb-6">
          Resumen de tu registro
        </h3>

        <div className="space-y-4 text-sm">
          <div className="flex justify-between">
            <span className="text-white/70">Tipo de registro:</span>
            <span className="font-medium text-white">
              {formData.registrationType &&
                getRegistrationTypeInfo()[
                  formData.registrationType as RegistrationType
                ]?.title}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/70">Nombre:</span>
            <span className="font-medium text-white">
              {formData.firstName} {formData.lastName}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/70">Email:</span>
            <span className="font-medium text-white">{formData.email}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/70">
              {formData.registrationType === RegistrationType.COMPANY
                ? "Empresa:"
                : formData.registrationType === RegistrationType.BANK
                  ? "Banco:"
                  : "Fondo:"}
            </span>
            <span className="font-medium text-white">
              {formData.organizationName}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-white/70">Países:</span>
            <span className="font-medium text-white">
              {formData.operatingCountries
                .map(
                  (country) =>
                    country.charAt(0).toUpperCase() + country.slice(1)
                )
                .join(", ") ?? "Ninguno"}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            name="acceptTerms"
            checked={formData.acceptTerms}
            onChange={handleChange}
            className={`w-5 h-5 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2 mt-1 ${
              errors.acceptTerms ? "border-red-500/50" : ""
            }`}
          />
          <span className="text-white/80">
            Acepto los
            <button
              type="button"
              onClick={() => setIsTermsModalOpen(true)}
              className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-400/50 hover:decoration-emerald-300 mx-1"
            >
              términos y condiciones
            </button>
            de uso de la plataforma *
          </span>
        </label>
        {errors.acceptTerms && (
          <p className="text-red-400 text-sm ml-8">{errors.acceptTerms}</p>
        )}

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            name="acceptPrivacy"
            checked={formData.acceptPrivacy}
            onChange={handleChange}
            className={`w-5 h-5 text-emerald-500 bg-cosmo-800/30 border-emerald-900/20 rounded focus:ring-emerald-500/30 focus:ring-2 mt-1 ${
              errors.acceptPrivacy ? "border-red-500/50" : ""
            }`}
          />
          <span className="text-white/80">
            Acepto la
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="text-emerald-400 hover:text-emerald-300 underline decoration-emerald-400/50 hover:decoration-emerald-300 mx-1"
            >
              política de privacidad
            </button>
            y el tratamiento de mis datos personales *
          </span>
        </label>
        {errors.acceptPrivacy && (
          <p className="text-red-400 text-sm ml-8">{errors.acceptPrivacy}</p>
        )}
      </div>

      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-emerald-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-white">
              ¡Casi terminamos!
            </h3>
            <div className="mt-2 text-white/80">
              <p>
                Una vez que completes el registro, recibirás un email de
                confirmación y podrás acceder inmediatamente a tu panel de
                control.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Renderizar pasos específicos según el tipo de registro
  const renderCurrentStep = () => {
    switch (step) {
      case 1:
        return renderRegistrationTypeStep();
      case 2:
        return renderBasicInfoStep();
      case 3:
        // Paso específico según tipo de registro
        if (formData.registrationType === RegistrationType.COMPANY) {
          return renderCompanyStep();
        } else if (formData.registrationType === RegistrationType.BANK) {
          return renderBankStep();
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return renderInvestmentStep();
        }
        break;

      case 4:
        if (formData.registrationType === RegistrationType.COMPANY) {
          return renderTaxonomyStep();
        } else if (formData.registrationType === RegistrationType.BANK) {
          return renderStructuredProductsStep();
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return renderKYCStep();
        }
        break;

      case 5:
        if (formData.registrationType === RegistrationType.COMPANY) {
          return renderSustainabilityStep();
        } else if (formData.registrationType === RegistrationType.BANK) {
          return renderVerificationStep();
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return renderVerificationStep();
        }
        break;

      case 6:
        // Solo para empresas - verificación
        if (formData.registrationType === RegistrationType.COMPANY) {
          return renderVerificationStep();
        }
        break;

      default:
        return <div>Paso no implementado</div>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-16 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full">
        <div className="px-6 shadow-2xl sm:rounded-2xl sm:px-12 backdrop-blur-sm">
          {/* Progress bar */}
          {formData.registrationType && (
            <div className="mb-12 flex flex-col items-center gap-8">
              {/* Tipo de registro seleccionado */}
              <div className="text-center ">
                <div className="inline-flex items-center px-6 py-4 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 border border-emerald-500/30 rounded-xl backdrop-blur-sm">
                  <div className="flex items-center justify-center w-12 h-12 bg-emerald-500/20 rounded-lg mr-4">
                    {
                      getRegistrationTypeInfo()[
                        formData.registrationType as RegistrationType
                      ]?.icon
                    }
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-semibold text-white">
                      {formData.registrationType &&
                        getRegistrationTypeInfo()[
                          formData.registrationType as RegistrationType
                        ]?.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-sm text-emerald-400 hover:text-emerald-300 underline decoration-emerald-400/50 hover:decoration-emerald-300 transition-colors duration-200"
                    >
                      {t("auth.register_form.buttons.change_registration_type")}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                {steps.map((s, index) => (
                  <div key={s.number} className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                        step >= s.number
                          ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                          : "bg-cosmo-800/50 text-white/40 border border-emerald-900/30"
                      }`}
                    >
                      {s.number}
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`w-16 h-1 mx-3 rounded-full transition-all duration-500 ${
                          step > s.number ? "bg-emerald-500" : "bg-cosmo-800/50"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
              {/* <div className="text-center">
                <h3 className="text-xl font-semibold text-white mb-2">
                  {steps[step - 1]?.title}
                </h3>
                <p className="text-white/70">{steps[step - 1]?.description}</p>
              </div> */}
            </div>
          )}

          {/* Form content */}
          <div className="mb-12">{renderCurrentStep()}</div>

          {/* Debug: Botón de validación manual (solo en desarrollo) */}
          {process.env.NODE_ENV === "development" && (
            <div className="mb-4 text-center">
              <button
                type="button"
                onClick={() => {
                  console.log("=== VALIDACIÓN MANUAL COMPLETA ===");
                  try {
                    const registerSchema = createRegisterSchema(
                      formData.registrationType,
                      t
                    );
                    const validatedData = registerSchema.parse(formData);
                    console.log(
                      "✅ Validación completa exitosa:",
                      validatedData
                    );
                    alert("✅ Formulario válido - sin errores");
                  } catch (error) {
                    if (error instanceof z.ZodError) {
                      console.error("❌ Errores encontrados:");
                      error.errors.forEach((err) => {
                        console.error(
                          `- ${err.path.join(".")}: ${err.message}`
                        );
                      });
                      const errorList = error.errors
                        .map((err) => `${err.path.join(".")}: ${err.message}`)
                        .join("\n");
                      alert(`❌ Errores de validación:\n\n${errorList}`);
                    }
                  }
                }}
                className="px-3 py-1 text-xs bg-purple-100 text-purple-700 border border-purple-200 rounded hover:bg-purple-200"
              >
                🔍 Validar formulario completo (Debug)
              </button>
            </div>
          )}

          <div className="flex justify-between items-center">
            <Button
              type="button"
              onClick={handlePrevious}
              disabled={step <= 1}
              variant="ghost"
              size="md"
            >
              {t("auth.register_form.buttons.previous")}
            </Button>

            {step < maxStep ? (
              <Button
                type="button"
                onClick={handleNext}
                variant="primary"
                size="md"
                className="w-auto"
              >
                {t("auth.register_form.buttons.next")}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                variant="primary"
                size="md"
                loading={isLoading}
                loadingText={t("auth.register_form.buttons.registering")}
                className="w-auto"
              >
                {t("auth.register_form.buttons.create_account")}
              </Button>
            )}
          </div>

          {/* General error */}
          {generalError && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{generalError}</p>
            </div>
          )}

          {/* Debug: Mostrar todos los errores actuales */}
          {Object.keys(errors).length > 0 && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">
                🐛 Errores de validación detectados:
              </h4>
              <div className="space-y-1">
                {Object.entries(errors).map(([field, message]) => (
                  <div key={field} className="text-xs text-yellow-700">
                    <span className="font-mono bg-yellow-100 px-1 rounded">
                      {field}
                    </span>
                    : {message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Debug: Información del formulario */}
          {process.env.NODE_ENV === "development" && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <details className="text-xs">
                <summary className="text-blue-800 font-medium cursor-pointer">
                  🔍 Información de depuración (solo en desarrollo)
                </summary>
                <div className="mt-2 space-y-2 text-blue-700">
                  <div>
                    <strong>Paso actual:</strong> {step} de {maxStep}
                  </div>
                  <div>
                    <strong>Tipo de registro:</strong>
                    {formData.registrationType || "No seleccionado"}
                  </div>
                  <div>
                    <strong>Campos requeridos faltantes:</strong>
                    {Object.keys(errors).length === 0
                      ? "Ninguno"
                      : Object.keys(errors).join(", ")}
                  </div>
                  <div>
                    <strong>acceptTerms:</strong>
                    {formData.acceptTerms ? "✅" : "❌"}
                  </div>
                  <div>
                    <strong>acceptPrivacy:</strong>
                    {formData.acceptPrivacy ? "✅" : "❌"}
                  </div>
                  <div>
                    <strong>organizationName:</strong>
                    {formData.organizationName || "Vacío"}
                  </div>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
}
