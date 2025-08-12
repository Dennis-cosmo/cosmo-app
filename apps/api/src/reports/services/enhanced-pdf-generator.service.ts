import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalysisResult } from "@cosmo/database";

const PDFDocument = require("pdfkit");

export interface EnhancedReportData {
  companyName: string;
  reportDate: Date;
  periodStart: Date;
  periodEnd: Date;
  analysisData: SustainabilityAnalysisResult;
  activitiesData?: any[]; // Datos detallados de actividades
  metadata?: {
    totalGHGEmissions?: number;
    scope1Emissions?: number;
    scope2Emissions?: number;
    scope3Emissions?: number;
    carbonFootprint?: number;
    ghgIntensity?: number;
    fossilFuelSector?: boolean;
    waterConsumption?: number;
    energyConsumption?: number;
    benchmarkData?: {
      sectorAverage?: number;
      industryBest?: number;
    };
  };
}

@Injectable()
export class EnhancedPdfGeneratorService {
  private readonly logger = new Logger(EnhancedPdfGeneratorService.name);

  // Paleta de colores profesional para entidades financieras
  private readonly colors = {
    primary: "#1E40AF",     // Azul corporativo
    secondary: "#3E9D0A",   // Verde COSMO
    accent: "#C6FF00",      // Verde lima
    dark: "#1F2937",        // Gris oscuro
    medium: "#6B7280",      // Gris medio
    light: "#F3F4F6",       // Gris claro
    white: "#FFFFFF",       // Blanco
    success: "#10B981",     // Verde éxito
    warning: "#F59E0B",     // Amarillo advertencia
    danger: "#EF4444",      // Rojo peligro
    info: "#3B82F6",        // Azul información
    background: "#FAFAFA",  // Fondo suave
  };

  /**
   * Genera un PDF del reporte de sostenibilidad profesional para entidades financieras
   */
  async generateEnhancedSustainabilityReport(reportData: EnhancedReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 60, bottom: 60, left: 50, right: 50 },
          info: {
            Title: `EU Taxonomy Compliance Report - ${reportData.companyName}`,
            Author: "COSMO Sustainability Platform",
            Subject: "EU Green Taxonomy & ESG Compliance Analysis",
            Keywords: "EU taxonomy, ESG, DNSH, sustainable finance, compliance",
            Creator: "COSMO ESG Analytics",
          },
        });

        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", (err: any) => reject(err));

        // Estructura del reporte profesional
        this.generateEnhancedCoverPage(doc, reportData);
        this.generateExecutiveSummary(doc, reportData);
        this.generateEUTaxonomyOverview(doc, reportData);
        this.generateKPIDashboard(doc, reportData);
        this.generateActivitiesAnalysis(doc, reportData);
        this.generateDNSHCompliance(doc, reportData);
        this.generateRecommendationsMatrix(doc, reportData);
        this.generateRiskAssessment(doc, reportData);
        this.generateAppendices(doc, reportData);

        doc.end();
      } catch (error: any) {
        this.logger.error(`Error generando PDF mejorado: ${error.message}`);
        reject(error);
      }
    });
  }

  /**
   * Página de portada profesional
   */
  private generateEnhancedCoverPage(doc: any, reportData: EnhancedReportData) {
    const pageWidth = 595;
    const pageHeight = 842;

    // Header corporativo
    this.drawCorporateHeader(doc);
    
    // Título principal
    doc.fontSize(32)
       .fillColor(this.colors.primary)
       .text("EU TAXONOMY COMPLIANCE", 50, 180, { align: "center" });
    
    doc.fontSize(24)
       .fillColor(this.colors.dark)
       .text("SUSTAINABILITY REPORT", 50, 220, { align: "center" });

    // Información de la empresa
    const companyBoxY = 300;
    this.drawRoundedRect(doc, 50, companyBoxY, pageWidth - 100, 120, this.colors.light);
    
    doc.fontSize(20)
       .fillColor(this.colors.dark)
       .text(reportData.companyName, 70, companyBoxY + 20);
    
    doc.fontSize(14)
       .fillColor(this.colors.medium)
       .text(`Analysis Period: ${this.formatDate(reportData.periodStart)} - ${this.formatDate(reportData.periodEnd)}`, 
             70, companyBoxY + 50);
    
    doc.text(`Report Generated: ${this.formatDate(reportData.reportDate)}`, 70, companyBoxY + 75);

    // Score principal destacado
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    const scoreColor = overallScore >= 70 ? this.colors.success : 
                      overallScore >= 50 ? this.colors.warning : this.colors.danger;

    this.drawRoundedRect(doc, 200, 460, 195, 100, scoreColor);
    doc.fontSize(48)
       .fillColor(this.colors.white)
       .text(`${overallScore.toFixed(1)}%`, 220, 485);
    doc.fontSize(16)
       .text("EU Taxonomy Alignment", 220, 530);

    // Disclaimer legal
    doc.fontSize(10)
       .fillColor(this.colors.medium)
       .text("This report has been prepared in accordance with EU Taxonomy Regulation (2020/852) and Commission Delegated Regulation (2021/2139). The analysis is based on financial and operational data provided and should not be considered as financial advice.", 
             50, pageHeight - 120, { width: pageWidth - 100, align: "justify" });

    doc.addPage();
  }

  /**
   * Resumen ejecutivo con métricas clave
   */
  private generateExecutiveSummary(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "EXECUTIVE SUMMARY", this.colors.primary);
    
    let currentY = 120;

    // Párrafo introductorio
    const introText = `This comprehensive sustainability report presents the EU Taxonomy compliance analysis for ${reportData.companyName}. The assessment covers the period from ${this.formatDate(reportData.periodStart)} to ${this.formatDate(reportData.periodEnd)}, analyzing ${reportData.analysisData.totalExpensesAnalyzed || 0} transactions across ${reportData.analysisData.activitiesAnalysis?.length || 0} economic activities.`;
    
    doc.fontSize(12)
       .fillColor(this.colors.dark)
       .text(introText, 50, currentY, { width: 495, align: "justify" });

    currentY += 80;

    // Grid de métricas clave
    const keyMetrics = this.getEnhancedKeyMetrics(reportData);
    this.drawMetricsGrid(doc, keyMetrics, currentY);

    currentY += 200;

    // Findings principales
    this.drawSubsectionHeader(doc, "KEY FINDINGS", currentY);
    currentY += 30;

    const findings = this.generateKeyFindings(reportData);
    findings.forEach((finding, index) => {
      this.drawFinding(doc, 50, currentY, 495, finding, index + 1);
      currentY += 40;
    });

    doc.addPage();
  }

  /**
   * Vista general de EU Taxonomy con tablas detalladas
   */
  private generateEUTaxonomyOverview(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "EU TAXONOMY COMPLIANCE OVERVIEW", this.colors.secondary);
    
    let currentY = 120;

    // Introducción a EU Taxonomy
    const taxonomyText = "The EU Taxonomy is a classification system establishing a list of environmentally sustainable economic activities. This analysis evaluates alignment across the three categories: Taxonomy-aligned, Taxonomy-eligible, and Non-eligible activities.";
    
    doc.fontSize(12)
       .fillColor(this.colors.dark)
       .text(taxonomyText, 50, currentY, { width: 495, align: "justify" });

    currentY += 60;

    // Tabla de clasificación EU Taxonomy
    this.drawTaxonomyClassificationTable(doc, reportData, currentY);
    currentY += 180;

    // Environmental objectives breakdown
    this.drawSubsectionHeader(doc, "ENVIRONMENTAL OBJECTIVES CONTRIBUTION", currentY);
    currentY += 30;

    this.drawEnvironmentalObjectivesChart(doc, reportData, currentY);

    doc.addPage();
  }

  /**
   * Dashboard de KPIs con visualizaciones
   */
  private generateKPIDashboard(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "KEY PERFORMANCE INDICATORS", this.colors.info);
    
    let currentY = 120;

    // KPIs principales en formato dashboard
    const kpis = this.calculateComprehensiveKPIs(reportData);
    
    // Primera fila de KPIs
    this.drawKPIRow(doc, [
      { label: "Taxonomy Alignment", value: `${kpis.taxonomyAlignment}%`, trend: kpis.alignmentTrend },
      { label: "DNSH Compliance", value: `${kpis.dnshCompliance}%`, trend: kpis.dnshTrend },
      { label: "Green Revenue", value: `€${kpis.greenRevenue.toLocaleString()}`, trend: kpis.revenueTrend }
    ], currentY);

    currentY += 80;

    // Segunda fila de KPIs
    this.drawKPIRow(doc, [
      { label: "OpEx Alignment", value: `${kpis.opexAlignment}%`, trend: kpis.opexTrend },
      { label: "CapEx Alignment", value: `${kpis.capexAlignment}%`, trend: kpis.capexTrend },
      { label: "Turnover Alignment", value: `${kpis.turnoverAlignment}%`, trend: kpis.turnoverTrend }
    ], currentY);

    currentY += 100;

    // Tabla detallada de KPIs por actividad
    this.drawKPITable(doc, reportData, currentY);

    doc.addPage();
  }

  /**
   * Análisis detallado por actividades económicas
   */
  private generateActivitiesAnalysis(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "ECONOMIC ACTIVITIES ANALYSIS", this.colors.secondary);
    
    let currentY = 120;

    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    if (activities.length === 0) {
      doc.fontSize(12)
         .fillColor(this.colors.medium)
         .text("No economic activities data available for detailed analysis.", 50, currentY);
      doc.addPage();
      return;
    }

    // Tabla resumen de actividades
    this.drawActivitiesSummaryTable(doc, activities, currentY);
    currentY += Math.min(activities.length * 25 + 60, 300);

    // Si hay espacio, agregar detalles de actividades principales
    if (currentY < 600) {
      this.drawTopActivitiesDetails(doc, activities.slice(0, 3), currentY);
    }

    doc.addPage();

    // Página adicional con todas las actividades si hay muchas
    if (activities.length > 10) {
      this.drawAllActivitiesBreakdown(doc, activities);
      doc.addPage();
    }
  }

  /**
   * Análisis de cumplimiento DNSH (Do Not Significantly Harm)
   */
  private generateDNSHCompliance(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "DNSH COMPLIANCE ANALYSIS", this.colors.warning);
    
    let currentY = 120;

    // Introducción DNSH
    const dnshText = "Do No Significant Harm (DNSH) criteria ensure that Taxonomy-aligned activities do not significantly harm any of the six environmental objectives. This analysis evaluates compliance across all criteria.";
    
    doc.fontSize(12)
       .fillColor(this.colors.dark)
       .text(dnshText, 50, currentY, { width: 495, align: "justify" });

    currentY += 60;

    // Tabla de cumplimiento DNSH
    this.drawDNSHComplianceTable(doc, reportData, currentY);
    currentY += 200;

    // Gráfico de radar DNSH
    this.drawDNSHRadarChart(doc, reportData, currentY);

    doc.addPage();
  }

  /**
   * Matriz de recomendaciones organizadas por prioridad
   */
  private generateRecommendationsMatrix(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "STRATEGIC RECOMMENDATIONS", this.colors.success);
    
    let currentY = 120;

    const recommendations = this.organizeRecommendations(reportData);

    // Recomendaciones de alta prioridad
    this.drawSubsectionHeader(doc, "HIGH PRIORITY ACTIONS", currentY);
    currentY += 30;

    recommendations.high.forEach((rec, index) => {
      this.drawPrioritizedRecommendation(doc, rec, "HIGH", currentY, index + 1);
      currentY += 50;
    });

    // Recomendaciones de media prioridad
    if (currentY > 600) {
      doc.addPage();
      currentY = 80;
    }

    this.drawSubsectionHeader(doc, "MEDIUM PRIORITY INITIATIVES", currentY);
    currentY += 30;

    recommendations.medium.forEach((rec, index) => {
      this.drawPrioritizedRecommendation(doc, rec, "MEDIUM", currentY, index + 1);
      currentY += 45;
    });

    doc.addPage();
  }

  /**
   * Evaluación de riesgos y oportunidades
   */
  private generateRiskAssessment(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "RISK & OPPORTUNITY ASSESSMENT", this.colors.danger);
    
    let currentY = 120;

    const riskAssessment = this.calculateRiskAssessment(reportData);

    // Matriz de riesgos
    this.drawRiskMatrix(doc, riskAssessment.risks, currentY);
    currentY += 200;

    // Oportunidades identificadas
    this.drawSubsectionHeader(doc, "IDENTIFIED OPPORTUNITIES", currentY);
    currentY += 30;

    riskAssessment.opportunities.forEach((opportunity, index) => {
      this.drawOpportunity(doc, opportunity, currentY, index + 1);
      currentY += 40;
    });

    doc.addPage();
  }

  /**
   * Apéndices con información técnica
   */
  private generateAppendices(doc: any, reportData: EnhancedReportData) {
    this.drawSectionHeader(doc, "APPENDICES", this.colors.medium);
    
    let currentY = 120;

    // Apéndice A: Metodología
    this.drawSubsectionHeader(doc, "APPENDIX A: METHODOLOGY", currentY);
    currentY += 30;

    const methodologyText = "This analysis follows the EU Taxonomy Regulation (2020/852) and associated delegated acts. Classification is based on the technical screening criteria for each environmental objective, DNSH assessment, and minimum social safeguards compliance.";
    
    doc.fontSize(11)
       .fillColor(this.colors.dark)
       .text(methodologyText, 50, currentY, { width: 495, align: "justify" });

    currentY += 80;

    // Apéndice B: Definiciones
    this.drawSubsectionHeader(doc, "APPENDIX B: KEY DEFINITIONS", currentY);
    currentY += 30;

    const definitions = this.getKeyDefinitions();
    definitions.forEach((def) => {
      doc.fontSize(11)
         .fillColor(this.colors.dark)
         .text(`${def.term}: `, 50, currentY, { continued: true })
         .fontSize(10)
         .fillColor(this.colors.medium)
         .text(def.definition, { width: 495 });
      currentY += 25;
    });
  }

  // ===============================================
  // MÉTODOS AUXILIARES PARA DIBUJO Y CÁLCULOS
  // ===============================================

  /**
   * Dibuja el header corporativo
   */
  private drawCorporateHeader(doc: any) {
    const headerHeight = 60;
    
    // Fondo del header
    doc.rect(0, 0, 595, headerHeight)
       .fillColor(this.colors.primary)
       .fill();

    // Logo COSMO (texto por ahora)
    doc.fontSize(20)
       .fillColor(this.colors.white)
       .text("COSMO", 50, 20);

    // Subtítulo
    doc.fontSize(10)
       .text("ESG Analytics & EU Taxonomy Compliance", 50, 45);

    // Fecha en la esquina derecha
    doc.fontSize(10)
       .text(this.formatDate(new Date()), 450, 45);
  }

  /**
   * Dibuja header de sección
   */
  private drawSectionHeader(doc: any, title: string, color: string) {
    doc.fontSize(18)
       .fillColor(color)
       .text(title, 50, 80);
    
    // Línea decorativa
    doc.moveTo(50, 105)
       .lineTo(545, 105)
       .strokeColor(color)
       .lineWidth(2)
       .stroke();
  }

  /**
   * Dibuja subsección
   */
  private drawSubsectionHeader(doc: any, title: string, y: number) {
    doc.fontSize(14)
       .fillColor(this.colors.primary)
       .text(title, 50, y);
  }

  /**
   * Dibuja rectángulo con bordes redondeados
   */
  private drawRoundedRect(doc: any, x: number, y: number, width: number, height: number, fillColor: string) {
    doc.roundedRect(x, y, width, height, 5)
       .fillColor(fillColor)
       .fill();
  }

  /**
   * Calcula métricas clave mejoradas
   */
  private getEnhancedKeyMetrics(reportData: EnhancedReportData) {
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    const totalAmount = reportData.analysisData.totalAmountAnalyzed || 0;
    const activities = reportData.analysisData.activitiesAnalysis || [];

    return [
      {
        label: "Overall Taxonomy Alignment",
        value: `${overallScore.toFixed(1)}%`,
        description: "Percentage of economic activities aligned with EU Taxonomy",
        color: this.getScoreColor(overallScore)
      },
      {
        label: "Total Amount Analyzed",
        value: `€${totalAmount.toLocaleString('es-ES')}`,
        description: "Total financial amount subject to analysis",
        color: this.colors.primary
      },
      {
        label: "Activities Analyzed",
        value: activities.length.toString(),
        description: "Number of economic activities evaluated",
        color: this.colors.info
      },
      {
        label: "Taxonomy-Eligible Activities",
        value: `${this.calculateEligibleActivities(activities)}`,
        description: "Activities covered by EU Taxonomy regulation",
        color: this.colors.secondary
      }
    ];
  }

  /**
   * Genera findings clave
   */
  private generateKeyFindings(reportData: EnhancedReportData): string[] {
    const findings = [];
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    
    if (overallScore >= 70) {
      findings.push("Strong EU Taxonomy alignment indicates robust sustainable finance positioning");
    } else if (overallScore >= 50) {
      findings.push("Moderate taxonomy alignment with clear opportunities for improvement");
    } else {
      findings.push("Limited taxonomy alignment requires strategic sustainability initiatives");
    }

    findings.push("DNSH compliance assessment identifies key risk mitigation areas");
    findings.push("Activity-based analysis reveals sector-specific optimization opportunities");

    return findings;
  }

  /**
   * Dibuja grid de métricas
   */
  private drawMetricsGrid(doc: any, metrics: any[], startY: number) {
    const cols = 2;
    const rows = Math.ceil(metrics.length / cols);
    const boxWidth = 240;
    const boxHeight = 80;
    const spacing = 15;

    metrics.forEach((metric, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const x = 50 + col * (boxWidth + spacing);
      const y = startY + row * (boxHeight + spacing);

      // Fondo del metric box
      this.drawRoundedRect(doc, x, y, boxWidth, boxHeight, this.colors.light);

      // Valor principal
      doc.fontSize(24)
         .fillColor(metric.color)
         .text(metric.value, x + 15, y + 15);

      // Label
      doc.fontSize(12)
         .fillColor(this.colors.dark)
         .text(metric.label, x + 15, y + 45);

      // Descripción si existe
      if (metric.description) {
        doc.fontSize(9)
           .fillColor(this.colors.medium)
           .text(metric.description, x + 15, y + 60, { width: boxWidth - 30 });
      }
    });
  }

  /**
   * Calcula KPIs comprensivos
   */
  private calculateComprehensiveKPIs(reportData: EnhancedReportData) {
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const totalOpEx = activities.reduce((sum, act) => sum + (act.opex || 0), 0);
    const totalCapEx = activities.reduce((sum, act) => sum + (act.capex || 0), 0);
    const totalTurnover = activities.reduce((sum, act) => sum + (act.turnover || 0), 0);

    return {
      taxonomyAlignment: this.calculateOverallSustainability(reportData.analysisData),
      dnshCompliance: this.calculateDNSHCompliance(activities),
      greenRevenue: this.calculateGreenRevenue(activities),
      opexAlignment: totalOpEx > 0 ? this.calculateAlignedOpEx(activities) / totalOpEx * 100 : 0,
      capexAlignment: totalCapEx > 0 ? this.calculateAlignedCapEx(activities) / totalCapEx * 100 : 0,
      turnoverAlignment: totalTurnover > 0 ? this.calculateAlignedTurnover(activities) / totalTurnover * 100 : 0,
      alignmentTrend: "stable", // Esto vendría de análisis histórico
      dnshTrend: "improving",
      revenueTrend: "increasing",
      opexTrend: "stable",
      capexTrend: "improving",
      turnoverTrend: "stable"
    };
  }

  /**
   * Organiza recomendaciones por prioridad
   */
  private organizeRecommendations(reportData: EnhancedReportData) {
    const allRecommendations = this.getAllRecommendations(reportData);
    
    return {
      high: allRecommendations.filter(rec => rec.priority === 'HIGH').slice(0, 3),
      medium: allRecommendations.filter(rec => rec.priority === 'MEDIUM').slice(0, 4),
      low: allRecommendations.filter(rec => rec.priority === 'LOW').slice(0, 3)
    };
  }

  /**
   * Dibuja tabla de clasificación EU Taxonomy
   */
  private drawTaxonomyClassificationTable(doc: any, reportData: EnhancedReportData, y: number) {
    const headers = ["Classification", "OpEx (€)", "CapEx (€)", "Turnover (€)", "Percentage"];
    const data = this.getTaxonomyClassificationData(reportData);

    this.drawTable(doc, headers, data, 50, y, 495);
  }

  /**
   * Obtiene datos de clasificación taxonomy
   */
  private getTaxonomyClassificationData(reportData: EnhancedReportData) {
    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    return [
      [
        "Taxonomy-Aligned",
        `€${this.calculateAlignedOpEx(activities).toLocaleString()}`,
        `€${this.calculateAlignedCapEx(activities).toLocaleString()}`,
        `€${this.calculateAlignedTurnover(activities).toLocaleString()}`,
        `${this.calculateOverallSustainability(reportData.analysisData).toFixed(1)}%`
      ],
      [
        "Taxonomy-Eligible",
        `€${this.calculateEligibleOpEx(activities).toLocaleString()}`,
        `€${this.calculateEligibleCapEx(activities).toLocaleString()}`,
        `€${this.calculateEligibleTurnover(activities).toLocaleString()}`,
        `${this.calculateEligiblePercentage(activities).toFixed(1)}%`
      ],
      [
        "Non-Eligible",
        `€${this.calculateNonEligibleOpEx(activities).toLocaleString()}`,
        `€${this.calculateNonEligibleCapEx(activities).toLocaleString()}`,
        `€${this.calculateNonEligibleTurnover(activities).toLocaleString()}`,
        `${this.calculateNonEligiblePercentage(activities).toFixed(1)}%`
      ]
    ];
  }

  /**
   * Dibuja tabla genérica
   */
  private drawTable(doc: any, headers: string[], data: string[][], x: number, y: number, width: number) {
    const rowHeight = 25;
    const colWidth = width / headers.length;

    // Headers
    headers.forEach((header, index) => {
      doc.rect(x + index * colWidth, y, colWidth, rowHeight)
         .fillColor(this.colors.primary)
         .fill();
      
      doc.fontSize(10)
         .fillColor(this.colors.white)
         .text(header, x + index * colWidth + 5, y + 8, { width: colWidth - 10 });
    });

    // Data rows
    data.forEach((row, rowIndex) => {
      const rowY = y + (rowIndex + 1) * rowHeight;
      
      row.forEach((cell, colIndex) => {
        const fillColor = rowIndex % 2 === 0 ? this.colors.white : this.colors.light;
        
        doc.rect(x + colIndex * colWidth, rowY, colWidth, rowHeight)
           .fillColor(fillColor)
           .fill();
        
        doc.fontSize(9)
           .fillColor(this.colors.dark)
           .text(cell, x + colIndex * colWidth + 5, rowY + 8, { width: colWidth - 10 });
      });
    });

    // Bordes
    doc.rect(x, y, width, rowHeight * (data.length + 1))
       .strokeColor(this.colors.medium)
       .stroke();
  }

  // ===============================================
  // MÉTODOS DE CÁLCULO Y UTILIDADES
  // ===============================================

  private calculateOverallSustainability(analysisData: any): number {
    return analysisData.overallSustainabilityScore || 0;
  }

  private getScoreColor(score: number): string {
    if (score >= 70) return this.colors.success;
    if (score >= 50) return this.colors.warning;
    return this.colors.danger;
  }

  private calculateEligibleActivities(activities: any[]): string {
    const eligible = activities.filter(act => this.isEligibleActivity(act)).length;
    return `${eligible} of ${activities.length}`;
  }

  private isEligibleActivity(activity: any): boolean {
    // Lógica para determinar si una actividad es elegible
    return activity.sustainablePercentage > 0;
  }

  private calculateDNSHCompliance(activities: any[]): number {
    if (!activities.length) return 0;
    
    const totalCompliance = activities.reduce((sum, act) => {
      const dnsh = act.dnshIndicators || {};
      const avgCompliance = Object.values(dnsh).reduce((s: number, v: any) => s + (v || 0), 0) / 6;
      return sum + avgCompliance;
    }, 0);

    return totalCompliance / activities.length;
  }

  private calculateGreenRevenue(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.sustainableTotal || 0), 0);
  }

  private calculateAlignedOpEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyAligned?.opex || 0), 0);
  }

  private calculateAlignedCapEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyAligned?.capex || 0), 0);
  }

  private calculateAlignedTurnover(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyAligned?.turnover || 0), 0);
  }

  private calculateEligibleOpEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyEligible?.opex || 0), 0);
  }

  private calculateEligibleCapEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyEligible?.capex || 0), 0);
  }

  private calculateEligibleTurnover(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.taxonomyEligible?.turnover || 0), 0);
  }

  private calculateNonEligibleOpEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.nonEligible?.opex || 0), 0);
  }

  private calculateNonEligibleCapEx(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.nonEligible?.capex || 0), 0);
  }

  private calculateNonEligibleTurnover(activities: any[]): number {
    return activities.reduce((sum, act) => sum + (act.nonEligible?.turnover || 0), 0);
  }

  private calculateEligiblePercentage(activities: any[]): number {
    const totalEligible = this.calculateEligibleOpEx(activities) + this.calculateEligibleCapEx(activities);
    const totalAmount = activities.reduce((sum, act) => sum + (act.opex || 0) + (act.capex || 0), 0);
    return totalAmount > 0 ? (totalEligible / totalAmount) * 100 : 0;
  }

  private calculateNonEligiblePercentage(activities: any[]): number {
    const totalNonEligible = this.calculateNonEligibleOpEx(activities) + this.calculateNonEligibleCapEx(activities);
    const totalAmount = activities.reduce((sum, act) => sum + (act.opex || 0) + (act.capex || 0), 0);
    return totalAmount > 0 ? (totalNonEligible / totalAmount) * 100 : 0;
  }

  private getAllRecommendations(reportData: EnhancedReportData): Array<{
    text: string;
    priority: string;
    category: string;
    impact: string;
  }> {
    // Combinar recomendaciones de diferentes fuentes y priorizarlas
    const recommendations: Array<{
      text: string;
      priority: string;
      category: string;
      impact: string;
    }> = [];
    const activities = reportData.analysisData.activitiesAnalysis || [];

    activities.forEach(activity => {
      if (activity.recommendations) {
        activity.recommendations.forEach((rec: string) => {
          recommendations.push({
            text: rec,
            priority: this.determinePriority(rec, activity),
            category: 'Activity-Specific',
            impact: 'Medium'
          });
        });
      }
    });

    return recommendations;
  }

  private determinePriority(recommendation: string, activity: any): string {
    // Lógica para determinar prioridad basada en contenido y métricas de actividad
    if (activity.sustainablePercentage < 30) return 'HIGH';
    if (activity.sustainablePercentage < 70) return 'MEDIUM';
    return 'LOW';
  }

  private calculateRiskAssessment(reportData: EnhancedReportData) {
    return {
      risks: [
        { name: "Regulatory Compliance Risk", level: "Medium", impact: "High" },
        { name: "Transition Risk", level: "Low", impact: "Medium" },
        { name: "Physical Climate Risk", level: "Low", impact: "Low" }
      ],
      opportunities: [
        { name: "Green Finance Access", description: "Enhanced access to sustainable finance instruments", impact: "High" },
        { name: "Operational Efficiency", description: "Cost savings through sustainable practices", impact: "Medium" },
        { name: "Market Positioning", description: "Competitive advantage in ESG-focused markets", impact: "High" }
      ]
    };
  }

  private getKeyDefinitions() {
    return [
      {
        term: "Taxonomy-Aligned",
        definition: "Economic activities that meet the technical screening criteria, DNSH requirements, and minimum social safeguards."
      },
      {
        term: "Taxonomy-Eligible",
        definition: "Economic activities covered by the EU Taxonomy but not meeting all alignment criteria."
      },
      {
        term: "DNSH",
        definition: "Do No Significant Harm - ensuring activities don't significantly harm any environmental objective."
      }
    ];
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES');
  }

  // ===============================================
  // MÉTODOS DE DIBUJO ESPECÍFICOS IMPLEMENTADOS
  // ===============================================

  /**
   * Dibuja una fila de KPIs horizontales
   */
  private drawKPIRow(doc: any, kpis: any[], y: number) {
    const cardWidth = 160;
    const cardHeight = 70;
    const spacing = 10;
    const startX = 50;

    kpis.forEach((kpi, index) => {
      const x = startX + index * (cardWidth + spacing);
      
      // Card background
      this.drawRoundedRect(doc, x, y, cardWidth, cardHeight, this.colors.white);
      
      // Border
      doc.rect(x, y, cardWidth, cardHeight)
         .strokeColor(this.colors.light)
         .stroke();

      // Trend indicator (colored bar on left)
      const trendColor = kpi.trend === 'improving' ? this.colors.success : 
                        kpi.trend === 'stable' ? this.colors.warning : this.colors.danger;
      doc.rect(x, y, 4, cardHeight)
         .fillColor(trendColor)
         .fill();

      // Value
      doc.fontSize(18)
         .fillColor(this.colors.dark)
         .text(kpi.value, x + 15, y + 15, { width: cardWidth - 20, align: 'center' });

      // Label
      doc.fontSize(10)
         .fillColor(this.colors.medium)
         .text(kpi.label, x + 15, y + 45, { width: cardWidth - 20, align: 'center' });
    });
  }

  /**
   * Dibuja tabla completa de KPIs por actividad
   */
  private drawKPITable(doc: any, reportData: EnhancedReportData, y: number) {
    const activities = reportData.analysisData.activitiesAnalysis || [];
    if (activities.length === 0) return;

    const headers = ['Activity', 'OpEx (€)', 'CapEx (€)', 'Turnover (€)', 'Alignment %', 'DNSH Score'];
    const tableData: string[][] = [];

    // Preparar datos de la tabla
    activities.slice(0, 8).forEach((activity: any) => {
      const opex = this.getSafeNumber(activity.opex || activity.taxonomyAligned?.opex);
      const capex = this.getSafeNumber(activity.capex || activity.taxonomyAligned?.capex);
      const turnover = this.getSafeNumber(activity.turnover || activity.taxonomyAligned?.turnover);
      const alignment = this.getSafeNumber(activity.sustainablePercentage);
      const dnshScore = this.calculateActivityDNSHScore(activity);

      tableData.push([
        (activity.activityName || 'Unnamed Activity').substring(0, 25) + '...',
        `€${(opex / 1000).toFixed(0)}K`,
        `€${(capex / 1000).toFixed(0)}K`,
        `€${(turnover / 1000).toFixed(0)}K`,
        `${alignment.toFixed(1)}%`,
        `${dnshScore.toFixed(1)}/100`
      ]);
    });

    this.drawAdvancedTable(doc, headers, tableData, 50, y, 495, {
      headerColor: this.colors.primary,
      alternateRows: true,
      fontSize: 9
    });
  }

  /**
   * Dibuja tabla resumen de actividades económicas
   */
  private drawActivitiesSummaryTable(doc: any, activities: any[], y: number) {
    const headers = ['Rank', 'Economic Activity', 'Sector', 'Total Amount (€)', 'Taxonomy Status', 'Sustainability %'];
    const tableData: string[][] = [];

    // Ordenar actividades por importe total
    const sortedActivities = activities
      .sort((a, b) => {
        const totalA = this.getSafeNumber(a.opex) + this.getSafeNumber(a.capex) + this.getSafeNumber(a.turnover);
        const totalB = this.getSafeNumber(b.opex) + this.getSafeNumber(b.capex) + this.getSafeNumber(b.turnover);
        return totalB - totalA;
      })
      .slice(0, 10);

    sortedActivities.forEach((activity, index) => {
      const totalAmount = this.getSafeNumber(activity.opex) + this.getSafeNumber(activity.capex) + this.getSafeNumber(activity.turnover);
      const sustainability = this.getSafeNumber(activity.sustainablePercentage);
      const taxonomyStatus = this.determineTaxonomyStatus(activity);

      tableData.push([
        (index + 1).toString(),
        (activity.activityName || 'Unnamed').substring(0, 30),
        (activity.sectorName || 'N/A').substring(0, 20),
        `€${totalAmount.toLocaleString()}`,
        taxonomyStatus,
        `${sustainability.toFixed(1)}%`
      ]);
    });

    this.drawAdvancedTable(doc, headers, tableData, 50, y, 495, {
      headerColor: this.colors.secondary,
      alternateRows: true,
      fontSize: 8
    });
  }

  /**
   * Dibuja detalles de las principales actividades
   */
  private drawTopActivitiesDetails(doc: any, activities: any[], y: number) {
    let currentY = y;

    activities.forEach((activity, index) => {
      // Activity header
      doc.fontSize(12)
         .fillColor(this.colors.primary)
         .text(`${index + 1}. ${activity.activityName || 'Unnamed Activity'}`, 50, currentY);
      
      currentY += 25;

      // Metrics in two columns
      const leftCol = 70;
      const rightCol = 320;
      
      // Left column - Financial metrics
      doc.fontSize(10)
         .fillColor(this.colors.dark)
         .text('Financial Metrics:', leftCol, currentY);
      currentY += 15;
      
      doc.fontSize(9)
         .fillColor(this.colors.medium)
         .text(`OpEx: €${this.getSafeNumber(activity.opex).toLocaleString()}`, leftCol, currentY);
      currentY += 12;
      
      doc.text(`CapEx: €${this.getSafeNumber(activity.capex).toLocaleString()}`, leftCol, currentY);
      currentY += 12;
      
      doc.text(`Turnover: €${this.getSafeNumber(activity.turnover).toLocaleString()}`, leftCol, currentY);
      currentY -= 39;

      // Right column - Taxonomy metrics
      doc.fontSize(10)
         .fillColor(this.colors.dark)
         .text('EU Taxonomy:', rightCol, currentY);
      currentY += 15;
      
      doc.fontSize(9)
         .fillColor(this.colors.medium)
         .text(`Aligned: €${this.getSafeNumber(activity.taxonomyAligned?.opex + activity.taxonomyAligned?.capex).toLocaleString()}`, rightCol, currentY);
      currentY += 12;
      
      doc.text(`Eligible: €${this.getSafeNumber(activity.taxonomyEligible?.opex + activity.taxonomyEligible?.capex).toLocaleString()}`, rightCol, currentY);
      currentY += 12;
      
      doc.text(`Sustainability: ${this.getSafeNumber(activity.sustainablePercentage).toFixed(1)}%`, rightCol, currentY);
      currentY += 25;
      
      // Separator line
      doc.moveTo(50, currentY)
         .lineTo(545, currentY)
         .strokeColor(this.colors.light)
         .stroke();
      currentY += 15;
    });
  }

  /**
   * Dibuja breakdown completo de todas las actividades
   */
  private drawAllActivitiesBreakdown(doc: any, activities: any[]) {
    this.drawSectionHeader(doc, 'COMPLETE ACTIVITIES BREAKDOWN', this.colors.secondary);
    
    let currentY = 120;
    const pageHeight = 700;
    
    activities.forEach((activity, index) => {
      if (currentY > pageHeight) {
        doc.addPage();
        this.drawSectionHeader(doc, 'ACTIVITIES BREAKDOWN (continued)', this.colors.secondary);
        currentY = 120;
      }

      // Activity box
      this.drawRoundedRect(doc, 50, currentY, 495, 60, this.colors.background);
      
      // Activity name and rank
      doc.fontSize(11)
         .fillColor(this.colors.primary)
         .text(`${index + 1}. ${activity.activityName || 'Unnamed Activity'}`, 60, currentY + 10);
      
      // Financial summary
      const totalAmount = this.getSafeNumber(activity.opex) + this.getSafeNumber(activity.capex);
      const sustainability = this.getSafeNumber(activity.sustainablePercentage);
      
      doc.fontSize(9)
         .fillColor(this.colors.medium)
         .text(`Total: €${totalAmount.toLocaleString()} | Sustainability: ${sustainability.toFixed(1)}%`, 60, currentY + 30);
      
      // DNSH indicators (simplified)
      const dnshScore = this.calculateActivityDNSHScore(activity);
      doc.text(`DNSH Score: ${dnshScore.toFixed(1)}/100`, 60, currentY + 45);
      
      // Sustainability indicator
      const indicatorColor = sustainability >= 70 ? this.colors.success : 
                            sustainability >= 50 ? this.colors.warning : this.colors.danger;
      
      doc.circle(520, currentY + 30, 15)
         .fillColor(indicatorColor)
         .fill();
      
      doc.fontSize(10)
         .fillColor(this.colors.white)
         .text(`${sustainability.toFixed(0)}%`, 510, currentY + 25);
      
      currentY += 75;
    });
  }

  /**
   * Dibuja tabla de cumplimiento DNSH
   */
  private drawDNSHComplianceTable(doc: any, reportData: EnhancedReportData, y: number) {
    const objectives = [
      { code: 'CC-M', name: 'Climate Change Mitigation', key: 'climateChangeMitigation' },
      { code: 'CC-A', name: 'Climate Change Adaptation', key: 'climateChangeAdaptation' },
      { code: 'CE', name: 'Circular Economy', key: 'circularEconomy' },
      { code: 'WTR', name: 'Water Resources', key: 'water' },
      { code: 'POL', name: 'Pollution Prevention', key: 'pollution' },
      { code: 'BIO', name: 'Biodiversity', key: 'biodiversity' }
    ];

    const headers = ['Environmental Objective', 'Code', 'Compliance %', 'Status', 'Risk Level'];
    const tableData: string[][] = [];

    const activities = reportData.analysisData.activitiesAnalysis || [];
    const avgCompliance = this.calculateAverageDNSHCompliance(activities);

    objectives.forEach(obj => {
      const compliance = avgCompliance[obj.key] || 0;
      const status = compliance >= 80 ? 'Compliant' : compliance >= 60 ? 'Partial' : 'Non-Compliant';
      const risk = compliance >= 80 ? 'Low' : compliance >= 60 ? 'Medium' : 'High';

      tableData.push([
        obj.name,
        obj.code,
        `${compliance.toFixed(1)}%`,
        status,
        risk
      ]);
    });

    this.drawAdvancedTable(doc, headers, tableData, 50, y, 495, {
      headerColor: this.colors.warning,
      alternateRows: true,
      fontSize: 9,
      statusColumn: 3 // Column index for status-based coloring
    });
  }

  /**
   * Dibuja gráfico radar DNSH (simplificado como tabla de scores)
   */
  private drawDNSHRadarChart(doc: any, reportData: EnhancedReportData, y: number) {
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const avgCompliance = this.calculateAverageDNSHCompliance(activities);
    
    // Title
    doc.fontSize(12)
       .fillColor(this.colors.dark)
       .text('DNSH Compliance Overview', 50, y);
    
    let currentY = y + 30;
    const objectives = [
      { name: 'Climate Change Mitigation', key: 'climateChangeMitigation' },
      { name: 'Climate Change Adaptation', key: 'climateChangeAdaptation' },
      { name: 'Circular Economy', key: 'circularEconomy' },
      { name: 'Water Resources', key: 'water' },
      { name: 'Pollution Prevention', key: 'pollution' },
      { name: 'Biodiversity', key: 'biodiversity' }
    ];

    objectives.forEach(obj => {
      const compliance = avgCompliance[obj.key] || 0;
      const barWidth = (compliance / 100) * 300;
      const barColor = compliance >= 80 ? this.colors.success : 
                      compliance >= 60 ? this.colors.warning : this.colors.danger;

      // Objective name
      doc.fontSize(10)
         .fillColor(this.colors.dark)
         .text(obj.name, 50, currentY);

      // Progress bar background
      doc.rect(250, currentY, 300, 15)
         .fillColor(this.colors.light)
         .fill();

      // Progress bar fill
      doc.rect(250, currentY, barWidth, 15)
         .fillColor(barColor)
         .fill();

      // Score text
      doc.fontSize(9)
         .fillColor(this.colors.white)
         .text(`${compliance.toFixed(1)}%`, 255 + barWidth - 30, currentY + 3);

      currentY += 25;
    });
  }

  /**
   * Dibuja gráfico de objetivos ambientales
   */
  private drawEnvironmentalObjectivesChart(doc: any, reportData: EnhancedReportData, y: number) {
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const contributions = this.calculateEnvironmentalContributions(activities);
    
    let currentY = y;
    const chartWidth = 400;
    const chartHeight = 150;
    
    // Chart background
    doc.rect(50, currentY, chartWidth, chartHeight)
       .fillColor(this.colors.background)
       .fill();
    
    // Draw bars for each environmental objective
    const objectiveNames = Object.keys(contributions);
    const barWidth = chartWidth / objectiveNames.length;
    
    objectiveNames.forEach((objective, index) => {
      const contribution = contributions[objective];
      const barHeight = (contribution / 100) * (chartHeight - 40);
      const x = 50 + index * barWidth;
      const barY = currentY + chartHeight - barHeight - 20;
      
      // Bar
      doc.rect(x + 10, barY, barWidth - 20, barHeight)
         .fillColor(this.colors.secondary)
         .fill();
      
      // Value on top
      doc.fontSize(8)
         .fillColor(this.colors.dark)
         .text(`${contribution.toFixed(1)}%`, x + barWidth/2 - 15, barY - 15);
      
      // Label (rotated)
      doc.fontSize(7)
         .fillColor(this.colors.medium)
         .text(objective.substring(0, 10), x + 5, currentY + chartHeight - 10, {
           width: barWidth - 10,
           align: 'center'
         });
    });
  }

  /**
   * Dibuja un finding con número y texto
   */
  private drawFinding(doc: any, x: number, y: number, width: number, text: string, number: number) {
    // Number circle
    doc.circle(x + 15, y + 15, 12)
       .fillColor(this.colors.info)
       .fill();
    
    doc.fontSize(10)
       .fillColor(this.colors.white)
       .text(number.toString(), x + 11, y + 11);
    
    // Finding text
    doc.fontSize(11)
       .fillColor(this.colors.dark)
       .text(text, x + 40, y + 5, { width: width - 50, align: 'justify' });
  }

  /**
   * Dibuja recomendación priorizada con formato profesional
   */
  private drawPrioritizedRecommendation(doc: any, rec: any, priority: string, y: number, number: number) {
    const priorityColors: Record<string, string> = {
      'HIGH': this.colors.danger,
      'MEDIUM': this.colors.warning,
      'LOW': this.colors.info
    };
    
    const color = priorityColors[priority] || this.colors.medium;
    
    // Priority badge
    this.drawRoundedRect(doc, 50, y, 60, 20, color);
    doc.fontSize(8)
       .fillColor(this.colors.white)
       .text(priority, 55, y + 6);
    
    // Recommendation number
    doc.circle(130, y + 10, 10)
       .fillColor(this.colors.primary)
       .fill();
    
    doc.fontSize(8)
       .fillColor(this.colors.white)
       .text(number.toString(), 126, y + 6);
    
    // Recommendation text
    doc.fontSize(10)
       .fillColor(this.colors.dark)
       .text(rec.text || rec, 150, y + 2, { width: 395, align: 'left' });
    
    // Category and impact (if available)
    if (rec.category || rec.impact) {
      doc.fontSize(8)
         .fillColor(this.colors.medium)
         .text(`${rec.category || 'General'} | Impact: ${rec.impact || 'Medium'}`, 150, y + 25);
    }
  }

  /**
   * Dibuja matriz de riesgos
   */
  private drawRiskMatrix(doc: any, risks: any[], y: number) {
    const headers = ['Risk Category', 'Level', 'Impact', 'Mitigation Priority', 'Actions Required'];
    const tableData: string[][] = [];
    
    risks.forEach(risk => {
      const priority = this.calculateRiskPriority(risk.level, risk.impact);
      const actions = this.getRiskMitigationActions(risk.name);
      
      tableData.push([
        risk.name,
        risk.level,
        risk.impact,
        priority,
        actions
      ]);
    });
    
    this.drawAdvancedTable(doc, headers, tableData, 50, y, 495, {
      headerColor: this.colors.danger,
      alternateRows: true,
      fontSize: 9
    });
  }

  /**
   * Dibuja oportunidad identificada
   */
  private drawOpportunity(doc: any, opportunity: any, y: number, number: number) {
    // Impact indicator
    const impactColor = opportunity.impact === 'High' ? this.colors.success : 
                       opportunity.impact === 'Medium' ? this.colors.warning : this.colors.info;
    
    doc.circle(60, y + 15, 8)
       .fillColor(impactColor)
       .fill();
    
    // Opportunity number
    doc.fontSize(12)
       .fillColor(this.colors.primary)
       .text(`${number}.`, 50, y + 10);
    
    // Opportunity name
    doc.fontSize(11)
       .fillColor(this.colors.dark)
       .text(opportunity.name, 80, y + 5);
    
    // Description
    doc.fontSize(10)
       .fillColor(this.colors.medium)
       .text(opportunity.description, 80, y + 20, { width: 450 });
  }

  // ===============================================
  // MÉTODOS AUXILIARES ADICIONALES
  // ===============================================

  /**
   * Dibuja tabla avanzada con opciones de formato
   */
  private drawAdvancedTable(doc: any, headers: string[], data: string[][], x: number, y: number, width: number, options: {
    headerColor?: string;
    alternateRows?: boolean;
    fontSize?: number;
    statusColumn?: number;
  } = {}) {
    const rowHeight = 25;
    const colWidth = width / headers.length;
    const fontSize = options.fontSize || 10;
    const headerColor = options.headerColor || this.colors.primary;

    // Headers
    headers.forEach((header, index) => {
      doc.rect(x + index * colWidth, y, colWidth, rowHeight)
         .fillColor(headerColor)
         .fill();
      
      doc.fontSize(fontSize)
         .fillColor(this.colors.white)
         .text(header, x + index * colWidth + 5, y + 8, { width: colWidth - 10, align: 'center' });
    });

    // Data rows
    data.forEach((row, rowIndex) => {
      const rowY = y + (rowIndex + 1) * rowHeight;
      
      row.forEach((cell, colIndex) => {
        let fillColor = this.colors.white;
        
        if (options.alternateRows && rowIndex % 2 === 1) {
          fillColor = this.colors.light;
        }
        
        // Special coloring for status columns
        if (options.statusColumn === colIndex) {
          if (cell.includes('Compliant') || cell.includes('Low')) {
            fillColor = '#E8F5E8';
          } else if (cell.includes('Partial') || cell.includes('Medium')) {
            fillColor = '#FFF3CD';
          } else if (cell.includes('Non-Compliant') || cell.includes('High')) {
            fillColor = '#F8D7DA';
          }
        }
        
        doc.rect(x + colIndex * colWidth, rowY, colWidth, rowHeight)
           .fillColor(fillColor)
           .fill();
        
        doc.fontSize(fontSize - 1)
           .fillColor(this.colors.dark)
           .text(cell, x + colIndex * colWidth + 5, rowY + 8, { width: colWidth - 10, align: 'center' });
      });
    });

    // Borders
    doc.rect(x, y, width, rowHeight * (data.length + 1))
       .strokeColor(this.colors.medium)
       .stroke();
  }

  /**
   * Calcula el score DNSH promedio de una actividad
   */
  private calculateActivityDNSHScore(activity: any): number {
    const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};
    const values = Object.values(dnsh).filter((v: any) => typeof v === 'number' && !isNaN(v));
    
    if (values.length === 0) return 0;
    
    return values.reduce((sum: number, val: any) => sum + val, 0) / values.length;
  }

  /**
   * Determina el estado de taxonomía de una actividad
   */
  private determineTaxonomyStatus(activity: any): string {
    const alignedAmount = (activity.taxonomyAligned?.opex || 0) + 
                         (activity.taxonomyAligned?.capex || 0) + 
                         (activity.taxonomyAligned?.turnover || 0);
    
    const eligibleAmount = (activity.taxonomyEligible?.opex || 0) + 
                          (activity.taxonomyEligible?.capex || 0) + 
                          (activity.taxonomyEligible?.turnover || 0);
    
    const totalAmount = alignedAmount + eligibleAmount + 
                       ((activity.nonEligible?.opex || 0) + 
                        (activity.nonEligible?.capex || 0) + 
                        (activity.nonEligible?.turnover || 0));
    
    if (totalAmount === 0) return 'N/A';
    
    const alignmentRatio = alignedAmount / totalAmount;
    const eligibilityRatio = (alignedAmount + eligibleAmount) / totalAmount;
    
    if (alignmentRatio > 0.7) return 'Aligned';
    if (eligibilityRatio > 0.5) return 'Eligible';
    return 'Non-Eligible';
  }

  /**
   * Calcula el promedio de cumplimiento DNSH
   */
  private calculateAverageDNSHCompliance(activities: any[]): any {
    if (!activities.length) {
      return {
        climateChangeMitigation: 0,
        climateChangeAdaptation: 0,
        circularEconomy: 0,
        water: 0,
        pollution: 0,
        biodiversity: 0
      };
    }

    const totals = {
      climateChangeMitigation: 0,
      climateChangeAdaptation: 0,
      circularEconomy: 0,
      water: 0,
      pollution: 0,
      biodiversity: 0
    };

    activities.forEach(activity => {
      const dnsh = activity.dnshCompliance || activity.dnshIndicators || {};
      (Object.keys(totals) as Array<keyof typeof totals>).forEach(key => {
        totals[key] += this.getSafeNumber(dnsh[key]);
      });
    });

    (Object.keys(totals) as Array<keyof typeof totals>).forEach(key => {
      totals[key] = totals[key] / activities.length;
    });

    return totals;
  }

  /**
   * Calcula contribuciones a objetivos ambientales
   */
  private calculateEnvironmentalContributions(activities: any[]): any {
    const contributions = {
      'Mitigation': 0,
      'Adaptation': 0,
      'Water': 0,
      'Circular': 0,
      'Pollution': 0,
      'Biodiversity': 0
    };

    if (!activities.length) return contributions;

    activities.forEach(activity => {
      const dnsh = activity.dnshCompliance || activity.dnshIndicators || {};
      contributions['Mitigation'] += this.getSafeNumber(dnsh.climateChangeMitigation || 0);
      contributions['Adaptation'] += this.getSafeNumber(dnsh.climateChangeAdaptation || 0);
      contributions['Water'] += this.getSafeNumber(dnsh.water || 0);
      contributions['Circular'] += this.getSafeNumber(dnsh.circularEconomy || 0);
      contributions['Pollution'] += this.getSafeNumber(dnsh.pollution || 0);
      contributions['Biodiversity'] += this.getSafeNumber(dnsh.biodiversity || 0);
    });

    // Promediar
    (Object.keys(contributions) as Array<keyof typeof contributions>).forEach(key => {
      contributions[key] = contributions[key] / activities.length;
    });

    return contributions;
  }

  /**
   * Calcula la prioridad de riesgo
   */
  private calculateRiskPriority(level: string, impact: string): string {
    const levelScore = level === 'High' ? 3 : level === 'Medium' ? 2 : 1;
    const impactScore = impact === 'High' ? 3 : impact === 'Medium' ? 2 : 1;
    const total = levelScore + impactScore;
    
    if (total >= 5) return 'Critical';
    if (total >= 4) return 'High';
    if (total >= 3) return 'Medium';
    return 'Low';
  }

  /**
   * Obtiene acciones de mitigación de riesgo
   */
  private getRiskMitigationActions(riskName: string): string {
    const actions: Record<string, string> = {
      'Regulatory Compliance Risk': 'Monitor regulatory changes, update policies',
      'Transition Risk': 'Develop adaptation strategy, invest in green tech',
      'Physical Climate Risk': 'Assess infrastructure resilience, insurance review'
    };
    
    return actions[riskName] || 'Assess and develop mitigation plan';
  }

  /**
   * Obtiene número seguro (evita NaN) - override del método existente
   */
  private getSafeNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }
}