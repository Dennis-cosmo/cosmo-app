/**
 * Configuración centralizada del middleware
 * Mejora la escalabilidad y mantenibilidad
 */

/**
 * Rutas protegidas por tipo de usuario
 */
export const PROTECTED_ROUTES = {
  company: [
    '/dashboard',
    '/expenses', 
    '/reports',
    '/integrations',
    '/company-profile',
    '/ifrs',
  ],
  bank: [
    '/investors'
  ],
  investment: [
    '/investors'
  ]
} as const;

/**
 * Rutas públicas que no requieren autenticación
 */
export const PUBLIC_ROUTES = [
  '/',
  '/auth/',
  '/api/', // Permitir todas las rutas API - se manejan internamente
  '/_next/',
  '/static/',
  '/assets/',
  '/favicon.ico',
  '/robots.txt',
  '/sitemap.xml',
  '/privacy',
  '/terms'
] as const;

/**
 * Rutas de redirección por defecto por tipo de usuario
 */
export const DEFAULT_REDIRECTS = {
  company: '/dashboard',
  bank: '/investors',
  investment: '/investors'
} as const;

/**
 * Verificar si una ruta es pública
 */
export const isPublicRoute = (pathname: string): boolean => {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
};

/**
 * Verificar si es un callback OAuth
 */
export const isOAuthCallback = (searchParams: URLSearchParams): boolean => {
  return (
    searchParams.has('status') ||
    searchParams.has('code') ||
    searchParams.has('connected') ||
    searchParams.has('company') ||
    searchParams.has('error')
  );
};

/**
 * Verificar si es un callback de integración
 */
export const isIntegrationCallback = (pathname: string, searchParams: URLSearchParams): boolean => {
  return pathname.startsWith('/integrations/') && isOAuthCallback(searchParams);
};

/**
 * Verificar si el usuario tiene acceso a una ruta
 */
export const hasRouteAccess = (
  userType: string,
  pathname: string,
  searchParams: URLSearchParams,
  isAdmin?: boolean
): boolean => {
  // Siempre permitir callbacks OAuth
  if (isIntegrationCallback(pathname, searchParams)) {
    return true;
  }

  // Permitir acceso a /admin solo para usuarios administradores
  if (pathname.startsWith('/admin')) {
    return isAdmin === true;
  }

  // Verificar acceso según tipo de usuario
  const allowedRoutes = PROTECTED_ROUTES[userType as keyof typeof PROTECTED_ROUTES] || [];
  return allowedRoutes.some(route => pathname.startsWith(route));
};

/**
 * Obtener ruta de redirección según tipo de usuario
 */
export const getRedirectRoute = (userType: string): string => {
  return DEFAULT_REDIRECTS[userType as keyof typeof DEFAULT_REDIRECTS] || '/auth/login';
};

/**
 * Verificar si se debe evitar loop de redirección
 */
export const shouldAvoidRedirectLoop = (
  referer: string | null,
  targetPath: string
): boolean => {
  if (!referer) return false;
  
  try {
    const refererUrl = new URL(referer);
    return refererUrl.pathname.startsWith(targetPath);
  } catch {
    return false;
  }
};