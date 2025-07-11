import { ReactNode } from "react";
import { RegistrationType } from "../enums/registration-types";

export interface RegistrationTypeInfo {
  title: string;
  description: string;
  icon: ReactNode;
}

export const getRegistrationTypeInfo = (
  t: (key: string) => string
): Record<RegistrationType, RegistrationTypeInfo> => ({
  [RegistrationType.COMPANY]: {
    title: t("auth.register_form.registration_types.company.title"),
    description: t("auth.register_form.registration_types.company.description"),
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
