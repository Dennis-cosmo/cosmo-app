"use client";
import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Star,
  TrendingUp,
  Leaf,
  Building2,
  BarChart3,
  Rocket,
  Globe,
} from "lucide-react";
import { useTranslation } from "@cosmo/web/hooks/useTranslation";

interface CompanyProfile {
  id: string;
  companyName: string;
  companyType?: string;
  industry?: string;
  country?: string;
  description?: string;
  overallSustainabilityScore?: number | string;
  sustainabilityMaturityLevel: string;
  taxonomyAlignmentPercentage?: number | string;
  totalAnalysesCompleted?: number;
  viewsCount: number;
  inquiriesCount: number;
  revenueRange?: string;
  fundingStage?: string;
  investmentNeed?: string;
  certifications?: string[];
  latestAnalysisDate?: string;
  createdAt: string;
}

interface CompanyProfilesGridProps {
  filters?: any;
  className?: string;
}

export const CompanyProfilesGrid: React.FC<CompanyProfilesGridProps> = ({
  filters = {},
  className = "",
}) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [profiles, setProfiles] = useState<CompanyProfile[]>([]);
  const [loading, setLoading] = useState(false); // Changed to false to avoid initial loading state during build

  const { t } = useTranslation();

  useEffect(() => {
    // Skip during build time
    if (typeof window === "undefined") {
      setLoading(false);
      return;
    }

    if (session?.accessToken) {
      loadProfiles();
    } else {
      setLoading(false);
    }
  }, [session?.accessToken, filters]);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();

      // Aplicar filtros
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, value.toString());
        }
      });

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      const url = `${apiUrl}/company-profiles/visible?${queryParams.toString()}`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfiles(data.profiles || []);
      } else {
        console.error("Error loading profiles");
        setProfiles([]);
      }
    } catch (error) {
      console.error("Error loading profiles:", error);
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  const trackView = async (profileId: string) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      await fetch(`${apiUrl}/company-profiles/${profileId}/view`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });
    } catch (error) {
      console.error("Error tracking view:", error);
    }
  };

  const navigateToDetail = (profile: CompanyProfile) => {
    trackView(profile.id);
    router.push(`/investors/company/${profile.id}`);
  };

  // Funciones de transformación de datos para hacerlos más presentables
  const getSustainabilityRating = (score?: number | string) => {
    const numericScore = typeof score === "string" ? parseFloat(score) : score;
    if (!numericScore || isNaN(numericScore))
      return {
        label: "Sin evaluar",
        color: "gray",
        icon: <Building2 className="w-4 h-4" />,
      };
    if (numericScore >= 85)
      return {
        label: "Líder ESG",
        color: "emerald",
        icon: <Star className="w-4 h-4" />,
      };
    if (numericScore >= 70)
      return {
        label: "Excelente",
        color: "green",
        icon: <Leaf className="w-4 h-4" />,
      };
    if (numericScore >= 55)
      return {
        label: "Bueno",
        color: "yellow",
        icon: <TrendingUp className="w-4 h-4" />,
      };
    if (numericScore >= 40)
      return {
        label: "En desarrollo",
        color: "orange",
        icon: <BarChart3 className="w-4 h-4" />,
      };
    return {
      label: "Inicial",
      color: "red",
      icon: <Building2 className="w-4 h-4" />,
    };
  };

  const getMaturityDisplay = (level: string) => {
    const maturityMap: Record<
      string,
      { label: string; description: string; icon: React.ReactNode }
    > = {
      leader: {
        label: "Líder del Sector",
        description: "Referente en sostenibilidad",
        icon: <Star className="w-4 h-4" />,
      },
      advanced: {
        label: "Avanzado",
        description: "Prácticas consolidadas",
        icon: <TrendingUp className="w-4 h-4" />,
      },
      intermediate: {
        label: "En Crecimiento",
        description: "Implementando mejoras",
        icon: <Leaf className="w-4 h-4" />,
      },
      developing: {
        label: "Emergente",
        description: "Iniciando transformación",
        icon: <Rocket className="w-4 h-4" />,
      },
      beginner: {
        label: "Potencial",
        description: "Oportunidad de desarrollo",
        icon: <Building2 className="w-4 h-4" />,
      },
    };
    return maturityMap[level.toLowerCase()] || maturityMap.beginner;
  };

  const getInvestmentStageDisplay = (stage?: string) => {
    const stageMap: Record<string, { label: string; badge: React.ReactNode }> =
      {
        bootstrap: {
          label: "Autofinanciada",
          badge: (
            <>
              <Leaf className="w-4 h-4 inline mr-1" /> Bootstrap
            </>
          ),
        },
        seed: {
          label: "Semilla",
          badge: (
            <>
              <Leaf className="w-4 h-4 inline mr-1" /> Seed
            </>
          ),
        },
        "series-a": {
          label: "Serie A",
          badge: (
            <>
              <Rocket className="w-4 h-4 inline mr-1" /> Serie A
            </>
          ),
        },
        "series-b": {
          label: "Serie B",
          badge: (
            <>
              <TrendingUp className="w-4 h-4 inline mr-1" /> Serie B
            </>
          ),
        },
        "series-c": {
          label: "Serie C",
          badge: (
            <>
              <TrendingUp className="w-4 h-4 inline mr-1" /> Serie C
            </>
          ),
        },
        ipo: {
          label: "Cotizada",
          badge: (
            <>
              <BarChart3 className="w-4 h-4 inline mr-1" /> Público
            </>
          ),
        },
        acquired: {
          label: "Adquirida",
          badge: (
            <>
              <Building2 className="w-4 h-4 inline mr-1" /> M&A
            </>
          ),
        },
      };
    return (
      stageMap[stage || ""] || {
        label: "No especificado",
        badge: (
          <>
            <Building2 className="w-4 h-4 inline mr-1" /> Privada
          </>
        ),
      }
    );
  };

  const getRevenueDisplay = (range?: string) => {
    const revenueMap: Record<string, { label: string; tier: string }> = {
      under_100k: { label: "< €100K", tier: "startup" },
      "100k_500k": { label: "€100K - €500K", tier: "startup" },
      "500k_1m": { label: "€500K - €1M", tier: "growth" },
      "1m_5m": { label: "€1M - €5M", tier: "growth" },
      "5m_10m": { label: "€5M - €10M", tier: "scaleup" },
      "10m_50m": { label: "€10M - €50M", tier: "established" },
      over_50m: { label: "> €50M", tier: "enterprise" },
    };
    return (
      revenueMap[range || ""] || { label: "Confidencial", tier: "private" }
    );
  };

  const getInvestmentNeedDisplay = (need?: string) => {
    if (!need || need === "not_seeking") return null;
    const needMap: Record<string, string> = {
      under_100k: "€50K - €100K",
      "100k_500k": "€100K - €500K",
      "500k_1m": "€500K - €1M",
      "1m_5m": "€1M - €5M",
      "5m_10m": "€5M - €10M",
      over_10m: "> €10M",
    };
    return needMap[need] || need;
  };

  const formatScore = (score?: number | string): string => {
    if (!score) return "N/A";
    const numericScore = typeof score === "string" ? parseFloat(score) : score;
    if (isNaN(numericScore)) return "N/A";
    return numericScore.toFixed(1);
  };

  const getCountryFlag = (country?: string): React.ReactNode => {
    const flagMap: Record<string, React.ReactNode> = {
      spain: <span className="text-lg">🇪🇸</span>,
      france: <span className="text-lg">🇫🇷</span>,
      germany: <span className="text-lg">🇩🇪</span>,
      italy: <span className="text-lg">🇮🇹</span>,
      portugal: <span className="text-lg">🇵🇹</span>,
      netherlands: <span className="text-lg">🇳🇱</span>,
      belgium: <span className="text-lg">🇧🇪</span>,
      austria: <span className="text-lg">🇦🇹</span>,
      poland: <span className="text-lg">🇵🇱</span>,
      colombia: <span className="text-lg">🇨🇴</span>,
      costa_rica: <span className="text-lg">🇨🇷</span>,
      panama: <span className="text-lg">🇵🇦</span>,
      mexico: <span className="text-lg">🇲🇽</span>,
    };
    return (
      flagMap[country || ""] || <Globe className="w-5 h-5 text-gray-400" />
    );
  };

  // Return placeholder during build time or when not on client
  if (typeof window === "undefined" || !session?.accessToken) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-[#1A1A1A] rounded-xl p-6 border border-gray-600"
          >
            <div className="h-4 bg-gray-600 rounded w-3/4 mb-4"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
            <div className="h-8 bg-gray-600 rounded mb-4"></div>
            <div className="flex gap-2">
              <div className="h-6 bg-gray-700 rounded w-16"></div>
              <div className="h-6 bg-gray-700 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-[#1A1A1A] rounded-xl p-6 animate-pulse border border-gray-600"
          >
            <div className="h-4 bg-gray-600 rounded w-3/4 mb-4"></div>
            <div className="h-3 bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-700 rounded w-2/3 mb-4"></div>
            <div className="h-8 bg-gray-600 rounded mb-4"></div>
            <div className="flex gap-2">
              <div className="h-6 bg-gray-700 rounded w-16"></div>
              <div className="h-6 bg-gray-700 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!profiles || !Array.isArray(profiles) || profiles.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="flex justify-center mb-4">
          <Building2 className="w-16 h-16 text-gray-500" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">
          {t("investors.page.no_available_companies")}
        </h3>
        <p className="text-gray-400">
          {t("investors.page.no_companies_found")}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}
    >
      {(profiles && Array.isArray(profiles) ? profiles : []).map((profile) => {
        const sustainabilityRating = getSustainabilityRating(
          profile.overallSustainabilityScore
        );
        const maturityInfo = getMaturityDisplay(
          profile.sustainabilityMaturityLevel
        );
        const stageInfo = getInvestmentStageDisplay(profile.fundingStage);
        const revenueInfo = getRevenueDisplay(profile.revenueRange);
        const investmentNeed = getInvestmentNeedDisplay(profile.investmentNeed);
        const countryFlag = getCountryFlag(profile.country);

        return (
          <div
            key={profile.id}
            className="bg-gradient-to-br from-[#1A1A1A] to-[#2A2A2A] rounded-xl p-6 border border-gray-600 hover:border-[#3E9D0A]/50 transition-all duration-300 cursor-pointer hover:shadow-xl hover:scale-[1.02] group"
            onClick={() => navigateToDetail(profile)}
          >
            {/* Header con empresa y ubicación */}
            <div className="mb-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-xl font-bold text-white group-hover:text-[#C6FF00] transition-colors">
                  {profile.companyName}
                </h3>
                <div className="text-2xl">{countryFlag}</div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                {profile.industry && (
                  <span className="px-2 py-1 bg-gray-700 rounded-md text-xs">
                    {profile.industry}
                  </span>
                )}
                {profile.country && (
                  <span className="text-gray-300 capitalize">
                    {profile.country.replace("_", " ")}
                  </span>
                )}
              </div>
            </div>

            {/* Score de sostenibilidad prominente */}
            <div className="mb-4 bg-black/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Rating ESG</span>
                <span className="text-2xl">{sustainabilityRating.icon}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold text-[#3E9D0A]">
                  {formatScore(profile.overallSustainabilityScore)}%
                </div>
                <div>
                  <div
                    className={`text-sm font-medium text-${sustainabilityRating.color}-400`}
                  >
                    {sustainabilityRating.label}
                  </div>
                  {profile.taxonomyAlignmentPercentage && (
                    <div className="text-xs text-gray-500">
                      EU Taxonomy:{" "}
                      {formatScore(profile.taxonomyAlignmentPercentage)}%
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Información estratégica */}
            <div className="mb-4 space-y-3">
              {/* Madurez de sostenibilidad */}
              <div className="flex items-center gap-3">
                <span className="text-lg">{maturityInfo.icon}</span>
                <div>
                  <div className="text-sm font-medium text-white">
                    {maturityInfo.label}
                  </div>
                  <div className="text-xs text-gray-400">
                    {maturityInfo.description}
                  </div>
                </div>
              </div>

              {/* Etapa de inversión */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Etapa:</span>
                <span className="text-xs px-2 py-1 bg-blue-600/20 text-blue-400 rounded-md">
                  {stageInfo.badge}
                </span>
              </div>

              {/* Facturación */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Facturación:</span>
                <span className="text-sm text-gray-300">
                  {revenueInfo.label}
                </span>
              </div>

              {/* Necesidad de inversión */}
              {investmentNeed && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Busca:</span>
                  <span className="text-sm font-medium text-[#C6FF00]">
                    {investmentNeed}
                  </span>
                </div>
              )}
            </div>

            {/* Descripción */}
            {profile.description && (
              <p className="text-sm text-gray-300 mb-4 line-clamp-2 leading-relaxed">
                {profile.description}
              </p>
            )}

            {/* Footer con estadísticas */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-600">
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <span>👁️</span>
                  {profile.viewsCount}
                </span>
                <span className="flex items-center gap-1">
                  <span>📊</span>
                  {profile.totalAnalysesCompleted || 0}
                </span>
              </div>
              <div className="text-xs text-[#3E9D0A] font-medium group-hover:text-[#C6FF00] transition-colors">
                Ver detalles →
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
