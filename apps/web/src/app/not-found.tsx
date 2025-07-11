import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-6xl font-bold text-emerald-400">404</h1>
          <h2 className="text-2xl font-semibold text-white">
            Página no encontrada
          </h2>
          <p className="text-emerald-200/60 max-w-md mx-auto">
            La página que buscas no existe o ha sido movida.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors duration-200"
          >
            Volver al inicio
          </Link>

          <div className="text-emerald-200/40 text-sm">
            <Link
              href="/dashboard"
              className="hover:text-emerald-300 transition-colors"
            >
              Dashboard
            </Link>
            {" • "}
            <Link
              href="/auth/login"
              className="hover:text-emerald-300 transition-colors"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
