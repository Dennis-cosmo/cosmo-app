/**
 * CONFIGURACIÓN CONSOLIDADA DE URLS DE API
 * Archivo único para manejar todas las URLs de la API
 * Elimina duplicación y conflictos entre archivos
 */

/**
 * Determina si estamos ejecutándose en el lado del servidor
 */
const isServerSide = typeof window === 'undefined';

/**
 * Obtiene la URL base de la API según el contexto
 * @param forceServerSide - Forzar comportamiento server-side
 * @returns URL base de la API
 */
export const getApiBaseUrl = (forceServerSide: boolean = false): string => {
  const useServerSide = isServerSide || forceServerSide;
  
  if (useServerSide) {
    // Servidor: usar API_INTERNAL_URL primero (Docker), luego SERVER_API_URL, luego NEXT_PUBLIC_API_URL como fallback
    const internalUrl = process.env.API_INTERNAL_URL;
    const serverUrl = process.env.SERVER_API_URL;
    const publicUrl = process.env.NEXT_PUBLIC_API_URL;

    if (internalUrl) {
      return internalUrl;
    }

    if (serverUrl) {
      return serverUrl;
    }

    if (publicUrl) {
      return publicUrl;
    }

    return 'http://localhost:4000';
  } else {
    // Cliente: usar NEXT_PUBLIC_API_URL o ruta relativa en producción
    const publicUrl = process.env.NEXT_PUBLIC_API_URL;
    
    if (publicUrl) {
      return publicUrl;
    }
    
    return 'http://localhost:4000';
  }
};

/**
 * Para usar en API routes (server-side)
 */
export const getServerApiUrl = (): string => getApiBaseUrl(true);

/**
 * Para usar en componentes cliente
 */
export const getClientApiUrl = (): string => getApiBaseUrl(false);

/**
 * Para peticiones que deben usar rutas relativas (navegador)
 */
export const getRelativeApiUrl = (): string => {
  // En el navegador, usar rutas relativas que serán manejadas por next.config.js rewrites
  if (typeof window !== 'undefined') {
    return '';  // Ruta relativa vacía para usar /api/...
  }
  return getServerApiUrl();
};

/**
 * Utilidad para construir URLs completas de endpoints
 */
export const buildApiUrl = (endpoint: string, useServerSide: boolean = isServerSide): string => {
  const baseUrl = getApiBaseUrl(useServerSide);
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  return `${baseUrl}/${cleanEndpoint}`;
};

/**
 * Utilidad para construir URLs relativas para el cliente
 */
export const buildRelativeApiUrl = (endpoint: string): string => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `/api${cleanEndpoint}`;
};

/**
 * Configuración de environment
 */
export const isProduction = process.env.NODE_ENV === 'production';
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isDeploymentProduction = process.env.DEPLOYMENT_ENV === 'production';

/**
 * Debug utilities
 */
export const getApiConfig = () => ({
  environment: {
    NODE_ENV: process.env.NODE_ENV,
    DEPLOYMENT_ENV: process.env.DEPLOYMENT_ENV,
    isServerSide,
  },
  urls: {
    API_INTERNAL_URL: process.env.API_INTERNAL_URL,
    SERVER_API_URL: process.env.SERVER_API_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    computed: {
      server: getServerApiUrl(),
      client: getClientApiUrl(),
      relative: getRelativeApiUrl(),
    }
  }
});

// Log configuration in development
if (isDevelopment && isServerSide) {
  console.log('🔧 API Configuration:', getApiConfig());
}