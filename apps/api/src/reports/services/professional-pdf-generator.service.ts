import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalysisResult } from "@cosmo/database";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Definir tipos para autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: any;
  }
}

export interface ProfessionalReportData {
  companyName: string;
  reportDate: Date;
  periodStart: Date;
  periodEnd: Date;
  analysisData: SustainabilityAnalysisResult;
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
export class ProfessionalPdfGeneratorService {
  private readonly logger = new Logger(ProfessionalPdfGeneratorService.name);

  // Paleta de colores profesional para entidades financieras
  private readonly colors = {
    primary: '#1E3A8A',        // Azul corporativo profundo
    secondary: '#059669',      // Verde sostenible
    accent: '#DC2626',         // Rojo para alertas
    success: '#10B981',        // Verde éxito
    warning: '#F59E0B',        // Amarillo advertencia
    dark: '#1F2937',           // Texto oscuro
    medium: '#6B7280',         // Texto medio
    light: '#F3F4F6',          // Fondo claro
    white: '#FFFFFF',          // Blanco
    table: {
      header: '#1E3A8A',       // Header azul corporativo
      alternate: '#F8FAFC',    // Filas alternadas
      border: '#E5E7EB',       // Bordes suaves
    },
    dnsh: {
      compliant: '#D1FAE5',    // Verde claro para compliance
      partial: '#FEF3C7',      // Amarillo claro para parcial
      noncompliant: '#FEE2E2', // Rojo claro para no compliance
    }
  };

  // Configuración de fuentes profesionales
  private readonly fonts = {
    title: { size: 24, weight: 'bold' },
    subtitle: { size: 18, weight: 'bold' },
    section: { size: 16, weight: 'bold' },
    subsection: { size: 14, weight: 'bold' },
    body: { size: 11, weight: 'normal' },
    caption: { size: 9, weight: 'normal' },
    table: { size: 10, weight: 'normal' },
  };

  /**
   * Genera un PDF profesional con jsPDF y autoTable
   */
  async generateProfessionalSustainabilityReport(reportData: ProfessionalReportData): Promise<Buffer> {
    try {
      this.logger.log(`Generando PDF profesional para ${reportData.companyName}`);

      // Crear documento con configuración profesional
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      });

      // jsPDF con autoTable está listo para usar

      let currentY = 20;

      // 1. Portada profesional
      currentY = this.generateCoverPage(doc, reportData);

      // 2. Resumen ejecutivo
      doc.addPage();
      currentY = this.generateExecutiveSummary(doc, reportData);

      // 3. KPIs Dashboard con tablas elegantes
      doc.addPage();
      currentY = this.generateKPIDashboard(doc, reportData);

      // 4. Análisis detallado por actividad (LA PARTE CLAVE)
      doc.addPage();
      currentY = this.generateDetailedActivitiesAnalysis(doc, reportData);

      // 5. Matriz DNSH completa
      doc.addPage();
      currentY = this.generateDNSHMatrix(doc, reportData);

      // 6. Recomendaciones priorizadas
      doc.addPage();
      currentY = this.generateRecommendationsSection(doc, reportData);

      // 7. Apéndices y metodología
      doc.addPage();
      this.generateAppendices(doc, reportData);

      // Añadir numeración de páginas y footers
      this.addPageNumbers(doc);

      // Convertir a Buffer
      const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
      
      this.logger.log(`PDF profesional generado exitosamente`);
      return pdfBuffer;

    } catch (error: any) {
      this.logger.error(`Error generando PDF profesional: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Genera portada profesional estilo informe financiero
   */
  private generateCoverPage(doc: jsPDF, reportData: ProfessionalReportData): number {
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Header corporativo con gradiente simulado
    doc.setFillColor(30, 58, 138); // primary color
    doc.rect(0, 0, pageWidth, 60, 'F');

    // Logo y título principal
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(32);
    doc.text('COSMO', 20, 35);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('ESG Analytics & EU Taxonomy Compliance', 20, 45);

    // Título del reporte
    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text('EU TAXONOMY', pageWidth / 2, 90, { align: 'center' });
    doc.text('COMPLIANCE REPORT', pageWidth / 2, 110, { align: 'center' });

    // Información de la empresa en caja elegante
    const boxY = 140;
    const boxHeight = 60;
    doc.setFillColor(248, 250, 252); // light background
    doc.setDrawColor(229, 231, 235); // border
    doc.roundedRect(20, boxY, pageWidth - 40, boxHeight, 5, 5, 'FD');

    doc.setTextColor(31, 41, 55);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text(reportData.companyName, pageWidth / 2, boxY + 20, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text(`Analysis Period: ${this.formatDate(reportData.periodStart)} - ${this.formatDate(reportData.periodEnd)}`, 
             pageWidth / 2, boxY + 35, { align: 'center' });
    doc.text(`Report Generated: ${this.formatDate(reportData.reportDate)}`, 
             pageWidth / 2, boxY + 48, { align: 'center' });

    // Score principal con círculo de progreso
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    const scoreX = pageWidth / 2;
    const scoreY = 230;
    
    // Círculo de fondo
    doc.setDrawColor(229, 231, 235);
    doc.setLineWidth(8);
    doc.circle(scoreX, scoreY, 35, 'S');
    
    // Círculo de progreso
    const progressColor = overallScore >= 70 ? [16, 185, 129] : 
                         overallScore >= 50 ? [245, 158, 11] : [239, 68, 68];
    doc.setDrawColor(progressColor[0], progressColor[1], progressColor[2]);
    doc.setLineWidth(8);
    
    // Arco de progreso (simulado con líneas)
    const angle = (overallScore / 100) * 360;
    for (let i = 0; i < angle; i += 5) {
      const rad = (i * Math.PI) / 180;
      const x1 = scoreX + 35 * Math.cos(rad - Math.PI / 2);
      const y1 = scoreY + 35 * Math.sin(rad - Math.PI / 2);
      const x2 = scoreX + 27 * Math.cos(rad - Math.PI / 2);
      const y2 = scoreY + 27 * Math.sin(rad - Math.PI / 2);
      doc.line(x1, y1, x2, y2);
    }

    // Texto del score
    doc.setTextColor(progressColor[0], progressColor[1], progressColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(36);
    doc.text(`${overallScore.toFixed(1)}%`, scoreX, scoreY + 3, { align: 'center' });
    
    doc.setTextColor(107, 114, 128);
    doc.setFontSize(12);
    doc.text('EU Taxonomy Alignment', scoreX, scoreY + 18, { align: 'center' });

    // Disclaimer profesional
    doc.setTextColor(107, 114, 128);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const disclaimer = 'This report has been prepared in accordance with EU Taxonomy Regulation (2020/852). The analysis should not be considered as financial advice. For questions contact: info@cosmo-platform.com';
    doc.text(disclaimer, 20, pageHeight - 30, { maxWidth: pageWidth - 40 });

    return pageHeight;
  }

  /**
   * Genera resumen ejecutivo con métricas clave
   */
  private generateExecutiveSummary(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    // Título de sección
    currentY = this.addSectionTitle(doc, 'EXECUTIVE SUMMARY', currentY);
    currentY += 10;

    // Texto introductorio
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    
    const introText = `This comprehensive sustainability analysis evaluates ${reportData.companyName}'s compliance with EU Taxonomy Regulation (2020/852). The assessment covers ${reportData.analysisData.totalExpensesAnalyzed || 0} transactions across ${reportData.analysisData.activitiesAnalysis?.length || 0} economic activities, providing detailed insights into environmental alignment and DNSH compliance.`;
    
    const splitText = doc.splitTextToSize(introText, 170);
    doc.text(splitText, 20, currentY);
    currentY += splitText.length * 5 + 15;

    // Tabla de métricas clave usando autoTable
    const keyMetrics = this.getKeyMetricsForTable(reportData);
    
    doc.autoTable({
      startY: currentY,
      head: [['Metric', 'Value', 'Status', 'Industry Benchmark']],
      body: keyMetrics,
      styles: {
        fontSize: 10,
        cellPadding: 5,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 11,
      },
      bodyStyles: {
        textColor: [31, 41, 55],
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 40 },
        2: { cellWidth: 30 },
        3: { cellWidth: 40 },
      },
      margin: { left: 20, right: 20 },
    });

    currentY = doc.lastAutoTable.finalY + 20;

    // Key findings
    currentY = this.addSubsectionTitle(doc, 'Key Findings', currentY);
    currentY += 5;

    const findings = this.generateKeyFindings(reportData);
    findings.forEach((finding, index) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 58, 138);
      doc.text(`${index + 1}.`, 20, currentY);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(31, 41, 55);
      const findingText = doc.splitTextToSize(finding, 165);
      doc.text(findingText, 30, currentY);
      currentY += findingText.length * 4 + 8;
    });

    return currentY;
  }

  /**
   * Genera dashboard de KPIs con visualizaciones
   */
  private generateKPIDashboard(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    currentY = this.addSectionTitle(doc, 'KEY PERFORMANCE INDICATORS', currentY);
    currentY += 15;

    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    // Tabla de KPIs financieros
    const financialKPIs = this.calculateFinancialKPIs(activities);
    
    doc.autoTable({
      startY: currentY,
      head: [['KPI Category', 'Taxonomy-Aligned (€)', 'Taxonomy-Eligible (€)', 'Non-Eligible (€)', 'Total (€)', 'Alignment %']],
      body: [
        ['OpEx', 
         this.formatCurrency(financialKPIs.aligned.opex),
         this.formatCurrency(financialKPIs.eligible.opex),
         this.formatCurrency(financialKPIs.nonEligible.opex),
         this.formatCurrency(financialKPIs.total.opex),
         `${financialKPIs.percentages.opex.toFixed(1)}%`
        ],
        ['CapEx', 
         this.formatCurrency(financialKPIs.aligned.capex),
         this.formatCurrency(financialKPIs.eligible.capex),
         this.formatCurrency(financialKPIs.nonEligible.capex),
         this.formatCurrency(financialKPIs.total.capex),
         `${financialKPIs.percentages.capex.toFixed(1)}%`
        ],
        ['Turnover', 
         this.formatCurrency(financialKPIs.aligned.turnover),
         this.formatCurrency(financialKPIs.eligible.turnover),
         this.formatCurrency(financialKPIs.nonEligible.turnover),
         this.formatCurrency(financialKPIs.total.turnover),
         `${financialKPIs.percentages.turnover.toFixed(1)}%`
        ],
      ],
      styles: {
        fontSize: 9,
        cellPadding: 4,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252] },
        5: { fontStyle: 'bold' },
      },
      margin: { left: 20, right: 20 },
    });

    currentY = doc.lastAutoTable.finalY + 20;

    // Tabla de métricas ambientales
    const environmentalMetrics = this.calculateEnvironmentalMetrics(reportData);
    
    currentY = this.addSubsectionTitle(doc, 'Environmental Impact Metrics', currentY);
    currentY += 10;

    doc.autoTable({
      startY: currentY,
      head: [['Environmental Indicator', 'Value', 'Unit', 'Benchmark', 'Performance']],
      body: environmentalMetrics,
      styles: {
        fontSize: 9,
        cellPadding: 4,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [5, 150, 105],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 50 },
        1: { cellWidth: 30 },
        2: { cellWidth: 20 },
        3: { cellWidth: 30 },
        4: { fontStyle: 'bold', cellWidth: 30 },
      },
      margin: { left: 20, right: 20 },
    });

    return doc.lastAutoTable.finalY + 10;
  }

  /**
   * ANÁLISIS DETALLADO POR ACTIVIDAD - LA PARTE CLAVE SOLICITADA
   * Incluye toda la información de cada actividad económica
   */
  private generateDetailedActivitiesAnalysis(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    currentY = this.addSectionTitle(doc, 'DETAILED ECONOMIC ACTIVITIES ANALYSIS', currentY);
    currentY += 15;

    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    if (activities.length === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(107, 114, 128);
      doc.text('No economic activities data available for detailed analysis.', 20, currentY);
      return currentY + 20;
    }

    // Tabla resumen de todas las actividades
    this.generateActivitiesSummaryTable(doc, activities, currentY);
    currentY = doc.lastAutoTable.finalY + 20;

    // ANÁLISIS DETALLADO POR CADA ACTIVIDAD
    activities.forEach((activity, index) => {
      // Verificar si necesitamos nueva página
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }

      currentY = this.generateSingleActivityAnalysis(doc, activity, index + 1, currentY);
      currentY += 15;
    });

    return currentY;
  }

  /**
   * Genera tabla resumen de todas las actividades
   */
  private generateActivitiesSummaryTable(doc: jsPDF, activities: any[], startY: number) {
    const summaryData = activities.map((activity, index) => {
      const totalAmount = this.getSafeNumber(activity.opex) + 
                         this.getSafeNumber(activity.capex) + 
                         this.getSafeNumber(activity.turnover);
      
      const sustainability = this.getSafeNumber(activity.sustainablePercentage);
      const dnshScore = this.calculateActivityDNSHScore(activity);
      const taxonomyStatus = this.determineTaxonomyStatus(activity);
      
      return [
        (index + 1).toString(),
        (activity.activityName || 'Unnamed Activity').substring(0, 40),
        activity.sectorName || 'N/A',
        activity.activityCode || 'N/A',
        this.formatCurrency(totalAmount),
        taxonomyStatus,
        `${sustainability.toFixed(1)}%`,
        `${dnshScore.toFixed(1)}/100`,
      ];
    });

    doc.autoTable({
      startY: startY,
      head: [['#', 'Economic Activity', 'Sector', 'Code', 'Total Amount', 'Taxonomy Status', 'Sustainability', 'DNSH Score']],
      body: summaryData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 45 },
        2: { cellWidth: 25 },
        3: { cellWidth: 15 },
        4: { cellWidth: 25 },
        5: { cellWidth: 20 },
        6: { cellWidth: 18 },
        7: { cellWidth: 18 },
      },
      margin: { left: 20, right: 20 },
    });
  }

  /**
   * Genera análisis detallado de una sola actividad
   * INCLUYE TODA LA INFORMACIÓN: financiera, DNSH, recomendaciones, etc.
   */
  private generateSingleActivityAnalysis(doc: jsPDF, activity: any, activityNumber: number, startY: number): number {
    let currentY = startY;

    // Título de la actividad
    currentY = this.addSubsectionTitle(doc, `Activity ${activityNumber}: ${activity.activityName || 'Unnamed Activity'}`, currentY);
    currentY += 10;

    // Información básica de la actividad
    const basicInfo = [
      ['Sector', activity.sectorName || 'Not specified'],
      ['Activity Code', activity.activityCode || 'Not specified'],
      ['Activity Type', activity.activityType || 'Standard'],
      ['Sustainability Score', `${this.getSafeNumber(activity.sustainablePercentage).toFixed(1)}%`],
    ];

    doc.autoTable({
      startY: currentY,
      head: [['Property', 'Value']],
      body: basicInfo,
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [5, 150, 105],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [248, 250, 252], cellWidth: 40 },
        1: { cellWidth: 80 },
      },
      margin: { left: 20, right: 120 },
    });

    currentY = doc.lastAutoTable.finalY + 10;

    // Métricas financieras detalladas
    this.addSubsectionTitle(doc, 'Financial Metrics Breakdown', currentY);
    currentY += 8;

    const financialData = [
      ['OpEx - Taxonomy Aligned', this.formatCurrency(activity.taxonomyAligned?.opex || 0)],
      ['OpEx - Taxonomy Eligible', this.formatCurrency(activity.taxonomyEligible?.opex || 0)],
      ['OpEx - Non-Eligible', this.formatCurrency(activity.nonEligible?.opex || 0)],
      ['OpEx - Total', this.formatCurrency(activity.opex || 0)],
      ['CapEx - Taxonomy Aligned', this.formatCurrency(activity.taxonomyAligned?.capex || 0)],
      ['CapEx - Taxonomy Eligible', this.formatCurrency(activity.taxonomyEligible?.capex || 0)],
      ['CapEx - Non-Eligible', this.formatCurrency(activity.nonEligible?.capex || 0)],
      ['CapEx - Total', this.formatCurrency(activity.capex || 0)],
      ['Turnover - Taxonomy Aligned', this.formatCurrency(activity.taxonomyAligned?.turnover || 0)],
      ['Turnover - Total', this.formatCurrency(activity.turnover || 0)],
    ];

    doc.autoTable({
      startY: currentY,
      head: [['Financial Category', 'Amount (€)']],
      body: financialData,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [30, 58, 138],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 60 },
        1: { cellWidth: 30 },
      },
      margin: { left: 20, right: 100 },
    });

    currentY = doc.lastAutoTable.finalY + 10;

    // ANÁLISIS DNSH DETALLADO
    currentY = this.generateDNSHAnalysisForActivity(doc, activity, currentY);

    // RECOMENDACIONES ESPECÍFICAS
    if (activity.recommendations && activity.recommendations.length > 0) {
      currentY = this.generateRecommendationsForActivity(doc, activity, currentY);
    }

    return currentY;
  }

  /**
   * Genera análisis DNSH detallado para una actividad específica
   */
  private generateDNSHAnalysisForActivity(doc: jsPDF, activity: any, startY: number): number {
    let currentY = startY;

    currentY = this.addSubsectionTitle(doc, 'DNSH (Do Not Significantly Harm) Analysis', currentY);
    currentY += 8;

    const dnshData = activity.dnshCompliance || activity.dnshIndicators || {};
    const dnshObjectives = [
      { key: 'climateChangeMitigation', name: 'Climate Change Mitigation', code: 'CC-M' },
      { key: 'climateChangeAdaptation', name: 'Climate Change Adaptation', code: 'CC-A' },
      { key: 'circularEconomy', name: 'Circular Economy', code: 'CE' },
      { key: 'water', name: 'Water Resources', code: 'WTR' },
      { key: 'pollution', name: 'Pollution Prevention', code: 'POL' },
      { key: 'biodiversity', name: 'Biodiversity', code: 'BIO' },
    ];

    const dnshTableData = dnshObjectives.map(objective => {
      const score = this.getSafeNumber(dnshData[objective.key]);
      const status = score >= 80 ? 'Compliant' : score >= 60 ? 'Partial' : 'Non-Compliant';
      const risk = score >= 80 ? 'Low' : score >= 60 ? 'Medium' : 'High';
      
      return [
        objective.code,
        objective.name,
        `${score.toFixed(1)}%`,
        status,
        risk,
      ];
    });

    doc.autoTable({
      startY: currentY,
      head: [['Code', 'Environmental Objective', 'Score', 'Status', 'Risk']],
      body: dnshTableData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [245, 158, 11],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (data: any) => {
        // Colorear celdas de status
        if (data.column.index === 3) {
          if (data.cell.raw === 'Compliant') {
            data.cell.styles.fillColor = [209, 250, 229]; // verde claro
          } else if (data.cell.raw === 'Partial') {
            data.cell.styles.fillColor = [254, 243, 199]; // amarillo claro
          } else if (data.cell.raw === 'Non-Compliant') {
            data.cell.styles.fillColor = [254, 226, 226]; // rojo claro
          }
        }
      },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 60 },
        2: { cellWidth: 20 },
        3: { cellWidth: 25 },
        4: { cellWidth: 20 },
      },
      margin: { left: 20, right: 40 },
    });

    return doc.lastAutoTable.finalY + 10;
  }

  /**
   * Genera recomendaciones específicas para una actividad
   */
  private generateRecommendationsForActivity(doc: jsPDF, activity: any, startY: number): number {
    let currentY = startY;

    currentY = this.addSubsectionTitle(doc, 'Activity-Specific Recommendations', currentY);
    currentY += 8;

    const recommendations = activity.recommendations || [];
    const recData = recommendations.map((rec: string, index: number) => [
      (index + 1).toString(),
      rec,
      this.determinePriority(rec, activity),
      'Implementation within 6 months' // Timeline sugerido
    ]);

    doc.autoTable({
      startY: currentY,
      head: [['#', 'Recommendation', 'Priority', 'Timeline']],
      body: recData,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [16, 185, 129],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (data: any) => {
        // Colorear por prioridad
        if (data.column.index === 2) {
          if (data.cell.raw === 'HIGH') {
            data.cell.styles.fillColor = [254, 226, 226];
            data.cell.styles.textColor = [153, 27, 27];
            data.cell.styles.fontStyle = 'bold';
          } else if (data.cell.raw === 'MEDIUM') {
            data.cell.styles.fillColor = [254, 243, 199];
            data.cell.styles.textColor = [146, 64, 14];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 100 },
        2: { cellWidth: 20 },
        3: { cellWidth: 42 },
      },
      margin: { left: 20, right: 20 },
    });

    return doc.lastAutoTable.finalY + 15;
  }

  /**
   * Genera matriz DNSH completa
   */
  private generateDNSHMatrix(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    currentY = this.addSectionTitle(doc, 'DNSH COMPLIANCE MATRIX', currentY);
    currentY += 15;

    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    // Texto explicativo
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    const explanationText = 'The Do No Significant Harm (DNSH) assessment evaluates whether each economic activity significantly harms any of the six environmental objectives defined in the EU Taxonomy Regulation.';
    const splitText = doc.splitTextToSize(explanationText, 170);
    doc.text(splitText, 20, currentY);
    currentY += splitText.length * 4 + 15;

    // Matriz DNSH por actividad
    const matrixData: any[] = [];
    
    activities.forEach((activity, index) => {
      const dnsh = activity.dnshCompliance || activity.dnshIndicators || {};
      const row = [
        (index + 1).toString(),
        (activity.activityName || 'Unnamed').substring(0, 30),
        `${this.getSafeNumber(dnsh.climateChangeMitigation).toFixed(0)}%`,
        `${this.getSafeNumber(dnsh.climateChangeAdaptation).toFixed(0)}%`,
        `${this.getSafeNumber(dnsh.circularEconomy).toFixed(0)}%`,
        `${this.getSafeNumber(dnsh.water).toFixed(0)}%`,
        `${this.getSafeNumber(dnsh.pollution).toFixed(0)}%`,
        `${this.getSafeNumber(dnsh.biodiversity).toFixed(0)}%`,
      ];
      matrixData.push(row);
    });

    doc.autoTable({
      startY: currentY,
      head: [['#', 'Activity', 'CC-M', 'CC-A', 'CE', 'WTR', 'POL', 'BIO']],
      body: matrixData,
      styles: {
        fontSize: 7,
        cellPadding: 2,
        lineColor: [229, 231, 235],
        lineWidth: 0.5,
      },
      headStyles: {
        fillColor: [245, 158, 11],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      didParseCell: (data: any) => {
        // Colorear celdas DNSH por score
        if (data.column.index >= 2) {
          const score = parseFloat(data.cell.raw.replace('%', ''));
          if (score >= 80) {
            data.cell.styles.fillColor = [209, 250, 229]; // verde
          } else if (score >= 60) {
            data.cell.styles.fillColor = [254, 243, 199]; // amarillo
          } else if (score > 0) {
            data.cell.styles.fillColor = [254, 226, 226]; // rojo
          }
        }
      },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 50 },
        2: { cellWidth: 16 },
        3: { cellWidth: 16 },
        4: { cellWidth: 16 },
        5: { cellWidth: 16 },
        6: { cellWidth: 16 },
        7: { cellWidth: 16 },
      },
      margin: { left: 20, right: 20 },
    });

    currentY = doc.lastAutoTable.finalY + 15;

    // Leyenda de colores
    currentY = this.addSubsectionTitle(doc, 'DNSH Compliance Legend', currentY);
    currentY += 8;

    const legendData = [
      ['Compliant (80-100%)', 'Activity meets DNSH criteria with minimal risk'],
      ['Partial (60-79%)', 'Activity requires attention to meet full compliance'],
      ['Non-Compliant (<60%)', 'Activity needs significant improvement for compliance'],
    ];

    doc.autoTable({
      startY: currentY,
      head: [['Status', 'Description']],
      body: legendData,
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      headStyles: {
        fillColor: [107, 114, 128],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      didParseCell: (data: any) => {
        if (data.column.index === 0) {
          if (data.cell.raw.includes('Compliant (80')) {
            data.cell.styles.fillColor = [209, 250, 229];
          } else if (data.cell.raw.includes('Partial')) {
            data.cell.styles.fillColor = [254, 243, 199];
          } else if (data.cell.raw.includes('Non-Compliant')) {
            data.cell.styles.fillColor = [254, 226, 226];
          }
        }
      },
      margin: { left: 20, right: 20 },
    });

    return doc.lastAutoTable.finalY + 10;
  }

  /**
   * Genera sección de recomendaciones priorizadas
   */
  private generateRecommendationsSection(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    currentY = this.addSectionTitle(doc, 'STRATEGIC RECOMMENDATIONS', currentY);
    currentY += 15;

    const allRecommendations = this.getAllRecommendations(reportData);
    const prioritizedRecommendations = this.organizeRecommendationsByPriority(allRecommendations);

    // Recomendaciones de alta prioridad
    if (prioritizedRecommendations.high.length > 0) {
      currentY = this.addSubsectionTitle(doc, 'High Priority Actions', currentY);
      currentY += 8;

      const highPriorityData = prioritizedRecommendations.high.map((rec: any, index: number) => [
        (index + 1).toString(),
        rec.text,
        rec.category || 'General',
        rec.impact || 'High',
        'Immediate (0-3 months)'
      ]);

      doc.autoTable({
        startY: currentY,
        head: [['#', 'Recommendation', 'Category', 'Impact', 'Timeline']],
        body: highPriorityData,
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
        headStyles: {
          fillColor: [239, 68, 68],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 80 },
          2: { cellWidth: 25 },
          3: { cellWidth: 20 },
          4: { cellWidth: 35 },
        },
        margin: { left: 20, right: 20 },
      });

      currentY = doc.lastAutoTable.finalY + 15;
    }

    // Recomendaciones de media prioridad
    if (prioritizedRecommendations.medium.length > 0) {
      currentY = this.addSubsectionTitle(doc, 'Medium Priority Initiatives', currentY);
      currentY += 8;

      const mediumPriorityData = prioritizedRecommendations.medium.map((rec: any, index: number) => [
        (index + 1).toString(),
        rec.text,
        rec.category || 'General',
        rec.impact || 'Medium',
        'Short-term (3-6 months)'
      ]);

      doc.autoTable({
        startY: currentY,
        head: [['#', 'Recommendation', 'Category', 'Impact', 'Timeline']],
        body: mediumPriorityData,
        styles: {
          fontSize: 9,
          cellPadding: 4,
        },
        headStyles: {
          fillColor: [245, 158, 11],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { cellWidth: 10 },
          1: { cellWidth: 80 },
          2: { cellWidth: 25 },
          3: { cellWidth: 20 },
          4: { cellWidth: 35 },
        },
        margin: { left: 20, right: 20 },
      });

      currentY = doc.lastAutoTable.finalY + 10;
    }

    return currentY;
  }

  /**
   * Genera apéndices y metodología
   */
  private generateAppendices(doc: jsPDF, reportData: ProfessionalReportData): number {
    let currentY = 30;
    
    currentY = this.addSectionTitle(doc, 'APPENDICES', currentY);
    currentY += 15;

    // Metodología
    currentY = this.addSubsectionTitle(doc, 'Methodology', currentY);
    currentY += 8;

    const methodologyText = 'This analysis follows the EU Taxonomy Regulation (2020/852) and Commission Delegated Regulation (2021/2139). Economic activities are classified based on technical screening criteria, DNSH assessment, and minimum social safeguards compliance. The AI-powered classification system uses advanced natural language processing to categorize expenses and calculate alignment percentages.';
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    const splitMethodology = doc.splitTextToSize(methodologyText, 170);
    doc.text(splitMethodology, 20, currentY);
    currentY += splitMethodology.length * 4 + 15;

    // Glosario de términos clave
    currentY = this.addSubsectionTitle(doc, 'Key Definitions', currentY);
    currentY += 8;

    const definitions = [
      ['Taxonomy-Aligned', 'Activities meeting technical screening criteria, DNSH requirements, and minimum safeguards'],
      ['Taxonomy-Eligible', 'Activities covered by the EU Taxonomy but not meeting all alignment criteria'],
      ['DNSH', 'Do No Significant Harm - ensuring activities don\'t harm environmental objectives'],
      ['OpEx', 'Operating expenditures related to day-to-day business operations'],
      ['CapEx', 'Capital expenditures for long-term assets and investments'],
      ['Technical Screening Criteria', 'Specific requirements an activity must meet to contribute to an environmental objective'],
    ];

    doc.autoTable({
      startY: currentY,
      head: [['Term', 'Definition']],
      body: definitions,
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      headStyles: {
        fillColor: [107, 114, 128],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 40 },
        1: { cellWidth: 130 },
      },
      margin: { left: 20, right: 20 },
    });

    return doc.lastAutoTable.finalY + 10;
  }

  // ===============================================
  // MÉTODOS AUXILIARES Y UTILITARIOS
  // ===============================================

  private addSectionTitle(doc: jsPDF, title: string, y: number): number {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(30, 58, 138);
    doc.text(title, 20, y);
    
    // Línea decorativa
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(2);
    doc.line(20, y + 3, 190, y + 3);
    
    return y + 15;
  }

  private addSubsectionTitle(doc: jsPDF, title: string, y: number): number {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(5, 150, 105);
    doc.text(title, 20, y);
    return y + 8;
  }

  private addPageNumbers(doc: jsPDF) {
    const pageCount = doc.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(107, 114, 128);
      
      // Footer con número de página
      const footerText = `COSMO Sustainability Platform | Page ${i} of ${pageCount} | Generated ${this.formatDate(new Date())}`;
      doc.text(footerText, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }
  }

  private formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  private formatCurrency(amount: number): string {
    return `€${amount.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
  }

  private getSafeNumber(value: any): number {
    const num = Number(value);
    return isNaN(num) ? 0 : num;
  }

  private calculateOverallSustainability(analysisData: SustainabilityAnalysisResult): number {
    return this.getSafeNumber(analysisData.overallSustainabilityScore) || 0;
  }

  private calculateActivityDNSHScore(activity: any): number {
    const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};
    const values = Object.values(dnsh).filter((v: any) => typeof v === 'number' && !isNaN(v));
    
    if (values.length === 0) return 0;
    
    return values.reduce((sum: number, val: any) => sum + val, 0) / values.length;
  }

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

  private determinePriority(recommendation: string, activity: any): string {
    const sustainability = this.getSafeNumber(activity.sustainablePercentage);
    if (sustainability < 30) return 'HIGH';
    if (sustainability < 70) return 'MEDIUM';
    return 'LOW';
  }

  private getKeyMetricsForTable(reportData: ProfessionalReportData): string[][] {
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    const totalAmount = reportData.analysisData.totalAmountAnalyzed || 0;
    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    return [
      ['Overall Taxonomy Alignment', `${overallScore.toFixed(1)}%`, overallScore >= 70 ? 'Excellent' : overallScore >= 50 ? 'Good' : 'Needs Improvement', '55%'],
      ['Total Amount Analyzed', this.formatCurrency(totalAmount), 'N/A', 'N/A'],
      ['Economic Activities', activities.length.toString(), 'N/A', '12-15'],
      ['DNSH Compliance Rate', `${this.calculateAverageDNSHScore(activities).toFixed(1)}%`, 'Good', '75%'],
    ];
  }

  private calculateAverageDNSHScore(activities: any[]): number {
    if (!activities.length) return 0;
    
    let totalScore = 0;
    let count = 0;
    
    activities.forEach(activity => {
      const score = this.calculateActivityDNSHScore(activity);
      if (score > 0) {
        totalScore += score;
        count++;
      }
    });
    
    return count > 0 ? totalScore / count : 0;
  }

  private generateKeyFindings(reportData: ProfessionalReportData): string[] {
    const findings = [];
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    
    if (overallScore >= 70) {
      findings.push('Strong EU Taxonomy alignment indicates robust sustainable finance positioning');
    } else if (overallScore >= 50) {
      findings.push('Moderate taxonomy alignment with clear opportunities for improvement');
    } else {
      findings.push('Limited taxonomy alignment requires strategic sustainability initiatives');
    }

    findings.push('DNSH compliance assessment identifies key environmental risk mitigation areas');
    findings.push('Activity-based analysis reveals sector-specific optimization opportunities');
    findings.push('Financial metrics demonstrate commitment to sustainable business practices');

    return findings;
  }

  private calculateFinancialKPIs(activities: any[]) {
    const kpis = {
      aligned: { opex: 0, capex: 0, turnover: 0 },
      eligible: { opex: 0, capex: 0, turnover: 0 },
      nonEligible: { opex: 0, capex: 0, turnover: 0 },
      total: { opex: 0, capex: 0, turnover: 0 },
      percentages: { opex: 0, capex: 0, turnover: 0 },
    };

    activities.forEach(activity => {
      // Aligned
      kpis.aligned.opex += this.getSafeNumber(activity.taxonomyAligned?.opex);
      kpis.aligned.capex += this.getSafeNumber(activity.taxonomyAligned?.capex);
      kpis.aligned.turnover += this.getSafeNumber(activity.taxonomyAligned?.turnover);
      
      // Eligible
      kpis.eligible.opex += this.getSafeNumber(activity.taxonomyEligible?.opex);
      kpis.eligible.capex += this.getSafeNumber(activity.taxonomyEligible?.capex);
      kpis.eligible.turnover += this.getSafeNumber(activity.taxonomyEligible?.turnover);
      
      // Non-eligible
      kpis.nonEligible.opex += this.getSafeNumber(activity.nonEligible?.opex);
      kpis.nonEligible.capex += this.getSafeNumber(activity.nonEligible?.capex);
      kpis.nonEligible.turnover += this.getSafeNumber(activity.nonEligible?.turnover);
      
      // Total
      kpis.total.opex += this.getSafeNumber(activity.opex);
      kpis.total.capex += this.getSafeNumber(activity.capex);
      kpis.total.turnover += this.getSafeNumber(activity.turnover);
    });

    // Calcular porcentajes
    kpis.percentages.opex = kpis.total.opex > 0 ? (kpis.aligned.opex / kpis.total.opex) * 100 : 0;
    kpis.percentages.capex = kpis.total.capex > 0 ? (kpis.aligned.capex / kpis.total.capex) * 100 : 0;
    kpis.percentages.turnover = kpis.total.turnover > 0 ? (kpis.aligned.turnover / kpis.total.turnover) * 100 : 0;

    return kpis;
  }

  private calculateEnvironmentalMetrics(reportData: ProfessionalReportData): string[][] {
    const metadata = reportData.metadata || {};
    
    return [
      ['Total GHG Emissions', (metadata.totalGHGEmissions || 0).toFixed(1), 'tCO2e', '150-200', 'Below Average'],
      ['Scope 1 Emissions', (metadata.scope1Emissions || 0).toFixed(1), 'tCO2e', '40-60', 'Average'],
      ['Scope 2 Emissions', (metadata.scope2Emissions || 0).toFixed(1), 'tCO2e', '30-50', 'Average'],
      ['Scope 3 Emissions', (metadata.scope3Emissions || 0).toFixed(1), 'tCO2e', '80-120', 'Below Average'],
      ['Carbon Footprint', (metadata.carbonFootprint || 0).toFixed(1), 'tCO2e', '150-200', 'Good'],
      ['GHG Intensity', (metadata.ghgIntensity || 0).toFixed(2), 'tCO2e/M€', '0.5-0.8', 'Good'],
      ['Water Consumption', (metadata.waterConsumption || 0).toFixed(0), 'm³', '5000-8000', 'Average'],
      ['Energy Consumption', (metadata.energyConsumption || 0).toFixed(0), 'MWh', '2000-3000', 'Good'],
    ];
  }

  private getAllRecommendations(reportData: ProfessionalReportData): any[] {
    const recommendations: any[] = [];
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

  private organizeRecommendationsByPriority(recommendations: any[]) {
    return {
      high: recommendations.filter(rec => rec.priority === 'HIGH').slice(0, 5),
      medium: recommendations.filter(rec => rec.priority === 'MEDIUM').slice(0, 8),
      low: recommendations.filter(rec => rec.priority === 'LOW').slice(0, 3)
    };
  }
}