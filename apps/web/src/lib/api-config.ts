/**
 * Configuración de URLs para la API
 * Maneja automáticamente la diferencia entre cliente y servidor
 */

/**
 * Obtiene la URL correcta de la API según el contexto
 * @param isServerSide - true si se ejecuta en el servidor (SSR, API routes)
 * @returns URL de la API apropiada
 */
export const getApiUrl = (isServerSide: boolean = false): string => {
  if (isServerSide) {
    // En el servidor (contenedores Docker), priorizar SERVER_API_URL
    const serverUrl = process.env.SERVER_API_URL;
    const publicUrl = process.env.NEXT_PUBLIC_API_URL;
    
    // Si tenemos SERVER_API_URL, usarla (contenedores)
    if (serverUrl) {
      return serverUrl;
    }
    
    // Fallback a NEXT_PUBLIC_API_URL (desarrollo local sin Docker)
    return publicUrl || 'http://localhost:4000';
  } else {
    // En el cliente (navegador), siempre usar NEXT_PUBLIC_API_URL
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  }
};

/**
 * Alias para mayor claridad
 */
export const getServerApiUrl = () => getApiUrl(true);
export const getClientApiUrl = () => getApiUrl(false);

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