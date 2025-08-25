'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface AnalysisRequest {
  id: string;
  userId: string;
  requestType: string;
  status: string;
  companyName?: string;
  createdAt: string;
  user: {
    email: string;
    firstName: string;
    lastName: string;
  };
}

export default function AdminAnalysisRequestsPage() {
  const [requests, setRequests] = useState<AnalysisRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/admin/analysis-requests/list', {
        headers: {
          'Authorization': `Bearer cosmo_temp_admin_2024_secure_key_789`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al cargar solicitudes');
      }

      const data = await response.json();
      setRequests(data.requests || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      setError(error instanceof Error ? error.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-8">
            Panel de Administración - Solicitudes de Análisis
          </h1>
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            <span className="ml-2 text-gray-300">Cargando solicitudes...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-8">
            Panel de Administración - Solicitudes de Análisis
          </h1>
          <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-red-300">Error</h3>
            <div className="mt-2 text-sm text-red-200">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-8">
          Panel de Administración - Solicitudes de Análisis
        </h1>

        {requests.length === 0 ? (
          <div className="text-center p-8">
            <p className="text-gray-300 text-lg">No hay solicitudes pendientes</p>
            <p className="text-gray-400 text-sm mt-2">
              Las nuevas solicitudes aparecerán aquí cuando los usuarios las envíen.
            </p>
          </div>
        ) : (
          <div className="bg-gray-900 shadow-lg rounded-lg overflow-hidden border border-gray-800">
            <div className="px-6 py-4 border-b border-gray-800">
              <h2 className="text-lg font-medium text-white">
                Solicitudes Pendientes ({requests.length})
              </h2>
            </div>

            <div className="divide-y divide-gray-800">
              {requests.map((request) => (
                <div key={request.id} className="px-6 py-4 hover:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-white">
                          {request.user.firstName} {request.user.lastName}
                        </h3>
                        <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                          request.status === 'pending' ? 'bg-yellow-900/50 text-yellow-300' :
                          request.status === 'approved' ? 'bg-green-900/50 text-green-300' :
                          request.status === 'rejected' ? 'bg-red-900/50 text-red-300' :
                          'bg-gray-700 text-gray-300'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                      <div className="mt-1">
                        <p className="text-sm text-gray-300">{request.user.email}</p>
                        {request.companyName && (
                          <p className="text-sm text-gray-400">Empresa: {request.companyName}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          Tipo: {request.requestType} | Fecha: {new Date(request.createdAt).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    </div>

                    <div className="ml-4">
                      {request.status === 'pending' ? (
                        <div className="flex space-x-2">
                          <Link
                            href={`/admin/analysis-requests/${request.id}?action=approve`}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                          >
                            Aprobar
                          </Link>
                          <Link
                            href={`/admin/analysis-requests/${request.id}?action=reject`}
                            className="inline-flex items-center px-3 py-1.5 border border-gray-600 text-xs font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700"
                          >
                            Rechazar
                          </Link>
                        </div>
                      ) : (
                        <Link
                          href={`/admin/analysis-requests/${request.id}`}
                          className="inline-flex items-center px-3 py-1.5 border border-gray-600 text-xs font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700"
                        >
                          Ver Detalles
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-300 bg-gray-800 hover:bg-gray-700"
          >
            Actualizar Lista
          </button>
        </div>
      </div>
    </div>
  );
}