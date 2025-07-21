"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useUserProfile } from "../../hooks/useUserProfile";

interface CompanyProfileData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  organizationName: string;
  companyLegalName: string;
  taxId: string;
  companySize: string;
  industry: string;
  website: string;
  country: string;
  address: string;
  sustainabilityLevel: string;
  sustainabilityGoals: string[];
  certifications: string[];
  sustainabilityBudgetRange: string;
  sustainabilityNotes: string;
  createdAt: string;
}

// Mapeo de valores clave para mostrar nombres legibles
const industryNames: Record<string, string> = {
  technology: "Tecnología",
  manufacturing: "Fabricación",
  retail: "Comercio minorista",
  services: "Servicios",
  healthcare: "Salud",
  education: "Educación",
  finance: "Servicios financieros",
  energy: "Energía",
  construction: "Construcción",
  agriculture: "Agricultura",
  transportation: "Transporte",
  hospitality: "Hostelería",
  media: "Medios de comunicación",
  other: "Otro",
};

const sustainabilityLevelNames: Record<string, string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
  leader: "Líder",
};

const sustainabilityGoalNames: Record<string, string> = {
  carbon_reduction: "Reducción de carbono",
  waste_reduction: "Reducción de residuos",
  energy_efficiency: "Eficiencia energética",
  water_conservation: "Conservación del agua",
  sustainable_sourcing: "Abastecimiento sostenible",
  biodiversity: "Biodiversidad",
  circular_economy: "Economía circular",
  social_responsibility: "Responsabilidad social",
  other: "Otro",
};

const certificationNames: Record<string, string> = {
  iso14001: "ISO 14001",
  iso50001: "ISO 50001",
  bcorp: "B Corp",
  euEcolabel: "EU Ecolabel",
  ecovadis: "EcoVadis",
  cdp: "CDP",
  other: "Otro",
};

const budgetRangeNames: Record<string, string> = {
  under_5000: "Menos de €5.000",
  "5000_20000": "€5.000 - €20.000",
  "20000_50000": "€20.000 - €50.000",
  "50000_100000": "€50.000 - €100.000",
  over_100000: "Más de €100.000",
};

export function CompanyProfile() {
  const { data: session } = useSession();
  const { profile, loading, error } = useUserProfile();
  const [activitiesError, setActivitiesError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Estado para almacenar las actividades
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    // Función para cargar las actividades desde la API
    const loadActivities = async () => {
      // Si no hay perfil o hay un error, no intentamos cargar las actividades
      if (!profile || error) {
        if (error) {
          setActivitiesError("No se pueden cargar las actividades: " + error);
        }
        return;
      }

      try {
        // Verificar si tenemos actividades en el perfil
        if (
          profile.taxonomyActivities &&
          profile.taxonomyActivities.length > 0
        ) {
          setActivities(profile.taxonomyActivities);
          setActivitiesError(null);
          console.log(
            "Actividades cargadas del perfil:",
            profile.taxonomyActivities.length
          );
        } else if (
          profile.euTaxonomyActivities &&
          profile.euTaxonomyActivities.length > 0
        ) {
          // Usar actividades directamente de euTaxonomyActivities si están disponibles
          setActivities(profile.euTaxonomyActivities);
          setActivitiesError(null);
          console.log(
            "Actividades cargadas de euTaxonomyActivities:",
            profile.euTaxonomyActivities.length
          );
        } else {
          // Si no hay actividades en el perfil, podríamos intentar cargarlas de otra fuente
          // o usar datos de ejemplo
          setActivitiesError(
            "No se encontraron actividades económicas para esta empresa."
          );
          console.warn(
            "No se encontraron actividades en el perfil del usuario"
          );

          // Usar datos de ejemplo si no hay actividades reales
          setActivities([
            {
              id: 1,
              name: "Ejemplo: Manufactura de equipos eléctricos (C26)",
              sectorName: "Manufactura",
              naceCodes: ["C26"],
              criteria: ["Cambio Climático", "Agua", "Contaminación"],
            },
          ]);
        }
      } catch (err) {
        console.error("Error al procesar las actividades económicas:", err);
        setActivitiesError("Error al cargar las actividades económicas");
      }
    };

    loadActivities();
  }, [profile, error, retryCount]);

  // Función para reintentar la carga de datos
  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    setActivitiesError(null);
  };

  if (loading) {
    return (
      <div className="p-4 border border-border-subtle rounded-lg animate-pulse bg-gray-950 backdrop-blur-sm">
        Cargando perfil de la empresa...
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="p-4 border border-error-red/30 rounded-lg bg-error-red/10 backdrop-blur-sm">
        <h3 className="text-error-red mb-2">Error al cargar el perfil</h3>
        <p className="text-sm text-gray-300">{error}</p>
        <button
          onClick={handleRetry}
          className="mt-3 px-3 py-1 bg-error-red/20 hover:bg-error-red/30 text-white rounded text-sm transition-colors duration-200"
        >
          Reintentar
        </button>
      </div>
    );
  }

  // Datos de fallback si la API aún no está implementada
  const displayData = profile || {
    id: session?.user?.id || "",
    email: session?.user?.email || "",
    firstName: session?.user?.firstName || "",
    lastName: session?.user?.lastName || "",
    organizationName: session?.user?.organizationName || "Empresa",
    companyLegalName: "Pendiente",
    taxId: "Pendiente",
    companySize: "Pendiente",
    industry: "technology",
    website: "https://ejemplo.com",
    country: "España",
    address: "Pendiente",
    sustainabilityLevel: "beginner",
    sustainabilityGoals: ["carbon_reduction", "waste_reduction"],
    certifications: ["iso14001"],
    sustainabilityBudgetRange: "5000_20000",
    sustainabilityNotes: "Notas pendientes",
    createdAt: new Date().toISOString(),
  };

  // Mostrar mensaje de error para actividades si es necesario
  if (activitiesError) {
    return (
      <div className="p-4 border border-warning-yellow/30 rounded-lg bg-warning-yellow/10 backdrop-blur-sm">
        <h3 className="text-xl font-medium mb-4 text-white">
          {profile?.organizationName || "Su Empresa"}
        </h3>
        <div className="mt-4">
          <h4 className="text-warning-yellow mb-2">
            Aviso sobre actividades económicas
          </h4>
          <p className="text-sm text-gray-300">{activitiesError}</p>
          <button
            onClick={handleRetry}
            className="mt-3 px-3 py-1 bg-warning-yellow/20 hover:bg-warning-yellow/30 text-black rounded text-sm transition-colors duration-200"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-primary-green/20 flex items-center justify-center text-primary-green font-medium text-lg backdrop-blur-sm border border-primary-green/30">
          {displayData.firstName.charAt(0)}
          {displayData.lastName.charAt(0)}
        </div>
        <div>
          <h3 className="font-medium text-white">
            {displayData.firstName} {displayData.lastName}
          </h3>
          <p className="text-sm text-gray-400">{displayData.email}</p>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-400">Empresa</p>
            <p className="font-medium text-white">
              {displayData.organizationName}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Sector</p>
            <p className="font-medium text-white">
              {displayData.industry &&
                (industryNames[displayData.industry as string] ||
                  displayData.industry)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400">País</p>
            <p className="font-medium text-white">{displayData.country}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Nivel sostenible</p>
            <p className="font-medium text-white">
              {sustainabilityLevelNames[
                displayData.sustainabilityLevel as keyof typeof sustainabilityLevelNames
              ] || displayData.sustainabilityLevel}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4">
        <p className="text-xs text-gray-400 mb-2">
          Objetivos de sostenibilidad
        </p>
        <div className="flex flex-wrap gap-2">
          {displayData.sustainabilityGoals?.map((goal) => (
            <span
              key={goal}
              className="bg-primary-green-glow text-primary-green text-xs py-1 px-2 rounded-full border border-primary-green/30 backdrop-blur-sm"
            >
              {sustainabilityGoalNames[goal] || goal}
            </span>
          ))}
        </div>
      </div>

      <div className="border-t border-border-subtle pt-4">
        <button className="text-sm text-primary-green hover:text-primary-green-light flex items-center transition-colors duration-200 group">
          <svg
            className="h-4 w-4 mr-1 group-hover:scale-110 transition-transform duration-200"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
          Editar perfil completo
        </button>
      </div>
    </div>
  );
}
