'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return; // Esperar a que cargue la sesión

    if (!session) {
      // No hay sesión, redirigir al login con callback a la página admin
      router.push(`/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    if (!session.user?.isAdmin) {
      // Usuario no es admin, redirigir con mensaje de error
      router.push('/dashboard?error=admin_required');
      return;
    }
  }, [session, status, router]);

  // Mostrar loading mientras verifica la sesión
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Verificando permisos de administrador...</p>
        </div>
      </div>
    );
  }

  // Mostrar loading si no hay sesión o no es admin (mientras redirige)
  if (!session || !session.user?.isAdmin) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Redirigiendo...</p>
        </div>
      </div>
    );
  }

  // Usuario admin válido, mostrar contenido
  return <>{children}</>;
}