"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

// Import translations directly
import commonEs from "../locales/es/common.json";
import commonEn from "../locales/en/common.json";
import commonDe from "../locales/de/common.json";

interface I18nContextType {
  currentLanguage: string;
  changeLanguage: (lng: string) => void;
  t: (
    key: string,
    variables?: Record<string, string | number>,
    defaultValue?: string
  ) => string;
  tArray: (key: string, defaultValue?: string[]) => string[];
  isReady: boolean;
}

const I18nContext = createContext<I18nContextType | null>(null);

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within a I18nProvider");
  }
  return context;
};

// Static translations
const translations = {
  es: commonEs,
  en: commonEn,
  de: commonDe,
};

// Get translation function for arrays
const getTranslationArray = (
  key: string,
  language: string,
  defaultValue?: string[]
): string[] => {
  const langTranslations =
    translations[language as keyof typeof translations] || translations.en;
  const keys = key.split(".");
  let value: any = langTranslations;

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k];
    } else {
      return defaultValue || [];
    }
  }

  return Array.isArray(value) ? value : defaultValue || [];
};

//  translation function
const getTranslation = (
  key: string,
  language: string,
  variables?: Record<string, string | number>,
  defaultValue?: string
): string => {
  const langTranslations =
    translations[language as keyof typeof translations] || translations.en;
  const keys = key.split(".");
  let value: any = langTranslations;

  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = value[k];
    } else {
      return defaultValue || key;
    }
  }

  let result = typeof value === "string" ? value : defaultValue || key;

  // Handle variable interpolation
  if (variables && typeof result === "string") {
    Object.entries(variables).forEach(([varName, varValue]) => {
      result = result.replace(
        new RegExp(`\\{${varName}\\}`, "g"),
        String(varValue)
      );
    });
  }

  return result;
};

interface I18nProviderProps {
  children: React.ReactNode;
}

export function I18nProvider({ children }: I18nProviderProps) {
  const [currentLanguage, setCurrentLanguage] = useState("en");

  useEffect(() => {
    // Only run on client side
    if (typeof window !== "undefined") {
      const savedLanguage = localStorage.getItem("cosmo-locale");
      if (savedLanguage && (savedLanguage === "es" || savedLanguage === "en" || savedLanguage === "de")) {
        setCurrentLanguage(savedLanguage);
      }
    }
  }, []);

  const changeLanguage = useCallback((lng: string) => {
    if (lng === "es" || lng === "en" || lng === "de") {
      setCurrentLanguage(lng);
      if (typeof window !== "undefined") {
        localStorage.setItem("cosmo-locale", lng);
      }
    }
  }, []);

  const t = useCallback((
    key: string,
    variables?: Record<string, string | number>,
    defaultValue?: string
  ): string => {
    return getTranslation(key, currentLanguage, variables, defaultValue);
  }, [currentLanguage]);

  const tArray = useCallback((key: string, defaultValue?: string[]): string[] => {
    return getTranslationArray(key, currentLanguage, defaultValue);
  }, [currentLanguage]);

  const contextValue: I18nContextType = useMemo(() => ({
    currentLanguage,
    changeLanguage,
    t,
    tArray,
    isReady: true,
  }), [currentLanguage, changeLanguage, t, tArray]);

  return (
    <I18nContext.Provider value={contextValue}>{children}</I18nContext.Provider>
  );
}
