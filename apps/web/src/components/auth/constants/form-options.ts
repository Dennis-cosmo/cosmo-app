// Constantes para las opciones de los formularios

// Países de operación (todos los países de la UE + países latinoamericanos)
export const OPERATING_COUNTRIES = [
  // Países de la Unión Europea (por orden alfabético)
  { value: "austria", key: "austria" },
  { value: "belgium", key: "belgium" },
  { value: "bulgaria", key: "bulgaria" },
  { value: "croatia", key: "croatia" },
  { value: "cyprus", key: "cyprus" },
  { value: "czech_republic", key: "czech_republic" },
  { value: "denmark", key: "denmark" },
  { value: "estonia", key: "estonia" },
  { value: "finland", key: "finland" },
  { value: "france", key: "france" },
  { value: "germany", key: "germany" },
  { value: "greece", key: "greece" },
  { value: "hungary", key: "hungary" },
  { value: "ireland", key: "ireland" },
  { value: "italy", key: "italy" },
  { value: "latvia", key: "latvia" },
  { value: "lithuania", key: "lithuania" },
  { value: "luxembourg", key: "luxembourg" },
  { value: "malta", key: "malta" },
  { value: "netherlands", key: "netherlands" },
  { value: "poland", key: "poland" },
  { value: "portugal", key: "portugal" },
  { value: "romania", key: "romania" },
  { value: "slovakia", key: "slovakia" },
  { value: "slovenia", key: "slovenia" },
  { value: "spain", key: "spain" },
  { value: "sweden", key: "sweden" },

  // Países latinoamericanos
  { value: "colombia", key: "colombia" },
  { value: "costa_rica", key: "costa_rica" },
  { value: "mexico", key: "mexico" },
  { value: "panama", key: "panama" },

  // Opción otros
  { value: "other", key: "other" },
];

// Tamaños de empresa
export const COMPANY_SIZES = [
  { value: "", key: "select" },
  { value: "1-10", key: "1-10" },
  { value: "11-50", key: "11-50" },
  { value: "51-200", key: "51-200" },
  { value: "201-1000", key: "201-1000" },
  { value: "1000+", key: "1000+" },
];

// Industrias
export const INDUSTRIES = [
  { value: "", key: "select" },
  { value: "technology", key: "technology" },
  { value: "manufacturing", key: "manufacturing" },
  { value: "retail", key: "retail" },
  { value: "finance", key: "finance" },
  { value: "healthcare", key: "healthcare" },
  { value: "education", key: "education" },
  { value: "energy", key: "energy" },
  { value: "transportation", key: "transportation" },
  { value: "agriculture", key: "agriculture" },
  { value: "construction", key: "construction" },
  { value: "consulting", key: "consulting" },
  { value: "other", key: "other" },
];

// Productos estructurados
export const STRUCTURED_PRODUCTS = [
  { value: "green_bonds", key: "green_bonds" },
  { value: "sustainability_loans", key: "sustainability_loans" },
  { value: "esg_funds", key: "esg_funds" },
  { value: "carbon_credits", key: "carbon_credits" },
  { value: "impact_investments", key: "impact_investments" },
  { value: "sustainable_derivatives", key: "sustainable_derivatives" },
];

// Niveles de sostenibilidad
export const SUSTAINABILITY_LEVELS = [
  { value: "", key: "select" },
  { value: "beginner", key: "beginner" },
  { value: "intermediate", key: "intermediate" },
  { value: "advanced", key: "advanced" },
  { value: "leader", key: "leader" },
];

// Objetivos de sostenibilidad
export const SUSTAINABILITY_GOALS = [
  { value: "carbon_reduction", key: "carbon_reduction" },
  { value: "waste_reduction", key: "waste_reduction" },
  { value: "renewable_energy", key: "renewable_energy" },
  { value: "water_conservation", key: "water_conservation" },
  { value: "sustainable_supply", key: "sustainable_supply" },
  { value: "circular_economy", key: "circular_economy" },
  { value: "esg_reporting", key: "esg_reporting" },
  { value: "employee_wellbeing", key: "employee_wellbeing" },
  { value: "community_impact", key: "community_impact" },
];

// Certificaciones
export const CERTIFICATIONS = [
  { value: "iso14001", key: "iso14001" },
  { value: "bcorp", key: "bcorp" },
  { value: "iso50001", key: "iso50001" },
  { value: "ecolabel", key: "ecolabel" },
  { value: "fairtrade", key: "fairtrade" },
  { value: "leed", key: "leed" },
  { value: "energy_star", key: "energy_star" },
  { value: "greenguard", key: "greenguard" },
  { value: "fsc", key: "fsc" },
];

// Rangos de presupuesto
export const BUDGET_RANGES = [
  { value: "", key: "select" },
  { value: "less_5000", key: "less_5000" },
  { value: "5000_20000", key: "5000_20000" },
  { value: "20000_50000", key: "20000_50000" },
  { value: "50000_100000", key: "50000_100000" },
  { value: "more_100000", key: "more_100000" },
];
