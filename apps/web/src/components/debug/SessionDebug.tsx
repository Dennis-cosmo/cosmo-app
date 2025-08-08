"use client";

import { useSession } from "next-auth/react";
import { useCompanyProfile } from "../../hooks/useCompanyProfile";
import { useUserProfile } from "../../hooks/useUserProfile";

export function SessionDebug() {
  const { data: session, status } = useSession();
  const {
    profile: companyProfile,
    error: companyError,
    loading: companyLoading,
  } = useCompanyProfile();
  const {
    profile: userProfile,
    error: userError,
    loading: userLoading,
  } = useUserProfile();

  return (
    <div className="p-6 bg-gray-900 text-white border border-gray-700 rounded-lg space-y-4">
      <h2 className="text-xl font-bold text-green-400">🔍 Session Debug</h2>

      {/* Estado de la sesión */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-blue-400">
          📋 Session Status
        </h3>
        <p>
          <strong>Status:</strong> {status}
        </p>
        <p>
          <strong>Has Session:</strong> {session ? "✅ Yes" : "❌ No"}
        </p>
        <p>
          <strong>Has AccessToken:</strong>{" "}
          {session?.accessToken ? "✅ Yes" : "❌ No"}
        </p>
        {session?.accessToken && (
          <p>
            <strong>Token (first 20 chars):</strong>{" "}
            {session.accessToken.substring(0, 20)}...
          </p>
        )}
      </div>

      {/* Datos del usuario */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-purple-400">👤 User Data</h3>
        <p>
          <strong>User ID:</strong> {session?.user?.id || "N/A"}
        </p>
        <p>
          <strong>Email:</strong> {session?.user?.email || "N/A"}
        </p>
        <p>
          <strong>Registration Type:</strong>{" "}
          {session?.user?.registrationType || "N/A"}
        </p>
      </div>

      {/* Estado del perfil de usuario */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-yellow-400">
          📊 User Profile
        </h3>
        <p>
          <strong>Loading:</strong> {userLoading ? "⏳ Yes" : "✅ No"}
        </p>
        <p>
          <strong>Error:</strong> {userError || "✅ None"}
        </p>
        <p>
          <strong>Has Profile:</strong> {userProfile ? "✅ Yes" : "❌ No"}
        </p>
      </div>

      {/* Estado del perfil de empresa */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-orange-400">
          🏢 Company Profile
        </h3>
        <p>
          <strong>Loading:</strong> {companyLoading ? "⏳ Yes" : "✅ No"}
        </p>
        <p>
          <strong>Error:</strong> {companyError || "✅ None"}
        </p>
        <p>
          <strong>Has Profile:</strong> {companyProfile ? "✅ Yes" : "❌ No"}
        </p>
      </div>

      {/* Detalles completos de la sesión */}
      <details className="space-y-2">
        <summary className="cursor-pointer text-cyan-400 font-semibold">
          🔧 Full Session Data
        </summary>
        <pre className="bg-gray-800 p-3 rounded text-xs overflow-auto max-h-40">
          {JSON.stringify(session, null, 2)}
        </pre>
      </details>

      {/* Errores de perfiles */}
      {(companyError || userError) && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-red-400">❌ Errors</h3>
          {userError && (
            <p>
              <strong>User Profile Error:</strong> {userError}
            </p>
          )}
          {companyError && (
            <p>
              <strong>Company Profile Error:</strong> {companyError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
