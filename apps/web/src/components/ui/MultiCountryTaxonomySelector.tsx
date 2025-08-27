"use client";

import { useState, useEffect, useMemo } from "react";
import ReactWorldFlags from "react-world-flags";
import {
  useTaxonomySectors,
  useAllTaxonomyActivities,
  useSearchTaxonomyActivities,
} from "../../hooks/useTaxonomy";
import { TaxonomySector, TaxonomyActivity } from "../../data/taxonomyData";
import { useTranslation } from "../../hooks/useTranslation";

// Tipos de países soportados
export type SupportedCountry = "EU" | "CO" | "CR" | "PA";

interface CountryOption {
  code: SupportedCountry;
  name: string;
  flagCode: string; // Código ISO para react-world-flags
  description: string;
  available: boolean;
}

// Función para obtener las opciones de países con traducciones dinámicas
const getCountryOptions = (
  t: (key: string, params?: Record<string, any>) => string
): CountryOption[] => [
  {
    code: "EU",
    name: t("auth.register_form.step_content.taxonomy.countries_info.eu.name"),
    flagCode: "EU",
    description: t(
      "auth.register_form.step_content.taxonomy.countries_info.eu.description"
    ),
    available: true,
  },
  {
    code: "CO",
    name: t("auth.register_form.step_content.taxonomy.countries_info.co.name"),
    flagCode: "CO",
    description: t(
      "auth.register_form.step_content.taxonomy.countries_info.co.description"
    ),
    available: true,
  },
  {
    code: "CR",
    name: t("auth.register_form.step_content.taxonomy.countries_info.cr.name"),
    flagCode: "CR",
    description: t(
      "auth.register_form.step_content.taxonomy.countries_info.cr.description"
    ),
    available: true,
  },
  {
    code: "PA",
    name: t("auth.register_form.step_content.taxonomy.countries_info.pa.name"),
    flagCode: "PA",
    description: t(
      "auth.register_form.step_content.taxonomy.countries_info.pa.description"
    ),
    available: true,
  },
];

interface MultiCountryTaxonomySelectorProps {
  selectedCountries?: SupportedCountry[];
  onCountriesChange: (countries: SupportedCountry[]) => void;
  selectedDataByCountry?: {
    [key: string]: {
      sectorIds: number[];
      sectorNames: string[];
      activities: TaxonomyActivity[];
    };
  };
  onSectorsChange: (
    country: SupportedCountry,
    sectorIds: number[],
    sectorNames: string[]
  ) => void;
  onActivitiesChange: (
    country: SupportedCountry,
    activities: TaxonomyActivity[]
  ) => void;
  maxActivities?: number;
  maxCountries?: number;
  disabled?: boolean;
  error?: string;
  showCountrySelector?: boolean;
}

// Componente para mostrar un sector con checkbox
const SectorCheckbox = ({
  sector,
  checked,
  onChange,
  disabled,
  countryCode,
}: {
  sector: TaxonomySector;
  checked: boolean;
  onChange: (sectorId: number, checked: boolean, sectorName: string) => void;
  disabled?: boolean;
  countryCode: string;
}) => {
  return (
    <div className="flex items-center px-3 py-2 hover:bg-cosmo-800/30 rounded-md transition-colors">
      <input
        type="checkbox"
        id={`sector-${countryCode}-${sector.id}`}
        checked={checked}
        onChange={(e) => onChange(sector.id, e.target.checked, sector.name)}
        className="h-4 w-4 text-eco-green focus:ring-eco-green rounded"
        disabled={disabled}
      />
      <label
        htmlFor={`sector-${countryCode}-${sector.id}`}
        className="ml-3 text-sm font-medium text-white cursor-pointer flex-1 truncate"
      >
        {sector.name}
      </label>
    </div>
  );
};

// Componente para mostrar una actividad económica con checkbox
const ActivityItem = ({
  activity,
  selected,
  onSelect,
  disabled,
  countryCode,
  t,
}: {
  activity: TaxonomyActivity;
  selected: boolean;
  onSelect: (activity: TaxonomyActivity, selected: boolean) => void;
  disabled?: boolean;
  countryCode: string;
  t: (key: string, params?: Record<string, any>) => string;
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSelect(activity, e.target.checked);
  };

  // Formatear códigos para mostrarlos
  const codesText =
    activity.naceCodes && activity.naceCodes.length > 0
      ? `${t("auth.register_form.step_content.taxonomy.nace_codes.label")}: ${activity.naceCodes.join(", ")}`
      : activity.ciiuCodes && activity.ciiuCodes.length > 0
        ? `${t("auth.register_form.step_content.taxonomy.ciiu_codes.label")}: ${activity.ciiuCodes.join(", ")}`
        : t("auth.register_form.step_content.taxonomy.nace_codes.none");

  return (
    <div className="flex items-center px-3 py-2 hover:bg-cosmo-800/30 rounded-md transition-colors">
      <input
        type="checkbox"
        className="h-4 w-4 text-eco-green border-emerald-900/20 rounded focus:ring-eco-green"
        checked={selected}
        onChange={handleChange}
        id={`activity-${countryCode}-${activity.id}`}
        disabled={disabled}
      />
      <label
        htmlFor={`activity-${countryCode}-${activity.id}`}
        className={`ml-3 block text-sm ${
          disabled && !selected ? "text-white/40" : "text-white"
        } ${selected ? "font-medium" : ""}`}
      >
        <div className="flex flex-col">
          <span className="block">{activity.name}</span>
          <span className="text-xs text-white/60 mt-1">{codesText}</span>
          {activity.sectorName && (
            <span className="text-xs text-white/60">
              {t(
                "auth.register_form.step_content.taxonomy.nace_codes.sector_label"
              )}
              : {activity.sectorName}
            </span>
          )}
        </div>
      </label>
    </div>
  );
};

export function MultiCountryTaxonomySelector({
  selectedCountries = [],
  onCountriesChange,
  selectedDataByCountry = {},
  onSectorsChange,
  onActivitiesChange,
  maxActivities,
  maxCountries = 4,
  disabled = false,
  error,
  showCountrySelector = true,
}: MultiCountryTaxonomySelectorProps) {
  const { t } = useTranslation();
  const [activeCountry, setActiveCountry] = useState<SupportedCountry | null>(
    selectedCountries.length > 0 ? selectedCountries[0] : null
  );

  // Actualizar activeCountry cuando cambien los países seleccionados
  useEffect(() => {
    if (selectedCountries.length > 0 && !activeCountry) {
      setActiveCountry(selectedCountries[0]);
    } else if (selectedCountries.length === 0) {
      setActiveCountry(null);
    } else if (activeCountry && !selectedCountries.includes(activeCountry)) {
      // Si el país activo ya no está seleccionado, cambiar al primer país disponible
      setActiveCountry(selectedCountries[0]);
    }
  }, [selectedCountries, activeCountry]);

  // Obtener opciones de países con traducciones dinámicas
  const countryOptions = getCountryOptions(t);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Hooks para obtener datos de taxonomía por país
  const euSectors = useTaxonomySectors("EU");
  const coSectors = useTaxonomySectors("CO");
  const crSectors = useTaxonomySectors("CR");
  const paSectors = useTaxonomySectors("PA");

  const euActivities = useAllTaxonomyActivities("EU");
  const coActivities = useAllTaxonomyActivities("CO");
  const crActivities = useAllTaxonomyActivities("CR");
  const paActivities = useAllTaxonomyActivities("PA");

  const euSearch = useSearchTaxonomyActivities("EU");
  const coSearch = useSearchTaxonomyActivities("CO");
  const crSearch = useSearchTaxonomyActivities("CR");
  const paSearch = useSearchTaxonomyActivities("PA");

  // Obtener datos del país activo
  const getCountryData = (country: SupportedCountry) => {
    switch (country) {
      case "EU":
        return {
          sectors: euSectors,
          activities: euActivities,
          search: euSearch,
        };
      case "CO":
        return {
          sectors: coSectors,
          activities: coActivities,
          search: coSearch,
        };
      case "CR":
        return {
          sectors: crSectors,
          activities: crActivities,
          search: crSearch,
        };
      case "PA":
        return {
          sectors: paSectors,
          activities: paActivities,
          search: paSearch,
        };
      default:
        return {
          sectors: euSectors,
          activities: euActivities,
          search: euSearch,
        };
    }
  };

  const activeCountryData = activeCountry
    ? getCountryData(activeCountry)
    : null;

  // Obtener sectores y actividades seleccionados por país
  const getSelectedSectorsByCountry = (country: SupportedCountry) => {
    return selectedDataByCountry[country]?.sectorIds || [];
  };

  const getSelectedActivitiesByCountry = (country: SupportedCountry) => {
    return selectedDataByCountry[country]?.activities || [];
  };

  // Manejar cambio en la selección de país
  const handleCountryToggle = (countryCode: SupportedCountry) => {
    if (selectedCountries.includes(countryCode)) {
      // Deseleccionar país
      const newCountries = selectedCountries.filter((c) => c !== countryCode);
      onCountriesChange(newCountries);

      // Si el país activo fue deseleccionado, cambiar al primer país disponible
      if (activeCountry === countryCode) {
        setActiveCountry(newCountries.length > 0 ? newCountries[0] : null);
      }
    } else {
      // Seleccionar país
      if (selectedCountries.length >= maxCountries) {
        alert(
          t(
            "auth.register_form.step_content.taxonomy.countries.max_reached_alert",
            {
              count: maxCountries,
            }
          )
        );
        return;
      }

      const newCountries = [...selectedCountries, countryCode];
      onCountriesChange(newCountries);

      // Si no hay país activo, establecer este como activo
      if (!activeCountry) {
        setActiveCountry(countryCode);
      }
    }
  };

  // Manejar cambio en la selección de sector
  const handleSectorChange = (
    sectorId: number,
    isChecked: boolean,
    sectorName: string
  ) => {
    if (!activeCountry) return;

    const currentSectorIds = getSelectedSectorsByCountry(activeCountry);
    const currentSectorNames =
      selectedDataByCountry[activeCountry]?.sectorNames || [];

    let newSelectedIds: number[];
    let newSelectedNames: string[];

    if (isChecked) {
      // Añadir sector
      newSelectedIds = [...currentSectorIds, sectorId];
      newSelectedNames = [...currentSectorNames, sectorName];
    } else {
      // Quitar sector
      newSelectedIds = currentSectorIds.filter((id) => id !== sectorId);
      newSelectedNames = currentSectorNames.filter(
        (name) => name !== sectorName
      );

      // Quitar actividades de este sector
      const currentActivities = getSelectedActivitiesByCountry(activeCountry);
      const sectorActivities = currentActivities.filter(
        (a) => a.sectorId === sectorId
      );
      if (sectorActivities.length > 0) {
        const remainingActivities = currentActivities.filter(
          (a) => a.sectorId !== sectorId
        );
        onActivitiesChange(activeCountry, remainingActivities);
      }
    }

    onSectorsChange(activeCountry, newSelectedIds, newSelectedNames);
  };

  // Manejar selección de actividades
  const handleActivitySelect = (
    activity: TaxonomyActivity,
    isSelected: boolean
  ) => {
    if (!activeCountry) return;

    const currentActivities = getSelectedActivitiesByCountry(activeCountry);

    if (isSelected) {
      if (maxActivities && currentActivities.length >= maxActivities) {
        alert(
          t(
            "auth.register_form.step_content.taxonomy.activities.max_reached_alert",
            {
              count: maxActivities || 0,
            }
          )
        );
        return;
      }
      onActivitiesChange(activeCountry, [...currentActivities, activity]);
    } else {
      onActivitiesChange(
        activeCountry,
        currentActivities.filter((a) => a.id !== activity.id)
      );
    }
  };

  // Realizar búsqueda
  useEffect(() => {
    if (searchQuery.trim().length >= 3 && activeCountry) {
      const { search } = getCountryData(activeCountry);
      search.searchActivities(searchQuery);
      setShowSearchResults(true);
    } else {
      setShowSearchResults(false);
    }
  }, [searchQuery, activeCountry]);

  // Obtener actividades filtradas por sectores seleccionados
  const filteredActivities = useMemo(() => {
    if (!activeCountry || !activeCountryData) return [];

    const { activities, sectors } = activeCountryData;
    const selectedSectors = getSelectedSectorsByCountry(activeCountry);
    const activitiesBySectors =
      activities.getActivitiesBySectors(selectedSectors);

    return activitiesBySectors.map((activity) => {
      if (activity.sectorName) return activity;

      const sector = sectors.sectors.find((s) => s.id === activity.sectorId);
      return {
        ...activity,
        sectorName: sector ? sector.name : `Sector ${activity.sectorId}`,
      };
    });
  }, [activeCountry, activeCountryData, selectedDataByCountry]);

  return (
    <div className="space-y-6">
      {/* Selector de países */}
      {showCountrySelector && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-white">
              {t("auth.register_form.step_content.taxonomy.countries.label")}
            </label>
            <span className="text-xs bg-eco-green/20 text-eco-green px-2 py-1 rounded-full font-medium">
              {t(
                "auth.register_form.step_content.taxonomy.countries.selected_countries_count",
                {
                  count: selectedCountries.length,
                }
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {countryOptions.map((country) => {
              const isSelected = selectedCountries.includes(country.code);
              const isDisabled = !country.available || disabled;
              const isActive = activeCountry === country.code;

              return (
                <button
                  key={country.code}
                  type="button"
                  onClick={() =>
                    !isDisabled && handleCountryToggle(country.code)
                  }
                  className={`p-4 rounded-lg border transition-all relative ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                      : "border-gray-600 bg-cosmo-800/50 text-white hover:border-gray-500"
                  } ${isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                  disabled={isDisabled}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div className="relative">
                      <ReactWorldFlags
                        code={country.flagCode}
                        className="w-8 h-8 rounded"
                      />
                      {isActive && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-cosmo-900"></div>
                      )}
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{country.name}</div>
                      <div className="text-xs text-white/60 mt-1">
                        {country.description}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-white/60">
            {t("auth.register_form.step_content.taxonomy.countries.help_text", {
              count: maxCountries,
            })}
          </p>
        </div>
      )}

      {/* Selector de sectores y actividades por país */}
      {activeCountry && activeCountryData && (
        <div className="space-y-4">
          {/* Tabs de países */}
          <div className="flex space-x-1 bg-cosmo-800/30 rounded-lg p-1">
            {selectedCountries.map((country) => {
              const countryOption = countryOptions.find(
                (c) => c.code === country
              );
              const isActive = activeCountry === country;

              return (
                <button
                  key={country}
                  onClick={() => setActiveCountry(country)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md transition-all ${
                    isActive
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "text-white/60 hover:text-white hover:bg-cosmo-700/30"
                  }`}
                >
                  <ReactWorldFlags
                    code={countryOption?.flagCode || "EU"}
                    className="w-4 h-4 rounded"
                  />
                  <span className="text-sm font-medium">
                    {countryOption?.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Contenido del país activo */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna de sectores */}
            <div className="lg:col-span-1">
              <div className="sticky top-4">
                <div className="mb-3">
                  <h4 className="font-medium text-sm text-white">
                    {t(
                      "auth.register_form.step_content.taxonomy.sectors.title"
                    )}
                  </h4>
                  <span className="text-xs bg-eco-green/20 text-eco-green px-2 py-1 rounded-full font-medium">
                    {getSelectedSectorsByCountry(activeCountry).length}{" "}
                    {t(
                      "auth.register_form.step_content.taxonomy.sectors.selected_count"
                    )}
                  </span>
                </div>

                {activeCountryData.sectors.loading ? (
                  <div className="h-[400px] flex items-center justify-center bg-cosmo-800/30 rounded-lg border border-emerald-900/20">
                    <div className="text-white/80 flex flex-col items-center">
                      <svg
                        className="animate-spin h-5 w-5 text-eco-green mb-2"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span className="text-xs sm:text-sm">
                        {t(
                          "auth.register_form.step_content.taxonomy.loading.sectors"
                        )}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="h-[400px] overflow-y-auto rounded-lg border border-emerald-900/20 bg-cosmo-900/30 divide-y divide-emerald-900/10">
                    {activeCountryData.sectors.sectors.length > 0 ? (
                      activeCountryData.sectors.sectors.map((sector) => (
                        <SectorCheckbox
                          key={sector.id}
                          sector={sector}
                          checked={getSelectedSectorsByCountry(
                            activeCountry
                          ).includes(sector.id)}
                          onChange={handleSectorChange}
                          disabled={disabled}
                          countryCode={activeCountry}
                        />
                      ))
                    ) : (
                      <div className="p-4 text-center text-white/60">
                        {t(
                          "auth.register_form.step_content.taxonomy.sectors.no_sectors"
                        )}
                      </div>
                    )}
                  </div>
                )}

                <p className="text-xs mt-2 text-white/60">
                  {t(
                    "auth.register_form.step_content.taxonomy.sectors.help_text"
                  )}
                </p>
              </div>
            </div>

            {/* Columna de actividades */}
            <div className="lg:col-span-2">
              {getSelectedSectorsByCountry(activeCountry).length > 0 ? (
                <>
                  <div className="mb-3 flex justify-between items-center">
                    <div>
                      <h4 className="font-medium text-sm text-white">
                        {t(
                          "auth.register_form.step_content.taxonomy.activities.title"
                        )}
                      </h4>
                      <p className="text-xs text-white/60 mt-1">
                        {t(
                          "auth.register_form.step_content.taxonomy.activities.subtitle"
                        )}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        maxActivities &&
                        getSelectedActivitiesByCountry(activeCountry).length >=
                          maxActivities
                          ? "bg-amber-100 text-amber-700"
                          : "bg-eco-green/10 text-eco-green"
                      }`}
                    >
                      {getSelectedActivitiesByCountry(activeCountry).length}
                      {maxActivities ? `/${maxActivities}` : ""}{" "}
                      {t(
                        "auth.register_form.step_content.taxonomy.activities.selected_label"
                      )}
                    </span>
                  </div>

                  <div className="relative mb-4">
                    <input
                      type="text"
                      placeholder={t(
                        "auth.register_form.step_content.taxonomy.activities.search_placeholder"
                      )}
                      className="w-full px-4 py-3 pl-11 rounded-lg border border-emerald-900/20 focus:border-eco-green focus:ring focus:ring-eco-green/20 focus:ring-opacity-50 text-sm text-white bg-cosmo-900/30 placeholder:text-white/40"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      disabled={
                        disabled || activeCountryData.activities.loading
                      }
                    />
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <svg
                        className="h-5 w-5 text-white/40"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="h-[400px] overflow-y-auto rounded-lg border border-emerald-900/20 bg-cosmo-900/30 p-4">
                    {activeCountryData.activities.loading ? (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-white/80 flex flex-col items-center">
                          <svg
                            className="animate-spin h-5 w-5 text-eco-green mb-2"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          <span className="text-xs sm:text-sm">
                            {t(
                              "auth.register_form.step_content.taxonomy.activities.loading"
                            )}
                          </span>
                        </div>
                      </div>
                    ) : showSearchResults &&
                      activeCountryData.search.searchResults.length > 0 ? (
                      <div>
                        <div className="mb-3 pb-2 border-b border-emerald-900/20 text-sm text-white/80">
                          {activeCountryData.search.searchResults.length}{" "}
                          {t(
                            "auth.register_form.step_content.taxonomy.activities.results_found"
                          )}
                        </div>
                        {activeCountryData.search.searchResults.map(
                          (activity) => (
                            <ActivityItem
                              key={activity.id}
                              activity={activity}
                              selected={getSelectedActivitiesByCountry(
                                activeCountry
                              ).some((a) => a.id === activity.id)}
                              onSelect={handleActivitySelect}
                              disabled={
                                disabled ||
                                (maxActivities &&
                                  getSelectedActivitiesByCountry(activeCountry)
                                    .length >= maxActivities &&
                                  !getSelectedActivitiesByCountry(
                                    activeCountry
                                  ).some((a) => a.id === activity.id))
                              }
                              countryCode={activeCountry}
                              t={t}
                            />
                          )
                        )}
                      </div>
                    ) : filteredActivities.length > 0 ? (
                      <>
                        {searchQuery.trim().length > 0 && (
                          <div className="mb-3 pb-2 border-b border-emerald-900/20 text-sm text-white/80">
                            {filteredActivities.length}{" "}
                            {t(
                              "auth.register_form.step_content.taxonomy.activities.results_in_sectors"
                            )}
                          </div>
                        )}
                        {filteredActivities.map((activity) => {
                          const isSelected = getSelectedActivitiesByCountry(
                            activeCountry
                          ).some((a) => a.id === activity.id);
                          const maxReached = maxActivities
                            ? getSelectedActivitiesByCountry(activeCountry)
                                .length >= maxActivities
                            : false;

                          return (
                            <ActivityItem
                              key={activity.id}
                              activity={activity}
                              selected={isSelected}
                              onSelect={handleActivitySelect}
                              disabled={disabled || (maxReached && !isSelected)}
                              countryCode={activeCountry}
                              t={t}
                            />
                          );
                        })}
                      </>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center max-w-sm">
                          <svg
                            className="mx-auto h-12 w-12 text-white/30"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                            />
                          </svg>
                          <h3 className="mt-3 text-sm font-medium text-white">
                            {t(
                              "auth.register_form.step_content.taxonomy.empty_state.title"
                            )}
                          </h3>
                          <p className="mt-2 text-sm text-white/60">
                            {t(
                              "auth.register_form.step_content.taxonomy.empty_state.description"
                            )}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="h-[400px] flex items-center justify-center bg-cosmo-800/30 rounded-lg border border-emerald-900/20 p-8">
                  <div className="text-center max-w-sm">
                    <svg
                      className="mx-auto h-12 w-12 text-white/30"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                      />
                    </svg>
                    <h3 className="mt-3 text-sm font-medium text-white">
                      {t(
                        "auth.register_form.step_content.taxonomy.empty_state.title"
                      )}
                    </h3>
                    <p className="mt-2 text-sm text-white/60">
                      {t(
                        "auth.register_form.step_content.taxonomy.empty_state.description"
                      )}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Estado cuando no hay países seleccionados */}
      {selectedCountries.length === 0 && (
        <div className="h-[400px] flex items-center justify-center bg-cosmo-800/30 rounded-lg border border-emerald-900/20 p-8">
          <div className="text-center max-w-sm">
            <svg
              className="mx-auto h-12 w-12 text-white/30"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m6 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01"
              />
            </svg>
            <h3 className="mt-3 text-sm font-medium text-white">
              {t(
                "auth.register_form.step_content.taxonomy.countries.no_countries_selected"
              )}
            </h3>
            <p className="mt-2 text-sm text-white/60">
              {t(
                "auth.register_form.step_content.taxonomy.countries.no_countries_selected_description"
              )}
            </p>
          </div>
        </div>
      )}

      {/* Mostrar error si existe */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
