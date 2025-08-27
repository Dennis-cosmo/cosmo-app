"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  useCompanyProfile,
  UpdateCompanyProfileData,
} from "../../hooks/useCompanyProfile";
import LogoPrincipal from "@cosmo/web/components/logos/LogoPrincipal";
import IconPrincipal from "@cosmo/web/components/logos/IconPrincipal";
import {
  CheckCircle,
  Building2,
  Phone,
  Leaf,
  DollarSign,
  RefreshCw,
  AlertCircle,
  FileText,
  TrendingUp,
  Shield,
  Target,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import {
  ESGProfileSection,
  FinancialProfileSection,
  ProfileValidationSection,
  TaxonomyValidationSection,
} from "../../components/company-profile";
import { TaxonomyTab } from "../../components/company-profile/TaxonomyTab";
import { Tabs, TabPanel } from "../../components/ui/Tabs";

// Opciones para los campos de selección
const companySizeOptions = [
  { value: "", label: "select" },
  { value: "1-10", label: "1-10" },
  { value: "11-50", label: "11-50" },
  { value: "51-200", label: "51-200" },
  { value: "201-1000", label: "201-1000" },
  { value: "1000+", label: "1000+" },
];

const industryOptions = [
  { value: "", label: "select" },
  { value: "technology", label: "technology" },
  { value: "manufacturing", label: "manufacturing" },
  { value: "retail", label: "retail" },
  { value: "finance", label: "finance" },
  { value: "healthcare", label: "healthcare" },
  { value: "education", label: "education" },
  { value: "energy", label: "energy" },
  { value: "transportation", label: "transportation" },
  { value: "agriculture", label: "agriculture" },
  { value: "construction", label: "construction" },
  { value: "consulting", label: "consulting" },
  { value: "other", label: "other" },
];

const countryOptions = [
  { value: "", label: "select" },
  { value: "spain", label: "spain" },
  { value: "france", label: "france" },
  { value: "germany", label: "germany" },
  { value: "italy", label: "italy" },
  { value: "portugal", label: "portugal" },
  { value: "netherlands", label: "netherlands" },
  { value: "belgium", label: "belgium" },
  { value: "austria", label: "austria" },
  { value: "poland", label: "poland" },
  { value: "colombia", label: "colombia" },
  { value: "costa_rica", label: "costa_rica" },
  { value: "panama", label: "panama" },
  { value: "mexico", label: "mexico" },
  { value: "other", label: "other" },
];

const sustainabilityMaturityOptions = [
  { value: "beginner", label: "beginner" },
  { value: "developing", label: "developing" },
  { value: "intermediate", label: "intermediate" },
  { value: "advanced", label: "advanced" },
  { value: "leader", label: "leader" },
];

const revenueRangeOptions = [
  { value: "", label: "select" },
  { value: "under_100k", label: "under_100k" },
  { value: "100k_500k", label: "100k_500k" },
  { value: "500k_1m", label: "500k_1m" },
  { value: "1m_5m", label: "1m_5m" },
  { value: "5m_10m", label: "5m_10m" },
  { value: "10m_50m", label: "10m_50m" },
  { value: "over_50m", label: "over_50m" },
];

const fundingStageOptions = [
  { value: "", label: "select" },
  { value: "bootstrap", label: "bootstrap" },
  { value: "seed", label: "seed" },
  { value: "series-a", label: "series-a" },
  { value: "series-b", label: "series-b" },
  { value: "series-c", label: "series-c" },
  { value: "ipo", label: "ipo" },
  { value: "acquired", label: "acquired" },
];

const investmentNeedOptions = [
  { value: "", label: "select" },
  { value: "under_100k", label: "under_100k" },
  { value: "100k_500k", label: "100k_500k" },
  { value: "500k_1m", label: "500k_1m" },
  { value: "1m_5m", label: "1m_5m" },
  { value: "5m_10m", label: "5m_10m" },
  { value: "over_10m", label: "over_10m" },
  { value: "not_seeking", label: "not_seeking" },
];

const sustainabilityBudgetOptions = [
  { value: "", label: "select" },
  { value: "under_5000", label: "under_5000" },
  { value: "5000_20000", label: "5000_20000" },
  { value: "20000_50000", label: "20000_50000" },
  { value: "50000_100000", label: "50000_100000" },
  { value: "over_100000", label: "over_100000" },
];

const investmentPurposeOptions = [
  { value: "expansion", label: "expansion" },
  { value: "sustainability", label: "sustainability" },
  { value: "technology", label: "technology" },
  { value: "infrastructure", label: "infrastructure" },
  { value: "talent", label: "talent" },
  { value: "marketing", label: "marketing" },
  { value: "research", label: "research" },
];

// Configuración de tabs dinámica basada en si existe un perfil
const getTabs = (hasProfile: boolean, t: (key: string) => string) => {
  const baseTabs = [
    {
      id: "general",
      label: t("company_profile.tabs.general"),
      icon: <FileText className="w-5 h-5" />,
    },
  ];

  if (hasProfile) {
    return [
      ...baseTabs,
      {
        id: "financial",
        label: t("company_profile.tabs.financial"),
        icon: <TrendingUp className="w-5 h-5" />,
      },
      {
        id: "esg",
        label: t("company_profile.tabs.esg"),
        icon: <Target className="w-5 h-5" />,
      },
      {
        id: "validation",
        label: t("company_profile.tabs.validation"),
        icon: <CheckCircle className="w-5 h-5" />,
      },
      {
        id: "taxonomy",
        label: t("company_profile.tabs.taxonomy"),
        icon: <Shield className="w-5 h-5" />,
      },
      /*  {
        id: "taxonomy-validation",
        label: t("company_profile.tabs.taxonomy-validation"),
        icon: <CheckCircle className="w-5 h-5" />,
      },*/
    ];
  }

  return baseTabs;
};

export default function CompanyProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t, currentLanguage } = useTranslation();

  const {
    profile,
    loading: profileLoading,
    error: profileError,
    hasAttemptedLoad,
    createProfile,
    updateProfile,
    toggleVisibility,
    clearError,
    retryLoad,
    hasProfile,
    completionPercentage,
    canToggleVisibility,
    isVisible,
    isPrivate,
  } = useCompanyProfile();

  const [formData, setFormData] = useState<UpdateCompanyProfileData>({
    companyName: "",
    companyLegalName: "",
    taxId: "",
    industry: "",
    companySize: "",
    website: "",
    country: "",
    address: "",
    description: "",
    contactEmail: "",
    contactPhone: "",
    contactPerson: "",
    contactPosition: "",
    sustainabilityMaturityLevel: "beginner",
    sustainabilityBudgetRange: "",
    sustainabilityNotes: "",
    revenueRange: "",
    fundingStage: "",
    investmentNeed: "",
  });
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [autoVisibilityChange, setAutoVisibilityChange] = useState(false);
  const [selectedInvestmentPurpose, setSelectedInvestmentPurpose] = useState<
    string[]
  >([]);
  const [activeTab, setActiveTab] = useState("general");

  // Asegurar que cuando no hay perfil, solo se muestre la pestaña general
  useEffect(() => {
    if (!hasProfile && activeTab !== "general") {
      setActiveTab("general");
    }
  }, [hasProfile, activeTab]);

  // Redirigir si no está autenticado
  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push("/auth/login");
      return;
    }
  }, [status, router]);

  // Auto-hacer visible cuando alcance 70% de completitud
  useEffect(() => {
    if (
      profile &&
      profile.profileCompletionPercentage >= 70 &&
      profile.visibilityStatus === "private" &&
      !saving &&
      !autoVisibilityChange
    ) {
      console.log(
        "🎯 Perfil alcanzó 70% de completitud, haciendo visible automáticamente"
      );
      setAutoVisibilityChange(true);
      handleToggleVisibility();
    }
  }, [
    profile?.profileCompletionPercentage,
    profile?.visibilityStatus,
    saving,
    autoVisibilityChange,
  ]);

  // Cargar datos del perfil en el formulario
  useEffect(() => {
    if (profile) {
      setFormData({
        companyName: profile.companyName || "",
        companyLegalName: profile.companyLegalName || "",
        taxId: profile.taxId || "",
        industry: profile.industry || "",
        companySize: profile.companySize || "",
        website: profile.website || "",
        country: profile.country || "",
        address: profile.address || "",
        description: profile.description || "",
        contactEmail: profile.contactEmail || "",
        contactPhone: profile.contactPhone || "",
        contactPerson: profile.contactPerson || "",
        contactPosition: profile.contactPosition || "",
        sustainabilityMaturityLevel:
          profile.sustainabilityMaturityLevel || "beginner",
        sustainabilityBudgetRange: profile.sustainabilityBudgetRange || "",
        sustainabilityNotes: profile.sustainabilityNotes || "",
        revenueRange: profile.revenueRange || "",
        fundingStage: profile.fundingStage || "",
        investmentNeed: profile.investmentNeed || "",
      });
      setSelectedInvestmentPurpose(profile.investmentPurpose || []);

      // Manejar países múltiples
      if (profile.country) {
        // Si es un string, dividir por comas
        const countries =
          typeof profile.country === "string"
            ? profile.country
                .split(",")
                .map((c) => c.trim())
                .filter((c) => c)
            : Array.isArray(profile.country)
              ? profile.country
              : [];
        setSelectedCountries(countries);
      } else {
        setSelectedCountries([]);
      }
    }
  }, [profile]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInvestmentPurposeChange = (purpose: string) => {
    setSelectedInvestmentPurpose((prev) => {
      if (prev.includes(purpose)) {
        return prev.filter((p) => p !== purpose);
      } else {
        return [...prev, purpose];
      }
    });
  };

  const handleCountryChange = (country: string) => {
    setSelectedCountries((prev) => {
      if (prev.includes(country)) {
        return prev.filter((c) => c !== country);
      } else {
        return [...prev, country];
      }
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const dataToSave = {
        ...formData,
        country: selectedCountries.join(", "), // Convertir array a string separado por comas
        investmentPurpose: selectedInvestmentPurpose,
      };

      if (hasProfile) {
        await updateProfile(dataToSave);
      } else {
        await createProfile(dataToSave);
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!canToggleVisibility || saving) return;

    setSaving(true);
    setSaveError(null);

    try {
      console.log("🔄 Cambiando visibilidad del perfil...");
      await toggleVisibility();
      console.log("✅ Visibilidad cambiada exitosamente");
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      console.error("❌ Error cambiando visibilidad:", error);
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRetryLoad = () => {
    clearError();
    retryLoad();
  };

  const handleUpdateProfile = async (updateData: UpdateCompanyProfileData) => {
    console.log("🔍 handleUpdateProfile llamado con:", updateData);
    if (!profile) {
      console.error("❌ No hay perfil disponible");
      return;
    }

    try {
      setSaving(true);
      setSaveError(null);

      console.log("📤 Llamando a updateProfile...");
      await updateProfile(updateData);
      console.log("✅ updateProfile completado exitosamente");
      setSaveSuccess(true);

      // Ocultar mensaje de éxito después de 3 segundos
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error updating profile:", error);
      setSaveError(
        error instanceof Error ? error.message : "Error al actualizar el perfil"
      );
    } finally {
      setSaving(false);
    }
  };

  // Mostrar loading mientras se carga la sesión o el perfil
  if (status === "loading" || (profileLoading && !hasAttemptedLoad)) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
          <p className="text-gray-400">{t("company_profile.page.loading")}</p>
        </div>
      </div>
    );
  }

  // Mostrar error de autenticación
  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="w-16 h-16 text-error-red mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">
            {t("company_profile.page.auth_required.title")}
          </h1>
          <p className="text-gray-400 mb-6">
            {t("company_profile.page.auth_required.description")}
          </p>
          <button
            onClick={() => router.push("/auth/login")}
            className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors duration-200 font-medium"
          >
            {t("company_profile.page.auth_required.login_button")}
          </button>
        </div>
      </div>
    );
  }

  // Mostrar error de carga del perfil solo si es un error real
  if (hasAttemptedLoad && profileError && !profile) {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Header */}
        <header className="w-full py-8 px-6 border-b border-border-subtle bg-black">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <LogoPrincipal
                  width={120}
                  height={30}
                  className="text-primary-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
                />
                <IconPrincipal width={32} height={32} className="ml-2" />
              </div>
              <span className="text-2xl font-semibold tracking-tight">
                {t("company_profile.page.title")}
              </span>
            </div>
            <div className="flex gap-3 mt-4 md:mt-0">
              <button
                onClick={() => router.push("/dashboard")}
                className="px-5 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
              >
                {t("company_profile.page.back_to_dashboard")}
              </button>
            </div>
          </div>
        </header>

        {/* Error Content */}
        <main className="max-w-2xl mx-auto px-4 py-12">
          <div className="bg-gradient-to-r from-red-950 to-red-900 p-8 rounded-lg border border-red-500/30 text-center">
            <AlertCircle className="w-16 h-16 text-error-red mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">
              {t("company_profile.page.error.title")}
            </h2>
            <p className="text-gray-300 mb-6">{profileError}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleRetryLoad}
                disabled={profileLoading}
                className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {profileLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                {profileLoading
                  ? t("company_profile.page.error.retrying")
                  : t("company_profile.page.error.retry")}
              </button>
              <button
                onClick={() => router.push("/dashboard")}
                className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors duration-200 font-medium"
              >
                {t("company_profile.page.error.back_to_dashboard")}
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-border-subtle bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <LogoPrincipal
                width={120}
                height={30}
                className="text-primary-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">
              {t("company_profile.page.title")}
            </span>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              {t("company_profile.page.back_to_dashboard")}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Progress Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">
                  {t("company_profile.page.completion.title")}
                </h2>
                <p className="text-gray-400 text-sm">
                  {t("company_profile.page.completion.description")}
                </p>
              </div>
              <div className="flex flex-col items-end">
                <div className="text-3xl font-bold text-primary-green mb-1">
                  {Math.round(completionPercentage)}%
                </div>
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary-green to-primary-green-light h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Visibility Status */}
            {hasProfile && (
              <div className="mt-4 pt-4 border-t border-border-subtle">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-400">
                      {t("company_profile.page.visibility.status")}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        isVisible
                          ? "bg-primary-green/20 text-primary-green border border-primary-green/30"
                          : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                      }`}
                    >
                      {isVisible
                        ? t("company_profile.page.visibility.visible")
                        : t("company_profile.page.visibility.private")}
                    </span>
                  </div>

                  {canToggleVisibility && (
                    <button
                      onClick={handleToggleVisibility}
                      disabled={saving}
                      className="px-4 py-2 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium shadow-[0_0_10px_rgba(165,206,58,0.3)] hover:shadow-[0_0_15px_rgba(165,206,58,0.5)]"
                    >
                      {saving
                        ? isVisible
                          ? t("company_profile.page.visibility.hiding")
                          : t("company_profile.page.visibility.publishing")
                        : t(
                            "company_profile.page.visibility.toggle_visibility"
                          )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error/Success Messages */}
        {profileError && (
          <div className="mb-6 p-4 bg-error-red/20 border border-error-red/30 rounded-lg text-error-red">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>{profileError}</span>
              </div>
              <button
                onClick={handleRetryLoad}
                disabled={profileLoading}
                className="text-sm underline hover:no-underline disabled:opacity-50"
              >
                {profileLoading
                  ? t("company_profile.page.error.retrying")
                  : t("company_profile.page.error.retry")}
              </button>
            </div>
          </div>
        )}

        {saveError && (
          <div className="mb-6 p-4 bg-error-red/20 border border-error-red/30 rounded-lg text-error-red">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{saveError}</span>
            </div>
          </div>
        )}

        {saveSuccess && (
          <div className="mb-6 p-4 bg-primary-green/20 border border-primary-green/30 rounded-lg text-primary-green">
            <CheckCircle className="w-5 h-5 inline mr-2" />
            {autoVisibilityChange
              ? "¡Perfil completado! Tu perfil ahora es visible para inversores."
              : t("company_profile.actions.saved")}
          </div>
        )}

        {/* Mensaje informativo cuando no existe perfil */}
        {hasAttemptedLoad && !profile && !profileError && (
          <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-400">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              <span>{t("company_profile.page.create_new_profile")}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-8">
          {/* Tabs */}
          <Tabs
            tabs={getTabs(hasProfile, t)}
            activeTab={activeTab}
            onTabChange={(tabId) => {
              // Solo permitir cambiar a otras pestañas si hay perfil
              if (hasProfile || tabId === "general") {
                setActiveTab(tabId);
              }
            }}
            className="mb-6"
          />

          {/* Tab Panels */}
          <TabPanel isActive={activeTab === "general"}>
            {/* Información Básica */}
            <div
              id="basic-company-info-step"
              className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle"
            >
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Building2 className="w-6 h-6 text-primary-green inline mr-2" />
                {t("company_profile.form.basic_info.title")}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.basic_info.company_name")} *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.basic_info.company_name_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.basic_info.legal_name")}
                  </label>
                  <input
                    type="text"
                    name="companyLegalName"
                    value={formData.companyLegalName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.basic_info.legal_name_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.basic_info.tax_id")}
                  </label>
                  <input
                    type="text"
                    name="taxId"
                    value={formData.taxId}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.basic_info.tax_id_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.basic_info.website")}
                  </label>
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.basic_info.website_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.business.industry")} *
                  </label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {industryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.industry.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.business.company_size")} *
                  </label>
                  <select
                    name="companySize"
                    value={formData.companySize}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {companySizeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.company_size.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.country")} *
                  </label>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {selectedCountries.map((country) => (
                        <span
                          key={country}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-primary-green/20 text-primary-green border border-primary-green/30 rounded-full text-sm"
                        >
                          {t(`company_profile.options.countries.${country}`)}
                          <button
                            type="button"
                            onClick={() => handleCountryChange(country)}
                            className="ml-1 text-primary-green hover:text-white"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <select
                      name="country"
                      value=""
                      onChange={(e) => {
                        if (e.target.value) {
                          handleCountryChange(e.target.value);
                          e.target.value = "";
                        }
                      }}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    >
                      <option value="">
                        {t("company_profile.options.select_country")}
                      </option>
                      {countryOptions
                        .filter(
                          (option) =>
                            option.value &&
                            !selectedCountries.includes(option.value)
                        )
                        .map((option) => (
                          <option key={option.value} value={option.value}>
                            {t(
                              `company_profile.options.countries.${option.label}`
                            )}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.address")}
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.contact.address_placeholder"
                    )}
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t("company_profile.form.basic_info.description")} *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent resize-none"
                  placeholder={t(
                    "company_profile.form.basic_info.description_placeholder"
                  )}
                />
              </div>
            </div>

            {/* Información de Contacto */}
            <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Phone className="w-6 h-6 text-primary-green inline mr-2" />
                {t("company_profile.form.contact.title")}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.email")} *
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.contact.email_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.phone")}
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.contact.phone_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.person")} *
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.contact.person_placeholder"
                    )}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.contact.position")}
                  </label>
                  <input
                    type="text"
                    name="contactPosition"
                    value={formData.contactPosition}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                    placeholder={t(
                      "company_profile.form.contact.position_placeholder"
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Información de Sostenibilidad */}
            <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <Leaf className="w-6 h-6 text-primary-green inline mr-2" />
                {t("company_profile.form.sustainability.title")}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.sustainability.maturity_level")} *
                  </label>
                  <select
                    name="sustainabilityMaturityLevel"
                    value={formData.sustainabilityMaturityLevel}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {sustainabilityMaturityOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {t(
                          `company_profile.options.sustainability_maturity.${option.label}`
                        )}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.sustainability.budget")}
                  </label>
                  <select
                    name="sustainabilityBudgetRange"
                    value={formData.sustainabilityBudgetRange}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {sustainabilityBudgetOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.budget_ranges.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t("company_profile.form.sustainability.notes")}
                </label>
                <textarea
                  name="sustainabilityNotes"
                  value={formData.sustainabilityNotes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent resize-none"
                  placeholder={t(
                    "company_profile.form.sustainability.notes_placeholder"
                  )}
                />
              </div>
            </div>

            {/* Información Financiera e Inversión */}
            <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
              <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-primary-green inline mr-2" />
                {t("company_profile.form.investment.title")}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.business.revenue_range")} *
                  </label>
                  <select
                    name="revenueRange"
                    value={formData.revenueRange}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {revenueRangeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.revenue_range.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.investment.funding_stage")} *
                  </label>
                  <select
                    name="fundingStage"
                    value={formData.fundingStage}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {fundingStageOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.funding_stage.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t("company_profile.form.investment.investment_amount")}
                  </label>
                  <select
                    name="investmentNeed"
                    value={formData.investmentNeed}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    {investmentNeedOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value === ""
                          ? t("company_profile.options.select")
                          : t(
                              `company_profile.options.investment_amount.${option.label}`
                            )}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Propósito de la inversión */}
              <div className="mt-6">
                <label className="block text-gray-300 text-sm font-medium mb-3">
                  {t("company_profile.form.investment.investment_purpose")}
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {investmentPurposeOptions.map((option) => (
                    <label
                      key={option.value}
                      className="flex items-center space-x-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedInvestmentPurpose.includes(
                          option.value
                        )}
                        onChange={() =>
                          handleInvestmentPurposeChange(option.value)
                        }
                        className="focus:ring-2"
                      />
                      <span className="text-sm text-gray-300">
                        {t(
                          `company_profile.options.investment_purpose.${option.label}`
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </TabPanel>

          <TabPanel isActive={activeTab === "financial"}>
            {/* Perfil Financiero */}
            {profile ? (
              <FinancialProfileSection
                profile={profile}
                onUpdate={handleUpdateProfile}
                isEditing={!saving}
              />
            ) : (
              <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-8 rounded-lg border border-border-subtle text-center">
                <div className="text-gray-400 mb-4">
                  <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {t("company_profile.sections.financial.no_profile.title")}
                  </h3>
                  <p className="text-gray-400">
                    {t(
                      "company_profile.sections.financial.no_profile.description"
                    )}
                  </p>
                </div>
              </div>
            )}
          </TabPanel>

          <TabPanel isActive={activeTab === "esg"}>
            {/* Perfil ESG */}
            {profile ? (
              <ESGProfileSection
                profile={profile}
                onUpdate={handleUpdateProfile}
                isEditing={!saving}
              />
            ) : (
              <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-8 rounded-lg border border-border-subtle text-center">
                <div className="text-gray-400 mb-4">
                  <Leaf className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {t("company_profile.sections.esg.no_profile.title")}
                  </h3>
                  <p className="text-gray-400">
                    {t("company_profile.sections.esg.no_profile.description")}
                  </p>
                </div>
              </div>
            )}
          </TabPanel>

          <TabPanel isActive={activeTab === "validation"}>
            {/* Validación del Perfil */}
            {hasProfile && profile && (
              <ProfileValidationSection
                profile={profile}
                onValidationComplete={(result) => {
                  console.log("Validation result:", result);
                }}
              />
            )}
          </TabPanel>

          <TabPanel isActive={activeTab === "taxonomy"}>
            {/* Configuración de Taxonomías */}
            <TaxonomyTab />
          </TabPanel>

          {/* Validación de Estándares Green Finance */}
          {/* <TabPanel isActive={activeTab === "taxonomy-validation"}>
            <TaxonomyValidationSection
              profileId={hasProfile ? profile!.id : ""}
              isEditing={!saving}
              hasProfile={hasProfile}
            />
          </TabPanel>*/}

          {/* Botones de Acción */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors duration-200 font-medium"
            >
              {t("actions.cancel")}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-[0_0_10px_rgba(165,206,58,0.3)] hover:shadow-[0_0_15px_rgba(165,206,58,0.5)]"
            >
              {saving
                ? t("company_profile.actions.saving")
                : hasProfile
                  ? t("company_profile.actions.update")
                  : t("company_profile.actions.create")}
            </button>
          </div>

          {/* Zona de Peligro - Eliminar Cuenta */}
          <div className="mt-12 pt-8 border-t border-red-500/30">
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-red-400 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    {t("profile.danger_zone.title")}
                  </h3>
                  <p className="text-gray-300 text-sm">
                    {t("profile.danger_zone.delete_account.description")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/profile")}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors ml-4 whitespace-nowrap"
                >
                  {t("profile.danger_zone.delete_account.button")}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
