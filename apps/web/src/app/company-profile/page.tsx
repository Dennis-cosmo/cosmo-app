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

// Opciones para los campos de selección
const companySizeOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "1-10", label: "1-10 empleados" },
  { value: "11-50", label: "11-50 empleados" },
  { value: "51-200", label: "51-200 empleados" },
  { value: "201-1000", label: "201-1000 empleados" },
  { value: "1000+", label: "Más de 1000 empleados" },
];

const industryOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "technology", label: "Tecnología" },
  { value: "manufacturing", label: "Manufactura" },
  { value: "retail", label: "Comercio minorista" },
  { value: "finance", label: "Servicios financieros" },
  { value: "healthcare", label: "Salud" },
  { value: "education", label: "Educación" },
  { value: "energy", label: "Energía" },
  { value: "transportation", label: "Transporte" },
  { value: "agriculture", label: "Agricultura" },
  { value: "construction", label: "Construcción" },
  { value: "consulting", label: "Consultoría" },
  { value: "other", label: "Otro" },
];

const countryOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "spain", label: "España" },
  { value: "france", label: "Francia" },
  { value: "germany", label: "Alemania" },
  { value: "italy", label: "Italia" },
  { value: "portugal", label: "Portugal" },
  { value: "netherlands", label: "Países Bajos" },
  { value: "belgium", label: "Bélgica" },
  { value: "austria", label: "Austria" },
  { value: "poland", label: "Polonia" },
  { value: "colombia", label: "Colombia" },
  { value: "costa_rica", label: "Costa Rica" },
  { value: "panama", label: "Panamá" },
  { value: "mexico", label: "México" },
  { value: "other", label: "Otro" },
];

const sustainabilityMaturityOptions = [
  { value: "beginner", label: "Principiante - Iniciando en sostenibilidad" },
  {
    value: "developing",
    label: "En desarrollo - Implementando prácticas básicas",
  },
  { value: "intermediate", label: "Intermedio - Prácticas establecidas" },
  { value: "advanced", label: "Avanzado - Líderes en el sector" },
  { value: "leader", label: "Líder - Modelo a seguir" },
];

const revenueRangeOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "under_100k", label: "Menos de €100,000" },
  { value: "100k_500k", label: "€100,000 - €500,000" },
  { value: "500k_1m", label: "€500,000 - €1,000,000" },
  { value: "1m_5m", label: "€1,000,000 - €5,000,000" },
  { value: "5m_10m", label: "€5,000,000 - €10,000,000" },
  { value: "10m_50m", label: "€10,000,000 - €50,000,000" },
  { value: "over_50m", label: "Más de €50,000,000" },
];

const fundingStageOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "bootstrap", label: "Autofinanciada" },
  { value: "seed", label: "Seed" },
  { value: "series-a", label: "Serie A" },
  { value: "series-b", label: "Serie B" },
  { value: "series-c", label: "Serie C+" },
  { value: "ipo", label: "Cotizada en bolsa" },
  { value: "acquired", label: "Adquirida" },
];

const investmentNeedOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "under_100k", label: "Menos de €100,000" },
  { value: "100k_500k", label: "€100,000 - €500,000" },
  { value: "500k_1m", label: "€500,000 - €1,000,000" },
  { value: "1m_5m", label: "€1,000,000 - €5,000,000" },
  { value: "5m_10m", label: "€5,000,000 - €10,000,000" },
  { value: "over_10m", label: "Más de €10,000,000" },
  { value: "not_seeking", label: "No buscamos inversión" },
];

const sustainabilityBudgetOptions = [
  { value: "", label: "Seleccionar..." },
  { value: "under_5000", label: "Menos de €5,000" },
  { value: "5000_20000", label: "€5,000 - €20,000" },
  { value: "20000_50000", label: "€20,000 - €50,000" },
  { value: "50000_100000", label: "€50,000 - €100,000" },
  { value: "over_100000", label: "Más de €100,000" },
];

const investmentPurposeOptions = [
  { value: "expansion", label: "Expansión de negocio" },
  { value: "sustainability", label: "Proyectos de sostenibilidad" },
  { value: "technology", label: "Desarrollo tecnológico" },
  { value: "infrastructure", label: "Infraestructura" },
  { value: "talent", label: "Contratación de talento" },
  { value: "marketing", label: "Marketing y ventas" },
  { value: "research", label: "Investigación y desarrollo" },
];

export default function CompanyProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const {
    profile,
    loading: profileLoading,
    error: profileError,
    createProfile,
    updateProfile,
    toggleVisibility,
    hasProfile,
    completionPercentage,
    canToggleVisibility,
    isVisible,
    isPrivate,
  } = useCompanyProfile();

  const [formData, setFormData] = useState<UpdateCompanyProfileData>({
    companyName: "",
    sustainabilityMaturityLevel: "beginner",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [selectedInvestmentPurpose, setSelectedInvestmentPurpose] = useState<
    string[]
  >([]);

  // Redirigir si no está autenticado
  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push("/auth/login");
      return;
    }
  }, [status, router]);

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const dataToSave = {
        ...formData,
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
    if (!canToggleVisibility) return;

    setSaving(true);
    setSaveError(null);

    try {
      await toggleVisibility();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error: any) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || profileLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3E9D0A] mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando perfil de empresa...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-white/10 bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <LogoPrincipal
                width={120}
                height={30}
                className="text-[#c5ff00] drop-shadow-[0_0_15px_rgba(197,255,0,0.5)]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">
              Perfil de Empresa
            </span>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-cosmo-700 hover:bg-eco-green text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              ← Volver al Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Progress Section */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">
                  Completitud del Perfil
                </h2>
                <p className="text-gray-400 text-sm">
                  Completa tu perfil para compartirlo con inversionistas (mínimo
                  70% requerido)
                </p>
              </div>
              <div className="flex flex-col items-end">
                <div className="text-3xl font-bold text-[#3E9D0A] mb-1">
                  {Math.round(completionPercentage)}%
                </div>
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-[#3E9D0A] to-lime-accent h-2 rounded-full transition-all duration-500"
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Visibility Status */}
            <div className="mt-4 pt-4 border-t border-gray-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400">Estado:</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      isVisible
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                    }`}
                  >
                    {isVisible ? "Visible para inversionistas" : "Privado"}
                  </span>
                </div>

                {canToggleVisibility && (
                  <button
                    onClick={handleToggleVisibility}
                    disabled={saving}
                    className="px-4 py-2 bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                  >
                    {saving
                      ? isVisible
                        ? "Ocultando..."
                        : "Publicando..."
                      : isVisible
                        ? "Ocultar Perfil"
                        : "Hacer Visible"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Error/Success Messages */}
        {profileError && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">
            {profileError}
          </div>
        )}

        {saveError && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400">
            {saveError}
          </div>
        )}

        {saveSuccess && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400">
            ✅ Perfil guardado exitosamente
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-8">
          {/* Información Básica */}
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              🏢 Información Básica de la Empresa
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Nombre de la Empresa *
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="Ej: Tecnologías Verdes S.L."
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Razón Social
                </label>
                <input
                  type="text"
                  name="companyLegalName"
                  value={formData.companyLegalName}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="Nombre legal completo"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  CIF/NIF
                </label>
                <input
                  type="text"
                  name="taxId"
                  value={formData.taxId}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="B12345678"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Sitio Web
                </label>
                <input
                  type="text"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="www.tuempresa.com o tuempresa.com"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Sector *
                </label>
                <select
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {industryOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Tamaño de la Empresa *
                </label>
                <select
                  name="companySize"
                  value={formData.companySize}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {companySizeOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  País *
                </label>
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {countryOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Dirección
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="Dirección completa"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-white/80 text-sm font-medium mb-2">
                Descripción de la Empresa *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm resize-none"
                placeholder="Describe tu empresa, su misión, productos/servicios principales y lo que la hace única..."
              />
            </div>
          </div>

          {/* Información de Contacto */}
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              📞 Información de Contacto
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Email de Contacto *
                </label>
                <input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="contacto@tuempresa.com"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Teléfono de Contacto
                </label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="+34 xxx xxx xxx"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Persona de Contacto *
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="Nombre y apellidos"
                />
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Cargo/Posición
                </label>
                <input
                  type="text"
                  name="contactPosition"
                  value={formData.contactPosition}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                  placeholder="Ej: CEO, Director General, etc."
                />
              </div>
            </div>
          </div>

          {/* Información de Sostenibilidad */}
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              🌱 Perfil de Sostenibilidad
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Nivel de Madurez en Sostenibilidad *
                </label>
                <select
                  name="sustainabilityMaturityLevel"
                  value={formData.sustainabilityMaturityLevel}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {sustainabilityMaturityOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Presupuesto Anual de Sostenibilidad
                </label>
                <select
                  name="sustainabilityBudgetRange"
                  value={formData.sustainabilityBudgetRange}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {sustainabilityBudgetOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-white/80 text-sm font-medium mb-2">
                Notas sobre Sostenibilidad
              </label>
              <textarea
                name="sustainabilityNotes"
                value={formData.sustainabilityNotes}
                onChange={handleChange}
                rows={3}
                className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm resize-none"
                placeholder="Describe tus iniciativas actuales, certificaciones, objetivos de sostenibilidad, etc."
              />
            </div>
          </div>

          {/* Información Financiera e Inversión */}
          <div className="bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] p-6 rounded-lg border border-[#3E9D0A]/20">
            <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
              💰 Información Financiera e Inversión
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Rango de Ingresos Anuales *
                </label>
                <select
                  name="revenueRange"
                  value={formData.revenueRange}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {revenueRangeOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Etapa de Financiación *
                </label>
                <select
                  name="fundingStage"
                  value={formData.fundingStage}
                  onChange={handleChange}
                  required
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {fundingStageOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">
                  Necesidad de Inversión
                </label>
                <select
                  name="investmentNeed"
                  value={formData.investmentNeed}
                  onChange={handleChange}
                  className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm"
                >
                  {investmentNeedOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-cosmo-800 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Propósito de la inversión */}
            <div className="mt-6">
              <label className="block text-white/80 text-sm font-medium mb-3">
                Propósito de la Inversión (selecciona todos los que apliquen)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {investmentPurposeOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedInvestmentPurpose.includes(option.value)}
                      onChange={() =>
                        handleInvestmentPurposeChange(option.value)
                      }
                      className="w-4 h-4 text-[#3E9D0A] bg-cosmo-800 border-gray-600 rounded focus:ring-[#3E9D0A] focus:ring-2"
                    />
                    <span className="text-sm text-white/80">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="px-6 py-3 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors duration-200 font-medium"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-[#3E9D0A] hover:bg-[#4BAE0C] text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {saving
                ? "Guardando..."
                : hasProfile
                  ? "Actualizar Perfil"
                  : "Crear Perfil"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
