"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Star,
  TrendingUp,
  Leaf,
  Building2,
  BarChart3,
  Rocket,
  Globe,
  MessageCircle,
  FileText,
} from "lucide-react";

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

interface AnalysisResult {
  id: string;
  summary: string;
  overallSustainabilityScore: number;
  euTaxonomyAlignment: number;
  createdAt: string;
}

export default function CompanyDetailPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const companyId = params?.id as string;

  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState("");

  // Estados para el reporte ESG
  const [reportInfo, setReportInfo] = useState<any>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.accessToken && companyId && typeof window !== "undefined") {
      loadCompanyDetail();
      loadReportInfo();
    }
  }, [session?.accessToken, companyId]);

  const loadCompanyDetail = async () => {
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";

      // Cargar perfil de la empresa
      const profileResponse = await fetch(
        `${apiUrl}/company-profiles/${companyId}`,
        {
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setProfile(profileData);
      }

      // Cargar análisis de sostenibilidad
      const analysesResponse = await fetch(
        `${apiUrl}/company-profiles/${companyId}/analyses`,
        {
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );

      if (analysesResponse.ok) {
        const analysesData = await analysesResponse.json();
        setAnalyses(analysesData.slice(0, 3)); // Solo los últimos 3
      }
    } catch (error) {
      console.error("Error loading company detail:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadReportInfo = async () => {
    setReportLoading(true);
    setReportError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";

      const response = await fetch(
        `${apiUrl}/company-profiles/${companyId}/latest-report/info`,
        {
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );

      if (response.ok) {
        const reportData = await response.json();
        setReportInfo(reportData);
      } else if (response.status === 404) {
        // No hay reportes disponibles
        setReportInfo(null);
      } else {
        throw new Error("Error al cargar información del reporte");
      }
    } catch (error) {
      console.error("Error loading report info:", error);
      setReportError("No se pudo cargar la información del reporte");
    } finally {
      setReportLoading(false);
    }
  };

  const downloadESGReport = async () => {
    if (!reportInfo) return;

    setReportLoading(true);
    setReportError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";

      const response = await fetch(
        `${apiUrl}/company-profiles/${companyId}/latest-report/download-url`,
        {
          headers: { Authorization: `Bearer ${session?.accessToken}` },
        }
      );

      if (response.ok) {
        const { downloadUrl, reportInfo: updatedReportInfo } =
          await response.json();

        // Actualizar información del reporte
        setReportInfo(updatedReportInfo);

        // Crear enlace temporal para descargar
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = `reporte-esg-${updatedReportInfo.companyName || "empresa"}.pdf`;
        link.target = "_blank";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Error al generar URL de descarga"
        );
      }
    } catch (error) {
      console.error("Error downloading report:", error);
      setReportError("No se pudo descargar el reporte. Inténtalo de nuevo.");
    } finally {
      setReportLoading(false);
    }
  };

  const handleInquiry = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      await fetch(`${apiUrl}/company-profiles/${companyId}/inquiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ message: inquiryMessage }),
      });

      setShowInquiryForm(false);
      setInquiryMessage("");
      alert("Consulta enviada exitosamente");
    } catch (error) {
      console.error("Error sending inquiry:", error);
    }
  };

  // Funciones de transformación de datos (igual que en el grid)
  const getSustainabilityRating = (score?: number | string) => {
    const numericScore = typeof score === "string" ? parseFloat(score) : score;
    if (!numericScore || isNaN(numericScore))
      return {
        label: "Sin evaluar",
        color: "gray",
        icon: <Building2 className="w-4 h-4" />,
        bgColor: "bg-gray-500",
      };
    if (numericScore >= 85)
      return {
        label: "Líder ESG",
        color: "emerald",
        icon: <Star className="w-4 h-4" />,
        bgColor: "bg-emerald-500",
      };
    if (numericScore >= 70)
      return {
        label: "Excelente",
        color: "green",
        icon: <Leaf className="w-4 h-4" />,
        bgColor: "bg-green-500",
      };
    if (numericScore >= 55)
      return {
        label: "Bueno",
        color: "yellow",
        icon: <TrendingUp className="w-4 h-4" />,
        bgColor: "bg-yellow-500",
      };
    if (numericScore >= 40)
      return {
        label: "En desarrollo",
        color: "orange",
        icon: <BarChart3 className="w-4 h-4" />,
        bgColor: "bg-orange-500",
      };
    return {
      label: "Inicial",
      color: "red",
      icon: <Building2 className="w-4 h-4" />,
      bgColor: "bg-red-500",
    };
  };

  const getESGBadge = (score: number) => {
    if (score >= 80)
      return {
        label: "Líder ESG",
        color: "emerald",
        icon: <Star className="w-4 h-4" />,
      };
    if (score >= 70)
      return {
        label: "Fuerte ESG",
        color: "green",
        icon: <Leaf className="w-4 h-4" />,
      };
    if (score >= 60)
      return {
        label: "Moderado ESG",
        color: "yellow",
        icon: <TrendingUp className="w-4 h-4" />,
      };
    if (score >= 40)
      return {
        label: "Básico ESG",
        color: "orange",
        icon: <BarChart3 className="w-4 h-4" />,
      };
    return {
      label: "Emergente ESG",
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
    return maturityMap[level] || maturityMap.beginner;
  };

  const getInvestmentStageDisplay = (stage?: string) => {
    const stageMap: Record<
      string,
      {
        label: string;
        badge: React.ReactNode;
        description?: string;
        risk?: string;
      }
    > = {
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
        label: "Serie C+",
        badge: (
          <>
            <TrendingUp className="w-4 h-4 inline mr-1" /> Serie C+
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
    const revenueMap: Record<
      string,
      { label: string; tier: string; description: string }
    > = {
      under_100k: {
        label: "< €100K",
        tier: "Startup",
        description: "Empresa en etapa muy temprana",
      },
      "100k_500k": {
        label: "€100K - €500K",
        tier: "Early Stage",
        description: "Startup con tracción inicial",
      },
      "500k_1m": {
        label: "€500K - €1M",
        tier: "Growth",
        description: "Crecimiento acelerado",
      },
      "1m_5m": {
        label: "€1M - €5M",
        tier: "Scale-up",
        description: "Escalando operaciones",
      },
      "5m_10m": {
        label: "€5M - €10M",
        tier: "Established",
        description: "Empresa establecida",
      },
      "10m_50m": {
        label: "€10M - €50M",
        tier: "Mature",
        description: "Empresa madura con mercado consolidado",
      },
      over_50m: {
        label: "> €50M",
        tier: "Enterprise",
        description: "Empresa grande con presencia significativa",
      },
    };
    return (
      revenueMap[range || ""] || {
        label: "Confidencial",
        tier: "Private",
        description: "Información financiera no divulgada",
      }
    );
  };

  const getInvestmentNeedDisplay = (need?: string) => {
    if (!need || need === "not_seeking") return null;
    const needMap: Record<string, { amount: string; purpose: string }> = {
      under_100k: { amount: "€50K - €100K", purpose: "Validación de producto" },
      "100k_500k": { amount: "€100K - €500K", purpose: "Crecimiento inicial" },
      "500k_1m": { amount: "€500K - €1M", purpose: "Escalabilidad" },
      "1m_5m": { amount: "€1M - €5M", purpose: "Expansión de mercado" },
      "5m_10m": { amount: "€5M - €10M", purpose: "Crecimiento acelerado" },
      over_10m: { amount: "> €10M", purpose: "Expansión internacional" },
    };
    return (
      needMap[need] || { amount: need, purpose: "Crecimiento estratégico" }
    );
  };

  const getCountryInfo = (country?: string) => {
    const countryMap: Record<
      string,
      { name: string; flag: React.ReactNode; market?: string }
    > = {
      spain: {
        name: "España",
        flag: <Globe className="w-5 h-5 text-gray-400" />,
      },
      france: {
        name: "Francia",
        flag: <Globe className="w-5 h-5 text-gray-400" />,
      },
      germany: {
        name: "Alemania",
        flag: <Globe className="w-5 h-5 text-gray-400" />,
      },
      italy: {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: "Italia",
        market: "Innovación mediterránea",
      },
      portugal: {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: "Portugal",
        market: "Gateway atlántico",
      },
      netherlands: {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: "Países Bajos",
        market: "Hub logístico EU",
      },
      colombia: {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: "Colombia",
        market: "Gateway LATAM",
      },
      mexico: {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: "México",
        market: "Mercado NAFTA",
      },
    };
    return (
      countryMap[country || ""] || {
        flag: <Globe className="w-5 h-5 text-gray-400" />,
        name: country || "Global",
        market: "Mercado internacional",
      }
    );
  };

  const formatScore = (score?: number | string): string => {
    if (!score) return "N/A";
    const numericScore = typeof score === "string" ? parseFloat(score) : score;
    if (isNaN(numericScore)) return "N/A";
    return numericScore.toFixed(1);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-600 rounded w-1/4"></div>
            <div className="h-64 bg-gray-700 rounded"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Building2 className="w-16 h-16 text-gray-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Empresa no encontrada</h2>
          <p className="text-gray-400 mb-6">
            La empresa que buscas no está disponible
          </p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-[#3E9D0A] text-white rounded-lg hover:bg-[#4BAE0C] transition-colors"
          >
            Volver atrás
          </button>
        </div>
      </div>
    );
  }

  const sustainabilityRating = getSustainabilityRating(
    profile.overallSustainabilityScore
  );
  const maturityInfo = getMaturityDisplay(profile.sustainabilityMaturityLevel);
  const stageInfo = getInvestmentStageDisplay(profile.fundingStage);
  const revenueInfo = getRevenueDisplay(profile.revenueRange);
  const investmentNeed = getInvestmentNeedDisplay(profile.investmentNeed);
  const countryInfo = getCountryInfo(profile.country);

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1A1A1A] via-[#2A2A2A] to-[#1A1A1A] border-b border-gray-700">
        <div className="max-w-6xl mx-auto p-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            ← Volver a empresas
          </button>

          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <div className="text-6xl">{countryInfo.flag}</div>
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">
                  {profile.companyName}
                </h1>
                <div className="flex items-center gap-4 text-gray-300 mb-4">
                  <span className="px-3 py-1 bg-gray-700 rounded-lg">
                    {profile.industry}
                  </span>
                  <span>{countryInfo.name}</span>
                  <span className="text-sm">•</span>
                  <span className="text-sm">{countryInfo.market}</span>
                  {profile.companyType && (
                    <>
                      <span className="text-sm">•</span>
                      <span className="px-2 py-1 bg-blue-600/20 text-blue-400 rounded text-xs">
                        {profile.companyType === "public"
                          ? "Pública"
                          : profile.companyType === "private"
                            ? "Privada"
                            : profile.companyType === "state_owned"
                              ? "Estatal"
                              : profile.companyType === "cooperative"
                                ? "Cooperativa"
                                : profile.companyType === "non_profit"
                                  ? "Sin Fines de Lucro"
                                  : profile.companyType}
                      </span>
                    </>
                  )}
                </div>
                {profile.description && (
                  <p className="text-gray-300 max-w-2xl leading-relaxed">
                    {profile.description}
                  </p>
                )}
              </div>
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-400 mb-2">
                Última actualización
              </div>
              <div className="text-white">
                {formatDate(profile.latestAnalysisDate || profile.createdAt)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Métricas principales */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          {/* Score de sostenibilidad */}
          <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-[#1A1A1A] to-[#2A2A2A] rounded-xl p-6 border border-gray-600">
            <div className="flex items-center gap-4 mb-4">
              <span className="text-4xl">{sustainabilityRating.icon}</span>
              <div>
                <h3 className="text-xl font-bold text-white">Rating ESG</h3>
                <p className="text-gray-400">{sustainabilityRating.label}</p>
              </div>
            </div>
            <div className="flex items-end gap-6">
              <div>
                <div className="text-4xl font-bold text-[#3E9D0A] mb-2">
                  {formatScore(profile.overallSustainabilityScore)}%
                </div>
                <div className="text-sm text-gray-400">Puntuación Global</div>
              </div>
              {profile.taxonomyAlignmentPercentage && (
                <div>
                  <div className="text-2xl font-bold text-blue-400 mb-2">
                    {formatScore(profile.taxonomyAlignmentPercentage)}%
                  </div>
                  <div className="text-sm text-gray-400">EU Taxonomy</div>
                </div>
              )}
            </div>
          </div>

          {/* Estadísticas de interés */}
          <div className="bg-[#1A1A1A] rounded-xl p-6 border border-gray-600">
            <h3 className="text-lg font-bold text-white mb-4">
              Interés del Mercado
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">👁️ Visualizaciones</span>
                <span className="text-white font-medium">
                  {profile.viewsCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 flex items-center gap-1">
                  <BarChart3 className="w-4 h-4" />
                  Análisis
                </span>
                <span className="text-white font-medium">
                  {profile.totalAnalysesCompleted || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  Consultas
                </span>
                <span className="text-white font-medium">
                  {profile.inquiriesCount}
                </span>
              </div>
            </div>
          </div>

          {/* Madurez sostenible */}
          <div className="bg-[#1A1A1A] rounded-xl p-6 border border-gray-600">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{maturityInfo.icon}</span>
              <h3 className="text-lg font-bold text-white">Madurez ESG</h3>
            </div>
            <div className="text-[#3E9D0A] font-medium mb-2">
              {maturityInfo.label}
            </div>
            <p className="text-sm text-gray-400">{maturityInfo.description}</p>
          </div>
        </motion.div>

        {/* Información de inversión */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#1A1A1A] to-[#2A2A2A] rounded-xl p-6 border border-gray-600"
        >
          <h3 className="text-xl font-bold text-white mb-6">
            Perfil de Inversión
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Etapa de financiación */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-[#C6FF00]">
                Etapa de Financiación
              </h4>
              <div className="bg-black/20 rounded-lg p-4">
                <div className="text-blue-400 font-medium mb-2">
                  {stageInfo.badge}
                </div>
                <p className="text-sm text-gray-300 mb-3">
                  {stageInfo.description}
                </p>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Nivel de riesgo:</span>
                  <span className="text-orange-400">{stageInfo.risk}</span>
                </div>
              </div>
            </div>

            {/* Facturación */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-[#C6FF00]">
                Facturación Anual
              </h4>
              <div className="bg-black/20 rounded-lg p-4">
                <div className="text-green-400 font-medium text-lg mb-2">
                  {revenueInfo.label}
                </div>
                <div className="text-gray-400 text-sm mb-3">
                  {revenueInfo.tier}
                </div>
                <p className="text-xs text-gray-300">
                  {revenueInfo.description}
                </p>
              </div>
            </div>

            {/* Necesidad de inversión */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-[#C6FF00]">
                Oportunidad de Inversión
              </h4>
              <div className="bg-black/20 rounded-lg p-4">
                {investmentNeed ? (
                  <>
                    <div className="text-purple-400 font-medium text-lg mb-2">
                      {investmentNeed.amount}
                    </div>
                    <div className="text-gray-400 text-sm mb-3">
                      Objetivo: {investmentNeed.purpose}
                    </div>
                    <div className="text-xs text-green-400">
                      ✓ Buscando inversión activamente
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-gray-400 font-medium mb-2">
                      No busca inversión
                    </div>
                    <div className="text-xs text-gray-500">
                      Empresa estable sin necesidades inmediatas
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Análisis de sostenibilidad */}
        {analyses && analyses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#1A1A1A] rounded-xl p-6 border border-gray-600"
          >
            <h3 className="text-xl font-bold text-white mb-6">
              Historial de Análisis ESG
            </h3>

            <div className="space-y-4">
              {(analyses || []).map((analysis, index) => (
                <div key={analysis.id} className="bg-black/20 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">📊</span>
                      <div>
                        <div className="text-white font-medium">
                          Análisis #{(analyses?.length || 0) - index}
                        </div>
                        <div className="text-xs text-gray-400">
                          {formatDate(analysis.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-[#3E9D0A]">
                        {analysis.overallSustainabilityScore.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-400">Score ESG</div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed line-clamp-3">
                    {analysis.summary}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-blue-400">
                      EU Taxonomy: {analysis.euTaxonomyAlignment.toFixed(1)}%
                    </span>
                    <button className="text-xs text-[#3E9D0A] hover:text-[#C6FF00] transition-colors">
                      Ver detalles →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Acciones */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex gap-4"
        >
          <button
            onClick={() => setShowInquiryForm(true)}
            className="flex-1 px-6 py-4 bg-[#3E9D0A] text-white rounded-xl hover:bg-[#4BAE0C] transition-colors font-medium"
          >
            <MessageCircle className="w-5 h-5 inline mr-2" />
            Enviar Consulta de Inversión
          </button>

          <button className="px-6 py-4 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-colors">
            <FileText className="w-5 h-5 inline mr-2" />
            Solicitar Due Diligence
          </button>

          <button
            onClick={downloadESGReport}
            disabled={reportLoading || !reportInfo?.hasReport}
            className={`px-6 py-4 bg-[#C6FF00] text-black rounded-xl hover:bg-[#A3E635] transition-colors font-medium flex items-center justify-center gap-2 ${
              reportInfo?.hasReport && !reportLoading
                ? "bg-[#C6FF00] hover:bg-[#A3E635] text-black"
                : "bg-gray-600 text-gray-400 cursor-not-allowed"
            }`}
          >
            {reportLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                Cargando...
              </>
            ) : reportInfo?.hasReport ? (
              <>
                <span>📊</span>
                Descargar Reporte ESG
              </>
            ) : (
              <>
                <span>📊</span>
                Sin Reporte Disponible
              </>
            )}
          </button>
        </motion.div>

        {/* Información del reporte disponible */}
        {reportInfo?.hasReport && (
          <div className="mt-4 p-4 bg-[#1A1A1A] rounded-lg border border-gray-600">
            <h4 className="text-lg font-medium text-[#C6FF00] mb-2">
              📊 Último Reporte ESG Disponible
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Score de Sostenibilidad:</span>
                <div className="text-[#3E9D0A] font-bold">
                  {reportInfo.reportInfo.sustainabilityScore?.toFixed(1) || 0}%
                </div>
              </div>
              <div>
                <span className="text-gray-400">Fecha de Análisis:</span>
                <div className="text-white">
                  {new Date(
                    reportInfo.reportInfo.analysisDate
                  ).toLocaleDateString("es-ES")}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Gastos Verdes:</span>
                <div className="text-green-400">
                  €
                  {reportInfo.reportInfo.totalGreenExpenses?.toLocaleString() ||
                    "0"}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Actividades:</span>
                <div className="text-blue-400">
                  {reportInfo.reportInfo.totalActivities || 0}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error en caso de no poder cargar info del reporte */}
        {reportError && (
          <div className="mt-4 p-4 bg-red-950/20 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">⚠️ {reportError}</p>
            <button
              onClick={loadReportInfo}
              className="mt-2 text-xs text-blue-400 hover:text-blue-300 underline"
            >
              Reintentar cargar información del reporte
            </button>
          </div>
        )}
      </div>

      {/* Modal de consulta */}
      {showInquiryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1A1A1A] rounded-xl max-w-md w-full p-6 border border-gray-600">
            <h3 className="text-xl font-bold text-white mb-4">
              Enviar Consulta
            </h3>
            <p className="text-gray-400 mb-4">
              Envía una consulta a {profile.companyName} para explorar
              oportunidades de inversión.
            </p>

            <textarea
              value={inquiryMessage}
              onChange={(e) => setInquiryMessage(e.target.value)}
              placeholder="Describe tu interés en invertir en esta empresa..."
              className="w-full h-32 bg-black/20 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-400 resize-none mb-4"
            />

            <div className="flex gap-3">
              <button
                onClick={handleInquiry}
                disabled={!inquiryMessage.trim()}
                className="flex-1 px-4 py-2 bg-[#3E9D0A] text-white rounded-lg hover:bg-[#4BAE0C] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Enviar Consulta
              </button>
              <button
                onClick={() => setShowInquiryForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
