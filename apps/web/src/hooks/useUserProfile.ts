import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { get } from "../lib/api";
import { useOrganizationTaxonomies } from "./useOrganizationTaxonomies";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  registrationType: "company" | "bank" | "investment";
  organizationName: string;

  // Campos específicos para empresas
  industry?: string;
  companyLegalName?: string;
  taxId?: string;
  companySize?: string;
  website?: string;
  country?: string;
  sustainabilityLevel?: string;
  sustainabilityGoals?: string[];
  certifications?: string[];
  sustainabilityBudgetRange?: string;
  sustainabilityNotes?: string;

  // Campos comunes para todos los tipos
  operatingCountries?: string[];

  // Campo común para bancos e inversiones
  representativeName?: string;

  // Campos específicos para bancos
  representativePosition?: string;
  structuredProducts?: string[];
  regulatoryLicense?: string;

  // Campos específicos para inversiones
  investmentType?: "Sostenible" | "Transición";
  legalEntityRegistration?: string;
  ultimateBeneficiaryOwner?: string;
  esgCertificationPath?: string;

  // Taxonomía EU (solo para empresas)
  euTaxonomySectorIds?: number[];
  euTaxonomySectorNames?: string[];
  euTaxonomyActivities?: any[];
  taxonomyActivities?: any[]; // Actividades procesadas para el dashboard

  // Metadatos
  createdAt?: string;
}

export function useUserProfile() {
  const { data: session, status, update } = useSession();
  const { getAllActivities, hasTaxonomies } = useOrganizationTaxonomies();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      // Solo intentamos obtener el perfil si el usuario está autenticado
      if (status === "authenticated" && session) {
        try {
          setLoading(true);

          // Verificar que tenemos un token de acceso
          if (!session.accessToken) {
            console.error("❌ No hay token de acceso en la sesión");
            setError(
              "No hay token de acceso, intente iniciar sesión nuevamente"
            );
            setProfile(null);
            setLoading(false);

            // Opcionalmente cerrar sesión si no hay token
            // await signOut({ redirect: false });
            return;
          }

          console.log(
            "🔑 Obteniendo perfil de usuario con token:",
            session.accessToken ? "Presente" : "Ausente"
          );

          console.log("📡 Realizando llamada a users/dashboard-profile...");

          // Intentar obtener el perfil de usuario
          const userData = await get<UserProfile>("users/dashboard-profile");

          console.log(
            "✅ Respuesta recibida del endpoint dashboard-profile:",
            userData
          );

          if (userData) {
            // Obtener taxonomías de organización y enriquecer el perfil
            const organizationActivities = getAllActivities();

            // Enriquecer el perfil con las taxonomías de organización
            const enrichedProfile = {
              ...userData,
              // Mantener compatibilidad con campos existentes
              euTaxonomyActivities: organizationActivities,
              // Procesar actividades para el dashboard (mantener compatibilidad)
              taxonomyActivities: organizationActivities.map(
                (activity: any) => ({
                  name:
                    activity.name +
                    (Array.isArray(activity.naceCodes) &&
                    activity.naceCodes.length > 0
                      ? `: ${activity.naceCodes.join(", ")}`
                      : ""),
                  sectorName: activity.sectorName || "",
                  naceCodes: Array.isArray(activity.naceCodes)
                    ? activity.naceCodes
                    : [],
                  sectorId: activity.sectorId,
                  id: activity.id,
                  opEx: "$0",
                  capEx: "$0",
                  turnover: "$0",
                  criteria: [
                    {
                      label: `Taxonomía ${activity.source || "EU"}`,
                      color: "bg-eco-green/20 border-eco-green text-eco-green",
                    },
                  ],
                  minimumSafeguards: ["OECD"],
                  article: "SFDR: Article 8",
                })
              ),
            };

            // Verificar que las actividades de taxonomía estén presentes
            if (
              enrichedProfile.taxonomyActivities &&
              enrichedProfile.taxonomyActivities.length > 0
            ) {
              console.log(
                `Actividades de taxonomía de organización: ${enrichedProfile.taxonomyActivities.length}`
              );
            } else {
              console.warn(
                "No se encontraron taxonomías configuradas para la organización"
              );
            }

            setProfile(enrichedProfile);
            setError(null);
            console.log(
              "Perfil de usuario obtenido correctamente:",
              enrichedProfile.email
            );
          } else {
            throw new Error("No se pudo obtener el perfil del usuario");
          }
        } catch (err: any) {
          console.error("Error al obtener el perfil del usuario:", err);

          // Log detallado del error para diagnóstico
          if (err.data) {
            console.error("Detalles del error:", JSON.stringify(err.data));
          }

          // Si el error es 401, el token puede haber expirado
          if (err.status === 401) {
            console.warn("Sesión posiblemente expirada (401 Unauthorized)");
            setError(
              "La sesión ha expirado, intente iniciar sesión nuevamente"
            );

            // Intentar actualizar la sesión antes de cerrar
            try {
              await update();
            } catch (updateErr) {
              console.error("Error al actualizar la sesión:", updateErr);
            }
          } else if (err.status === 500) {
            setError(
              "Error interno del servidor. El equipo técnico ha sido notificado."
            );
          } else {
            setError(err.message || "Error al cargar el perfil");
          }

          setProfile(null);
        } finally {
          setLoading(false);
        }
      } else if (status === "unauthenticated") {
        // Si el usuario no está autenticado, reiniciamos el estado
        setProfile(null);
        setLoading(false);
        setError("Usuario no autenticado");
      }
    };

    // Llamamos a la función para obtener el perfil
    fetchProfile();
  }, [session, status, update]);

  return { profile, loading, error };
}
