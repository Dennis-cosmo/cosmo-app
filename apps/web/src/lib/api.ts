import { getSession } from "next-auth/react";

// Configurar URLs de API correctamente para ambos entornos
const getApiUrl = () => {
  // En el navegador (client-side): usar ruta relativa que se reescribe
  if (typeof window !== "undefined") {
    console.log("🌐 Ejecutándose en el navegador, usando URL relativa: /api");
    return "/api";
  }

  // En el servidor (server-side): usar la URL correcta según el entorno
  // En Docker usa SERVER_API_URL, en local usa NEXT_PUBLIC_API_URL
  const serverUrl =
    process.env.SERVER_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000";
  console.log("🖥️ Ejecutándose en el servidor, usando URL:", serverUrl);
  return serverUrl;
};

const API_CONFIG = {
  // Para peticiones del navegador, usamos una URL relativa que será
  // redirigida por los `rewrites` de Next.js. Esto evita problemas de CORS.
  // Para peticiones del servidor, usamos la URL absoluta de la API.
  baseUrl: getApiUrl(),
  defaultTimeout: 30000,
  retryCount: 1,
};

/**
 * Clase ApiError para errores específicos de la API
 */
export class ApiError extends Error {
  status: number;
  statusText: string;
  data: any;

  constructor(status: number, statusText: string, message: string, data?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.data = data;
  }
}

/**
 * Verifica si una URL es una ruta de NextAuth que debe ser manejada por Next.js
 * @param url - La URL a verificar
 * @returns - true si la URL es una ruta de NextAuth
 */
function isNextAuthUrl(url: string): boolean {
  return url.includes("/api/auth/");
}

/**
 * Utilidad para hacer peticiones autenticadas a la API
 * @param endpoint - La URL del endpoint a la que hacer la petición (sin la base URL)
 * @param options - Opciones de fetch adicionales
 * @param accessToken - Token de acceso opcional (si no se proporciona, se intenta obtener de la sesión)
 * @returns - La respuesta de la petición
 */
export async function fetchApi(
  endpoint: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<Response> {
  // Si es una ruta de NextAuth, usamos la URL relativa directamente
  if (isNextAuthUrl(endpoint)) {
    console.log(`Petición a ruta de NextAuth: ${endpoint}`);
    return fetch(endpoint, options);
  }

  const baseUrl = API_CONFIG.baseUrl;
  const url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  console.log(`Realizando petición a API: ${url}`);

  // Usar el token proporcionado o intentar obtenerlo de la sesión
  let token = accessToken;
  if (!token) {
    try {
      const session = await getSession();
      token = session?.accessToken;
    } catch (error) {
      console.warn("No se pudo obtener la sesión:", error);
    }
  }

  // Log para debugging
  if (token) {
    console.log("Token de acceso encontrado");
  } else {
    console.warn("No se encontró token de acceso para la petición a:", url);
  }

  // Configurar las opciones de la petición
  const fetchOptions: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  };

  // Log para debugging
  console.log(
    "Headers de la petición:",
    JSON.stringify(
      {
        ...fetchOptions.headers,
        Authorization: token ? "Bearer [TOKEN]" : undefined,
      },
      null,
      2
    )
  );

  // Configurar timeout para la petición
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    API_CONFIG.defaultTimeout
  );
  fetchOptions.signal = controller.signal;

  // Realizar la petición con reintento en caso de error de red
  let response: Response | null = null;
  let lastError: any = null;
  let retryCount = API_CONFIG.retryCount;

  while (retryCount >= 0) {
    try {
      response = await fetch(url, fetchOptions);
      break;
    } catch (error) {
      lastError = error;
      retryCount--;

      // Si se acabaron los reintentos o no es error de red, no reintentamos
      if (
        retryCount < 0 ||
        (error instanceof Error && error.name !== "TypeError")
      ) {
        break;
      }

      // Esperar antes de reintentar (backoff exponencial)
      await new Promise((resolve) =>
        setTimeout(resolve, 1000 * (API_CONFIG.retryCount - retryCount))
      );
    }
  }

  // Limpiar el timeout
  clearTimeout(timeoutId);

  // Si hay un error y no se obtuvo respuesta, lanzar error
  if (!response) {
    console.error(`Error de red en la petición a: ${url}`, lastError);
    throw new ApiError(
      0,
      "Network Error",
      "Error de conexión con el servidor",
      lastError
    );
  }

  // Si la respuesta es 401 Unauthorized, intentar refrescar la sesión y reintentar
  if (response.status === 401) {
    console.warn("Error 401 Unauthorized en la petición a:", url);
    console.warn(
      "La sesión puede haber expirado. Recomendado reiniciar sesión."
    );
  }

  // Si la respuesta no es exitosa, lanzar un error
  if (!response.ok) {
    try {
      const errorData = await response.json();
      console.error(`Error en la petición a: ${url}`, {
        status: response.status,
        statusText: response.statusText,
        data: errorData,
      });
      throw new ApiError(
        response.status,
        response.statusText,
        errorData.message || `Error ${response.status}: ${response.statusText}`,
        errorData
      );
    } catch (error) {
      if (error instanceof ApiError) throw error;

      console.error(`Error al procesar la respuesta de error: ${url}`, error);
      throw new ApiError(
        response.status,
        response.statusText,
        `Error ${response.status}: ${response.statusText}`,
        null
      );
    }
  }

  return response;
}

/**
 * Wrapper de fetchApi para peticiones GET
 */
export async function get<T>(
  endpoint: string,
  accessToken?: string
): Promise<T> {
  const response = await fetchApi(endpoint, {}, accessToken);
  return response.json();
}

/**
 * Wrapper de fetchApi para peticiones POST
 */
export async function post<T>(
  endpoint: string,
  data: any,
  accessToken?: string
): Promise<T> {
  const response = await fetchApi(
    endpoint,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    accessToken
  );
  return response.json();
}

/**
 * Wrapper de fetchApi para peticiones PUT
 */
export async function put<T>(
  endpoint: string,
  data: any,
  accessToken?: string
): Promise<T> {
  const response = await fetchApi(
    endpoint,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    accessToken
  );
  return response.json();
}

/**
 * Wrapper de fetchApi para peticiones DELETE
 */
export async function del<T>(
  endpoint: string,
  accessToken?: string
): Promise<T> {
  const response = await fetchApi(
    endpoint,
    {
      method: "DELETE",
    },
    accessToken
  );
  return response.json();
}

/**
 * Cliente API con métodos similares a axios para compatibilidad
 */
const apiClient = {
  get: async <T>(endpoint: string, accessToken?: string) => {
    const data = await get<T>(endpoint, accessToken);
    return { data };
  },
  post: async <T>(endpoint: string, body: any, accessToken?: string) => {
    const data = await post<T>(endpoint, body, accessToken);
    return { data };
  },
  put: async <T>(endpoint: string, body: any, accessToken?: string) => {
    const data = await put<T>(endpoint, body, accessToken);
    return { data };
  },
  delete: async <T>(endpoint: string, accessToken?: string) => {
    const data = await del<T>(endpoint, accessToken);
    return { data };
  },
  patch: async <T>(endpoint: string, body: any, accessToken?: string) => {
    const response = await fetchApi(
      endpoint,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      },
      accessToken
    );
    const data = await response.json();
    return { data };
  },
};

export default apiClient;
