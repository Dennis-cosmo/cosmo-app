"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export interface CompanyProfile {
  id: string;
  userId: string;
  visibilityStatus: "private" | "visible" | "pending_approval";

  // Información básica de la empresa
  companyName: string;
  companyLegalName?: string;
  taxId?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  country?: string;
  address?: string;
  description?: string;

  // Información de contacto
  contactEmail?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPosition?: string;

  // Métricas de sostenibilidad
  sustainabilityMaturityLevel:
    | "beginner"
    | "developing"
    | "intermediate"
    | "advanced"
    | "leader";
  overallSustainabilityScore?: number;
  totalGreenInvestment?: number;
  annualRevenue?: number;
  carbonFootprint?: number;
  energyConsumption?: number;
  waterConsumption?: number;
  wasteReductionPercentage?: number;
  renewableEnergyPercentage?: number;

  // Certificaciones y metas
  certifications?: string[];
  sustainabilityGoals?: string[];
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;

  // Alineación con taxonomía EU
  euTaxonomySectorIds?: number[];
  euTaxonomySectorNames?: string[];
  euTaxonomyActivities?: any[];
  taxonomyAlignmentPercentage?: number;

  // Información financiera (rangos)
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  investmentPurpose?: string[];

  // Metadatos del perfil
  profileCompletionPercentage?: number;
  lastUpdatedByUser?: Date;
  viewsCount: number;
  inquiriesCount: number;

  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateCompanyProfileData {
  companyName?: string;
  companyLegalName?: string;
  taxId?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  country?: string;
  address?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactPerson?: string;
  contactPosition?: string;
  sustainabilityMaturityLevel?:
    | "beginner"
    | "developing"
    | "intermediate"
    | "advanced"
    | "leader";
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  investmentPurpose?: string[];
}

export function useCompanyProfile() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar perfil de empresa
  const loadProfile = async () => {
    if (!session?.accessToken) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/my-profile`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const profileData = await response.json();
        setProfile(profileData);
      } else if (response.status === 404) {
        // No existe perfil aún, esto es normal
        setProfile(null);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Error al cargar el perfil");
      }
    } catch (err) {
      console.error("Error loading company profile:", err);
      setError("Error de conexión al cargar el perfil");
    } finally {
      setLoading(false);
    }
  };

  // Crear nuevo perfil
  const createProfile = async (
    data: UpdateCompanyProfileData
  ): Promise<CompanyProfile> => {
    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify(data),
        }
      );

      if (response.ok) {
        const newProfile = await response.json();
        setProfile(newProfile);
        return newProfile;
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.message || "Error al crear el perfil";
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err: any) {
      console.error("Error creating company profile:", err);
      const errorMessage =
        err.message || "Error de conexión al crear el perfil";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Actualizar perfil existente
  const updateProfile = async (
    data: UpdateCompanyProfileData
  ): Promise<CompanyProfile> => {
    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/my-profile`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify(data),
        }
      );

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        return updatedProfile;
      } else {
        const errorData = await response.json();
        const errorMessage =
          errorData.message || "Error al actualizar el perfil";
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err: any) {
      console.error("Error updating company profile:", err);
      const errorMessage =
        err.message || "Error de conexión al actualizar el perfil";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Toggle de visibilidad (mostrar/ocultar perfil)
  const toggleVisibility = async (): Promise<CompanyProfile> => {
    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/toggle-visibility`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        return updatedProfile;
      } else {
        const errorData = await response.json();
        const errorMessage =
          errorData.message || "Error al cambiar visibilidad";
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    } catch (err: any) {
      console.error("Error toggling visibility:", err);
      const errorMessage =
        err.message || "Error de conexión al cambiar visibilidad";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Cargar perfil cuando la sesión esté disponible
  useEffect(() => {
    if (session?.accessToken) {
      loadProfile();
    }
  }, [session?.accessToken]);

  return {
    profile,
    loading,
    error,
    loadProfile,
    createProfile,
    updateProfile,
    toggleVisibility,
    // Utilities
    hasProfile: !!profile,
    completionPercentage: profile?.profileCompletionPercentage || 0,
    canToggleVisibility:
      profile &&
      profile.profileCompletionPercentage &&
      profile.profileCompletionPercentage >= 100,
    isVisible: profile?.visibilityStatus === "visible",
    isPrivate: profile?.visibilityStatus === "private",
  };
}
