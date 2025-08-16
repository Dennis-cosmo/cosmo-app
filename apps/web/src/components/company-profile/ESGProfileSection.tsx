"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Leaf,
  TreePine,
  Droplets,
  AlertTriangle,
  Factory,
  Recycle,
  Users,
  Users2,
  Handshake,
  Scale,
  Heart,
  Shield,
  Gavel,
  FileCheck,
  TrendingUp,
  Globe,
  CheckCircle,
  XCircle,
  Award,
  DollarSign,
  Zap,
} from "lucide-react";
import {
  CompanyProfile,
  UpdateCompanyProfileData,
} from "../../hooks/useCompanyProfile";
import { useTranslation } from "../../hooks/useTranslation";

interface ESGProfileSectionProps {
  profile: CompanyProfile;
  onUpdate: (data: UpdateCompanyProfileData) => void;
  isEditing: boolean;
}

export function ESGProfileSection({
  profile,
  onUpdate,
  isEditing,
}: ESGProfileSectionProps) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    // === CAMPOS DE SOSTENIBILIDAD GENERAL ===
    overallSustainabilityScore: profile?.overallSustainabilityScore || "",
    totalGreenInvestment: profile?.totalGreenInvestment || "",
    annualRevenue: profile?.annualRevenue || "",
    carbonFootprint: profile?.carbonFootprint || "",
    energyConsumption: profile?.energyConsumption || "",
    waterConsumption: profile?.waterConsumption || "",
    wasteReductionPercentage: profile?.wasteReductionPercentage || "",
    renewableEnergyPercentage: profile?.renewableEnergyPercentage || "",
    taxonomyAlignmentPercentage: profile?.taxonomyAlignmentPercentage || "",

    // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===
    biodiversitySensitiveAreas: profile?.biodiversitySensitiveAreas || "",
    emissionsToWater: profile?.emissionsToWater || "",
    hazardousWasteRatio: profile?.hazardousWasteRatio || "",
    emissionsOfAirPollutants: profile?.emissionsOfAirPollutants || "",
    proportionRecycledMaterials: profile?.proportionRecycledMaterials || "",

    // === CAMPOS SOCIALES (SOCIAL) ===
    workRelatedAccidents: profile?.workRelatedAccidents || "",
    daysLostToInjuries: profile?.daysLostToInjuries || "",
    diverseSupplierSpending: profile?.diverseSupplierSpending || "",
    incidentsOfDiscrimination: profile?.incidentsOfDiscrimination || "",
    genderPayGap: profile?.genderPayGap || "",
    womenInExecutiveLevel: profile?.womenInExecutiveLevel || "",
    employeesInReskilling: profile?.employeesInReskilling || "",
    investmentsInRepurposing: profile?.investmentsInRepurposing || "",

    // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===
    earningsInNonCooperativeTaxJurisdictions:
      profile?.earningsInNonCooperativeTaxJurisdictions || "",
    collectiveBargainingAgreements:
      profile?.collectiveBargainingAgreements || false,
    grievanceHandlingMechanism: profile?.grievanceHandlingMechanism || false,
    whistleblowerProtection: profile?.whistleblowerProtection || false,
    supplierCodeOfConduct: profile?.supplierCodeOfConduct || false,
    investmentsViolatingOecdGuidelines:
      profile?.investmentsViolatingOecdGuidelines || "",
    investmentsWithoutAccidentPrevention:
      profile?.investmentsWithoutAccidentPrevention || "",

    // === CAMPOS ESG GENERALES ===
    overallESGScore: profile?.overallESGScore || "",
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        // === CAMPOS DE SOSTENIBILIDAD GENERAL ===
        overallSustainabilityScore: profile.overallSustainabilityScore || "",
        totalGreenInvestment: profile.totalGreenInvestment || "",
        annualRevenue: profile.annualRevenue || "",
        carbonFootprint: profile.carbonFootprint || "",
        energyConsumption: profile.energyConsumption || "",
        waterConsumption: profile.waterConsumption || "",
        wasteReductionPercentage: profile.wasteReductionPercentage || "",
        renewableEnergyPercentage: profile.renewableEnergyPercentage || "",
        taxonomyAlignmentPercentage: profile.taxonomyAlignmentPercentage || "",

        // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===
        biodiversitySensitiveAreas: profile.biodiversitySensitiveAreas || "",
        emissionsToWater: profile.emissionsToWater || "",
        hazardousWasteRatio: profile.hazardousWasteRatio || "",
        emissionsOfAirPollutants: profile.emissionsOfAirPollutants || "",
        proportionRecycledMaterials: profile.proportionRecycledMaterials || "",

        // === CAMPOS SOCIALES (SOCIAL) ===
        workRelatedAccidents: profile.workRelatedAccidents || "",
        daysLostToInjuries: profile.daysLostToInjuries || "",
        diverseSupplierSpending: profile.diverseSupplierSpending || "",
        incidentsOfDiscrimination: profile.incidentsOfDiscrimination || "",
        genderPayGap: profile.genderPayGap || "",
        womenInExecutiveLevel: profile.womenInExecutiveLevel || "",
        employeesInReskilling: profile.employeesInReskilling || "",
        investmentsInRepurposing: profile.investmentsInRepurposing || "",

        // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===
        earningsInNonCooperativeTaxJurisdictions:
          profile.earningsInNonCooperativeTaxJurisdictions || "",
        collectiveBargainingAgreements:
          profile.collectiveBargainingAgreements || false,
        grievanceHandlingMechanism: profile.grievanceHandlingMechanism || false,
        whistleblowerProtection: profile.whistleblowerProtection || false,
        supplierCodeOfConduct: profile.supplierCodeOfConduct || false,
        investmentsViolatingOecdGuidelines:
          profile.investmentsViolatingOecdGuidelines || "",
        investmentsWithoutAccidentPrevention:
          profile.investmentsWithoutAccidentPrevention || "",

        // === CAMPOS ESG GENERALES ===
        overallESGScore: profile.overallESGScore || "",
      });
    }
  }, [profile]);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    if (!onUpdate) {
      console.error("❌ No se proporcionó función onUpdate");
      return;
    }

    setIsLoading(true);
    try {
      const updateData: UpdateCompanyProfileData = {
        // === CAMPOS DE SOSTENIBILIDAD GENERAL ===
        overallSustainabilityScore: formData.overallSustainabilityScore
          ? Number(formData.overallSustainabilityScore)
          : undefined,
        totalGreenInvestment: formData.totalGreenInvestment
          ? Number(formData.totalGreenInvestment)
          : undefined,
        annualRevenue: formData.annualRevenue
          ? Number(formData.annualRevenue)
          : undefined,
        carbonFootprint: formData.carbonFootprint
          ? Number(formData.carbonFootprint)
          : undefined,
        energyConsumption: formData.energyConsumption
          ? Number(formData.energyConsumption)
          : undefined,
        waterConsumption: formData.waterConsumption
          ? Number(formData.waterConsumption)
          : undefined,
        wasteReductionPercentage: formData.wasteReductionPercentage
          ? Number(formData.wasteReductionPercentage)
          : undefined,
        renewableEnergyPercentage: formData.renewableEnergyPercentage
          ? Number(formData.renewableEnergyPercentage)
          : undefined,
        taxonomyAlignmentPercentage: formData.taxonomyAlignmentPercentage
          ? Number(formData.taxonomyAlignmentPercentage)
          : undefined,

        // === CAMPOS AMBIENTALES (ENVIRONMENTAL) ===
        biodiversitySensitiveAreas: formData.biodiversitySensitiveAreas
          ? Number(formData.biodiversitySensitiveAreas)
          : undefined,
        emissionsToWater: formData.emissionsToWater
          ? Number(formData.emissionsToWater)
          : undefined,
        hazardousWasteRatio: formData.hazardousWasteRatio
          ? Number(formData.hazardousWasteRatio)
          : undefined,
        emissionsOfAirPollutants: formData.emissionsOfAirPollutants
          ? Number(formData.emissionsOfAirPollutants)
          : undefined,
        proportionRecycledMaterials: formData.proportionRecycledMaterials
          ? Number(formData.proportionRecycledMaterials)
          : undefined,

        // === CAMPOS SOCIALES (SOCIAL) ===
        workRelatedAccidents: formData.workRelatedAccidents
          ? Number(formData.workRelatedAccidents)
          : undefined,
        daysLostToInjuries: formData.daysLostToInjuries
          ? Number(formData.daysLostToInjuries)
          : undefined,
        diverseSupplierSpending: formData.diverseSupplierSpending
          ? Number(formData.diverseSupplierSpending)
          : undefined,
        incidentsOfDiscrimination: formData.incidentsOfDiscrimination
          ? Number(formData.incidentsOfDiscrimination)
          : undefined,
        genderPayGap: formData.genderPayGap
          ? Number(formData.genderPayGap)
          : undefined,
        womenInExecutiveLevel: formData.womenInExecutiveLevel
          ? Number(formData.womenInExecutiveLevel)
          : undefined,
        employeesInReskilling: formData.employeesInReskilling
          ? Number(formData.employeesInReskilling)
          : undefined,
        investmentsInRepurposing: formData.investmentsInRepurposing
          ? Number(formData.investmentsInRepurposing)
          : undefined,

        // === CAMPOS DE GOBIERNO CORPORATIVO (GOVERNANCE) ===
        earningsInNonCooperativeTaxJurisdictions:
          formData.earningsInNonCooperativeTaxJurisdictions
            ? Number(formData.earningsInNonCooperativeTaxJurisdictions)
            : undefined,
        collectiveBargainingAgreements: formData.collectiveBargainingAgreements,
        grievanceHandlingMechanism: formData.grievanceHandlingMechanism,
        whistleblowerProtection: formData.whistleblowerProtection,
        supplierCodeOfConduct: formData.supplierCodeOfConduct,
        investmentsViolatingOecdGuidelines:
          formData.investmentsViolatingOecdGuidelines
            ? Number(formData.investmentsViolatingOecdGuidelines)
            : undefined,
        investmentsWithoutAccidentPrevention:
          formData.investmentsWithoutAccidentPrevention
            ? Number(formData.investmentsWithoutAccidentPrevention)
            : undefined,

        // === CAMPOS ESG GENERALES ===
        overallESGScore: formData.overallESGScore
          ? Number(formData.overallESGScore)
          : undefined,
        lastESGAssessment: new Date().toISOString(),
      };

      onUpdate(updateData);
    } catch (error) {
      console.error("❌ Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderESGMetric = (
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

  const renderBooleanMetric = (
    label: string,
    value: boolean | undefined,
    icon: React.ReactNode
  ) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-2">
        {icon}
        <span className="text-sm font-medium text-gray-300">{label}</span>
      </div>
      <div className="flex items-center space-x-2">
        {value ? (
          <CheckCircle className="w-5 h-5 text-primary-green" />
        ) : (
          <XCircle className="w-5 h-5 text-red-600" />
        )}
        <span className="text-sm font-semibold text-white">
          {value
            ? t("company_profile.messages.yes")
            : t("company_profile.messages.no")}
        </span>
      </div>
    </div>
  );

  // Renderizar modo de visualización
  if (!isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Leaf className="w-6 h-6 text-primary-green" />
          <h3 className="text-xl font-semibold text-white">
            {t("company_profile.sections.esg.title")}
          </h3>
        </div>

        {/* Métricas de Sostenibilidad General */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.esg.sustainability_general.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.overall_sustainability_score"
              ),
              profile.overallSustainabilityScore,
              "",
              <TrendingUp className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.total_green_investment"
              ),
              profile.totalGreenInvestment,
              ` ${t("company_profile.units.currency")}`,
              <Award className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.annual_revenue"
              ),
              profile.annualRevenue,
              ` ${t("company_profile.units.currency")}`,
              <DollarSign className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.carbon_footprint"
              ),
              profile.carbonFootprint,
              ` ${t("company_profile.units.tco2e")}`,
              <Factory className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.energy_consumption"
              ),
              profile.energyConsumption,
              ` ${t("company_profile.units.mwh")}`,
              <Zap className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.water_consumption"
              ),
              profile.waterConsumption,
              ` ${t("company_profile.units.m3")}`,
              <Droplets className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.waste_reduction_percentage"
              ),
              profile.wasteReductionPercentage,
              ` ${t("company_profile.units.percentage")}`,
              <Recycle className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.renewable_energy_percentage"
              ),
              profile.renewableEnergyPercentage,
              ` ${t("company_profile.units.percentage")}`,
              <TreePine className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.sustainability_general.taxonomy_alignment_percentage"
              ),
              profile.taxonomyAlignmentPercentage,
              ` ${t("company_profile.units.percentage")}`,
              <CheckCircle className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Campos Ambientales */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <TreePine className="w-5 h-5 text-green-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.esg.environmental.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderESGMetric(
              t(
                "company_profile.sections.esg.environmental.biodiversity_sensitive_areas"
              ),
              profile.biodiversitySensitiveAreas,
              ` ${t("company_profile.units.km2")}`,
              <TreePine className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.environmental.emissions_to_water"
              ),
              profile.emissionsToWater,
              ` ${t("company_profile.units.tons")}`,
              <Droplets className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.environmental.hazardous_waste_ratio"
              ),
              profile.hazardousWasteRatio,
              ` ${t("company_profile.units.percentage")}`,
              <AlertTriangle className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.environmental.emissions_of_air_pollutants"
              ),
              profile.emissionsOfAirPollutants,
              ` ${t("company_profile.units.tons")}`,
              <Factory className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.environmental.proportion_recycled_materials"
              ),
              profile.proportionRecycledMaterials,
              ` ${t("company_profile.units.percentage")}`,
              <Recycle className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Campos Sociales */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Users className="w-5 h-5 text-blue-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.esg.social.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderESGMetric(
              t("company_profile.sections.esg.social.work_related_accidents"),
              profile.workRelatedAccidents,
              "",
              <AlertTriangle className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t("company_profile.sections.esg.social.days_lost_to_injuries"),
              profile.daysLostToInjuries,
              ` ${t("company_profile.units.days")}`,
              <Users2 className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.social.diverse_supplier_spending"
              ),
              profile.diverseSupplierSpending,
              ` ${t("company_profile.units.currency")}`,
              <Handshake className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.social.incidents_of_discrimination"
              ),
              profile.incidentsOfDiscrimination,
              "",
              <Scale className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t("company_profile.sections.esg.social.gender_pay_gap"),
              profile.genderPayGap,
              ` ${t("company_profile.units.percentage")}`,
              <Scale className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t("company_profile.sections.esg.social.women_in_executive_level"),
              profile.womenInExecutiveLevel,
              ` ${t("company_profile.units.percentage")}`,
              <Users2 className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t("company_profile.sections.esg.social.employees_in_reskilling"),
              profile.employeesInReskilling,
              "",
              <Heart className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.social.investments_in_repurposing"
              ),
              profile.investmentsInRepurposing,
              ` ${t("company_profile.units.currency")}`,
              <Recycle className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Campos de Gobierno Corporativo */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <Shield className="w-5 h-5 text-purple-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.esg.governance.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderESGMetric(
              t(
                "company_profile.sections.esg.governance.earnings_in_non_cooperative_tax_jurisdictions"
              ),
              profile.earningsInNonCooperativeTaxJurisdictions,
              ` ${t("company_profile.units.percentage")}`,
              <Gavel className="w-4 h-4 text-gray-500" />
            )}
            {renderBooleanMetric(
              t(
                "company_profile.sections.esg.governance.collective_bargaining_agreements"
              ),
              profile.collectiveBargainingAgreements,
              <Handshake className="w-4 h-4 text-gray-500" />
            )}
            {renderBooleanMetric(
              t(
                "company_profile.sections.esg.governance.grievance_handling_mechanism"
              ),
              profile.grievanceHandlingMechanism,
              <FileCheck className="w-4 h-4 text-gray-500" />
            )}
            {renderBooleanMetric(
              t(
                "company_profile.sections.esg.governance.whistleblower_protection"
              ),
              profile.whistleblowerProtection,
              <Shield className="w-4 h-4 text-gray-500" />
            )}
            {renderBooleanMetric(
              t(
                "company_profile.sections.esg.governance.supplier_code_of_conduct"
              ),
              profile.supplierCodeOfConduct,
              <FileCheck className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.governance.investments_violating_oecd_guidelines"
              ),
              profile.investmentsViolatingOecdGuidelines,
              ` ${t("company_profile.units.percentage")}`,
              <AlertTriangle className="w-4 h-4 text-gray-500" />
            )}
            {renderESGMetric(
              t(
                "company_profile.sections.esg.governance.investments_without_accident_prevention"
              ),
              profile.investmentsWithoutAccidentPrevention,
              ` ${t("company_profile.units.percentage")}`,
              <AlertTriangle className="w-4 h-4 text-gray-500" />
            )}
          </div>
        </div>

        {/* Puntuación ESG General */}
        <div className="p-6 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-5 h-5 text-yellow-400" />
            <h4 className="text-lg font-medium text-white">
              {t("company_profile.sections.esg.overall.title")}
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderESGMetric(
              t("company_profile.sections.esg.overall.overall_esg_score"),
              profile.overallESGScore,
              t("company_profile.units.score"),
              <TrendingUp className="w-4 h-4 text-gray-500" />
            )}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-300">
                  {t(
                    "company_profile.sections.esg.overall.last_esg_assessment"
                  )}
                </span>
              </div>
              <span className="text-sm font-semibold text-white">
                {profile.lastESGAssessment
                  ? new Date(profile.lastESGAssessment).toLocaleDateString()
                  : t("company_profile.messages.not_specified")}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Renderizar modo de edición
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Leaf className="w-6 h-6 text-primary-green" />
          <h3 className="text-xl font-semibold text-white">
            {t("company_profile.sections.esg.title")}
          </h3>
        </div>
        <button
          onClick={handleSave}
          disabled={isLoading}
          className="px-4 py-2 bg-primary-green text-black rounded-lg hover:bg-primary-green-hover transition-colors disabled:bg-gray-600"
        >
          {isLoading
            ? t("company_profile.actions.saving_changes")
            : t("company_profile.actions.save_changes")}
        </button>
      </div>

      {/* Métricas de Sostenibilidad General */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.esg.sustainability_general.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.overall_sustainability_score"
              )}
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.overallSustainabilityScore}
              onChange={(e) =>
                handleInputChange("overallSustainabilityScore", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.total_green_investment"
              )}{" "}
              ({t("company_profile.units.currency")})
            </label>
            <input
              type="number"
              value={formData.totalGreenInvestment}
              onChange={(e) =>
                handleInputChange("totalGreenInvestment", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.annual_revenue"
              )}{" "}
              ({t("company_profile.units.currency")})
            </label>
            <input
              type="number"
              value={formData.annualRevenue}
              onChange={(e) =>
                handleInputChange("annualRevenue", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.carbon_footprint"
              )}{" "}
              ({t("company_profile.units.tco2e")})
            </label>
            <input
              type="number"
              value={formData.carbonFootprint}
              onChange={(e) =>
                handleInputChange("carbonFootprint", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.energy_consumption"
              )}{" "}
              ({t("company_profile.units.mwh")})
            </label>
            <input
              type="number"
              value={formData.energyConsumption}
              onChange={(e) =>
                handleInputChange("energyConsumption", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.water_consumption"
              )}{" "}
              ({t("company_profile.units.m3")})
            </label>
            <input
              type="number"
              value={formData.waterConsumption}
              onChange={(e) =>
                handleInputChange("waterConsumption", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.waste_reduction_percentage"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.wasteReductionPercentage}
              onChange={(e) =>
                handleInputChange("wasteReductionPercentage", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.renewable_energy_percentage"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.renewableEnergyPercentage}
              onChange={(e) =>
                handleInputChange("renewableEnergyPercentage", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.sustainability_general.taxonomy_alignment_percentage"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.taxonomyAlignmentPercentage}
              onChange={(e) =>
                handleInputChange("taxonomyAlignmentPercentage", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0-100"
            />
          </div>
        </div>
      </div>

      {/* Campos Ambientales */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <TreePine className="w-5 h-5 text-green-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.esg.environmental.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.environmental.biodiversity_sensitive_areas"
              )}{" "}
              ({t("company_profile.units.km2")})
            </label>
            <input
              type="number"
              value={formData.biodiversitySensitiveAreas}
              onChange={(e) =>
                handleInputChange("biodiversitySensitiveAreas", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.environmental.emissions_to_water"
              )}{" "}
              ({t("company_profile.units.tons")})
            </label>
            <input
              type="number"
              value={formData.emissionsToWater}
              onChange={(e) =>
                handleInputChange("emissionsToWater", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.environmental.hazardous_waste_ratio"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.hazardousWasteRatio}
              onChange={(e) =>
                handleInputChange("hazardousWasteRatio", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.percentage")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.environmental.emissions_of_air_pollutants"
              )}{" "}
              ({t("company_profile.units.tons")})
            </label>
            <input
              type="number"
              value={formData.emissionsOfAirPollutants}
              onChange={(e) =>
                handleInputChange("emissionsOfAirPollutants", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.number")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.environmental.proportion_recycled_materials"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.proportionRecycledMaterials}
              onChange={(e) =>
                handleInputChange("proportionRecycledMaterials", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder={t("company_profile.placeholders.percentage")}
            />
          </div>
        </div>
      </div>

      {/* Campos Sociales */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="w-5 h-5 text-blue-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.esg.social.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.esg.social.work_related_accidents")}
            </label>
            <input
              type="number"
              value={formData.workRelatedAccidents}
              onChange={(e) =>
                handleInputChange("workRelatedAccidents", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.esg.social.days_lost_to_injuries")} (
              {t("company_profile.units.days")})
            </label>
            <input
              type="number"
              value={formData.daysLostToInjuries}
              onChange={(e) =>
                handleInputChange("daysLostToInjuries", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.social.diverse_supplier_spending"
              )}{" "}
              ({t("company_profile.units.currency")})
            </label>
            <input
              type="number"
              value={formData.diverseSupplierSpending}
              onChange={(e) =>
                handleInputChange("diverseSupplierSpending", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.social.incidents_of_discrimination"
              )}
            </label>
            <input
              type="number"
              value={formData.incidentsOfDiscrimination}
              onChange={(e) =>
                handleInputChange("incidentsOfDiscrimination", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.esg.social.gender_pay_gap")} (
              {t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.genderPayGap}
              onChange={(e) =>
                handleInputChange("genderPayGap", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.social.women_in_executive_level"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.womenInExecutiveLevel}
              onChange={(e) =>
                handleInputChange("womenInExecutiveLevel", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.esg.social.employees_in_reskilling")}
            </label>
            <input
              type="number"
              value={formData.employeesInReskilling}
              onChange={(e) =>
                handleInputChange("employeesInReskilling", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.social.investments_in_repurposing"
              )}{" "}
              ({t("company_profile.units.currency")})
            </label>
            <input
              type="number"
              value={formData.investmentsInRepurposing}
              onChange={(e) =>
                handleInputChange("investmentsInRepurposing", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* Campos de Gobierno Corporativo */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="w-5 h-5 text-purple-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.esg.governance.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.governance.earnings_in_non_cooperative_tax_jurisdictions"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.earningsInNonCooperativeTaxJurisdictions}
              onChange={(e) =>
                handleInputChange(
                  "earningsInNonCooperativeTaxJurisdictions",
                  e.target.value
                )
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.governance.investments_violating_oecd_guidelines"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.investmentsViolatingOecdGuidelines}
              onChange={(e) =>
                handleInputChange(
                  "investmentsViolatingOecdGuidelines",
                  e.target.value
                )
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t(
                "company_profile.sections.esg.governance.investments_without_accident_prevention"
              )}{" "}
              ({t("company_profile.units.percentage")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.investmentsWithoutAccidentPrevention}
              onChange={(e) =>
                handleInputChange(
                  "investmentsWithoutAccidentPrevention",
                  e.target.value
                )
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Checkboxes para campos booleanos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.collectiveBargainingAgreements}
              onChange={(e) =>
                handleInputChange(
                  "collectiveBargainingAgreements",
                  e.target.checked
                )
              }
              className="rounded border-gray-700 text-primary-green focus:ring-primary-green"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.esg.governance.collective_bargaining_agreements"
              )}
            </span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.grievanceHandlingMechanism}
              onChange={(e) =>
                handleInputChange(
                  "grievanceHandlingMechanism",
                  e.target.checked
                )
              }
              className="rounded border-gray-700 text-primary-green focus:ring-primary-green"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.esg.governance.grievance_handling_mechanism"
              )}
            </span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.whistleblowerProtection}
              onChange={(e) =>
                handleInputChange("whistleblowerProtection", e.target.checked)
              }
              className="rounded border-gray-700 text-primary-green focus:ring-primary-green"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.esg.governance.whistleblower_protection"
              )}
            </span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.supplierCodeOfConduct}
              onChange={(e) =>
                handleInputChange("supplierCodeOfConduct", e.target.checked)
              }
              className="rounded border-gray-700 text-primary-green focus:ring-primary-green"
            />
            <span className="text-sm text-gray-300">
              {t(
                "company_profile.sections.esg.governance.supplier_code_of_conduct"
              )}
            </span>
          </label>
        </div>
      </div>

      {/* Puntuación ESG General */}
      <div className="p-6 rounded-lg border border-gray-700">
        <div className="flex items-center space-x-2 mb-4">
          <TrendingUp className="w-5 h-5 text-yellow-400" />
          <h4 className="text-lg font-medium text-white">
            {t("company_profile.sections.esg.overall.title")}
          </h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              {t("company_profile.sections.esg.overall.overall_esg_score")} (
              {t("company_profile.units.score")})
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={formData.overallESGScore}
              onChange={(e) =>
                handleInputChange("overallESGScore", e.target.value)
              }
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
