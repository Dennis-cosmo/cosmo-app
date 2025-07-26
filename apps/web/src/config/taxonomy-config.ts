export interface TaxonomyConfig {
  source: "EU" | "CO" | "CR" | "PA" | "CUSTOM";
  country: string;
  name: string;
  flag: string;
  available: boolean;
  apiEndpoint?: string;
  documentation?: string;
  description?: string;
}

export const TAXONOMY_CONFIGS: TaxonomyConfig[] = [
  {
    source: "EU",
    country: "EU",
    name: "European Union",
    flag: "🇪🇺",
    available: true,
    apiEndpoint: "https://webgate.ec.europa.eu/sft/api/v1",
    documentation: "https://finance.ec.europa.eu/sustainable-finance/tools-and-standards/eu-taxonomy-sustainable-activities_en",
    description: "EU Sustainable Finance Taxonomy for climate change mitigation and adaptation",
  },
  {
    source: "CO",
    country: "CO",
    name: "Colombia",
    flag: "🇨🇴",
    available: true,
    apiEndpoint: "/api/taxonomy/colombia",
    documentation: "https://www.minambiente.gov.co/",
    description: "Colombian taxonomy for sustainable activities",
  },
  {
    source: "CR",
    country: "CR",
    name: "Costa Rica",
    flag: "🇨🇷",
    available: true,
    apiEndpoint: "/api/taxonomy/costa-rica",
    documentation: "https://www.minae.go.cr/",
    description: "Costa Rican taxonomy for sustainable activities",
  },
  {
    source: "PA",
    country: "PA",
    name: "Panamá",
    flag: "🇵🇦",
    available: true,
    apiEndpoint: "/api/taxonomy/panama",
    documentation: "https://www.miambiente.gob.pa/",
    description: "Panamanian taxonomy for sustainable activities",
  },
  {
    source: "CUSTOM",
    country: "CUSTOM",
    name: "Custom",
    flag: "🌍",
    available: true,
    description: "Custom taxonomy for other countries",
  },
];

export const getTaxonomyConfig = (source: string): TaxonomyConfig | undefined => {
  return TAXONOMY_CONFIGS.find(config => config.source === source);
};

export const getAvailableTaxonomies = (): TaxonomyConfig[] => {
  return TAXONOMY_CONFIGS.filter(config => config.available);
};

export const getTaxonomyByCountry = (country: string): TaxonomyConfig | undefined => {
  return TAXONOMY_CONFIGS.find(config => config.country === country);
}; 