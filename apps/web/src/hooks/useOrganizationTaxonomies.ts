import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export interface OrganizationTaxonomy {
  id: string;
  source: "EU" | "CO" | "CR" | "PA" | "CUSTOM";
  country: string;
  sectors: any[];
  activities: any[];
  alignmentPercentage?: number;
  metadata?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationTaxonomiesResponse {
  organizationId: string;
  taxonomies: OrganizationTaxonomy[];
  summary: {
    totalCountries: number;
    totalSectors: number;
    totalActivities: number;
  };
}

export function useOrganizationTaxonomies() {
  const { data: session, status } = useSession();
  const [taxonomies, setTaxonomies] =
    useState<OrganizationTaxonomiesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTaxonomies = async () => {
    if (!session?.accessToken) {
      setError("No hay sesión activa");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/taxonomy/organization", {
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      if (!response.ok) {
        // Verificar si la respuesta es HTML en lugar de JSON
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("text/html")) {
          console.error(
            "❌ Received HTML response instead of JSON from: /api/taxonomy/organization"
          );
          throw new Error(
            "Error del servidor: Respuesta HTML inesperada. Verifica la configuración del API."
          );
        }
        throw new Error(
          `Error al obtener taxonomías: ${response.status} ${response.statusText}`
        );
      }

      // Verificar que la respuesta es JSON válida
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.error("❌ Response is not JSON. Content-Type:", contentType);
        throw new Error("Error del servidor: Respuesta no es JSON válida.");
      }

      const data = await response.json();
      setTaxonomies(data);
    } catch (err: any) {
      setError(err.message || "Error al obtener taxonomías de la organización");
      console.error("Error fetching organization taxonomies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && session?.accessToken) {
      fetchTaxonomies();
    }
  }, [status, session?.accessToken]);

  // Función para obtener todas las actividades de todas las taxonomías
  const getAllActivities = () => {
    if (!taxonomies) return [];

    const allActivities: any[] = [];
    taxonomies.taxonomies.forEach((taxonomy) => {
      if (taxonomy.activities && Array.isArray(taxonomy.activities)) {
        allActivities.push(
          ...taxonomy.activities.map((activity) => ({
            ...activity,
            country: taxonomy.country,
            source: taxonomy.source,
          }))
        );
      }
    });

    return allActivities;
  };

  // Función para obtener sectores de una taxonomía específica
  const getSectorsByCountry = (country: string) => {
    if (!taxonomies) return [];

    const taxonomy = taxonomies.taxonomies.find((t) => t.country === country);
    return taxonomy?.sectors || [];
  };

  // Función para obtener actividades de una taxonomía específica
  const getActivitiesByCountry = (country: string) => {
    if (!taxonomies) return [];

    const taxonomy = taxonomies.taxonomies.find((t) => t.country === country);
    return taxonomy?.activities || [];
  };

  // Función para verificar si hay taxonomías configuradas
  const hasTaxonomies = () => {
    return taxonomies && taxonomies.taxonomies.length > 0;
  };

  // Función para obtener países configurados
  const getConfiguredCountries = () => {
    if (!taxonomies) return [];
    return taxonomies.taxonomies.map((t) => t.country);
  };

  return {
    taxonomies,
    loading,
    error,
    refetch: fetchTaxonomies,
    getAllActivities,
    getSectorsByCountry,
    getActivitiesByCountry,
    hasTaxonomies,
    getConfiguredCountries,
  };
}
