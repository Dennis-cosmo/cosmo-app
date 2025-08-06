import { useState, useCallback } from "react";
import { PortfolioFilters } from "@cosmo/shared/src/types/portfolio.types";

interface UseCompanyFiltersReturn {
  filters: PortfolioFilters;
  updateFilters: (newFilters: Partial<PortfolioFilters>) => void;
  clearFilters: () => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  getFilterSummary: () => string[];
}

const defaultFilters: PortfolioFilters = {
  sectors: [],
  countries: [],
  minScore: undefined,
  maxScore: undefined,
  minTaxonomyAlignment: undefined,
  sustainabilityLevel: [],
  searchTerm: "",

  // === NUEVOS FILTROS FINANCIEROS ===

  // Filtros de información financiera básica
  minAnnualRevenue: undefined,
  maxAnnualRevenue: undefined,
  minTotalAssets: undefined,
  maxTotalAssets: undefined,
  minEbitda: undefined,
  maxEbitda: undefined,

  // Filtros de sostenibilidad financiera
  minSustainableRevenueRatio: undefined,
  maxSustainableRevenueRatio: undefined,
  minSustainableTurnover: undefined,
  maxSustainableTurnover: undefined,

  // Filtros de financiamiento verde
  hasGreenFinancing: undefined,
  greenFinancingInstruments: [],
  minGreenFinancingRatio: undefined,
  maxGreenFinancingRatio: undefined,
  minTotalGreenFinancing: undefined,
  maxTotalGreenFinancing: undefined,

  // Filtros de inversores
  investorTypes: [],
  minTotalFundingRaised: undefined,
  maxTotalFundingRaised: undefined,
  fundingStages: [],

  // Filtros de riesgo ESG
  maxEsgRiskScore: undefined,
  maxClimateRiskScore: undefined,
  esgRiskFactors: [],

  // Filtros de reporting y compliance
  hasEsgReport: undefined,
  hasCarbonDisclosure: undefined,
  hasSustainabilityAudit: undefined,
  reportingFrameworks: [],

  // === NUEVOS FILTROS ESG ===

  // Filtros de puntuación ESG general
  minOverallESGScore: undefined,
  maxOverallESGScore: undefined,

  // Filtros Environmental
  minBiodiversitySensitiveAreas: undefined,
  maxBiodiversitySensitiveAreas: undefined,
  maxEmissionsToWater: undefined,
  maxHazardousWasteRatio: undefined,
  maxEmissionsOfAirPollutants: undefined,
  minProportionRecycledMaterials: undefined,
  maxProportionRecycledMaterials: undefined,

  // Filtros Social
  maxWorkRelatedAccidents: undefined,
  maxDaysLostToInjuries: undefined,
  minDiverseSupplierSpending: undefined,
  maxDiverseSupplierSpending: undefined,
  maxIncidentsOfDiscrimination: undefined,
  maxGenderPayGap: undefined,
  minWomenInExecutiveLevel: undefined,
  maxWomenInExecutiveLevel: undefined,
  minEmployeesInReskilling: undefined,
  maxEmployeesInReskilling: undefined,
  minInvestmentsInRepurposing: undefined,
  maxInvestmentsInRepurposing: undefined,

  // Filtros Governance
  maxEarningsInNonCooperativeTaxJurisdictions: undefined,
  hasCollectiveBargainingAgreements: undefined,
  hasGrievanceHandlingMechanism: undefined,
  hasWhistleblowerProtection: undefined,
  hasSupplierCodeOfConduct: undefined,
  maxInvestmentsViolatingOECDGuidelines: undefined,
  maxInvestmentsWithoutAccidentPrevention: undefined,
};

export const useCompanyFilters = (): UseCompanyFiltersReturn => {
  const [filters, setFilters] = useState<PortfolioFilters>(defaultFilters);

  const updateFilters = useCallback((newFilters: Partial<PortfolioFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const hasActiveFilters = useCallback((): boolean => {
    return !!(
      (filters.sectors && filters.sectors.length > 0) ||
      (filters.countries && filters.countries.length > 0) ||
      filters.minScore !== undefined ||
      filters.maxScore !== undefined ||
      filters.minTaxonomyAlignment !== undefined ||
      (filters.sustainabilityLevel && filters.sustainabilityLevel.length > 0) ||
      (filters.searchTerm && filters.searchTerm.trim() !== "") ||
      // === NUEVOS FILTROS FINANCIEROS ===

      // Filtros de información financiera básica
      filters.minAnnualRevenue !== undefined ||
      filters.maxAnnualRevenue !== undefined ||
      filters.minTotalAssets !== undefined ||
      filters.maxTotalAssets !== undefined ||
      filters.minEbitda !== undefined ||
      filters.maxEbitda !== undefined ||
      // Filtros de sostenibilidad financiera
      filters.minSustainableRevenueRatio !== undefined ||
      filters.maxSustainableRevenueRatio !== undefined ||
      filters.minSustainableTurnover !== undefined ||
      filters.maxSustainableTurnover !== undefined ||
      // Filtros de financiamiento verde
      filters.hasGreenFinancing !== undefined ||
      (filters.greenFinancingInstruments &&
        filters.greenFinancingInstruments.length > 0) ||
      filters.minGreenFinancingRatio !== undefined ||
      filters.maxGreenFinancingRatio !== undefined ||
      filters.minTotalGreenFinancing !== undefined ||
      filters.maxTotalGreenFinancing !== undefined ||
      // Filtros de inversores
      (filters.investorTypes && filters.investorTypes.length > 0) ||
      filters.minTotalFundingRaised !== undefined ||
      filters.maxTotalFundingRaised !== undefined ||
      (filters.fundingStages && filters.fundingStages.length > 0) ||
      // Filtros de riesgo ESG
      filters.maxEsgRiskScore !== undefined ||
      filters.maxClimateRiskScore !== undefined ||
      (filters.esgRiskFactors && filters.esgRiskFactors.length > 0) ||
      // Filtros de reporting y compliance
      filters.hasEsgReport !== undefined ||
      filters.hasCarbonDisclosure !== undefined ||
      filters.hasSustainabilityAudit !== undefined ||
      (filters.reportingFrameworks && filters.reportingFrameworks.length > 0) ||
      // === NUEVOS FILTROS ESG ===

      // Filtros de puntuación ESG general
      filters.minOverallESGScore !== undefined ||
      filters.maxOverallESGScore !== undefined ||
      // Filtros Environmental
      filters.minBiodiversitySensitiveAreas !== undefined ||
      filters.maxBiodiversitySensitiveAreas !== undefined ||
      filters.maxEmissionsToWater !== undefined ||
      filters.maxHazardousWasteRatio !== undefined ||
      filters.maxEmissionsOfAirPollutants !== undefined ||
      filters.minProportionRecycledMaterials !== undefined ||
      filters.maxProportionRecycledMaterials !== undefined ||
      // Filtros Social
      filters.maxWorkRelatedAccidents !== undefined ||
      filters.maxDaysLostToInjuries !== undefined ||
      filters.minDiverseSupplierSpending !== undefined ||
      filters.maxDiverseSupplierSpending !== undefined ||
      filters.maxIncidentsOfDiscrimination !== undefined ||
      filters.maxGenderPayGap !== undefined ||
      filters.minWomenInExecutiveLevel !== undefined ||
      filters.maxWomenInExecutiveLevel !== undefined ||
      filters.minEmployeesInReskilling !== undefined ||
      filters.maxEmployeesInReskilling !== undefined ||
      filters.minInvestmentsInRepurposing !== undefined ||
      filters.maxInvestmentsInRepurposing !== undefined ||
      // Filtros Governance
      filters.maxEarningsInNonCooperativeTaxJurisdictions !== undefined ||
      filters.hasCollectiveBargainingAgreements !== undefined ||
      filters.hasGrievanceHandlingMechanism !== undefined ||
      filters.hasWhistleblowerProtection !== undefined ||
      filters.hasSupplierCodeOfConduct !== undefined ||
      filters.maxInvestmentsViolatingOECDGuidelines !== undefined ||
      filters.maxInvestmentsWithoutAccidentPrevention !== undefined
    );
  }, [filters]);

  const getFilterSummary = useCallback(() => {
    const summary: string[] = [];

    if (filters.sectors && filters.sectors.length > 0) {
      summary.push(`${filters.sectors.length} sector(es)`);
    }

    if (filters.countries && filters.countries.length > 0) {
      summary.push(`${filters.countries.length} país(es)`);
    }

    if (filters.minScore !== undefined || filters.maxScore !== undefined) {
      const scoreRange = [];
      if (filters.minScore !== undefined)
        scoreRange.push(`≥${filters.minScore}`);
      if (filters.maxScore !== undefined)
        scoreRange.push(`≤${filters.maxScore}`);
      summary.push(`Score: ${scoreRange.join(" - ")}`);
    }

    if (filters.minTaxonomyAlignment !== undefined) {
      summary.push(`Taxonomía ≥${filters.minTaxonomyAlignment}%`);
    }

    if (filters.sustainabilityLevel && filters.sustainabilityLevel.length > 0) {
      summary.push(
        `${filters.sustainabilityLevel.length} nivel(es) de sostenibilidad`
      );
    }

    if (filters.searchTerm && filters.searchTerm.trim() !== "") {
      summary.push(`Búsqueda: "${filters.searchTerm}"`);
    }

    // === NUEVOS FILTROS FINANCIEROS ===

    // Filtros de información financiera básica
    if (
      filters.minAnnualRevenue !== undefined ||
      filters.maxAnnualRevenue !== undefined
    ) {
      const revenueRange = [];
      if (filters.minAnnualRevenue !== undefined)
        revenueRange.push(
          `≥$${(filters.minAnnualRevenue / 1000000).toFixed(1)}M`
        );
      if (filters.maxAnnualRevenue !== undefined)
        revenueRange.push(
          `≤$${(filters.maxAnnualRevenue / 1000000).toFixed(1)}M`
        );
      summary.push(`Ingresos: ${revenueRange.join(" - ")}`);
    }

    if (filters.minEbitda !== undefined || filters.maxEbitda !== undefined) {
      const ebitdaRange = [];
      if (filters.minEbitda !== undefined)
        ebitdaRange.push(`≥$${(filters.minEbitda / 1000000).toFixed(1)}M`);
      if (filters.maxEbitda !== undefined)
        ebitdaRange.push(`≤$${(filters.maxEbitda / 1000000).toFixed(1)}M`);
      summary.push(`EBITDA: ${ebitdaRange.join(" - ")}`);
    }

    // Filtros de sostenibilidad financiera
    if (
      filters.minSustainableRevenueRatio !== undefined ||
      filters.maxSustainableRevenueRatio !== undefined
    ) {
      const ratioRange = [];
      if (filters.minSustainableRevenueRatio !== undefined)
        ratioRange.push(`≥${filters.minSustainableRevenueRatio}%`);
      if (filters.maxSustainableRevenueRatio !== undefined)
        ratioRange.push(`≤${filters.maxSustainableRevenueRatio}%`);
      summary.push(`Ratio Sostenible: ${ratioRange.join(" - ")}`);
    }

    // Filtros de financiamiento verde
    if (filters.hasGreenFinancing !== undefined) {
      summary.push(
        filters.hasGreenFinancing
          ? "Con Financiamiento Verde"
          : "Sin Financiamiento Verde"
      );
    }

    if (
      filters.greenFinancingInstruments &&
      filters.greenFinancingInstruments.length > 0
    ) {
      summary.push(
        `${filters.greenFinancingInstruments.length} instrumento(s) verde(s)`
      );
    }

    if (
      filters.minGreenFinancingRatio !== undefined ||
      filters.maxGreenFinancingRatio !== undefined
    ) {
      const greenRatioRange = [];
      if (filters.minGreenFinancingRatio !== undefined)
        greenRatioRange.push(`≥${filters.minGreenFinancingRatio}%`);
      if (filters.maxGreenFinancingRatio !== undefined)
        greenRatioRange.push(`≤${filters.maxGreenFinancingRatio}%`);
      summary.push(`Ratio Verde: ${greenRatioRange.join(" - ")}`);
    }

    // Filtros de inversores
    if (filters.investorTypes && filters.investorTypes.length > 0) {
      summary.push(`${filters.investorTypes.length} tipo(s) de inversor(es)`);
    }

    if (
      filters.minTotalFundingRaised !== undefined ||
      filters.maxTotalFundingRaised !== undefined
    ) {
      const fundingRange = [];
      if (filters.minTotalFundingRaised !== undefined)
        fundingRange.push(
          `≥$${(filters.minTotalFundingRaised / 1000000).toFixed(1)}M`
        );
      if (filters.maxTotalFundingRaised !== undefined)
        fundingRange.push(
          `≤$${(filters.maxTotalFundingRaised / 1000000).toFixed(1)}M`
        );
      summary.push(`Financiamiento: ${fundingRange.join(" - ")}`);
    }

    if (filters.fundingStages && filters.fundingStages.length > 0) {
      summary.push(
        `${filters.fundingStages.length} etapa(s) de financiamiento`
      );
    }

    // Filtros de riesgo ESG
    if (filters.maxEsgRiskScore !== undefined) {
      summary.push(`Riesgo ESG ≤${filters.maxEsgRiskScore}`);
    }

    if (filters.maxClimateRiskScore !== undefined) {
      summary.push(`Riesgo Climático ≤${filters.maxClimateRiskScore}`);
    }

    if (filters.esgRiskFactors && filters.esgRiskFactors.length > 0) {
      summary.push(`${filters.esgRiskFactors.length} factor(es) de riesgo`);
    }

    // Filtros de reporting y compliance
    if (filters.hasEsgReport !== undefined) {
      summary.push(
        filters.hasEsgReport ? "Con Reporte ESG" : "Sin Reporte ESG"
      );
    }

    if (filters.hasCarbonDisclosure !== undefined) {
      summary.push(
        filters.hasCarbonDisclosure
          ? "Con Divulgación de Carbono"
          : "Sin Divulgación de Carbono"
      );
    }

    if (filters.hasSustainabilityAudit !== undefined) {
      summary.push(
        filters.hasSustainabilityAudit
          ? "Con Auditoría de Sostenibilidad"
          : "Sin Auditoría de Sostenibilidad"
      );
    }

    if (filters.reportingFrameworks && filters.reportingFrameworks.length > 0) {
      summary.push(
        `${filters.reportingFrameworks.length} framework(s) de reporting`
      );
    }

    // === NUEVOS FILTROS ESG ===

    // Filtros de puntuación ESG general
    if (
      filters.minOverallESGScore !== undefined ||
      filters.maxOverallESGScore !== undefined
    ) {
      const esgScoreRange = [];
      if (filters.minOverallESGScore !== undefined)
        esgScoreRange.push(`≥${filters.minOverallESGScore}`);
      if (filters.maxOverallESGScore !== undefined)
        esgScoreRange.push(`≤${filters.maxOverallESGScore}`);
      summary.push(`Score ESG: ${esgScoreRange.join(" - ")}`);
    }

    // Filtros Environmental
    if (filters.maxEmissionsToWater !== undefined) {
      summary.push(`Emisiones Agua ≤${filters.maxEmissionsToWater} tons`);
    }

    if (filters.maxHazardousWasteRatio !== undefined) {
      summary.push(`Residuos Peligrosos ≤${filters.maxHazardousWasteRatio}%`);
    }

    if (filters.minProportionRecycledMaterials !== undefined) {
      summary.push(
        `Materiales Reciclados ≥${filters.minProportionRecycledMaterials}%`
      );
    }

    // Filtros Social
    if (filters.maxWorkRelatedAccidents !== undefined) {
      summary.push(`Accidentes ≤${filters.maxWorkRelatedAccidents}`);
    }

    if (filters.maxGenderPayGap !== undefined) {
      summary.push(`Brecha Salarial ≤${filters.maxGenderPayGap}%`);
    }

    if (filters.minWomenInExecutiveLevel !== undefined) {
      summary.push(`Mujeres Ejecutivas ≥${filters.minWomenInExecutiveLevel}%`);
    }

    // Filtros Governance
    if (filters.hasCollectiveBargainingAgreements !== undefined) {
      summary.push(
        filters.hasCollectiveBargainingAgreements
          ? "Con Convenios Colectivos"
          : "Sin Convenios Colectivos"
      );
    }

    if (filters.hasWhistleblowerProtection !== undefined) {
      summary.push(
        filters.hasWhistleblowerProtection
          ? "Con Protección Denunciantes"
          : "Sin Protección Denunciantes"
      );
    }

    return summary;
  }, [filters]);

  return {
    filters,
    updateFilters,
    clearFilters,
    resetFilters,
    hasActiveFilters: hasActiveFilters(),
    getFilterSummary,
  };
};
