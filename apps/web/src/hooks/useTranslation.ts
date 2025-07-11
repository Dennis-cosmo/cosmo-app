import { useI18n } from "../providers";

/**
 * Simple translation hook that works with SSG/SSR
 */
export function useTranslation() {
  const { t, tArray, currentLanguage, changeLanguage, isReady } = useI18n();

  return {
    t,
    tArray,
    currentLanguage,
    changeLanguage,
    isReady,
    isLoading: false,
  };
}

/**
 * Hook for translated text with fallback
 */
export function useSimpleTranslatedText(
  key: string,
  defaultValue?: string
): string {
  const { t } = useI18n();
  return t(key, defaultValue);
}

// Alias para mantener compatibilidad
export const useTranslatedText = useSimpleTranslatedText;
