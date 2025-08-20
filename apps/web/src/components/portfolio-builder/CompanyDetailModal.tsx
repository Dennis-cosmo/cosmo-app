"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Building2, MessageSquare } from "lucide-react";
import { CompanyProfile } from "@cosmo/shared/src/types/company-profile.types";

interface CompanyDetailModalProps {
  company: CompanyProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (company: CompanyProfile) => void;
  isSelected?: boolean;
  showContactButton?: boolean;
  onContact?: (company: CompanyProfile) => void;
}

export default function CompanyDetailModal({
  company,
  isOpen,
  onClose,
  onSelect,
  isSelected = false,
  showContactButton = false,
  onContact,
}: CompanyDetailModalProps) {
  if (!company) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getSustainabilityColor = (score: number) => {
    if (score >= 85) return "text-emerald-400";
    if (score >= 70) return "text-green-400";
    if (score >= 55) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getSustainabilityLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case "leader":
        return "text-emerald-400";
      case "advanced":
        return "text-green-400";
      case "intermediate":
        return "text-yellow-400";
      case "developing":
        return "text-orange-400";
      case "beginner":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-900/95 border border-border-subtle rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto backdrop-blur-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-border-subtle p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-green to-primary-green-dark rounded-2xl flex items-center justify-center">
                    <Building2 className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {company.companyName}
                    </h2>
                    <p className="text-gray-400">
                      {company.industry} • {company.country}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-800/50 rounded-lg transition-colors"
                >
                  <X className="h-6 w-6 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Contenido del modal */}
            <div className="p-6 space-y-6">
              {/* Descripción */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Descripción
                </h3>
                <p className="text-gray-300">{company.description}</p>
              </div>

              {/* Información básica de la empresa */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Información Básica
                  </h3>
                  <div className="space-y-2 text-gray-300">
                    <p>
                      <strong>Nombre legal:</strong> {company.companyLegalName}
                    </p>
                    <p>
                      <strong>Tax ID:</strong> {company.taxId}
                    </p>
                    <p>
                      <strong>Tamaño:</strong> {company.companySize}
                    </p>
                    <p>
                      <strong>País:</strong> {company.country}
                    </p>
                    <p>
                      <strong>Dirección:</strong> {company.address}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Información Financiera
                  </h3>
                  <div className="space-y-2 text-gray-300">
                    <p>
                      <strong>Revenue anual:</strong>{" "}
                      {formatCurrency(company.annualRevenue || 0)}
                    </p>
                    <p>
                      <strong>Total Assets:</strong>{" "}
                      {formatCurrency(company.totalAssets || 0)}
                    </p>
                    <p>
                      <strong>EBITDA:</strong>{" "}
                      {formatCurrency(company.ebitda || 0)}
                    </p>
                    <p>
                      <strong>Etapa de financiación:</strong>{" "}
                      {company.fundingStage}
                    </p>
                    <p>
                      <strong>Total funding raised:</strong>{" "}
                      {formatCurrency(company.totalFundingRaised || 0)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Métricas de Sostenibilidad */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">
                  Métricas de Sostenibilidad
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div
                      className={`text-2xl font-bold ${getSustainabilityColor(
                        company.overallSustainabilityScore || 0
                      )}`}
                    >
                      {company.overallSustainabilityScore || 0}%
                    </div>
                    <div className="text-sm text-gray-400">Score ESG</div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {company.taxonomyAlignmentPercentage || 0}%
                    </div>
                    <div className="text-sm text-gray-400">
                      Alineación Taxonomía
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-emerald-400">
                      {formatCurrency(company.sustainableTurnover || 0)}
                    </div>
                    <div className="text-sm text-gray-400">
                      Sustainable Turnover
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {formatCurrency(company.sustainableCapex || 0)}
                    </div>
                    <div className="text-sm text-gray-400">
                      Sustainable CapEx
                    </div>
                  </div>
                </div>
              </div>

              {/* Métricas ESG Detalladas */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">
                  Métricas ESG Detalladas
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">
                      Environmental
                    </h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      <p>
                        <strong>Carbon Footprint:</strong>{" "}
                        {company.carbonFootprint || 0} ton CO2
                      </p>
                      <p>
                        <strong>Energy Consumption:</strong>{" "}
                        {company.energyConsumption || 0} MWh
                      </p>
                      <p>
                        <strong>Water Consumption:</strong>{" "}
                        {company.waterConsumption || 0} m³
                      </p>
                      <p>
                        <strong>Climate Risk Score:</strong>{" "}
                        {company.climateRiskScore || 0}/100
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">Social</h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      <p>
                        <strong>ESG Risk Score:</strong>{" "}
                        {company.esgRiskScore || 0}/100
                      </p>
                      <p>
                        <strong>Gender Pay Gap:</strong>{" "}
                        {company.genderPayGap || "N/A"}
                      </p>
                      <p>
                        <strong>Women in Executive:</strong>{" "}
                        {company.womenInExecutiveLevel || "N/A"}%
                      </p>
                      <p>
                        <strong>Employees in Reskilling:</strong>{" "}
                        {company.employeesInReskilling || "N/A"}%
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">
                      Governance
                    </h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      <p>
                        <strong>Collective Bargaining:</strong>{" "}
                        {company.collectiveBargainingAgreements ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Grievance Mechanism:</strong>{" "}
                        {company.grievanceHandlingMechanism ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Whistleblower Protection:</strong>{" "}
                        {company.whistleblowerProtection ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Supplier Code of Conduct:</strong>{" "}
                        {company.supplierCodeOfConduct ? "Sí" : "No"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financiamiento Verde */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">
                  Financiamiento Verde
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {formatCurrency(company.totalGreenFinancing || 0)}
                    </div>
                    <div className="text-sm text-gray-400">
                      Total Green Financing
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-400">
                      {company.greenFinancingRatio || 0}%
                    </div>
                    <div className="text-sm text-gray-400">
                      Green Financing Ratio
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-purple-400">
                      {formatCurrency(company.sustainableOpex || 0)}
                    </div>
                    <div className="text-sm text-gray-400">
                      Sustainable OpEx
                    </div>
                  </div>
                </div>
                {company.greenFinancingInstruments &&
                  company.greenFinancingInstruments.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-white mb-2">
                        Instrumentos de Financiamiento Verde:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {company.greenFinancingInstruments.map(
                          (instrument, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm"
                            >
                              {instrument}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>

              {/* Reportes y Certificaciones */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">
                  Reportes y Certificaciones
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">Reportes</h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      <p>
                        <strong>ESG Report:</strong>{" "}
                        {company.hasEsgReport ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Carbon Disclosure:</strong>{" "}
                        {company.hasCarbonDisclosure ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Sustainability Audit:</strong>{" "}
                        {company.hasSustainabilityAudit ? "Sí" : "No"}
                      </p>
                      <p>
                        <strong>Última evaluación ESG:</strong>{" "}
                        {company.lastESGAssessment
                          ? new Date(
                              company.lastESGAssessment
                            ).toLocaleDateString()
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">
                      Frameworks de Reporte
                    </h4>
                    <div className="space-y-2 text-sm text-gray-300">
                      {company.reportingFrameworks &&
                      company.reportingFrameworks.length > 0 ? (
                        company.reportingFrameworks.map((framework, index) => (
                          <p key={index}>
                            <strong>{framework}</strong>
                          </p>
                        ))
                      ) : (
                        <p>No especificados</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de acción */}
              <div className="flex justify-end pt-6 border-t border-border-subtle">
                <div className="flex space-x-4">
                  {showContactButton && onContact && (
                    <button
                      onClick={() => onContact(company)}
                      className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all duration-200"
                    >
                      <MessageSquare className="h-5 w-5" />
                      <span>Contactar Empresa</span>
                    </button>
                  )}
                  {onSelect && (
                    <button
                      onClick={() => onSelect(company)}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                        isSelected
                          ? "bg-red-600 hover:bg-red-700 text-white"
                          : "bg-primary-green hover:bg-primary-green-dark text-white"
                      }`}
                    >
                      {isSelected
                        ? "Deseleccionar"
                        : "Seleccionar para Portfolio"}
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
