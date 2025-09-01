// Constantes para etapas de financiamiento
export const FUNDING_STAGES = [
  { value: "bootstrap", key: "bootstrap" },
  { value: "seed", key: "seed" },
  { value: "series-a", key: "series-a" },
  { value: "series-b", key: "series-b" },
  { value: "series-c", key: "series-c" },
  { value: "ipo", key: "ipo" },
  { value: "acquired", key: "acquired" },
] as const;

// Tipo para los valores de funding stage
export type FundingStageValue = (typeof FUNDING_STAGES)[number]["value"];

// Tipo para las claves de traducción
export type FundingStageKey = (typeof FUNDING_STAGES)[number]["key"];

// Función helper para obtener opciones traducidas
export const getFundingStageOptions = (t: (key: string) => string) =>
  FUNDING_STAGES.map((stage) => ({
    value: stage.value,
    label: t(`funding_stages.${stage.key}`),
    key: stage.key,
  }));
