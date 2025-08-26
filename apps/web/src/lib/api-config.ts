/**
 * @deprecated Use /lib/api-urls.ts instead
 * This file is kept for backward compatibility
 */
import { 
  getApiBaseUrl, 
  getServerApiUrl as getServerApiUrlNew, 
  getClientApiUrl as getClientApiUrlNew 
} from './api-urls';

/**
 * @deprecated Use getApiBaseUrl from /lib/api-urls.ts
 */
export const getApiUrl = (isServerSide: boolean = false): string => {
  console.warn('⚠️ getApiUrl is deprecated. Use getApiBaseUrl from /lib/api-urls.ts');
  return getApiBaseUrl(isServerSide);
};

/**
 * @deprecated Use getServerApiUrl from /lib/api-urls.ts
 */
export const getServerApiUrl = () => {
  console.warn('⚠️ getServerApiUrl is deprecated. Use getServerApiUrl from /lib/api-urls.ts');
  return getServerApiUrlNew();
};

/**
 * @deprecated Use getClientApiUrl from /lib/api-urls.ts
 */
export const getClientApiUrl = () => {
  console.warn('⚠️ getClientApiUrl is deprecated. Use getClientApiUrl from /lib/api-urls.ts');
  return getClientApiUrlNew();
};

/**
 * Para verificar el entorno actual
 */
export const isProduction = process.env.NODE_ENV === 'production';
export const isDevelopment = process.env.NODE_ENV === 'development';

/**
 * URLs completas comunes
 */
export const API_ENDPOINTS = {
  // Servidor (para API routes, SSR)
  server: {
    analysisRequests: `${getServerApiUrl()}/analysis-requests`,
    auth: `${getServerApiUrl()}/auth`,
    users: `${getServerApiUrl()}/users`,
  },
  // Cliente (para frontend)
  client: {
    analysisRequests: `${getClientApiUrl()}/analysis-requests`,
    auth: `${getClientApiUrl()}/auth`,
    users: `${getClientApiUrl()}/users`,
  }
};