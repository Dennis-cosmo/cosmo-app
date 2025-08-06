"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";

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

  // === NUEVOS CAMPOS FINANCIEROS ===

  // Información financiera detallada
  totalAssets?: number;
  totalLiabilities?: number;
  equity?: number;
  ebitda?: number;
  operatingCashFlow?: number;
  freeCashFlow?: number;

  // Métricas de sostenibilidad financiera
  sustainableRevenueRatio?: number;
  sustainableTurnover?: number;
  sustainableCapex?: number;
  sustainableOpex?: number;

  // Información de financiamiento verde
  greenFinancingInstruments?: string[];
  totalGreenFinancing?: number;
  greenFinancingRatio?: number;

  // Información de inversores y stakeholders
  investorTypes?: string[];
  totalFundingRaised?: number;
  lastFundingRound?: string;
  lastFundingAmount?: number;

  // Métricas de riesgo ESG
  esgRiskScore?: number;
  esgRiskFactors?: string[];
  climateRiskScore?: number;

  // Información de reporting y compliance
  reportingFrameworks?: string[];
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  hasSustainabilityAudit?: boolean;

  // === CAMPOS ESG INDIVIDUALES ===

  // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===
  biodiversitySensitiveAreas?: number; // km²
  emissionsToWater?: number; // tons
  hazardousWasteRatio?: number; // %
  emissionsOfAirPollutants?: number; // tons
  proportionRecycledMaterials?: number; // %

  // === CAMPOS SOCIALES (SOCIAL) ===
  workRelatedAccidents?: number; // count
  daysLostToInjuries?: number; // days
  diverseSupplierSpending?: number; // currency
  incidentsOfDiscrimination?: number; // count
  genderPayGap?: number; // %
  womenInExecutiveLevel?: number; // %
  employeesInReskilling?: number; // %
  investmentsInRepurposing?: number; // currency

  // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===
  earningsInNonCooperativeTaxJurisdictions?: number; // %
  collectiveBargainingAgreements?: boolean;
  grievanceHandlingMechanism?: boolean;
  whistleblowerProtection?: boolean;
  supplierCodeOfConduct?: boolean;
  investmentsViolatingOecdGuidelines?: number; // %
  investmentsWithoutAccidentPrevention?: number; // %

  // === CAMPOS ESG GENERALES ===
  overallESGScore?: number; // 0-100
  lastESGAssessment?: string;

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

  // === NUEVOS CAMPOS FINANCIEROS ===

  // Información financiera detallada
  totalAssets?: number;
  totalLiabilities?: number;
  equity?: number;
  ebitda?: number;
  operatingCashFlow?: number;
  freeCashFlow?: number;

  // Métricas de sostenibilidad financiera
  sustainableRevenueRatio?: number;
  sustainableTurnover?: number;
  sustainableCapex?: number;
  sustainableOpex?: number;

  // Información de financiamiento verde
  greenFinancingInstruments?: string[];
  totalGreenFinancing?: number;
  greenFinancingRatio?: number;

  // Información de inversores y stakeholders
  investorTypes?: string[];
  totalFundingRaised?: number;
  lastFundingRound?: string;
  lastFundingAmount?: number;

  // Métricas de riesgo ESG
  esgRiskScore?: number;
  esgRiskFactors?: string[];
  climateRiskScore?: number;

  // Información de reporting y compliance
  reportingFrameworks?: string[];
  hasEsgReport?: boolean;
  hasCarbonDisclosure?: boolean;
  hasSustainabilityAudit?: boolean;

  // === CAMPOS ESG INDIVIDUALES ===

  // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===
  biodiversitySensitiveAreas?: number; // km²
  emissionsToWater?: number; // tons
  hazardousWasteRatio?: number; // %
  emissionsOfAirPollutants?: number; // tons
  proportionRecycledMaterials?: number; // %

  // === CAMPOS SOCIALES (SOCIAL) ===
  workRelatedAccidents?: number; // count
  daysLostToInjuries?: number; // days
  diverseSupplierSpending?: number; // currency
  incidentsOfDiscrimination?: number; // count
  genderPayGap?: number; // %
  womenInExecutiveLevel?: number; // %
  employeesInReskilling?: number; // %
  investmentsInRepurposing?: number; // currency

  // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===
  earningsInNonCooperativeTaxJurisdictions?: number; // %
  collectiveBargainingAgreements?: boolean;
  grievanceHandlingMechanism?: boolean;
  whistleblowerProtection?: boolean;
  supplierCodeOfConduct?: boolean;
  investmentsViolatingOecdGuidelines?: number; // %
  investmentsWithoutAccidentPrevention?: number; // %

  // === CAMPOS ESG GENERALES ===
  overallESGScore?: number; // 0-100
  lastESGAssessment?: string;
}

export function useCompanyProfile() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAttemptedLoad, setHasAttemptedLoad] = useState(false);

  // Cargar perfil de empresa
  const loadProfile = useCallback(async () => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      setHasAttemptedLoad(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/my-profile`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      // El backend puede devolver null si no existe perfil
      setProfile(response.data || null);
      setError(null);
    } catch (err: any) {
      console.error("Error loading company profile:", err);

      if (err.response?.status === 401) {
        // Token inválido o expirado, pero no redirigir automáticamente
        console.warn("Token inválido para company profile");
        setProfile(null);
        setError("Token de autenticación inválido o expirado");
      } else if (err.response?.status === 403) {
        // No autorizado para acceder al perfil
        setProfile(null);
        setError("No tienes permisos para acceder al perfil de empresa");
      } else if (err.response?.status >= 500) {
        // Error del servidor
        setProfile(null);
        setError("Error del servidor. Por favor, inténtalo más tarde.");
      } else {
        // Otros errores
        const errorMessage =
          err.response?.data?.message ||
          err.message ||
          "Error al cargar el perfil de empresa";
        setProfile(null);
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
      setHasAttemptedLoad(true);
    }
  }, [session?.accessToken]);

  // Crear nuevo perfil
  const createProfile = useCallback(
    async (data: UpdateCompanyProfileData): Promise<CompanyProfile> => {
      if (!session?.accessToken) {
        throw new Error("No hay sesión activa");
      }

      setLoading(true);
      setError(null);

      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/company-profiles`,
          data,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        const newProfile = response.data;
        setProfile(newProfile);
        setError(null);
        return newProfile;
      } catch (err: any) {
        console.error("Error creating company profile:", err);

        let errorMessage = "Error al crear el perfil";

        if (err.response?.status === 401) {
          errorMessage = "Token de autenticación inválido o expirado";
        } else if (err.response?.status === 403) {
          errorMessage = "No tienes permisos para crear un perfil de empresa";
        } else if (err.response?.status === 409) {
          errorMessage = "Ya existe un perfil de empresa para este usuario";
        } else if (err.response?.status >= 500) {
          errorMessage = "Error del servidor. Por favor, inténtalo más tarde.";
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.message) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  // Actualizar perfil existente
  const updateProfile = useCallback(
    async (data: UpdateCompanyProfileData): Promise<CompanyProfile> => {
      if (!session?.accessToken) {
        throw new Error("No hay sesión activa");
      }

      setLoading(true);
      setError(null);

      try {
        const response = await axios.put(
          `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/my-profile`,
          data,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );

        const updatedProfile = response.data;
        setProfile(updatedProfile);
        setError(null);
        return updatedProfile;
      } catch (err: any) {
        console.error("Error updating company profile:", err);

        let errorMessage = "Error al actualizar el perfil";

        if (err.response?.status === 401) {
          errorMessage = "Token de autenticación inválido o expirado";
        } else if (err.response?.status === 403) {
          errorMessage = "No tienes permisos para actualizar este perfil";
        } else if (err.response?.status === 404) {
          errorMessage = "Perfil de empresa no encontrado";
        } else if (err.response?.status >= 500) {
          errorMessage = "Error del servidor. Por favor, inténtalo más tarde.";
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.message) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  // Toggle de visibilidad (mostrar/ocultar perfil)
  const toggleVisibility = useCallback(async (): Promise<CompanyProfile> => {
    if (!session?.accessToken) {
      throw new Error("No hay sesión activa");
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/company-profiles/toggle-visibility`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
        }
      );

      const updatedProfile = response.data;
      setProfile(updatedProfile);
      setError(null);
      return updatedProfile;
    } catch (err: any) {
      console.error("Error toggling visibility:", err);

      let errorMessage = "Error al cambiar la visibilidad del perfil";

      if (err.response?.status === 401) {
        errorMessage = "Token de autenticación inválido o expirado";
      } else if (err.response?.status === 403) {
        errorMessage = "No tienes permisos para cambiar la visibilidad";
      } else if (err.response?.status === 404) {
        errorMessage = "Perfil de empresa no encontrado";
      } else if (err.response?.status >= 500) {
        errorMessage = "Error del servidor. Por favor, inténtalo más tarde.";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  // Función para limpiar errores
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Función para reintentar cargar el perfil
  const retryLoad = useCallback(() => {
    setHasAttemptedLoad(false);
    loadProfile();
  }, [loadProfile]);

  // Cargar perfil cuando la sesión esté disponible
  useEffect(() => {
    if (session?.accessToken && !hasAttemptedLoad) {
      loadProfile();
    }
  }, [session?.accessToken, hasAttemptedLoad]);

  return {
    profile,
    loading,
    error,
    hasAttemptedLoad,
    loadProfile,
    createProfile,
    updateProfile,
    toggleVisibility,
    clearError,
    retryLoad,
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
