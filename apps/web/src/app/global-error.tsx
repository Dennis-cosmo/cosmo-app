"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="es">
      <body className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-6xl font-bold text-red-400">500</h1>
            <h2 className="text-2xl font-semibold text-white">
              Error del servidor
            </h2>
            <p className="text-red-200/60 max-w-md mx-auto">
              Ha ocurrido un error inesperado. Nuestro equipo ha sido
              notificado.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4 justify-center">
              <button
                onClick={reset}
                className="inline-flex items-center px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Intentar de nuevo
              </button>

              <Link
                href="/"
                className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Volver al inicio
              </Link>
            </div>

            <div className="text-red-200/40 text-sm">
              <Link
                href="/dashboard"
                className="hover:text-red-300 transition-colors"
              >
                Dashboard
              </Link>
              {" • "}
              <Link
                href="/auth/login"
                className="hover:text-red-300 transition-colors"
              >
                Iniciar sesión
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
