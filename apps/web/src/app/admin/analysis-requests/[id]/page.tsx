import { Suspense } from 'react';
import AnalysisRequestApproval from './AnalysisRequestApproval';

interface PageProps {
  params: {
    id: string;
  };
  searchParams: {
    action?: 'approve' | 'reject';
  };
}

export default function AnalysisRequestAdminPage({ params, searchParams }: PageProps) {
  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-8">
          Administración de Solicitudes de Análisis
        </h1>
        
        <Suspense fallback={
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
            <span className="ml-2 text-gray-300">Cargando solicitud...</span>
          </div>
        }>
          <AnalysisRequestApproval 
            requestId={params.id} 
            suggestedAction={searchParams.action}
          />
        </Suspense>
      </div>
    </div>
  );
}