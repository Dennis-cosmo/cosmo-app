"use client";

import { useState, useEffect } from "react";
import { useI18n } from "../../providers";
import { useOrganizationTaxonomy } from "../../hooks/useOrganizationTaxonomy";
import { MultiCountryTaxonomySelector } from "../ui/MultiCountryTaxonomySelector";
import { TaxonomyActivity } from "../../data/taxonomyData";
import { Button } from "../ui/Button";
import {
  Loader2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Shield,
} from "lucide-react";

export function TaxonomyTab() {
  const { t } = useI18n();
  const {
    taxonomies,
    loading,
    error,
    updateTaxonomies,
    clearError,
    retryLoad,
    hasTaxonomies,
    hasAttemptedLoad,
    totalCountries,
    totalSectors,
    totalActivities,
  } = useOrganizationTaxonomy();

  // Estado local para el formulario - organizado por país
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedSectorIds, setSelectedSectorIds] = useState<number[]>([]);
  const [selectedSectorNames, setSelectedSectorNames] = useState<string[]>([]);
  const [selectedActivities, setSelectedActivities] = useState<
    TaxonomyActivity[]
  >([]);

  // Estado para los países originales de las taxonomías (para preselección)
  const [originalCountries, setOriginalCountries] = useState<string[]>([]);

  // Función auxiliar para calcular totales de datos originales
  const getOriginalTotals = () => {
    const countries = Object.keys(originalTaxonomyData).length;
    const sectors = Object.values(originalTaxonomyData).reduce(
      (total, country: any) => total + country.sectors.length,
      0
    );
    const activities = Object.values(originalTaxonomyData).reduce(
      (total, country: any) => total + country.activities.length,
      0
    );
    return { countries, sectors, activities };
  };

  // Estado para mapear datos por país (datos originales para el banner)
  const [taxonomyDataByCountry, setTaxonomyDataByCountry] = useState<
    Record<
      string,
      {
        sectors: any[];
        activities: any[];
      }
    >
  >({});

  // Estado separado para los datos originales de las taxonomías (solo para el banner)
  const [originalTaxonomyData, setOriginalTaxonomyData] = useState<
    Record<
      string,
      {
        sectors: any[];
        activities: any[];
      }
    >
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Cargar datos existentes cuando se cargan las taxonomías
  useEffect(() => {
    if (taxonomies?.taxonomies && taxonomies.taxonomies.length > 0) {
      // Crear mapeo de datos por país
      const dataByCountry: Record<
        string,
        { sectors: any[]; activities: any[] }
      > = {};

      // Extraer países únicos y mapear a SupportedCountry
      const countries = [
        ...new Set(taxonomies.taxonomies.map((t: any) => t.country)),
      ];

      // Mapear códigos de país a SupportedCountry
      const mappedCountries = countries.map((country: any) => {
        const countryStr = String(country).toUpperCase();
        switch (countryStr) {
          case "EU":
            return "EU";
          case "CO":
            return "CO";
          case "CR":
            return "CR";
          case "PA":
            return "PA";
          default:
            return "EU"; // Default fallback
        }
      });
      setSelectedCountries(mappedCountries);

      // Guardar los países originales para preselección
      setOriginalCountries(mappedCountries);

      // Organizar datos por país - cada taxonomía ya contiene solo los datos de su país
      taxonomies.taxonomies.forEach((taxonomy: any) => {
        const countryCode = String(taxonomy.country).toUpperCase();
        const mappedCountry =
          mappedCountries.find((c) => c === countryCode) || "EU";

        // Cada país tiene sus propios datos únicos
        dataByCountry[mappedCountry] = {
          sectors: taxonomy.sectors || [],
          activities: taxonomy.activities || [],
        };
      });

      setTaxonomyDataByCountry(dataByCountry);

      // Guardar una copia profunda de los datos originales para el banner (sin modificar)
      const originalDataCopy = JSON.parse(JSON.stringify(dataByCountry));
      setOriginalTaxonomyData(originalDataCopy);

      // Extraer todos los sectores únicos de todos los países
      const allSectors = Object.values(dataByCountry).flatMap(
        (country) => country.sectors
      );
      const uniqueSectors = allSectors.filter(
        (sector: any, index: number, self: any[]) =>
          index === self.findIndex((s: any) => s.id === sector.id)
      );

      if (uniqueSectors.length > 0) {
        const sectorIds = uniqueSectors.map((s: any) => s.id);
        const sectorNames = uniqueSectors.map((s: any) => s.name);
        setSelectedSectorIds(sectorIds);
        setSelectedSectorNames(sectorNames);
      }

      // Para el MultiCountryTaxonomySelector, necesitamos todas las actividades únicas
      // pero organizadas de manera que el selector pueda preseleccionarlas correctamente
      const allActivities = Object.values(dataByCountry).flatMap(
        (country) => country.activities
      );
      const uniqueActivities = allActivities.filter(
        (activity: any, index: number, self: any[]) =>
          index === self.findIndex((a: any) => a.id === activity.id)
      );

      // Agregar información del país a cada actividad para que el selector pueda filtrarlas correctamente
      const activitiesWithCountry = uniqueActivities.map((activity: any) => {
        // Encontrar a qué país pertenece esta actividad
        const countryForActivity = Object.entries(dataByCountry).find(
          ([countryCode, data]) =>
            data.activities.some((a: any) => a.id === activity.id)
        );

        return {
          ...activity,
          country: countryForActivity ? countryForActivity[0] : "EU",
        };
      });

      setSelectedActivities(activitiesWithCountry);

      // Debug: Verificar que las actividades tengan la estructura correcta
      console.log(
        "Actividades para preselección:",
        activitiesWithCountry.map((a: any) => ({
          id: a.id,
          name: a.name,
          sectorId: a.sectorId,
          sectorName: a.sectorName,
          country: a.country,
        }))
      );

      // Debug: Log de los datos extraídos
      console.log("Taxonomías cargadas:", taxonomies);
      console.log("Países mapeados:", mappedCountries);
      console.log("Datos por país:", dataByCountry);
      console.log("Sectores extraídos:", uniqueSectors);
      console.log("Actividades extraídas:", uniqueActivities);

      // Debug detallado de actividades
      if (uniqueActivities.length > 0) {
        console.log("Primera actividad:", uniqueActivities[0]);
        console.log(
          "IDs de actividades:",
          uniqueActivities.map((a: any) => a.id)
        );
      }

      // Debug: Verificar que las actividades con país se crearon correctamente
      console.log(
        "Actividades con país:",
        activitiesWithCountry.map((a: any) => ({
          id: a.id,
          name: a.name,
          country: a.country,
        }))
      );

      // Debug: Verificar datos por país para el banner
      console.log(
        "Datos por país para banner:",
        Object.entries(dataByCountry).map(([country, data]) => ({
          country,
          sectorsCount: data.sectors.length,
          activitiesCount: data.activities.length,
          sectors: data.sectors.map((s: any) => s.name),
          activities: data.activities.map((a: any) => a.name),
        }))
      );

      // Debug: Verificar datos originales guardados
      console.log(
        "Datos originales guardados:",
        Object.entries(dataByCountry).map(([country, data]) => ({
          country,
          sectorsCount: data.sectors.length,
          activitiesCount: data.activities.length,
        }))
      );

      // Debug: Verificar que no hay duplicación en datos originales
      console.log(
        "Verificación de duplicación:",
        Object.entries(dataByCountry).map(([country, data]) => ({
          country,
          sectors: data.sectors.map((s: any) => s.name),
          activities: data.activities.map((a: any) => a.name),
        }))
      );
    }
  }, [taxonomies]);

  // Función para obtener información organizada por país para el banner
  // Esta función muestra los datos ORIGINALES de las taxonomías de la organización
  const getTaxonomyInfoByCountry = () => {
    if (!taxonomies?.taxonomies) return [];

    // Usar los países que realmente tienen datos de taxonomías
    const countriesWithData = Object.keys(originalTaxonomyData);

    return countriesWithData.map((countryCode: string) => {
      // Usar los datos originales por país (datos originales de la DB)
      const countryData = originalTaxonomyData[countryCode];

      if (countryData) {
        return {
          country: countryCode,
          countryName:
            countryCode === "EU"
              ? "Unión Europea"
              : countryCode === "CO"
                ? "Colombia"
                : countryCode === "CR"
                  ? "Costa Rica"
                  : countryCode === "PA"
                    ? "Panamá"
                    : countryCode,
          sectors: countryData.sectors || [],
          activities: countryData.activities || [],
        };
      } else {
        // Si no hay datos organizados, buscar en las taxonomías originales
        const taxonomy = taxonomies.taxonomies.find(
          (t: any) => String(t.country).toUpperCase() === countryCode
        );

        if (taxonomy) {
          return {
            country: countryCode,
            countryName:
              countryCode === "EU"
                ? "Unión Europea"
                : countryCode === "CO"
                  ? "Colombia"
                  : countryCode === "CR"
                    ? "Costa Rica"
                    : countryCode === "PA"
                      ? "Panamá"
                      : countryCode,
            sectors: taxonomy.sectors || [],
            activities: taxonomy.activities || [],
          };
        } else {
          // Fallback vacío si no hay datos
          return {
            country: countryCode,
            countryName:
              countryCode === "EU"
                ? "Unión Europea"
                : countryCode === "CO"
                  ? "Colombia"
                  : countryCode === "CR"
                    ? "Costa Rica"
                    : countryCode === "PA"
                      ? "Panamá"
                      : countryCode,
            sectors: [],
            activities: [],
          };
        }
      }
    });
  };

  const handleCountriesChange = (countries: string[]) => {
    setSelectedCountries(countries);
  };

  const handleSectorsChange = (sectorIds: number[], sectorNames: string[]) => {
    setSelectedSectorIds(sectorIds);
    setSelectedSectorNames(sectorNames);
  };

  const handleActivitiesChange = (activities: TaxonomyActivity[]) => {
    setSelectedActivities(activities);
  };

  const handleSave = async () => {
    if (selectedCountries.length === 0) {
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);
    clearError();

    try {
      await updateTaxonomies({
        selectedCountries,
        sectorIds: selectedSectorIds,
        sectorNames: selectedSectorNames,
        activities: selectedActivities,
      });
      setSaveSuccess(true);

      // Ocultar mensaje de éxito después de 3 segundos
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving taxonomies:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    retryLoad();
  };

  if (loading && !hasAttemptedLoad) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-cosmo-400" />
        <span className="ml-2 text-white">Cargando taxonomías...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Configuración de Taxonomías
        </h2>
        <p className="text-white/70 text-lg">
          Gestiona las taxonomías de sostenibilidad de tu organización
        </p>
      </div>

      {/* Estadísticas detalladas por país si hay taxonomías configuradas */}
      {hasTaxonomies && taxonomies?.taxonomies && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 backdrop-blur-sm">
          <div className="flex">
            <div className="flex-shrink-0">
              <Shield className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="ml-4 flex-1">
              <h3 className="text-lg font-semibold text-white mb-4">
                Taxonomías Configuradas por País
              </h3>

              {/* Resumen general */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-400">
                    {getOriginalTotals().countries}
                  </div>
                  <div className="text-sm text-white/70">Países</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-400">
                    {getOriginalTotals().sectors}
                  </div>
                  <div className="text-sm text-white/70">Sectores</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-400">
                    {getOriginalTotals().activities}
                  </div>
                  <div className="text-sm text-white/70">Actividades</div>
                </div>
              </div>

              {/* Detalle por país */}
              <div className="space-y-4">
                {getTaxonomyInfoByCountry().map(
                  (countryInfo: any, index: number) => (
                    <div
                      key={countryInfo.country || index}
                      className="bg-cosmo-800/30 rounded-lg p-4"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-white font-medium">
                          {countryInfo.countryName}
                        </h4>
                        <div className="flex gap-4 text-sm text-white/70">
                          <span>
                            {countryInfo.sectors?.length || 0} sectores
                          </span>
                          <span>
                            {countryInfo.activities?.length || 0} actividades
                          </span>
                        </div>
                      </div>

                      {/* Sectores del país */}
                      {countryInfo.sectors &&
                        countryInfo.sectors.length > 0 && (
                          <div className="mb-3">
                            <h5 className="text-sm font-medium text-emerald-400 mb-2">
                              Sectores:
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {countryInfo.sectors
                                .slice(0, 5)
                                .map((sector: any, sectorIndex: number) => (
                                  <span
                                    key={sector.id || sectorIndex}
                                    className="px-2 py-1 bg-emerald-500/20 text-emerald-300 text-xs rounded"
                                  >
                                    {sector.name}
                                  </span>
                                ))}
                              {countryInfo.sectors.length > 5 && (
                                <span className="px-2 py-1 bg-cosmo-700/50 text-white/60 text-xs rounded">
                                  +{countryInfo.sectors.length - 5} más
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                      {/* Actividades del país */}
                      {countryInfo.activities &&
                        countryInfo.activities.length > 0 && (
                          <div>
                            <h5 className="text-sm font-medium text-emerald-400 mb-2">
                              Actividades:
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {countryInfo.activities
                                .slice(0, 3)
                                .map((activity: any, activityIndex: number) => (
                                  <span
                                    key={activity.id || activityIndex}
                                    className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded"
                                  >
                                    {activity.name}
                                  </span>
                                ))}
                              {countryInfo.activities.length > 3 && (
                                <span className="px-2 py-1 bg-cosmo-700/50 text-white/60 text-xs rounded">
                                  +{countryInfo.activities.length - 3} más
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mensajes de error y éxito */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400 mt-0.5" />
            <div className="ml-3">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {saveSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex">
            <CheckCircle className="h-5 w-5 text-emerald-400 mt-0.5" />
            <div className="ml-3">
              <p className="text-emerald-400 text-sm">
                Taxonomías actualizadas correctamente
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Selector de taxonomías */}
      <div className="space-y-6">
        {/* Debug: Mostrar datos que se pasan al componente */}
        {process.env.NODE_ENV === "development" && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 backdrop-blur-sm">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-yellow-400 mt-0.5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-yellow-400 text-sm font-medium">
                  Debug Info:
                </p>
                <p className="text-yellow-400 text-xs mt-1">
                  Países: {selectedCountries.join(", ")} | Sectores:{" "}
                  {selectedSectorIds.length} | Actividades:{" "}
                  {selectedActivities.length}
                </p>
                {selectedActivities.length > 0 && (
                  <>
                    <p className="text-yellow-400 text-xs mt-1">
                      IDs Actividades:{" "}
                      {selectedActivities
                        .slice(0, 3)
                        .map((a: any) => a.id)
                        .join(", ")}
                      {selectedActivities.length > 3 &&
                        `... (+${selectedActivities.length - 3} más)`}
                    </p>
                    <p className="text-yellow-400 text-xs mt-1">
                      Primera actividad:{" "}
                      {JSON.stringify({
                        id: selectedActivities[0]?.id,
                        name: selectedActivities[0]?.name,
                        country: selectedActivities[0]?.country,
                        sectorId: selectedActivities[0]?.sectorId,
                      })}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        <MultiCountryTaxonomySelector
          selectedCountries={Object.keys(originalTaxonomyData) as any}
          onCountriesChange={handleCountriesChange}
          selectedSectorIds={selectedSectorIds}
          selectedSectorNames={selectedSectorNames}
          selectedActivities={selectedActivities}
          onSectorsChange={handleSectorsChange}
          onActivitiesChange={handleActivitiesChange}
          maxActivities={undefined}
          maxCountries={4}
          disabled={loading || isSaving}
          showCountrySelector={true}
        />
      </div>

      {/* Información adicional */}
      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-emerald-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-white">
              Información sobre Taxonomías
            </h3>
            <div className="mt-2 text-white">
              <p className="mt-2 text-white/70 text-sm">
                Las taxonomías de sostenibilidad te ayudan a identificar y
                clasificar actividades económicas que contribuyen
                significativamente a objetivos ambientales. Selecciona los
                países donde operas y los sectores económicos relevantes para tu
                organización.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex gap-4 justify-end">
        <Button
          variant="outline"
          onClick={handleReset}
          disabled={loading || isSaving}
          className="border-cosmo-600 text-white hover:bg-cosmo-800"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Recargar
        </Button>
        <Button
          onClick={handleSave}
          disabled={loading || isSaving || selectedCountries.length === 0}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Guardar Cambios
        </Button>
      </div>
    </div>
  );
}
