"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { get, put } from "../lib/api";
import { TaxonomyActivity } from "../data/taxonomyData";

export interface OrganizationTaxonomy {
  id: string;
  source: string;
  country: string;
  sectors: any[];
  activities: any[];
  alignmentPercentage?: number;
  metadata?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationTaxonomySummary {
  organizationId: string;
  taxonomies: OrganizationTaxonomy[];
  summary: {
    totalCountries: number;
    totalSectors: number;
    totalActivities: number;
  };
}

export interface UpdateTaxonomyData {
  selectedCountries: string[];
  sectorIds: number[];
  sectorNames: string[];
  activities: TaxonomyActivity[];
}

export function useOrganizationTaxonomy() {
  const { data: session } = useSession();
  const [taxonomies, setTaxonomies] = useState<OrganizationTaxonomySummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAttemptedLoad, setHasAttemptedLoad] = useState(false);

  // Cargar taxonomías de la organización
  const loadTaxonomies = useCallback(async () => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      setHasAttemptedLoad(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const taxonomyData = await get<OrganizationTaxonomySummary>(
        "taxonomy/organization",
        session.accessToken
      );

      setTaxonomies(taxonomyData);
      setError(null);
    } catch (err: any) {
      console.error("Error loading organization taxonomies:", err);

      if (err.status === 401) {
        setTaxonomies(null);
        setError("Token de autenticación inválido o expirado");
      } else if (err.status === 403) {
        setTaxonomies(null);
        setError("No tienes permisos para acceder a las taxonomías");
      } else if (err.status >= 500) {
        setTaxonomies(null);
        setError("Error del servidor. Por favor, inténtalo más tarde.");
      } else {
        const errorMessage = err.message || "Error al cargar las taxonomías";
        setTaxonomies(null);
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
      setHasAttemptedLoad(true);
    }
  }, [session?.accessToken]);

  // Actualizar taxonomías de la organización
  const updateTaxonomies = useCallback(
    async (data: UpdateTaxonomyData): Promise<OrganizationTaxonomySummary> => {
      if (!session?.accessToken) {
        throw new Error("No hay sesión activa");
      }

      setLoading(true);
      setError(null);

      try {
        const updatedTaxonomies = await put<OrganizationTaxonomySummary>(
          "taxonomy/organization",
          data,
          session.accessToken
        );

        setTaxonomies(updatedTaxonomies);
        setError(null);
        return updatedTaxonomies;
      } catch (err: any) {
        console.error("Error updating organization taxonomies:", err);

        let errorMessage = "Error al actualizar las taxonomías";

        if (err.status === 401) {
          errorMessage = "Token de autenticación inválido o expirado";
        } else if (err.status === 403) {
          errorMessage = "No tienes permisos para actualizar las taxonomías";
        } else if (err.status >= 500) {
          errorMessage = "Error del servidor. Por favor, inténtalo más tarde.";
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

  // Función para limpiar errores
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Función para reintentar cargar las taxonomías
  const retryLoad = useCallback(() => {
    setHasAttemptedLoad(false);
    loadTaxonomies();
  }, [loadTaxonomies]);

  // Cargar taxonomías cuando la sesión esté disponible
  useEffect(() => {
    if (session?.accessToken && !hasAttemptedLoad) {
      loadTaxonomies();
    }
  }, [session?.accessToken, hasAttemptedLoad, loadTaxonomies]);

  return {
    taxonomies,
    loading,
    error,
    hasAttemptedLoad,
    loadTaxonomies,
    updateTaxonomies,
    clearError,
    retryLoad,
    // Utilities
    hasTaxonomies: !!taxonomies?.taxonomies?.length,
    totalCountries: taxonomies?.summary?.totalCountries || 0,
    totalSectors: taxonomies?.summary?.totalSectors || 0,
    totalActivities: taxonomies?.summary?.totalActivities || 0,
  };
}
