"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCompanyProfile } from "../../hooks/useCompanyProfile";
import { Lock, Star } from "lucide-react";

interface CompanyProfileVisibilityButtonProps {
  hasAnalysisData: boolean;
  className?: string;
}

export const CompanyProfileVisibilityButton: React.FC<
  CompanyProfileVisibilityButtonProps
> = ({ hasAnalysisData, className = "" }) => {
  const { data: session } = useSession();
  const router = useRouter();
  const {
    profile,
    loading,
    toggleVisibility,
    canToggleVisibility,
    isVisible,
    completionPercentage,
  } = useCompanyProfile();

  const [isToggling, setIsToggling] = useState(false);

  const handleToggleVisibility = async () => {
    if (!canToggleVisibility) return;

    setIsToggling(true);
    try {
      await toggleVisibility();
    } catch (error) {
      console.error("Error toggling visibility:", error);
      // Podrías mostrar una notificación de error aquí
    } finally {
      setIsToggling(false);
    }
  };

  const renderButton = () => {
    if (!profile) return null;

    // Si no hay datos de análisis, no puede hacer nada
    if (!hasAnalysisData) {
      return (
        <button
          disabled
          className={`px-6 py-3 bg-gray-600 text-gray-400 rounded-lg cursor-not-allowed ${className}`}
        >
          <span className="flex items-center gap-2">
            <span className="mr-2">
              <Lock className="w-4 h-4 inline" />
            </span>
            Primero realiza un análisis
          </span>
        </button>
      );
    }

    // Si no existe perfil, redirigir a crearlo
    if (!profile.id) {
      return (
        <button
          onClick={() => router.push("/company-profile")}
          className={`px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors ${className}`}
        >
          <span className="flex items-center gap-2">
            <span>📝</span>
            Crear Perfil de Empresa
          </span>
        </button>
      );
    }

    // Si el perfil no está completo al 100%
    if (!canToggleVisibility) {
      return (
        <button
          onClick={() => router.push("/company-profile")}
          className={`px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors cursor-pointer ${className}`}
        >
          <span className="flex items-center gap-2">
            <span>⚠️</span>
            Completa tu perfil ({completionPercentage.toFixed(0)}%)
          </span>
        </button>
      );
    }

    // Si el perfil está visible
    if (isVisible) {
      return (
        <button
          onClick={handleToggleVisibility}
          disabled={isToggling}
          className={`px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors ${className} ${
            isToggling ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          <span className="flex items-center gap-2">
            <span>👁️</span>
            {isToggling ? "Ocultando..." : "Visible a Inversionistas - Ocultar"}
          </span>
        </button>
      );
    }

    // Si el perfil está completo pero privado
    return (
      <button
        onClick={handleToggleVisibility}
        disabled={isToggling}
        className={`px-6 py-3 bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white rounded-lg transition-colors ${className} ${
          isToggling ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <span className="flex items-center gap-2">
          <span className="mr-2">
            <Star className="w-4 h-4 inline" />
          </span>
          {isToggling ? "Publicando..." : "Compartir con Inversionistas"}
        </span>
      </button>
    );
  };

  return <>{renderButton()}</>;
};
