"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import Link from "next/link";
import EUTaxonomySelector from "../ui/EUTaxonomySelector";
import { TaxonomyActivity } from "../../data/taxonomyData";
import { TermsModal } from "../modals/TermsModal";
import { PrivacyModal } from "../modals/PrivacyModal";
import { signIn } from "next-auth/react";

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
const createRegisterSchema = (registrationType: RegistrationType | "") => {
  // Esquema base común para todos los tipos (sin refinements)
  const baseFields = {
    // Campos básicos comunes
    email: z.string().email("Por favor, introduce un email válido"),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmPassword: z.string(),
    firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),

    // Tipo de registro
    registrationType: z.nativeEnum(RegistrationType, {
      required_error: "Debe seleccionar un tipo de registro",
    }),

    // CAMPOS COMUNES PARA TODOS LOS TIPOS
    operatingCountries: z
      .array(z.string())
      .min(1, "Debe seleccionar al menos un país"),

    // Verificación
    acceptTerms: z
      .boolean()
      .refine(
        (val) => val === true,
        "Debes aceptar los términos y condiciones"
      ),
    acceptPrivacy: z
      .boolean()
      .refine((val) => val === true, "Debes aceptar la política de privacidad"),
  };

  // Esquemas específicos según el tipo de registro
  if (registrationType === RegistrationType.COMPANY) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z
          .string()
          .min(2, "El nombre de la empresa es requerido"),
        companyLegalName: z.string().optional(),
        taxId: z.string().optional(),
        companySize: z.string().optional(),
        industry: z.string().optional(),
        website: z
          .string()
          .refine(urlValidator, "Por favor introduce una URL válida")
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
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
      });
  }

  if (registrationType === RegistrationType.BANK) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z.string().min(2, "El nombre del banco es requerido"),

        // Campo requerido para banco
        authorizedRepresentative: z
          .string()
          .min(2, "El representante autorizado es requerido"),

        // Detalles del banco (requeridos)
        bankDetails: z.object({
          representativePosition: z
            .string()
            .min(2, "El cargo del representante es requerido"),
          structuredProducts: z
            .array(z.string())
            .min(1, "Debe seleccionar al menos un producto"),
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
        message: "Las contraseñas no coinciden",
        path: ["confirmPassword"],
      });
  }

  if (registrationType === RegistrationType.INVESTMENT) {
    return z
      .object({
        ...baseFields,
        // Campo unificado para el nombre de la organización
        organizationName: z.string().min(2, "El nombre del fondo es requerido"),

        // Campo requerido para inversión
        authorizedRepresentative: z
          .string()
          .min(2, "El representante autorizado es requerido"),

        // Detalles de inversión (requeridos)
        investmentDetails: z.object({
          investmentType: z.nativeEnum(InvestmentType, {
            required_error: "El tipo de inversión es requerido",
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
        message: "Las contraseñas no coinciden",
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
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    });
};

// Opciones para los campos de selección
const companySizeOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "1-10", label: "1-10 empleados" },
  { value: "11-50", label: "11-50 empleados" },
  { value: "51-200", label: "51-200 empleados" },
  { value: "201-1000", label: "201-1000 empleados" },
  { value: "1000+", label: "Más de 1000 empleados" },
];

const industryOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "technology", label: "Tecnología" },
  { value: "manufacturing", label: "Manufactura" },
  { value: "retail", label: "Comercio minorista" },
  { value: "finance", label: "Servicios financieros" },
  { value: "healthcare", label: "Salud" },
  { value: "education", label: "Educación" },
  { value: "energy", label: "Energía" },
  { value: "transportation", label: "Transporte" },
  { value: "agriculture", label: "Agricultura" },
  { value: "construction", label: "Construcción" },
  { value: "consulting", label: "Consultoría" },
  { value: "other", label: "Otro" },
];

const operatingCountryOptions = [
  { value: "spain", label: "España" },
  { value: "france", label: "Francia" },
  { value: "germany", label: "Alemania" },
  { value: "italy", label: "Italia" },
  { value: "portugal", label: "Portugal" },
  { value: "netherlands", label: "Países Bajos" },
  { value: "belgium", label: "Bélgica" },
  { value: "austria", label: "Austria" },
  { value: "poland", label: "Polonia" },
  { value: "colombia", label: "Colombia" },
  { value: "costa_rica", label: "Costa Rica" },
  { value: "panama", label: "Panamá" },
  { value: "mexico", label: "México" },
  { value: "other", label: "Otro" },
];

const structuredProductsOptions = [
  { value: "green_bonds", label: "Bonos verdes" },
  { value: "sustainability_loans", label: "Préstamos de sostenibilidad" },
  { value: "esg_funds", label: "Fondos ESG" },
  { value: "carbon_credits", label: "Créditos de carbono" },
  { value: "impact_investments", label: "Inversiones de impacto" },
  { value: "sustainable_derivatives", label: "Derivados sostenibles" },
];

const sustainabilityLevelOptions = [
  { value: "", label: "Seleccionar..." },
  {
    value: "beginner",
    label: "Principiante - Comenzando el viaje de sostenibilidad",
  },
  {
    value: "intermediate",
    label: "Intermedio - Implementando algunas prácticas",
  },
  {
    value: "advanced",
    label: "Avanzado - Programa de sostenibilidad establecido",
  },
  {
    value: "leader",
    label: "Líder - Referente en sostenibilidad en la industria",
  },
];

const sustainabilityGoalsOptions = [
  { value: "carbon_reduction", label: "Reducción de huella de carbono" },
  { value: "waste_reduction", label: "Reducción de residuos" },
  { value: "renewable_energy", label: "Transición a energías renovables" },
  { value: "water_conservation", label: "Conservación del agua" },
  { value: "sustainable_supply", label: "Cadena de suministro sostenible" },
  { value: "circular_economy", label: "Economía circular" },
  { value: "esg_reporting", label: "Informes ESG" },
  { value: "employee_wellbeing", label: "Bienestar de empleados" },
  { value: "community_impact", label: "Impacto en la comunidad" },
];

const certificationsOptions = [
  { value: "iso14001", label: "ISO 14001" },
  { value: "bcorp", label: "B Corp" },
  { value: "iso50001", label: "ISO 50001" },
  { value: "ecolabel", label: "EU Ecolabel" },
  { value: "fairtrade", label: "Fairtrade" },
  { value: "leed", label: "LEED" },
  { value: "energy_star", label: "Energy Star" },
  { value: "greenguard", label: "GREENGUARD" },
  { value: "fsc", label: "FSC" },
];

const budgetRangeOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "less_5000", label: "Menos de 5.000€ al año" },
  { value: "5000_20000", label: "Entre 5.000€ y 20.000€ al año" },
  { value: "20000_50000", label: "Entre 20.000€ y 50.000€ al año" },
  { value: "50000_100000", label: "Entre 50.000€ y 100.000€ al año" },
  { value: "more_100000", label: "Más de 100.000€ al año" },
];

// Títulos y descripciones para cada tipo de registro
const registrationTypeInfo = {
  [RegistrationType.COMPANY]: {
    title: "Registro de Empresa",
    description:
      "Para empresas que buscan clasificar y reportar sus actividades según la taxonomía de la UE",
    icon: "🏢",
  },
  [RegistrationType.BANK]: {
    title: "Registro de Banco",
    description:
      "Para instituciones financieras que ofrecen productos estructurados sostenibles",
    icon: "🏦",
  },
  [RegistrationType.INVESTMENT]: {
    title: "Registro de Inversión",
    description:
      "Para fondos de inversión y gestoras especializadas en inversión sostenible",
    icon: "📈",
  },
};

export default function RegisterForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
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
          title: "Tipo",
          description: "Selecciona el tipo de registro",
        },
      ];
    }

    switch (type) {
      case RegistrationType.COMPANY:
        return [
          { number: 1, title: "Tipo", description: "Tipo de registro" },
          { number: 2, title: "Cuenta", description: "Información básica" },
          {
            number: 3,
            title: "Empresa",
            description: "Detalles de la empresa",
          },
          {
            number: 4,
            title: "Taxonomía",
            description: "Clasificación de actividades",
          },
          {
            number: 5,
            title: "Sostenibilidad",
            description: "Objetivos y certificaciones",
          },
          {
            number: 6,
            title: "Verificación",
            description: "Términos y condiciones",
          },
        ];
      case RegistrationType.BANK:
        return [
          { number: 1, title: "Tipo", description: "Tipo de registro" },
          { number: 2, title: "Cuenta", description: "Información básica" },
          {
            number: 3,
            title: "Banco",
            description: "Detalles de la institución",
          },
          {
            number: 4,
            title: "Productos",
            description: "Productos estructurados",
          },
          {
            number: 5,
            title: "Verificación",
            description: "Términos y condiciones",
          },
        ];
      case RegistrationType.INVESTMENT:
        return [
          { number: 1, title: "Tipo", description: "Tipo de registro" },
          { number: 2, title: "Cuenta", description: "Información básica" },
          { number: 3, title: "Inversión", description: "Detalles del fondo" },
          {
            number: 4,
            title: "Documentación",
            description: "KYC y certificaciones",
          },
          {
            number: 5,
            title: "Verificación",
            description: "Términos y condiciones",
          },
        ];
      default:
        return [
          {
            number: 1,
            title: "Tipo",
            description: "Selecciona el tipo de registro",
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
            required_error: "Debe seleccionar un tipo de registro",
          }),
        });

      case 2:
        // Paso de información básica (común para todos)
        return z
          .object({
            email: z.string().email("Por favor, introduce un email válido"),
            password: z
              .string()
              .min(8, "La contraseña debe tener al menos 8 caracteres"),
            confirmPassword: z.string(),
            firstName: z
              .string()
              .min(2, "El nombre debe tener al menos 2 caracteres"),
            lastName: z
              .string()
              .min(2, "El apellido debe tener al menos 2 caracteres"),
            operatingCountries: z
              .array(z.string())
              .min(1, "Debe seleccionar al menos un país"),
          })
          .refine((data) => data.password === data.confirmPassword, {
            message: "Las contraseñas no coinciden",
            path: ["confirmPassword"],
          });

      case 3:
        // Paso específico según tipo de registro
        if (formData.registrationType === RegistrationType.COMPANY) {
          return z.object({
            organizationName: z
              .string()
              .min(2, "El nombre de la empresa es requerido"),
            companyLegalName: z.string().optional(),
            taxId: z.string().optional(),
            companySize: z.string().optional(),
            industry: z.string().optional(),
            website: z
              .string()
              .refine(urlValidator, "URL no válida")
              .optional()
              .or(z.literal("")),
            address: z.string().optional(),
          });
        } else if (formData.registrationType === RegistrationType.BANK) {
          return z.object({
            organizationName: z
              .string()
              .min(2, "El nombre del banco es requerido"),
            authorizedRepresentative: z
              .string()
              .min(2, "El representante autorizado es requerido"),
            bankDetails: z
              .object({
                representativePosition: z
                  .string()
                  .min(2, "El cargo del representante es requerido"),
              })
              .partial(),
          });
        } else if (formData.registrationType === RegistrationType.INVESTMENT) {
          return z.object({
            organizationName: z
              .string()
              .min(2, "El nombre del fondo es requerido"),
            authorizedRepresentative: z
              .string()
              .min(2, "El representante autorizado es requerido"),
            investmentDetails: z
              .object({
                investmentType: z.nativeEnum(InvestmentType, {
                  required_error: "El tipo de inversión es requerido",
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
                .min(1, "Debe seleccionar al menos un producto"),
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
              .refine((val) => val === true, "Debes aceptar los términos"),
            acceptPrivacy: z
              .boolean()
              .refine(
                (val) => val === true,
                "Debes aceptar la política de privacidad"
              ),
          });
        }
        break;

      case 6:
        // Solo para empresas - verificación
        return z.object({
          acceptTerms: z
            .boolean()
            .refine((val) => val === true, "Debes aceptar los términos"),
          acceptPrivacy: z
            .boolean()
            .refine(
              (val) => val === true,
              "Debes aceptar la política de privacidad"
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
      const registerSchema = createRegisterSchema(formData.registrationType);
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

      const response = await fetch("/api/register", {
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

      // Auto-login después del registro exitoso
      const signInResult = await signIn("credentials", {
        email: validatedData.email,
        password: validatedData.password,
        redirect: false,
      });

      if (signInResult?.ok) {
        router.push("/dashboard");
      } else {
        router.push(
          "/login?message=Registro exitoso. Por favor, inicia sesión."
        );
      }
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
  const renderRegistrationTypeStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Selecciona el tipo de registro
        </h2>
        <p className="text-gray-600">
          Elige la opción que mejor describa tu organización
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(registrationTypeInfo).map(([key, info]) => (
          <div
            key={key}
            className={`border-2 rounded-lg p-6 cursor-pointer transition-all hover:shadow-lg ${
              formData.registrationType === key
                ? "border-green-500 bg-green-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
            onClick={() => {
              handleChangeRegistrationType(key as RegistrationType);
            }}
          >
            <div className="text-center">
              <div className="text-4xl mb-3">{info.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {info.title}
              </h3>
              <p className="text-sm text-gray-600">{info.description}</p>
            </div>
            <div className="mt-4 flex justify-center">
              <div
                className={`w-4 h-4 rounded-full border-2 ${
                  formData.registrationType === key
                    ? "bg-green-500 border-green-500"
                    : "border-gray-300"
                }`}
              >
                {formData.registrationType === key && (
                  <div className="w-full h-full rounded-full bg-white scale-50"></div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {errors.registrationType && (
        <p className="text-red-500 text-sm mt-2">{errors.registrationType}</p>
      )}
    </div>
  );

  // Renderizar paso de información básica
  const renderBasicInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Información de la cuenta
        </h2>
        <p className="text-gray-600">Crea tu cuenta para comenzar</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre *
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.firstName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Tu nombre"
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Apellido *
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.lastName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Tu apellido"
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email *
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
            errors.email ? "border-red-500" : "border-gray-300"
          }`}
          placeholder="tu@email.com"
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">{errors.email}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contraseña *
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.password ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Confirmar contraseña *
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.confirmPassword ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="••••••••"
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">
              {errors.confirmPassword}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Países de operación *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-3">
          {operatingCountryOptions.map((country) => (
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
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm">{country.label}</span>
            </label>
          ))}
        </div>
        {errors.operatingCountries && (
          <p className="text-red-500 text-sm mt-1">
            {errors.operatingCountries}
          </p>
        )}
      </div>
    </div>
  );

  // Renderizar paso de información específica de empresa
  const renderCompanyStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Información de la empresa
        </h2>
        <p className="text-gray-600">Proporciona los detalles de tu empresa</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.registrationType === RegistrationType.COMPANY
              ? "Nombre de la empresa *"
              : formData.registrationType === RegistrationType.BANK
                ? "Nombre del banco *"
                : "Nombre del fondo *"}
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.organizationName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder={
              formData.registrationType === RegistrationType.COMPANY
                ? "Nombre comercial"
                : formData.registrationType === RegistrationType.BANK
                  ? "Nombre del banco"
                  : "Nombre del fondo"
            }
          />
          {errors.organizationName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre legal de la empresa
          </label>
          <input
            type="text"
            name="companyLegalName"
            value={formData.companyLegalName}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Nombre legal/fiscal"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            NIF/CIF
          </label>
          <input
            type="text"
            name="taxId"
            value={formData.taxId}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="A12345678"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tamaño de la empresa
          </label>
          <select
            name="companySize"
            value={formData.companySize}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {companySizeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sector
          </label>
          <select
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {industryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sitio web
          </label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.website ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="https://tuempresa.com"
          />
          {errors.website && (
            <p className="text-red-500 text-sm mt-1">{errors.website}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Dirección
        </label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Dirección completa de la empresa"
        />
      </div>
    </div>
  );

  // Renderizar paso de información específica de banco
  const renderBankStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Información del banco
        </h2>
        <p className="text-gray-600">
          Proporciona los detalles de tu institución financiera
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre del banco *
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.organizationName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Nombre del banco"
          />
          {errors.organizationName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Representante autorizado *
          </label>
          <input
            type="text"
            name="authorizedRepresentative"
            value={formData.authorizedRepresentative}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.authorizedRepresentative
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Nombre del representante autorizado"
          />
          {errors.authorizedRepresentative && (
            <p className="text-red-500 text-sm mt-1">
              {errors.authorizedRepresentative}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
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
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors["bankDetails.representativePosition"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Director, Gerente, etc."
          />
          {errors["bankDetails.representativePosition"] && (
            <p className="text-red-500 text-sm mt-1">
              {errors["bankDetails.representativePosition"]}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Número de licencia o autorización"
        />
      </div>
    </div>
  );

  // Renderizar paso de información específica de inversión
  const renderInvestmentStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Información de inversión
        </h2>
        <p className="text-gray-600">
          Proporciona los detalles de tu fondo de inversión
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre del fondo *
          </label>
          <input
            type="text"
            name="organizationName"
            value={formData.organizationName}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.organizationName ? "border-red-500" : "border-gray-300"
            }`}
            placeholder="Nombre del fondo de inversión"
          />
          {errors.organizationName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.organizationName}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Representante autorizado *
          </label>
          <input
            type="text"
            name="authorizedRepresentative"
            value={formData.authorizedRepresentative}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
              errors.authorizedRepresentative
                ? "border-red-500"
                : "border-gray-300"
            }`}
            placeholder="Nombre del representante autorizado"
          />
          {errors.authorizedRepresentative && (
            <p className="text-red-500 text-sm mt-1">
              {errors.authorizedRepresentative}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
            errors["investmentDetails.investmentType"]
              ? "border-red-500"
              : "border-gray-300"
          }`}
        >
          <option value="">Seleccionar...</option>
          {Object.values(InvestmentType).map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors["investmentDetails.investmentType"] && (
          <p className="text-red-500 text-sm mt-1">
            {errors["investmentDetails.investmentType"]}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Número de registro legal"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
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
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Nombre del beneficiario final"
          />
        </div>
      </div>
    </div>
  );

  // Renderizar paso de taxonomía de la UE (solo para empresas)
  const renderTaxonomyStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Taxonomía de la UE
        </h2>
        <p className="text-gray-600">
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

      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-blue-400"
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
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Información sobre la taxonomía
            </h3>
            <div className="mt-2 text-sm text-blue-700">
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
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Productos estructurados
        </h2>
        <p className="text-gray-600">
          Selecciona los productos sostenibles que ofreces
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Productos estructurados sostenibles *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {structuredProductsOptions.map((product) => (
            <label
              key={product.value}
              className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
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
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm font-medium">{product.label}</span>
            </label>
          ))}
        </div>
        {errors["bankDetails.structuredProducts"] && (
          <p className="text-red-500 text-sm mt-2">
            {errors["bankDetails.structuredProducts"]}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Información adicional sobre licencias o certificaciones regulatorias"
        />
      </div>
    </div>
  );

  // Renderizar paso de documentación KYC (solo para inversiones)
  const renderKYCStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Documentación y certificaciones
        </h2>
        <p className="text-gray-600">
          Información adicional para verificación KYC
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Número de registro en el regulador correspondiente"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Nombre completo del beneficiario final"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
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
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Describe tu estrategia de certificación ESG y los estándares que sigues"
        />
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-yellow-400"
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
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              Verificación de documentos
            </h3>
            <div className="mt-2 text-sm text-yellow-700">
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
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Objetivos de sostenibilidad
        </h2>
        <p className="text-gray-600">
          Cuéntanos sobre tus iniciativas de sostenibilidad
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nivel de madurez en sostenibilidad
        </label>
        <select
          name="sustainabilityLevel"
          value={formData.sustainabilityLevel}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {sustainabilityLevelOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Objetivos de sostenibilidad
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sustainabilityGoalsOptions.map((goal) => (
            <label
              key={goal.value}
              className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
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
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm">{goal.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-4">
          Certificaciones actuales
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {certificationsOptions.map((cert) => (
            <label
              key={cert.value}
              className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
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
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm">{cert.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Presupuesto anual para sostenibilidad
        </label>
        <select
          name="sustainabilityBudgetRange"
          value={formData.sustainabilityBudgetRange}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {budgetRangeOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notas adicionales
        </label>
        <textarea
          name="sustainabilityNotes"
          value={formData.sustainabilityNotes}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Cuéntanos más sobre tus iniciativas de sostenibilidad, desafíos o planes futuros..."
        />
      </div>
    </div>
  );

  // Renderizar paso de verificación (términos y condiciones)
  const renderVerificationStep = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Verificación y términos
        </h2>
        <p className="text-gray-600">
          Acepta los términos para completar el registro
        </p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Resumen de tu registro
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Tipo de registro:</span>
            <span className="font-medium">
              {formData.registrationType &&
                registrationTypeInfo[
                  formData.registrationType as RegistrationType
                ]?.title}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Nombre:</span>
            <span className="font-medium">
              {formData.firstName} {formData.lastName}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Email:</span>
            <span className="font-medium">{formData.email}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">
              {formData.registrationType === RegistrationType.COMPANY
                ? "Empresa:"
                : formData.registrationType === RegistrationType.BANK
                  ? "Banco:"
                  : "Fondo:"}
            </span>
            <span className="font-medium">{formData.organizationName}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Países:</span>
            <span className="font-medium">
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

      <div className="space-y-4">
        <label className="flex items-start space-x-3">
          <input
            type="checkbox"
            name="acceptTerms"
            checked={formData.acceptTerms}
            onChange={handleChange}
            className={`w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 mt-1 ${
              errors.acceptTerms ? "border-red-500" : ""
            }`}
          />
          <span className="text-sm text-gray-700">
            Acepto los
            <button
              type="button"
              onClick={() => setIsTermsModalOpen(true)}
              className="text-green-600 hover:text-green-500 underline"
            >
              términos y condiciones
            </button>
            de uso de la plataforma *
          </span>
        </label>
        {errors.acceptTerms && (
          <p className="text-red-500 text-sm ml-7">{errors.acceptTerms}</p>
        )}

        <label className="flex items-start space-x-3">
          <input
            type="checkbox"
            name="acceptPrivacy"
            checked={formData.acceptPrivacy}
            onChange={handleChange}
            className={`w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 mt-1 ${
              errors.acceptPrivacy ? "border-red-500" : ""
            }`}
          />
          <span className="text-sm text-gray-700">
            Acepto la
            <button
              type="button"
              onClick={() => setIsPrivacyModalOpen(true)}
              className="text-green-600 hover:text-green-500 underline"
            >
              política de privacidad
            </button>
            y el tratamiento de mis datos personales *
          </span>
        </label>
        {errors.acceptPrivacy && (
          <p className="text-red-500 text-sm ml-7">{errors.acceptPrivacy}</p>
        )}
      </div>

      <div className="bg-green-50 border border-green-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-green-400"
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
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              ¡Casi terminamos!
            </h3>
            <div className="mt-2 text-sm text-green-700">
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
        // Paso de selección de tipo
        return renderRegistrationTypeStep();

      case 2:
        // Paso de información básica (común para todos)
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
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-4xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Header */}
          <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
            <h1 className="text-center text-3xl font-extrabold text-gray-900">
              Crear cuenta
            </h1>
            <p className="mt-2 text-center text-sm text-gray-600">
              ¿Ya tienes una cuenta?
              <Link
                href="/login"
                className="font-medium text-green-600 hover:text-green-500"
              >
                Inicia sesión
              </Link>
            </p>
          </div>

          {/* Progress bar */}
          {formData.registrationType && (
            <div className="mb-8">
              {/* Tipo de registro seleccionado */}
              <div className="text-center mb-4">
                <div className="inline-flex items-center px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                  <span className="text-2xl mr-2">
                    {
                      registrationTypeInfo[
                        formData.registrationType as RegistrationType
                      ]?.icon
                    }
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-medium text-green-800">
                      {formData.registrationType &&
                        registrationTypeInfo[
                          formData.registrationType as RegistrationType
                        ]?.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs text-green-600 hover:text-green-500 underline"
                    >
                      Cambiar tipo de registro
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                {steps.map((s, index) => (
                  <div key={s.number} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        step >= s.number
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {s.number}
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`w-12 h-1 mx-2 ${
                          step > s.number ? "bg-green-600" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <h3 className="text-lg font-medium text-gray-900">
                  {steps[step - 1]?.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {steps[step - 1]?.description}
                </p>
              </div>
            </div>
          )}

          {/* Form content */}
          <div className="mb-8">{renderCurrentStep()}</div>

          {/* Debug: Botón de validación manual (solo en desarrollo) */}
          {process.env.NODE_ENV === "development" && (
            <div className="mb-4 text-center">
              <button
                type="button"
                onClick={() => {
                  console.log("=== VALIDACIÓN MANUAL COMPLETA ===");
                  try {
                    const registerSchema = createRegisterSchema(
                      formData.registrationType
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

          {/* Navigation buttons */}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={step <= 1}
              className={`px-4 py-2 border border-gray-300 rounded-md text-sm font-medium ${
                step <= 1
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              Anterior
            </button>

            {step < maxStep ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
              >
                {isLoading ? "Registrando..." : "Crear cuenta"}
              </button>
            )}
          </div>

          {/* General error */}
          {generalError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm">{generalError}</p>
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
