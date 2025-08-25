'use client';

import Link from 'next/link';

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Panel de Administración
          </h1>
          <p className="text-gray-300 mt-2">
            Gestiona las operaciones administrativas del sistema
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Solicitudes de Análisis */}
          <Link
            href="/admin/analysis-requests"
            className="bg-gray-900 rounded-lg shadow-lg hover:shadow-xl transition-all p-6 border border-gray-800 hover:border-blue-600"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-900 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-white">
                  Solicitudes de Análisis
                </h3>
                <p className="text-sm text-gray-300">
                  Aprobar o rechazar solicitudes de acceso al análisis
                </p>
              </div>
            </div>
          </Link>

          {/* Usuarios */}
          <div className="bg-gray-900 rounded-lg shadow p-6 border border-gray-800 opacity-50">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-500">
                  Gestión de Usuarios
                </h3>
                <p className="text-sm text-gray-500">
                  Administrar usuarios y permisos (Próximamente)
                </p>
              </div>
            </div>
          </div>

          {/* Reportes */}
          <div className="bg-gray-900 rounded-lg shadow p-6 border border-gray-800 opacity-50">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-500">
                  Reportes del Sistema
                </h3>
                <p className="text-sm text-gray-500">
                  Estadísticas y métricas (Próximamente)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Estadísticas rápidas */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-white mb-4">Estadísticas Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-gray-900 rounded-lg shadow-lg p-4 text-center border border-gray-800">
              <div className="text-2xl font-bold text-blue-400">-</div>
              <div className="text-sm text-gray-300">Solicitudes Pendientes</div>
            </div>
            <div className="bg-gray-900 rounded-lg shadow-lg p-4 text-center border border-gray-800">
              <div className="text-2xl font-bold text-green-400">-</div>
              <div className="text-sm text-gray-300">Solicitudes Aprobadas</div>
            </div>
            <div className="bg-gray-900 rounded-lg shadow-lg p-4 text-center border border-gray-800">
              <div className="text-2xl font-bold text-red-400">-</div>
              <div className="text-sm text-gray-300">Solicitudes Rechazadas</div>
            </div>
            <div className="bg-gray-900 rounded-lg shadow-lg p-4 text-center border border-gray-800">
              <div className="text-2xl font-bold text-purple-400">-</div>
              <div className="text-sm text-gray-300">Total de Usuarios</div>
            </div>
          </div>
        </div>

        {/* Acciones rápidas */}
        <div className="mt-8 bg-gray-900 rounded-lg shadow-lg p-6 border border-gray-800">
          <h3 className="text-lg font-medium text-white mb-4">Acciones Rápidas</h3>
          <div className="space-y-2">
            <Link
              href="/admin/analysis-requests"
              className="block w-full text-left px-4 py-2 text-sm text-blue-400 hover:bg-gray-800 rounded-md transition-colors"
            >
              → Ver todas las solicitudes pendientes
            </Link>
            <button
              className="block w-full text-left px-4 py-2 text-sm text-gray-500 cursor-not-allowed rounded-md"
              disabled
            >
              → Exportar reportes (Próximamente)
            </button>
            <button
              className="block w-full text-left px-4 py-2 text-sm text-gray-500 cursor-not-allowed rounded-md"
              disabled
            >
              → Gestionar configuración del sistema (Próximamente)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}