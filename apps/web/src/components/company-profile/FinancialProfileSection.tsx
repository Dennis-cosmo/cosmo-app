"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import {
  DollarSign,
  TrendingUp,
  Shield,
  FileText,
  Leaf,
  Users,
  Building2,
  BarChart3,
  Target,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import {
  CompanyProfile,
  UpdateCompanyProfileData,
} from "../../hooks/useCompanyProfile";
import { useTranslation } from "../../hooks/useTranslation";

interface FinancialProfileSectionProps {
  profile: CompanyProfile;
  onUpdate: (data: UpdateCompanyProfileData) => void;
  isEditing: boolean;
}

const greenFinancingInstrumentsOptions = [
  { value: "green_bonds", label: "Green Bonds" },
  {
    value: "sustainability_linked_loans",
    label: "Sustainability-Linked Loans",
  },
  { value: "green_credits", label: "Green Credits" },
  { value: "impact_investment", label: "Impact Investment" },
  { value: "climate_finance", label: "Climate Finance" },
  { value: "esg_funds", label: "ESG Funds" },
];

const investorTypesOptions = [
  { value: "venture_capital", label: "Venture Capital" },
  { value: "private_equity", label: "Private Equity" },
  { value: "impact_investors", label: "Impact Investors" },
  { value: "banks", label: "Banks" },
  { value: "institutional_investors", label: "Institutional Investors" },
  { value: "angel_investors", label: "Angel Investors" },
  { value: "crowdfunding", label: "Crowdfunding" },
];

const reportingFrameworksOptions = [
  { value: "GRI", label: "GRI (Global Reporting Initiative)" },
  { value: "SASB", label: "SASB (Sustainability Accounting Standards Board)" },
  {
    value: "TCFD",
    label: "TCFD (Task Force on Climate-related Financial Disclosures)",
  },
  { value: "CDP", label: "CDP (Carbon Disclosure Project)" },
  { value: "UNPRI", label: "UNPRI (UN Principles for Responsible Investment)" },
  { value: "ISO_14001", label: "ISO 14001 (Environmental Management)" },
  { value: "B_Corp", label: "B Corp Certification" },
];

const fundingRoundOptions = [
  { value: "pre_seed", label: "Pre-seed" },
  { value: "seed", label: "Seed" },
  { value: "series_a", label: "Series A" },
  { value: "series_b", label: "Series B" },
  { value: "series_c", label: "Series C" },
  { value: "series_d", label: "Series D" },
  { value: "ipo", label: "IPO" },
  { value: "acquired", label: "Acquired" },
];

export function FinancialProfileSection({
  profile,
  onUpdate,
  isEditing,
}: FinancialProfileSectionProps) {
  const { data: session } = useSession();
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    // Información financiera básica
    totalAssets: profile?.totalAssets || "",
    totalLiabilities: profile?.totalLiabilities || "",
    equity: profile?.equity || "",
    ebitda: profile?.ebitda || "",
    operatingCashFlow: profile?.operatingCashFlow || "",
    freeCashFlow: profile?.freeCashFlow || "",

    // Métricas de sostenibilidad financiera
    sustainableRevenueRatio: profile?.sustainableRevenueRatio || "",
    sustainableTurnover: profile?.sustainableTurnover || "",
    sustainableCapex: profile?.sustainableCapex || "",
    sustainableOpex: profile?.sustainableOpex || "",

    // Financiamiento verde
    greenFinancingInstruments: profile?.greenFinancingInstruments || [],
    totalGreenFinancing: profile?.totalGreenFinancing || "",
    greenFinancingRatio: profile?.greenFinancingRatio || "",

    // Información de inversores
    investorTypes: profile?.investorTypes || [],
    totalFundingRaised: profile?.totalFundingRaised || "",
    lastFundingRound: profile?.lastFundingRound || "",
    lastFundingAmount: profile?.lastFundingAmount || "",

    // Riesgos ESG
    esgRiskScore: profile?.esgRiskScore || "",
    esgRiskFactors: profile?.esgRiskFactors || [],
    climateRiskScore: profile?.climateRiskScore || "",

    // Reporting y compliance
    reportingFrameworks: profile?.reportingFrameworks || [],
    hasEsgReport: profile?.hasEsgReport || false,
    hasCarbonDisclosure: profile?.hasCarbonDisclosure || false,
    hasSustainabilityAudit: profile?.hasSustainabilityAudit || false,
  });

  // Validación adicional para evitar errores cuando profile es null
  if (!profile) {
    return (
      <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-8 rounded-lg border border-border-subtle text-center">
        <div className="text-gray-400 mb-4">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-600" />
          <h3 className="text-lg font-semibold text-white mb-2">
            Perfil Financiero No Disponible
          </h3>
          <p className="text-gray-400">
            Completa la información básica de tu empresa para acceder al perfil
            financiero
          </p>
        </div>
      </div>
    );
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleArrayChange = (
    field: string,
    value: string,
    checked: boolean
  ) => {
    const currentArray =
      (formData[field as keyof typeof formData] as string[]) || [];
    const newArray = checked
      ? [...currentArray, value]
      : currentArray.filter((item) => item !== value);
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const handleSave = async () => {
    try {
      if (!session?.accessToken) {
        console.error("No hay token de autenticación disponible");
        // Continuar sin validación si no hay token
        const updateData: UpdateCompanyProfileData = {
          totalAssets: formData.totalAssets
            ? Number(formData.totalAssets)
            : undefined,
          totalLiabilities: formData.totalLiabilities
            ? Number(formData.totalLiabilities)
            : undefined,
          equity: formData.equity ? Number(formData.equity) : undefined,
          ebitda: formData.ebitda ? Number(formData.ebitda) : undefined,
          operatingCashFlow: formData.operatingCashFlow
            ? Number(formData.operatingCashFlow)
            : undefined,
          freeCashFlow: formData.freeCashFlow
            ? Number(formData.freeCashFlow)
            : undefined,
          sustainableRevenueRatio: formData.sustainableRevenueRatio
            ? Number(formData.sustainableRevenueRatio)
            : undefined,
          sustainableTurnover: formData.sustainableTurnover
            ? Number(formData.sustainableTurnover)
            : undefined,
          sustainableCapex: formData.sustainableCapex
            ? Number(formData.sustainableCapex)
            : undefined,
          sustainableOpex: formData.sustainableOpex
            ? Number(formData.sustainableOpex)
            : undefined,
          greenFinancingInstruments: formData.greenFinancingInstruments,
          totalGreenFinancing: formData.totalGreenFinancing
            ? Number(formData.totalGreenFinancing)
            : undefined,
          greenFinancingRatio: formData.greenFinancingRatio
            ? Number(formData.greenFinancingRatio)
            : undefined,
          investorTypes: formData.investorTypes,
          totalFundingRaised: formData.totalFundingRaised
            ? Number(formData.totalFundingRaised)
            : undefined,
          lastFundingRound: formData.lastFundingRound,
          lastFundingAmount: formData.lastFundingAmount
            ? Number(formData.lastFundingAmount)
            : undefined,
          esgRiskScore: formData.esgRiskScore
            ? Number(formData.esgRiskScore)
            : undefined,
          esgRiskFactors: formData.esgRiskFactors,
          climateRiskScore: formData.climateRiskScore
            ? Number(formData.climateRiskScore)
            : undefined,
          reportingFrameworks: formData.reportingFrameworks,
          hasEsgReport: formData.hasEsgReport,
          hasCarbonDisclosure: formData.hasCarbonDisclosure,
          hasSustainabilityAudit: formData.hasSustainabilityAudit,
        };
        onUpdate(updateData);
        return;
      }

      // Primero validar y obtener campos calculados
      const validationResponse = await fetch(
        "/api/company-profile/validation/validate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.accessToken}`,
          },
          body: JSON.stringify({
            ...profile,
            ...formData,
          }),
        }
      );

      let calculatedFields = {};
      if (validationResponse.ok) {
        const validationResult = await validationResponse.json();
        calculatedFields = validationResult.calculatedFields || {};
      }

      const updateData: UpdateCompanyProfileData = {
        // Convertir strings vacíos a undefined para campos numéricos
        totalAssets: formData.totalAssets
          ? Number(formData.totalAssets)
          : undefined,
        totalLiabilities: formData.totalLiabilities
          ? Number(formData.totalLiabilities)
          : undefined,
        equity: formData.equity ? Number(formData.equity) : undefined,
        ebitda: formData.ebitda ? Number(formData.ebitda) : undefined,
        operatingCashFlow: formData.operatingCashFlow
          ? Number(formData.operatingCashFlow)
          : undefined,
        freeCashFlow: formData.freeCashFlow
          ? Number(formData.freeCashFlow)
          : undefined,
        sustainableRevenueRatio: formData.sustainableRevenueRatio
          ? Number(formData.sustainableRevenueRatio)
          : undefined,
        sustainableTurnover: formData.sustainableTurnover
          ? Number(formData.sustainableTurnover)
          : undefined,
        sustainableCapex: formData.sustainableCapex
          ? Number(formData.sustainableCapex)
          : undefined,
        sustainableOpex: formData.sustainableOpex
          ? Number(formData.sustainableOpex)
          : undefined,
        greenFinancingInstruments: formData.greenFinancingInstruments,
        totalGreenFinancing: formData.totalGreenFinancing
          ? Number(formData.totalGreenFinancing)
          : undefined,
        greenFinancingRatio: formData.greenFinancingRatio
          ? Number(formData.greenFinancingRatio)
          : undefined,
        investorTypes: formData.investorTypes,
        totalFundingRaised: formData.totalFundingRaised
          ? Number(formData.totalFundingRaised)
          : undefined,
        lastFundingRound: formData.lastFundingRound || undefined,
        lastFundingAmount: formData.lastFundingAmount
          ? Number(formData.lastFundingAmount)
          : undefined,
        esgRiskScore: formData.esgRiskScore
          ? Number(formData.esgRiskScore)
          : undefined,
        esgRiskFactors: formData.esgRiskFactors,
        climateRiskScore: formData.climateRiskScore
          ? Number(formData.climateRiskScore)
          : undefined,
        reportingFrameworks: formData.reportingFrameworks,
        hasEsgReport: formData.hasEsgReport,
        hasCarbonDisclosure: formData.hasCarbonDisclosure,
        hasSustainabilityAudit: formData.hasSustainabilityAudit,
        // Incluir campos calculados
        ...calculatedFields,
      };

      onUpdate(updateData);
    } catch (error) {
      console.error("Error validating profile:", error);
      // Si falla la validación, guardar sin campos calculados
      const updateData: UpdateCompanyProfileData = {
        totalAssets: formData.totalAssets
          ? Number(formData.totalAssets)
          : undefined,
        totalLiabilities: formData.totalLiabilities
          ? Number(formData.totalLiabilities)
          : undefined,
        equity: formData.equity ? Number(formData.equity) : undefined,
        ebitda: formData.ebitda ? Number(formData.ebitda) : undefined,
        operatingCashFlow: formData.operatingCashFlow
          ? Number(formData.operatingCashFlow)
          : undefined,
        freeCashFlow: formData.freeCashFlow
          ? Number(formData.freeCashFlow)
          : undefined,
        sustainableRevenueRatio: formData.sustainableRevenueRatio
          ? Number(formData.sustainableRevenueRatio)
          : undefined,
        sustainableTurnover: formData.sustainableTurnover
          ? Number(formData.sustainableTurnover)
          : undefined,
        sustainableCapex: formData.sustainableCapex
          ? Number(formData.sustainableCapex)
          : undefined,
        sustainableOpex: formData.sustainableOpex
          ? Number(formData.sustainableOpex)
          : undefined,
        greenFinancingInstruments: formData.greenFinancingInstruments,
        totalGreenFinancing: formData.totalGreenFinancing
          ? Number(formData.totalGreenFinancing)
          : undefined,
        greenFinancingRatio: formData.greenFinancingRatio
          ? Number(formData.greenFinancingRatio)
          : undefined,
        investorTypes: formData.investorTypes,
        totalFundingRaised: formData.totalFundingRaised
          ? Number(formData.totalFundingRaised)
          : undefined,
        lastFundingRound: formData.lastFundingRound,
        lastFundingAmount: formData.lastFundingAmount
          ? Number(formData.lastFundingAmount)
          : undefined,
        esgRiskScore: formData.esgRiskScore
          ? Number(formData.esgRiskScore)
          : undefined,
        esgRiskFactors: formData.esgRiskFactors,
        climateRiskScore: formData.climateRiskScore
          ? Number(formData.climateRiskScore)
          : undefined,
        reportingFrameworks: formData.reportingFrameworks,
        hasEsgReport: formData.hasEsgReport,
        hasCarbonDisclosure: formData.hasCarbonDisclosure,
        hasSustainabilityAudit: formData.hasSustainabilityAudit,
      };
      onUpdate(updateData);
    }
  };

  const renderFinancialMetric = (
    label: string,
    value: number | undefined,
    unit: string = "",
    icon: React.ReactNode
  ) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-2">
        {icon}
        <span className="text-sm font-medium text-gray-300">{label}</span>
      </div>
      <span className="text-sm font-semibold text-white">
        {value
          ? `${value.toLocaleString()}${unit}`
          : t("company_profile.messages.not_specified")}
      </span>
    </div>
  );

  const renderRiskIndicator = (score: number | undefined, label: string) => {
    if (score === undefined || score === null) {
      return (
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-300">{label}</span>
          <span className="text-sm text-gray-400">
            {t("company_profile.messages.not_specified")}
          </span>
        </div>
      );
    }

    const getRiskColor = (score: number) => {
      if (score <= 20) return "text-green-400";
      if (score <= 40) return "text-yellow-400";
      if (score <= 60) return "text-orange-400";
      return "text-red-400";
    };

    const getRiskIcon = (score: number) => {
      if (score <= 20)
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      if (score <= 40)
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      if (score <= 60)
        return <AlertTriangle className="w-5 h-5 text-orange-400" />;
      return <XCircle className="w-5 h-5 text-red-400" />;
    };

    return (
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2">
          {getRiskIcon(score)}
          <span className="text-sm font-medium text-gray-300">{label}</span>
        </div>
        <span className={`text-sm font-semibold ${getRiskColor(score)}`}>
          {score}/100
        </span>
      </div>
    );
  };

  // Renderizar modo de visualización
  if (!isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <DollarSign className="w-6 h-6 text-primary-green" />
          <h3 className="text-xl font-semibold text-white">
            {t("company_profile.sections.financial.title")}
          </h3>
        </div>

        {/* Información Financiera Básica */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Building2 className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.financial.basic_financial.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.basic_financial.total_assets"
              ),
              profile.totalAssets,
              "",
              <DollarSign className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.basic_financial.total_liabilities"
              ),
              profile.totalLiabilities,
              "",
              <TrendingUp className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t("company_profile.sections.financial.basic_financial.equity"),
              profile.equity,
              "",
              <Shield className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t("company_profile.sections.financial.basic_financial.ebitda"),
              profile.ebitda,
              "",
              <BarChart3 className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.basic_financial.operating_cash_flow"
              ),
              profile.operatingCashFlow,
              "",
              <Target className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.basic_financial.free_cash_flow"
              ),
              profile.freeCashFlow,
              "",
              <Award className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Métricas de Sostenibilidad Financiera */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Leaf className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              {t(
                "company_profile.sections.financial.sustainable_metrics.title"
              )}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_revenue_ratio"
              ),
              profile.sustainableRevenueRatio,
              ` ${t("company_profile.units.percentage")}`,
              <Leaf className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_turnover"
              ),
              profile.sustainableTurnover,
              "",
              <TrendingUp className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_capex"
              ),
              profile.sustainableCapex,
              "",
              <Building2 className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_opex"
              ),
              profile.sustainableOpex,
              "",
              <BarChart3 className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Financiamiento Verde */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Leaf className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.financial.green_financing.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.green_financing.total_green_financing"
              ),
              profile.totalGreenFinancing,
              "",
              <DollarSign className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.green_financing.green_financing_ratio"
              ),
              profile.greenFinancingRatio,
              ` ${t("company_profile.units.percentage")}`,
              <Leaf className="w-4 h-4 text-gray-500" />
            )}
          </div>
          {profile.greenFinancingInstruments &&
            profile.greenFinancingInstruments.length > 0 && (
              <div className="mt-4">
                <h5 className="text-sm font-medium text-gray-300 mb-2">
                  {t(
                    "company_profile.sections.financial.green_financing.green_financing_instruments"
                  )}
                  :
                </h5>
                <div className="flex flex-wrap gap-2">
                  {profile.greenFinancingInstruments.map(
                    (instrument, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-900/30 text-green-300 text-sm rounded-full"
                      >
                        {t(
                          `company_profile.options.green_financing_instruments.${instrument}`
                        )}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}
        </div>

        {/* Información de Inversores */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Users className="w-5 h-5 text-primary-green" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.financial.investor_info.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.investor_info.total_funding_raised"
              ),
              profile.totalFundingRaised,
              "",
              <DollarSign className="w-4 h-4 text-gray-500" />
            )}
            {renderFinancialMetric(
              t(
                "company_profile.sections.financial.investor_info.last_funding_amount"
              ),
              profile.lastFundingAmount,
              "",
              <TrendingUp className="w-4 h-4 text-gray-500" />
            )}
          </div>
          {profile.lastFundingRound && (
            <div className="mt-4">
              <span className="text-sm text-gray-600">
                {t(
                  "company_profile.sections.financial.investor_info.last_funding_round"
                )}
                :{" "}
              </span>
              <span className="text-sm font-medium text-white">
                {t(
                  `company_profile.options.funding_stage.${profile.lastFundingRound}`
                )}
              </span>
            </div>
          )}
          {profile.investorTypes && profile.investorTypes.length > 0 && (
            <div className="mt-4">
              <h5 className="text-sm font-medium text-gray-300 mb-2">
                {t(
                  "company_profile.sections.financial.investor_info.investor_types"
                )}
                :
              </h5>
              <div className="flex flex-wrap gap-2">
                {profile.investorTypes.map((type, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-900/30 text-blue-300 text-sm rounded-full"
                  >
                    {t(`company_profile.options.investor_types.${type}`)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Riesgos ESG */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Shield className="w-5 h-5 text-yellow-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.financial.esg_risks.title")}
            </h4>
          </div>
          <div className="space-y-3">
            {renderRiskIndicator(
              profile.esgRiskScore,
              t("company_profile.sections.financial.esg_risks.esg_risk_score")
            )}
            {renderRiskIndicator(
              profile.climateRiskScore,
              t(
                "company_profile.sections.financial.esg_risks.climate_risk_score"
              )
            )}
          </div>
          {profile.esgRiskFactors && profile.esgRiskFactors.length > 0 && (
            <div className="mt-4">
              <h5 className="text-sm font-medium text-gray-300 mb-2">
                {t(
                  "company_profile.sections.financial.esg_risks.esg_risk_factors"
                )}
                :
              </h5>
              <div className="flex flex-wrap gap-2">
                {profile.esgRiskFactors.map((factor, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-orange-900/30 text-orange-300 text-sm rounded-full"
                  >
                    {t(`company_profile.options.esg_risk_factors.${factor}`)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Reporting y Compliance */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <FileText className="w-5 h-5 text-blue-400" />
            <h4 className="text-lg font-medium text-white">
              {t(
                "company_profile.sections.financial.reporting_compliance.title"
              )}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              {profile.hasEsgReport ? (
                <CheckCircle className="w-5 h-5 text-primary-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className="text-sm text-gray-300">
                {t(
                  "company_profile.sections.financial.reporting_compliance.has_esg_report"
                )}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {profile.hasCarbonDisclosure ? (
                <CheckCircle className="w-5 h-5 text-primary-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className="text-sm text-gray-300">
                {t(
                  "company_profile.sections.financial.reporting_compliance.has_carbon_disclosure"
                )}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              {profile.hasSustainabilityAudit ? (
                <CheckCircle className="w-5 h-5 text-primary-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className="text-sm text-gray-300">
                {t(
                  "company_profile.sections.financial.reporting_compliance.has_sustainability_audit"
                )}
              </span>
            </div>
          </div>
          {profile.reportingFrameworks &&
            profile.reportingFrameworks.length > 0 && (
              <div className="mt-4">
                <h5 className="text-sm font-medium text-gray-300 mb-2">
                  {t(
                    "company_profile.sections.financial.reporting_compliance.reporting_frameworks"
                  )}
                  :
                </h5>
                <div className="flex flex-wrap gap-2">
                  {profile.reportingFrameworks.map((framework, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-900/30 text-blue-300 text-sm rounded-full"
                    >
                      {t(
                        `company_profile.options.reporting_frameworks.${framework.toLowerCase()}`
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>
    );
  }

  // Renderizar modo de edición
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <DollarSign className="w-6 h-6 text-primary-green" />
          <h3 className="text-xl font-semibold text-white">
            {t("company_profile.sections.financial.title")}
          </h3>
        </div>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-primary-green text-black rounded-lg hover:bg-primary-green-hover transition-colors"
        >
          {t("company_profile.actions.save_changes")}
        </button>
      </div>

      {/* Información Financiera Básica */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Building2 className="w-5 h-5 text-primary-green" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.basic_financial.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.basic_financial.total_assets"
              )}
            </label>
            <input
              type="number"
              value={formData.totalAssets}
              onChange={(e) => handleInputChange("totalAssets", e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.basic_financial.total_liabilities"
              )}
            </label>
            <input
              type="number"
              value={formData.totalLiabilities}
              onChange={(e) =>
                handleInputChange("totalLiabilities", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.financial.basic_financial.equity")}
            </label>
            <input
              type="number"
              value={formData.equity}
              onChange={(e) => handleInputChange("equity", e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.financial.basic_financial.ebitda")}
            </label>
            <input
              type="number"
              value={formData.ebitda}
              onChange={(e) => handleInputChange("ebitda", e.target.value)}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.basic_financial.operating_cash_flow"
              )}
            </label>
            <input
              type="number"
              value={formData.operatingCashFlow}
              onChange={(e) =>
                handleInputChange("operatingCashFlow", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.basic_financial.free_cash_flow"
              )}
            </label>
            <input
              type="number"
              value={formData.freeCashFlow}
              onChange={(e) =>
                handleInputChange("freeCashFlow", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
        </div>
      </div>

      {/* Métricas de Sostenibilidad Financiera */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Leaf className="w-5 h-5 text-primary-green" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.sustainable_metrics.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_revenue_ratio"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.sustainableRevenueRatio}
              onChange={(e) =>
                handleInputChange("sustainableRevenueRatio", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.percentage")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_turnover"
              )}
            </label>
            <input
              type="number"
              value={formData.sustainableTurnover}
              onChange={(e) =>
                handleInputChange("sustainableTurnover", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_capex"
              )}
            </label>
            <input
              type="number"
              value={formData.sustainableCapex}
              onChange={(e) =>
                handleInputChange("sustainableCapex", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.sustainable_metrics.sustainable_opex"
              )}
            </label>
            <input
              type="number"
              value={formData.sustainableOpex}
              onChange={(e) =>
                handleInputChange("sustainableOpex", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
        </div>
      </div>

      {/* Financiamiento Verde */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Leaf className="w-5 h-5 text-primary-green" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.green_financing.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.green_financing.total_green_financing"
              )}
            </label>
            <input
              type="number"
              value={formData.totalGreenFinancing}
              onChange={(e) =>
                handleInputChange("totalGreenFinancing", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.green_financing.green_financing_ratio"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.greenFinancingRatio}
              onChange={(e) =>
                handleInputChange("greenFinancingRatio", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder={t("company_profile.placeholders.percentage")}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t(
              "company_profile.sections.financial.green_financing.green_financing_instruments"
            )}
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {greenFinancingInstrumentsOptions.map((option) => (
              <label key={option.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.greenFinancingInstruments.includes(
                    option.value
                  )}
                  onChange={(e) =>
                    handleArrayChange(
                      "greenFinancingInstruments",
                      option.value,
                      e.target.checked
                    )
                  }
                  className="rounded border-gray-700 text-primary-green focus:ring-green-500"
                />
                <span className="text-sm text-gray-300">{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Información de Inversores */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="w-5 h-5 text-primary-green" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.investor_info.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.investor_info.total_funding_raised"
              )}
            </label>
            <input
              type="number"
              value={formData.totalFundingRaised}
              onChange={(e) =>
                handleInputChange("totalFundingRaised", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.investor_info.last_funding_round"
              )}
            </label>
            <select
              value={formData.lastFundingRound}
              onChange={(e) =>
                handleInputChange("lastFundingRound", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              <option value="">
                {t("company_profile.placeholders.select")}
              </option>
              {fundingRoundOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.investor_info.last_funding_amount"
              )}
            </label>
            <input
              type="number"
              value={formData.lastFundingAmount}
              onChange={(e) =>
                handleInputChange("lastFundingAmount", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t(
              "company_profile.sections.financial.investor_info.investor_types"
            )}
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {investorTypesOptions.map((option) => (
              <label key={option.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.investorTypes.includes(option.value)}
                  onChange={(e) =>
                    handleArrayChange(
                      "investorTypes",
                      option.value,
                      e.target.checked
                    )
                  }
                  className="rounded border-gray-700 text-primary-green focus:ring-primary-green"
                />
                <span className="text-sm text-gray-300">{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Riesgos ESG */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="w-5 h-5 text-yellow-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.esg_risks.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.financial.esg_risks.esg_risk_score")}{" "}
              (0-100)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.esgRiskScore}
              onChange={(e) =>
                handleInputChange("esgRiskScore", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.financial.esg_risks.climate_risk_score"
              )}{" "}
              (0-100)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.climateRiskScore}
              onChange={(e) =>
                handleInputChange("climateRiskScore", e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
        </div>
      </div>

      {/* Reporting y Compliance */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <FileText className="w-5 h-5 text-blue-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.financial.reporting_compliance.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.hasEsgReport}
              onChange={(e) =>
                handleInputChange("hasEsgReport", e.target.checked)
              }
              className="rounded border-gray-700 text-blue-400 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.financial.reporting_compliance.has_esg_report"
              )}
            </span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.hasCarbonDisclosure}
              onChange={(e) =>
                handleInputChange("hasCarbonDisclosure", e.target.checked)
              }
              className="rounded border-gray-700 text-blue-400 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.financial.reporting_compliance.has_carbon_disclosure"
              )}
            </span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.hasSustainabilityAudit}
              onChange={(e) =>
                handleInputChange("hasSustainabilityAudit", e.target.checked)
              }
              className="rounded border-gray-700 text-blue-400 focus:ring-purple-500"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.financial.reporting_compliance.has_sustainability_audit"
              )}
            </span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            {t(
              "company_profile.sections.financial.reporting_compliance.reporting_frameworks"
            )}
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {reportingFrameworksOptions.map((option) => (
              <label key={option.value} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.reportingFrameworks.includes(option.value)}
                  onChange={(e) =>
                    handleArrayChange(
                      "reportingFrameworks",
                      option.value,
                      e.target.checked
                    )
                  }
                  className="rounded border-gray-700 text-blue-400 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-300">{option.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
