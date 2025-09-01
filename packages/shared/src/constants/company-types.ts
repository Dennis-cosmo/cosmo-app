// Constantes para tipos de empresa
export const COMPANY_TYPES = [
  { value: "private", key: "private" },
  { value: "public", key: "public" },
  { value: "state_owned", key: "state_owned" },
  { value: "cooperative", key: "cooperative" },
  { value: "non_profit", key: "non_profit" },
] as const;

// Tipo para los valores de company type
export type CompanyTypeValue = (typeof COMPANY_TYPES)[number]["value"];

// Tipo para las claves de traducción
export type CompanyTypeKey = (typeof COMPANY_TYPES)[number]["key"];

// Función helper para obtener opciones traducidas
export const getCompanyTypeOptions = (t: (key: string) => string) =>
  COMPANY_TYPES.map((type) => ({
    value: type.value,
    label: t(`company_types.${type.key}`),
    key: type.key,
  }));
