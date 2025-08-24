'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AnalysisRequest {
  id: string;
  userId: string;
  requestType: string;
  status: string;
  companyName?: string;
  businessJustification?: string;
  expectedExpenseCount?: number;
  createdAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    organizationName?: string;
  };
}

interface Props {
  requestId: string;
  suggestedAction?: 'approve' | 'reject';
}

export default function AnalysisRequestApproval({ requestId, suggestedAction }: Props) {
  const router = useRouter();
  const [request, setRequest] = useState<AnalysisRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [adminNotes, setAdminNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Configuración para tipos de solicitud
  const requestTypeOptions = {
    one_time: { 
      label: 'Una sola vez', 
      description: 'Acceso único para análisis',
      analysisLimit: 1 
    },
    monthly: { 
      label: 'Mensual', 
      description: 'Acceso por 30 días',
      analysisLimit: null 
    },
    unlimited: { 
      label: 'Ilimitado', 
      description: 'Acceso permanente',
      analysisLimit: null 
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [requestId]);

  const fetchRequest = async () => {
    try {
      const response = await fetch(`/api/admin/analysis-requests/${requestId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer cosmo_temp_admin_2024_secure_key_789`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al cargar la solicitud');
      }

      const data = await response.json();
      setRequest(data);
    } catch (error) {
      console.error('Error fetching request:', error);
      setError('Error al cargar la solicitud');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action: 'approve' | 'reject') => {
    if (!request) return;

    setProcessing(true);
    setError(null);

    try {
      const response = await fetch(`/api/admin/analysis-requests/${requestId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer cosmo_temp_admin_2024_secure_key_789`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminNotes: adminNotes.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error al ${action === 'approve' ? 'aprobar' : 'rechazar'} la solicitud`);
      }

      const actionText = action === 'approve' ? 'aprobada' : 'rechazada';
      setSuccess(`Solicitud ${actionText} exitosamente`);
      
      // Actualizar el estado local
      setRequest({
        ...request,
        status: action === 'approve' ? 'approved' : 'rejected'
      });

      // Redirigir después de 3 segundos
      setTimeout(() => {
        router.push('/admin/analysis-requests');
      }, 3000);

    } catch (error) {
      console.error('Error processing request:', error);
      setError(error instanceof Error ? error.message : 'Error inesperado');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
        <span className="ml-2 text-gray-300">Cargando solicitud...</span>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-300">Solicitud no encontrada</h3>
            <div className="mt-2 text-sm text-red-200">
              <p>{error}</p>
              <p className="mt-2">Posibles causas:</p>
              <ul className="list-disc list-inside mt-1 text-red-200">
                <li>La solicitud fue cancelada por el usuario</li>
                <li>La solicitud ya fue procesada</li>
                <li>El enlace ha expirado</li>
              </ul>
            </div>
            <div className="mt-4">
              <button
                onClick={() => window.location.href = '/admin'}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 focus:ring-offset-gray-900"
              >
                Ir al Panel de Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="text-center p-8">
        <p className="text-gray-400">Solicitud no encontrada</p>
      </div>
    );
  }

  const typeConfig = requestTypeOptions[request.requestType as keyof typeof requestTypeOptions];

  return (
    <div className="space-y-6">
      {/* Mensaje de éxito */}
      {success && (
        <div className="bg-green-900/50 border border-green-700 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-300">{success}</p>
              <p className="mt-1 text-sm text-green-200">Redirigiendo en 3 segundos...</p>
            </div>
          </div>
        </div>
      )}

      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-900/50 border border-red-700 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-300">Error</h3>
              <div className="mt-2 text-sm text-red-200">{error}</div>
            </div>
          </div>
        </div>
      )}

      {/* Información de la solicitud */}
      <div className="bg-gray-900 shadow-lg rounded-lg border border-gray-800">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-lg font-medium text-white">Detalles de la Solicitud</h3>
          <p className="mt-1 text-sm text-gray-400">ID: {request.id}</p>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Información del usuario */}
          <div>
            <h4 className="text-sm font-medium text-white mb-2">Usuario</h4>
            <div className="bg-gray-800 rounded-lg p-3 space-y-2">
              <p className="text-gray-300"><span className="font-medium text-white">Nombre:</span> {request.user.firstName} {request.user.lastName}</p>
              <p className="text-gray-300"><span className="font-medium text-white">Email:</span> {request.user.email}</p>
              {request.user.organizationName && (
                <p className="text-gray-300"><span className="font-medium text-white">Organización:</span> {request.user.organizationName}</p>
              )}
            </div>
          </div>

          {/* Detalles de la solicitud */}
          <div>
            <h4 className="text-sm font-medium text-white mb-2">Solicitud</h4>
            <div className="bg-gray-800 rounded-lg p-3 space-y-2">
              <p className="text-gray-300">
                <span className="font-medium text-white">Tipo:</span> {typeConfig?.label} 
                <span className="text-gray-400 ml-2">({typeConfig?.description})</span>
              </p>
              <p className="text-gray-300"><span className="font-medium text-white">Estado actual:</span> 
                <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${
                  request.status === 'pending' ? 'bg-yellow-900/50 text-yellow-300' :
                  request.status === 'approved' ? 'bg-green-900/50 text-green-300' :
                  request.status === 'rejected' ? 'bg-red-900/50 text-red-300' :
                  'bg-gray-700 text-gray-300'
                }`}>
                  {request.status === 'pending' ? 'Pendiente' :
                   request.status === 'approved' ? 'Aprobada' :
                   request.status === 'rejected' ? 'Rechazada' : request.status}
                </span>
              </p>
              {request.companyName && (
                <p className="text-gray-300"><span className="font-medium text-white">Empresa:</span> {request.companyName}</p>
              )}
              {request.expectedExpenseCount && (
                <p className="text-gray-300"><span className="font-medium text-white">Gastos estimados:</span> {request.expectedExpenseCount}</p>
              )}
              <p className="text-gray-300"><span className="font-medium text-white">Fecha de solicitud:</span> {new Date(request.createdAt).toLocaleDateString('es-ES')}</p>
            </div>
          </div>

          {/* Justificación comercial */}
          {request.businessJustification && (
            <div>
              <h4 className="text-sm font-medium text-white mb-2">Justificación Comercial</h4>
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-gray-300">{request.businessJustification}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Panel de administración */}
      {request.status === 'pending' && !success && (
        <div className="bg-gray-900 shadow-lg rounded-lg border border-gray-800">
          <div className="px-6 py-4 border-b border-gray-800">
            <h3 className="text-lg font-medium text-white">Panel de Administración</h3>
          </div>

          <div className="px-6 py-4 space-y-4">
            {/* Notas del administrador */}
            <div>
              <label htmlFor="adminNotes" className="block text-sm font-medium text-white mb-2">
                Notas administrativas (opcional)
              </label>
              <textarea
                id="adminNotes"
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                rows={3}
                className="w-full border border-gray-700 bg-gray-800 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                placeholder="Agregar comentarios o justificación para la decisión..."
              />
            </div>

            {/* Botones de acción */}
            <div className="flex space-x-3">
              <button
                onClick={() => handleAction('approve')}
                disabled={processing}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                  suggestedAction === 'approve' 
                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg' 
                    : 'bg-green-900/50 text-green-300 hover:bg-green-800 border border-green-700'
                } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {processing ? 'Procesando...' : '✓ Aprobar Solicitud'}
              </button>

              <button
                onClick={() => handleAction('reject')}
                disabled={processing}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                  suggestedAction === 'reject' 
                    ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg' 
                    : 'bg-red-900/50 text-red-300 hover:bg-red-800 border border-red-700'
                } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {processing ? 'Procesando...' : '✗ Rechazar Solicitud'}
              </button>
            </div>

            {suggestedAction && (
              <div className="bg-blue-900/50 border border-blue-700 rounded-lg p-3">
                <p className="text-sm text-blue-300">
                  <strong className="text-blue-200">Acción sugerida:</strong> {suggestedAction === 'approve' ? 'Aprobar' : 'Rechazar'} esta solicitud
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}