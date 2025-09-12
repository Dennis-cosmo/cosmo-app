export const GREEN_CATEGORIES = [
  "renewable_energy",
  "sustainable_transport",
  "eco_friendly_supplies",
  "carbon_offset",
  "waste_reduction",
];

export const EXPENSE_CATEGORIES = [
  "travel",
  "meals",
  "office_supplies",
  "utilities",
  "technology",
  "marketing",
  "consulting",
  "transportation",
  "accommodation",
  "other",
];

export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    PROFILE: "/auth/profile",
  },
  USERS: "/users",
  EXPENSES: "/expenses",
  REPORTS: "/reports",
};

// Export AI prompts constants
export * from "./ai-prompts.constants";
export * from "./erp.constants";
export * from "./sustainable.constants";

export * from "./company-types";
export * from "./funding-stages";
