import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useTranslation } from "./useTranslation";
import {
  staticSectors,
  staticActivities,
  searchActivities as searchStaticActivities,
  TaxonomySector,
  TaxonomyActivity,
} from "../data/taxonomyData";

/**
 * Documentación de los endpoints de la Taxonomía EU usados:
 *
 * 1. https://webgate.ec.europa.eu/sft/api/v1/en/sectors/objective/41
 *    - Devuelve todos los sectores de la taxonomía para el objetivo climático 1 (mitigación)
 *
 * 2. https://webgate.ec.europa.eu/sft/api/v1/en/activities/matches/all
 *    - Devuelve todas las actividades económicas de la taxonomía
 *    - Contiene información sobre el sectorId para poder filtrar localmente
 *    - Se puede usar para búsquedas por texto en el nombre o códigos NACE
 *
 * Para más información sobre la Taxonomía EU visitar:
 * https://finance.ec.europa.eu/sustainable-finance/tools-and-standards/eu-taxonomy-sustainable-activities_en
 */

// Datos estáticos de respaldo (fallback)
const fallbackSectors: TaxonomySector[] = [
  { id: 21, name: "Construcción y actividades inmobiliarias" },
  { id: 4, name: "Energía" },
  { id: 2, name: "Protección y restauración medioambiental" },
  { id: 1, name: "Silvicultura" },
  { id: 8, name: "Información y comunicación" },
  { id: 3, name: "Manufactura" },
  { id: 9, name: "Actividades profesionales, científicas y técnicas" },
  { id: 6, name: "Transporte" },
  { id: 5, name: "Suministro de agua, saneamiento, gestión de residuos" },
];

// Hook para obtener sectores de taxonomía por país
export function useTaxonomySectors(country: string = "EU") {
  const { t } = useTranslation();
  const [sectors, setSectors] = useState<TaxonomySector[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Función para traducir sectores
  const translateSectors = (sectorsData: TaxonomySector[]) => {
    const sectorTranslations: { [key: string]: string } = {
      "Construcción y actividades inmobiliarias": "construction",
      Energía: "energy",
      "Protección y restauración medioambiental": "environmental",
      Silvicultura: "forestry",
      "Información y comunicación": "information",
      Manufactura: "manufacturing",
      "Actividades profesionales, científicas y técnicas": "professional",
      Transporte: "transport",
      "Suministro de agua, saneamiento, gestión de residuos": "water",
    };

    return sectorsData.map((sector) => {
      const originalName = sector.originalName || sector.name;
      const translationKey = sectorTranslations[originalName];

      return {
        ...sector,
        originalName: originalName,
        name: translationKey
          ? t(
              `auth.register_form.step_content.taxonomy.sectors_translations.${translationKey}`
            )
          : sector.name,
      };
    });
  };

  useEffect(() => {
    const fetchSectors = async () => {
      try {
        // Inicialmente usamos datos estáticos pero intentamos actualizar con datos de API
        setLoading(true);

        // Usar endpoint específico por país
        const endpoint = `/api/taxonomy/countries/${country}/sectors`;

        const response = await axios.get(endpoint);
        const data = response.data;

        if (data && Array.isArray(data) && data.length > 0) {
          console.log(
            `Sectores obtenidos de API para ${country}:`,
            data.length
          );
          setSectors(translateSectors(data));
        } else {
          console.log(
            `No se obtuvieron sectores de API para ${country}, usando datos estáticos`
          );
          setSectors(translateSectors(staticSectors));
        }
        setError(null);
      } catch (err: any) {
        console.error(
          `Error al obtener sectores de taxonomía para ${country}:`,
          err
        );
        setError(err.message || "Error al cargar sectores");
        console.log(
          `Usando datos estáticos de sectores para ${country} debido al error`
        );
        setSectors(translateSectors(staticSectors));
      } finally {
        setLoading(false);
      }
    };

    fetchSectors();
  }, [country]); // Depende solo del país seleccionado

  // Efecto separado para actualizar traducciones cuando cambie el idioma
  useEffect(() => {
    // Si ya tenemos sectores cargados, solo actualizar las traducciones
    if (sectors.length > 0) {
      setSectors(translateSectors(sectors));
    }
  }, [t]); // Solo depende de la función de traducción

  return { sectors, loading, error };
}

// Hook para obtener todas las actividades y filtrarlas por sectores seleccionados
export function useAllTaxonomyActivities(country: string = "EU") {
  const [allActivities, setAllActivities] =
    useState<TaxonomyActivity[]>(staticActivities);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAllActivities = async () => {
      try {
        // Inicialmente usamos datos estáticos pero intentamos actualizar con datos de API
        setLoading(true);

        // Usar endpoint específico por país
        const endpoint = `/api/taxonomy/countries/${country}/activities`;

        const response = await axios.get(endpoint);
        const data = response.data;

        if (data && Array.isArray(data) && data.length > 0) {
          console.log(
            `Actividades obtenidas de API para ${country}:`,
            data.length
          );

          // Asegurarse de que cada actividad tenga los campos necesarios
          const processedActivities = data.map((activity: any) => ({
            ...activity,
            id: activity.id || 0,
            name: activity.name || "",
            sectorId: activity.sectorId || 0,
            sectorName: activity.sectorName || "",
            naceCodes: activity.naceCodes || [],
            description: activity.description || "",
          }));

          setAllActivities(processedActivities);
        } else {
          console.log(
            `No se obtuvieron actividades de API para ${country}, usando datos estáticos`
          );
        }
        setError(null);
      } catch (err: any) {
        console.error(`Error al obtener actividades para ${country}:`, err);
        setError(err.message || "Error al cargar actividades");
        console.log(
          `Usando datos estáticos de actividades para ${country} debido al error`
        );
        // Ya tenemos datos estáticos cargados, así que no hacemos nada más
      } finally {
        setLoading(false);
      }
    };

    fetchAllActivities();
  }, [country]); // Depende del país seleccionado

  // Función para filtrar actividades por sectores seleccionados
  const getActivitiesBySectors = useCallback(
    (sectorIds: number[]) => {
      if (!sectorIds || sectorIds.length === 0) return [];

      // Filtrar actividades por los sectores seleccionados
      const filteredActivities = allActivities.filter((activity) =>
        sectorIds.includes(activity.sectorId)
      );

      return filteredActivities;
    },
    [allActivities]
  );

  return {
    allActivities,
    getActivitiesBySectors,
    loading,
    error,
  };
}

// Hook para buscar actividades por texto
export function useSearchTaxonomyActivities(country: string = "EU") {
  const [searchResults, setSearchResults] = useState<TaxonomyActivity[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const searchActivities = useCallback(
    async (query: string) => {
      if (!query || query.trim().length < 3) {
        setSearchResults([]);
        return;
      }

      try {
        setLoading(true);

        // Intentar obtener resultados de la API
        try {
          // Usar endpoint específico por país
          const endpoint = `/api/taxonomy/countries/${country}/activities/search?query=${encodeURIComponent(query)}`;

          const response = await axios.get(endpoint);
          const data = response.data;

          if (data && Array.isArray(data) && data.length > 0) {
            console.log(
              `Resultados de búsqueda de API para ${country}:`,
              data.length
            );
            setSearchResults(data);
            setLoading(false);
            return;
          } else {
            console.log(
              `No se encontraron resultados en la API para ${country}, buscando en datos estáticos`
            );
          }
        } catch (apiError) {
          console.error(
            `Error de API en búsqueda para ${country}, usando datos estáticos:`,
            apiError
          );
        }

        // Si la API falla o no devuelve datos, usar la búsqueda estática
        const results = searchStaticActivities(query);
        console.log(
          `Búsqueda estática para "${query}" en ${country}: ${results.length} resultados`
        );
        setSearchResults(results);
        setError(null);
      } catch (err: any) {
        console.error(
          `Error al buscar actividades para ${country}: ${err.message}`
        );
        setError(err.message || "Error al buscar actividades");

        // Último recurso: búsqueda en datos estáticos
        const results = searchStaticActivities(query);
        setSearchResults(results);
      } finally {
        setLoading(false);
      }
    },
    [country]
  ); // Depende del país seleccionado

  return { searchActivities, searchResults, loading, error };
}

// Hook para obtener países disponibles
export function useAvailableCountries() {
  const [countries, setCountries] = useState<
    Array<{ code: string; name: string; flag: string; description: string }>
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/taxonomy/countries");
        setCountries(response.data.countries || []);
        setError(null);
      } catch (err: any) {
        console.error("Error al obtener países disponibles:", err);
        setError(err.message || "Error al cargar países disponibles");
        // Fallback a países por defecto
        setCountries([
          {
            code: "EU",
            name: "Unión Europea",
            flag: "🇪🇺",
            description: "Taxonomía de la Unión Europea",
          },
          {
            code: "CO",
            name: "Colombia",
            flag: "🇨🇴",
            description: "Taxonomía de Colombia",
          },
          {
            code: "CR",
            name: "Costa Rica",
            flag: "🇨🇷",
            description: "Taxonomía de Costa Rica",
          },
          {
            code: "PA",
            name: "Panamá",
            flag: "🇵🇦",
            description: "Taxonomía de Panamá",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchCountries();
  }, []);

  return { countries, loading, error };
}

// Hook para obtener información de la API de taxonomía EU
export function useTaxonomyApiInfo() {
  return {
    apiEndpoints: {
      sectors:
        "https://webgate.ec.europa.eu/sft/api/v1/en/sectors/objective/41",
      activities:
        "https://webgate.ec.europa.eu/sft/api/v1/en/activities/matches/all",
    },
    documentation:
      "https://finance.ec.europa.eu/sustainable-finance/tools-and-standards/eu-taxonomy-sustainable-activities_en",
    navigator: "https://taxonomy.ec.europa.eu/",
    objectives: [
      { id: 1, name: "Mitigación del cambio climático" },
      { id: 2, name: "Adaptación al cambio climático" },
      {
        id: 3,
        name: "Uso sostenible y protección de recursos hídricos y marinos",
      },
      { id: 4, name: "Transición a una economía circular" },
      { id: 5, name: "Prevención y control de la contaminación" },
      {
        id: 6,
        name: "Protección y restauración de la biodiversidad y los ecosistemas",
      },
    ],
  };
}
