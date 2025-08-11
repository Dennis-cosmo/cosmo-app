import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalysisResult } from "@cosmo/database";

const PDFDocument = require("pdfkit");

export interface ProfessionalReportData {
  companyName: string;
  reportDate: Date;
  periodStart: Date;
  periodEnd: Date;
  analysisData: SustainabilityAnalysisResult;
  ghgCalculationData?: {
    // Datos reales de la calculadora GHG (solo si se usó)
    scope1Total?: number;
    scope2Total?: number;
    scope3Total?: number;
    totalEmissions?: number;
    calculatedAt?: Date;
    hasGhgCalculation: boolean;
  };
  metadata?: {
    // Solo datos de sostenibilidad (siempre disponibles)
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
export class ProfessionalPdfkitGeneratorV2Service {
  private readonly logger = new Logger(ProfessionalPdfkitGeneratorV2Service.name);

  // 🎨 Paleta COSMO - Minimalista y profesional
  private readonly colors = {
    // Verde COSMO principal
    primary: '#a5ce3a',
    primaryDark: '#7a9226',
    primaryLight: '#c5e066',
    
    // Grises COSMO
    text: '#171717',         // Gris 900 - Texto principal
    textLight: '#525252',    // Gris 600 - Texto secundario  
    border: '#d4d4d4',       // Gris 300 - Bordes
    background: '#ffffff',   // Blanco
    backgroundLight: '#f8f9fa', // Muy claro
    
    // Estados
    success: '#10b981',      // Verde éxito
    warning: '#fbbf24',      // Amarillo
    error: '#ef4444',        // Rojo
    info: '#3b82f6',         // Azul
  };

  /**
   * 🎯 Genera PDF profesional optimizado con datos reales
   */
  async generateProfessionalSustainabilityReport(reportData: ProfessionalReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        this.logger.log(`📄 Generando PDF optimizado para ${reportData.companyName}`);

        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 30, bottom: 30, left: 30, right: 30 }, // Márgenes mínimos
          bufferPages: true,
          info: {
            Title: `EU Taxonomy Report - ${reportData.companyName}`,
            Author: "COSMO Platform",
            Subject: "Sustainability Analysis",
          },
        });

        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", reject);

        // 📋 Estructura completamente rediseñada - CONTENIDO COMPLETO SIN PÁGINAS VACÍAS
        this.generateCoverPage(doc, reportData);
        
        // Página 2: Resumen ejecutivo y métricas clave
        doc.addPage();
        this.generateExecutiveSummary(doc, reportData);
        
        // Página 3+: Análisis detallado por actividades con tablas
        const activities = reportData.analysisData.activitiesAnalysis || [];
        if (activities.length > 0) {
          doc.addPage();
          this.generateDetailedActivitiesAnalysis(doc, reportData);
        }
        
        // Solo añadir GHG si hay datos reales (en la misma página o nueva si no cabe)
        if (reportData.ghgCalculationData?.hasGhgCalculation) {
          this.checkAndAddPageIfNeeded(doc, 300);
          this.generateGHGMetricsSection(doc, reportData);
        }
        
        // Tabla resumen final y recomendaciones (solo si no cabe en página actual)
        this.checkAndAddPageIfNeeded(doc, 250);
        this.generateSummaryTableAndRecommendations(doc, reportData);

        doc.end();
      } catch (error: any) {
        this.logger.error(`Error generando PDF: ${error.message}`, error.stack);
        reject(error);
      }
    });
  }

  /**
   * 📄 Portada minimalista y elegante
   */
  private generateCoverPage(doc: any, reportData: ProfessionalReportData) {
    const { width, height } = doc.page;
    
    // Header con color COSMO
    doc.rect(0, 0, width, 60)
       .fill(this.colors.primary);

    // Logo COSMO
    doc.fillColor('#ffffff')
       .fontSize(22)
       .font('Helvetica-Bold')
       .text('COSMO', 30, 20);

    // Título principal - centrado y espaciado
    const titleY = 120;
    doc.fillColor(this.colors.text)
       .fontSize(28)
       .font('Helvetica-Bold')
       .text('EU Taxonomy Compliance Report', 0, titleY, { align: 'center', width });

    // Información de la empresa - con mejor espaciado
    const companyY = titleY + 80;
    doc.fontSize(18)
       .fillColor(this.colors.primary)
       .text(reportData.companyName, 0, companyY, { align: 'center', width });

    // Período del reporte
    const dateText = `${reportData.periodStart.toLocaleDateString('en-GB')} - ${reportData.periodEnd.toLocaleDateString('en-GB')}`;
    doc.fontSize(12)
       .fillColor(this.colors.textLight)
       .text(dateText, 0, companyY + 40, { align: 'center', width });

    // Score general - grande y prominente
    const overallScore = this.calculateOverallSustainability(reportData.analysisData);
    doc.fontSize(48)
       .fillColor(this.colors.primary)
       .text(`${overallScore.toFixed(1)}%`, 0, companyY + 100, { align: 'center', width });
    
    doc.fontSize(14)
       .fillColor(this.colors.textLight)
       .text('EU Taxonomy Alignment', 0, companyY + 160, { align: 'center', width });

    // NO iniciar nueva página automáticamente - se controla desde el método principal
  }

  /**
   * 📊 Resumen ejecutivo completo - Página 2
   */
  private generateExecutiveSummary(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '📊 Executive Summary');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const realData = this.extractRealData(activities);
    
    // Tabla de métricas principales
    const summaryData = [
      ['Total Investment Analyzed', `€${realData.totalAmount.toLocaleString()}`],
      ['EU Taxonomy Aligned', `€${realData.alignedAmount.toLocaleString()}`],
      ['Alignment Percentage', `${realData.alignedPercentage.toFixed(1)}%`],
      ['Economic Activities', `${activities.length} activities`],
      ['DNSH Compliance Score', `${this.calculateAverageDNSH(activities).toFixed(1)}/100`],
    ];
    
    doc.y = this.drawCompactTable(doc, 30, doc.y + 10, summaryData, 'Key Metrics');
    
    // Mostrar datos GHG si están disponibles
    if (reportData.ghgCalculationData?.hasGhgCalculation) {
      const ghgData = reportData.ghgCalculationData;
      const ghgSummaryData = [
        ['Total GHG Emissions', `${ghgData.totalEmissions?.toFixed(1) || 0} tCO2e`],
        ['Scope 1 (Direct)', `${ghgData.scope1Total?.toFixed(1) || 0} tCO2e`],
        ['Scope 2 (Electricity)', `${ghgData.scope2Total?.toFixed(1) || 0} tCO2e`],
        ['Scope 3 (Indirect)', `${ghgData.scope3Total?.toFixed(1) || 0} tCO2e`],
        ['Calculated On', ghgData.calculatedAt ? ghgData.calculatedAt.toLocaleDateString() : 'N/A'],
      ];
      
      doc.y = this.drawCompactTable(doc, 30, doc.y + 20, ghgSummaryData, 'Carbon Footprint');
    }
    
    // Agregar breakdown por actividades más importantes
    if (activities.length > 0) {
      doc.y += 20;
      this.addSectionTitle(doc, '🎯 Top Activities by Investment');
      
      const topActivities = activities
        .sort((a, b) => {
          const totalA = (a.sustainableTotal || 0) + (a.nonSustainableTotal || 0);
          const totalB = (b.sustainableTotal || 0) + (b.nonSustainableTotal || 0);
          return totalB - totalA;
        })
        .slice(0, 3)
        .map(activity => {
          const totalAmount = (activity.sustainableTotal || 0) + (activity.nonSustainableTotal || 0);
          return [
            activity.activityName || 'Unknown Activity',
            `€${totalAmount.toLocaleString()}`,
            `${(activity.sustainablePercentage || 0).toFixed(1)}%`
          ];
        });
      
      doc.y = this.drawCompactTable(doc, 30, doc.y + 10, topActivities, undefined, ['Activity', 'Amount', 'Sustainability']);
    }
  }

  /**
   * 📊 KPIs con datos reales del análisis (método legacy)
   */
  private generateKPIOverview(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '📊 Key Performance Indicators');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const realData = this.extractRealData(activities);

    // Grid de KPIs - 2 columnas, espaciado óptimo
    const startY = doc.y + 20;
    const colWidth = (doc.page.width - 80) / 2;
    const rowHeight = 80;

    // KPI 1: Total Investment
    this.drawKPICard(doc, 30, startY, colWidth, rowHeight, 
      'Total Investment', 
      `€${realData.totalAmount.toLocaleString()}`, 
      this.colors.info);

    // KPI 2: Taxonomy Aligned
    this.drawKPICard(doc, 30 + colWidth + 20, startY, colWidth, rowHeight,
      'Taxonomy Aligned',
      `€${realData.alignedAmount.toLocaleString()} (${realData.alignedPercentage.toFixed(1)}%)`,
      this.colors.success);

    // KPI 3: Economic Activities
    this.drawKPICard(doc, 30, startY + rowHeight + 15, colWidth, rowHeight,
      'Economic Activities',
      `${activities.length} activities`,
      this.colors.primary);

    // KPI 4: DNSH Compliance
    const dnshScore = this.calculateAverageDNSH(activities);
    this.drawKPICard(doc, 30 + colWidth + 20, startY + rowHeight + 15, colWidth, rowHeight,
      'DNSH Compliance',
      `${dnshScore.toFixed(1)}/100`,
      this.getDNSHColor(dnshScore));

    doc.y = startY + (rowHeight * 2) + 50;
    // NO iniciar nueva página automáticamente
  }

  /**
   * 🎯 Análisis COMPLETO por actividades con toda la información de la IA - Página 3+
   */
  private generateDetailedActivitiesAnalysis(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '🎯 Detailed Activities Analysis');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    if (activities.length === 0) {
      doc.fontSize(12)
         .fillColor(this.colors.textLight)
         .text('No economic activities found in the analysis.', 30, doc.y + 10);
      return;
    }

    activities.forEach((activity, index) => {
      // Verificar espacio para nueva actividad
      this.checkAndAddPageIfNeeded(doc, 400);
      
      this.generateCompleteActivityAnalysis(doc, activity, index + 1);
    });
  }

  /**
   * 📋 Análisis COMPLETO individual con TODOS los datos de la IA
   */
  private generateCompleteActivityAnalysis(doc: any, activity: any, activityNumber: number) {
    const startY = doc.y + 10;
    
    // Título principal de la actividad
    doc.fontSize(16)
       .fillColor(this.colors.primary)
       .font('Helvetica-Bold')
       .text(`Activity ${activityNumber}: ${activity.activityName || 'Economic Activity'}`, 30, startY);
    
    doc.y = startY + 25;
    
    // SECCIÓN 1: Información básica
    const totalAmount = (activity.sustainableTotal || 0) + (activity.nonSustainableTotal || 0);
    const basicInfo = [
      ['Sector', activity.sectorName || 'General'],
      ['Activity Code', activity.activityCode || 'N/A'],
      ['Activity Type', activity.activityType || 'standard'],
      ['Total Amount', `€${totalAmount.toLocaleString()}`],
      ['Sustainability %', `${(activity.sustainablePercentage || 0).toFixed(1)}%`]
    ];
    
    doc.y = this.drawCompactTable(doc, 30, doc.y, basicInfo, 'Basic Information');
    
    // SECCIÓN 2: Métricas financieras (OpEx, CapEx, Turnover)
    const financialData = [
      ['OpEx (Operational)', `€${(activity.opex || 0).toLocaleString()}`],
      ['CapEx (Capital)', `€${(activity.capex || 0).toLocaleString()}`],
      ['Turnover (Estimated)', `€${(activity.turnover || 0).toLocaleString()}`]
    ];
    
    doc.y = this.drawCompactTable(doc, 30, doc.y + 15, financialData, 'Financial Metrics');
    
    // SECCIÓN 3: EU Taxonomy Classification (TODA la información)
    if (activity.taxonomyAligned || activity.taxonomyEligible || activity.nonEligible) {
      doc.y += 15;
      this.addSubSectionTitle(doc, 'EU Taxonomy Classification');
      
      // Taxonomy Aligned
      if (activity.taxonomyAligned) {
        const alignedData = [
          ['OpEx Aligned', `€${(activity.taxonomyAligned.opex || 0).toLocaleString()}`],
          ['CapEx Aligned', `€${(activity.taxonomyAligned.capex || 0).toLocaleString()}`],
          ['Turnover Aligned', `€${(activity.taxonomyAligned.turnover || 0).toLocaleString()}`],
          ['Enabling Activities', `€${(activity.taxonomyAligned.enablingActivities || 0).toLocaleString()}`],
          ['Transitional Activities', `€${(activity.taxonomyAligned.transitionalActivities || 0).toLocaleString()}`],
          ['Substantial Contribution', `€${(activity.taxonomyAligned.substantialContribution || 0).toLocaleString()}`]
        ];
        
        doc.y = this.drawCompactTable(doc, 50, doc.y + 10, alignedData, 'Taxonomy-Aligned');
      }
      
      // Taxonomy Eligible
      if (activity.taxonomyEligible) {
        const eligibleData = [
          ['OpEx Eligible', `€${(activity.taxonomyEligible.opex || 0).toLocaleString()}`],
          ['CapEx Eligible', `€${(activity.taxonomyEligible.capex || 0).toLocaleString()}`],
          ['Turnover Eligible', `€${(activity.taxonomyEligible.turnover || 0).toLocaleString()}`],
          ['Substantial Contribution', `€${(activity.taxonomyEligible.substantialContribution || 0).toLocaleString()}`]
        ];
        
        doc.y = this.drawCompactTable(doc, 50, doc.y + 10, eligibleData, 'Taxonomy-Eligible');
      }
      
      // Non-Eligible
      if (activity.nonEligible) {
        const nonEligibleData = [
          ['OpEx Non-Eligible', `€${(activity.nonEligible.opex || 0).toLocaleString()}`],
          ['CapEx Non-Eligible', `€${(activity.nonEligible.capex || 0).toLocaleString()}`],
          ['Turnover Non-Eligible', `€${(activity.nonEligible.turnover || 0).toLocaleString()}`]
        ];
        
        doc.y = this.drawCompactTable(doc, 50, doc.y + 10, nonEligibleData, 'Non-Eligible');
      }
    }
    
    // SECCIÓN 4: DNSH Indicators (Do Not Significantly Harm)
    const dnshData = this.buildDNSHData(activity);
    if (dnshData.length > 0) {
      doc.y = this.drawCompactTable(doc, 30, doc.y + 15, dnshData, 'DNSH Indicators');
    }
    
    // SECCIÓN 5: DNSH Compliance
    if (activity.dnshCompliance) {
      const complianceData = Object.entries(activity.dnshCompliance)
        .filter(([key, value]) => value !== undefined && value !== null)
        .map(([key, value]) => [
          this.getDNSHFriendlyName(key),
          `${Number(value).toFixed(1)}% compliance`
        ]);
      
      if (complianceData.length > 0) {
        doc.y = this.drawCompactTable(doc, 30, doc.y + 15, complianceData, 'DNSH Compliance');
      }
    }
    
    // SECCIÓN 6: Recomendaciones específicas de la actividad
    if (activity.recommendations && activity.recommendations.length > 0) {
      doc.y += 15;
      this.addSubSectionTitle(doc, 'Recommendations');
      
      activity.recommendations.forEach((rec: string, index: number) => {
        doc.fontSize(10)
           .fillColor(this.colors.text)
           .text(`${index + 1}. ${rec}`, 50, doc.y + 5, { width: 500 });
        doc.y += 15;
      });
    }
    
    doc.y += 20; // Espacio entre actividades
  }

  /**
   * 🎯 Análisis detallado de actividades - SECCIÓN PRINCIPAL (método legacy)
   */
  private generateActivitiesAnalysis(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '🎯 Economic Activities Analysis');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    if (activities.length === 0) {
      doc.fontSize(12)
         .fillColor(this.colors.textLight)
         .text('No economic activities found in the analysis.', 30, doc.y + 10);
      return;
    }

    activities.forEach((activity, index) => {
      this.generateSingleActivityAnalysis(doc, activity, index + 1);
    });
  }

  /**
   * 📋 Análisis individual de actividad con datos reales
   */
  private generateSingleActivityAnalysis(doc: any, activity: any, activityNumber: number) {
    // Verificar si necesitamos nueva página basado en contenido real
    this.checkAndAddPageIfNeeded(doc, 180); // Espacio mínimo para una actividad

    const startY = doc.y + 10;
    
    // Título de actividad con número
    doc.fontSize(16)
       .fillColor(this.colors.text)
       .font('Helvetica-Bold')
       .text(`${activityNumber}. ${activity.activityName || 'Economic Activity'}`, 30, startY);

    let currentY = startY + 25;

    // Información básica - tabla compacta
    const basicInfo = [
      ['Sector', activity.sectorName || 'General'],
      ['Activity Code', activity.activityCode || 'N/A'],
      ['Sustainability Score', `${(activity.sustainablePercentage || 0).toFixed(1)}%`],
      ['Total Amount', `€${(activity.totalAmount || 0).toLocaleString()}`]
    ];

    currentY = this.drawCompactTable(doc, 30, currentY, basicInfo, 'Basic Information');

    // Métricas financieras reales - solo las que tienen datos
    const financialMetrics = this.buildFinancialMetrics(activity);
    if (financialMetrics.length > 0) {
      currentY = this.drawCompactTable(doc, 30, currentY + 15, financialMetrics, 'Financial Breakdown');
    }

    // DNSH Analysis - solo si hay datos
    const dnshData = this.buildDNSHData(activity);
    if (dnshData.length > 0) {
      currentY = this.drawCompactTable(doc, 30, currentY + 15, dnshData, 'DNSH Compliance');
    }

    doc.y = currentY + 20;
  }

  /**
   * 🌍 Sección de métricas GHG (solo si hay calculaciones reales)
   */
  private generateGHGMetricsSection(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '🌍 Carbon Footprint Analysis');
    
    const ghgData = reportData.ghgCalculationData!;
    
    // Grid de métricas GHG reales - 2 columnas
    const startY = doc.y + 20;
    const colWidth = (doc.page.width - 80) / 2;
    const rowHeight = 60;

    // Total Emissions
    this.drawKPICard(doc, 30, startY, colWidth, rowHeight, 
      'Total GHG Emissions', 
      `${ghgData.totalEmissions?.toFixed(1) || 0} tCO2e`, 
      this.colors.error);

    // Scope 1
    this.drawKPICard(doc, 30 + colWidth + 20, startY, colWidth, rowHeight,
      'Scope 1 (Direct)',
      `${ghgData.scope1Total?.toFixed(1) || 0} tCO2e`,
      this.colors.error);

    // Scope 2  
    this.drawKPICard(doc, 30, startY + rowHeight + 15, colWidth, rowHeight,
      'Scope 2 (Electricity)',
      `${ghgData.scope2Total?.toFixed(1) || 0} tCO2e`,
      this.colors.warning);

    // Scope 3
    this.drawKPICard(doc, 30 + colWidth + 20, startY + rowHeight + 15, colWidth, rowHeight,
      'Scope 3 (Indirect)',
      `${ghgData.scope3Total?.toFixed(1) || 0} tCO2e`,
      this.colors.info);

    // Fecha de cálculo
    if (ghgData.calculatedAt) {
      doc.fontSize(10)
         .fillColor(this.colors.textLight)
         .text(`Calculated on: ${ghgData.calculatedAt.toLocaleDateString()}`, 
               30, startY + (rowHeight * 2) + 40);
    }

    doc.y = startY + (rowHeight * 2) + 70;
    // NO iniciar nueva página automáticamente
  }

  /**
   * 📋 Tabla resumen final y recomendaciones globales
   */
  private generateSummaryTableAndRecommendations(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '📋 Summary Table');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    
    // Crear tabla resumen con todas las actividades
    if (activities.length > 0) {
      const summaryTableData = activities.map(activity => {
        const totalAmount = (activity.sustainableTotal || 0) + (activity.nonSustainableTotal || 0);
        const alignedTotal = (activity.taxonomyAligned?.opex || 0) + (activity.taxonomyAligned?.capex || 0) + (activity.taxonomyAligned?.turnover || 0);
        
        return [
          activity.activityName?.substring(0, 30) + '...' || 'Activity',
          `€${totalAmount.toLocaleString()}`,
          `€${alignedTotal.toLocaleString()}`,
          `${(activity.sustainablePercentage || 0).toFixed(1)}%`,
          `${this.calculateActivityDNSH(activity).toFixed(0)}/100`
        ];
      });
      
      doc.y = this.drawCompactTable(doc, 30, doc.y + 10, summaryTableData, 
        'Activities Summary', 
        ['Activity', 'Total €', 'Aligned €', 'Sustainable %', 'DNSH Score']);
    }
    
    // Totales generales
    const realData = this.extractRealData(activities);
    const totalData = [
      ['Total Investment', `€${realData.totalAmount.toLocaleString()}`],
      ['Total Aligned', `€${realData.alignedAmount.toLocaleString()}`],
      ['Overall Alignment', `${realData.alignedPercentage.toFixed(1)}%`],
      ['Average DNSH Score', `${this.calculateAverageDNSH(activities).toFixed(1)}/100`]
    ];
    
    doc.y = this.drawCompactTable(doc, 30, doc.y + 20, totalData, 'Overall Totals');
    
    // Recomendaciones finales
    doc.y += 20;
    this.addSectionTitle(doc, '💡 Strategic Recommendations');
    
    const recommendations = this.generatePracticalRecommendations(activities, reportData.ghgCalculationData);
    
    recommendations.forEach((rec, index) => {
      this.checkAndAddPageIfNeeded(doc, 60);
      
      const startY = doc.y + 5;
      doc.fontSize(12)
         .fillColor(this.colors.text)
         .font('Helvetica-Bold')
         .text(`${index + 1}. ${rec.title}`, 30, startY);

      doc.fontSize(10)
         .fillColor(this.colors.textLight)
         .font('Helvetica')
         .text(rec.description, 30, startY + 15, { 
           width: doc.page.width - 60,
           align: 'left'
         });

      const priorityColor = rec.priority === 'HIGH' ? this.colors.error : 
                          rec.priority === 'MEDIUM' ? this.colors.warning : this.colors.success;
      
      doc.fontSize(9)
         .fillColor(priorityColor)
         .font('Helvetica-Bold')
         .text(`Priority: ${rec.priority}`, 30, doc.y + 5);

      doc.y += 25;
    });
  }

  /**
   * 💡 Recomendaciones prácticas basadas en datos reales (método legacy)
   */
  private generateRecommendations(doc: any, reportData: ProfessionalReportData) {
    this.addSectionTitle(doc, '💡 Strategic Recommendations');
    
    const activities = reportData.analysisData.activitiesAnalysis || [];
    const recommendations = this.generatePracticalRecommendations(activities, reportData.ghgCalculationData);

    recommendations.forEach((rec, index) => {
      // Verificar espacio inteligentemente
      this.checkAndAddPageIfNeeded(doc, 80); // Espacio para una recomendación

      // Número y título
      const startY = doc.y + 10;
      doc.fontSize(14)
         .fillColor(this.colors.text)
         .font('Helvetica-Bold')
         .text(`${index + 1}. ${rec.title}`, 30, startY);

      // Descripción con mejor espaciado
      doc.fontSize(11)
         .fillColor(this.colors.textLight)
         .font('Helvetica')
         .text(rec.description, 30, startY + 18, { 
           width: doc.page.width - 60,
           align: 'left'
         });

      // Prioridad con color
      const priorityColor = rec.priority === 'HIGH' ? this.colors.error : 
                          rec.priority === 'MEDIUM' ? this.colors.warning : this.colors.success;
      
      doc.fontSize(10)
         .fillColor(priorityColor)
         .font('Helvetica-Bold')
         .text(`Priority: ${rec.priority}`, 30, doc.y + 8);

      doc.y += 25;
    });
  }

  // ===========================================
  // 🛠️ MÉTODOS AUXILIARES OPTIMIZADOS
  // ===========================================

  /**
   * Extrae datos reales del análisis de sostenibilidad
   */
  private extractRealData(activities: any[]) {
    let totalAmount = 0;
    let alignedAmount = 0;

    activities.forEach(activity => {
      const activityTotal = (activity.sustainableTotal || 0) + (activity.nonSustainableTotal || 0);
      const activityAligned = activity.sustainableTotal || 0;
      
      totalAmount += activityTotal;
      alignedAmount += activityAligned;
    });

    return {
      totalAmount,
      alignedAmount,
      alignedPercentage: totalAmount > 0 ? (alignedAmount / totalAmount) * 100 : 0
    };
  }

  /**
   * Calcula sostenibilidad general real
   */
  private calculateOverallSustainability(analysisData: SustainabilityAnalysisResult): number {
    const activities = analysisData.activitiesAnalysis || [];
    if (activities.length === 0) return 0;

    let totalSustainable = 0;
    let totalAmount = 0;

    activities.forEach(activity => {
      const sustainable = activity.sustainableTotal || 0;
      const nonSustainable = activity.nonSustainableTotal || 0;
      const activityTotal = sustainable + nonSustainable;
      
      totalSustainable += sustainable;
      totalAmount += activityTotal;
    });

    return totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
  }

  /**
   * Construye métricas financieras reales
   */
  private buildFinancialMetrics(activity: any): string[][] {
    const metrics: string[][] = [];
    
    // Solo incluir métricas que tienen valores reales
    if (activity.sustainableTotal && activity.sustainableTotal > 0) {
      metrics.push(['Taxonomy Aligned', `€${activity.sustainableTotal.toLocaleString()}`]);
    }
    
    if (activity.nonSustainableTotal && activity.nonSustainableTotal > 0) {
      metrics.push(['Non-Eligible', `€${activity.nonSustainableTotal.toLocaleString()}`]);
    }

    // Incluir OpEx, CapEx, Turnover si están disponibles
    if (activity.opex && activity.opex > 0) {
      metrics.push(['OpEx', `€${activity.opex.toLocaleString()}`]);
    }
    if (activity.capex && activity.capex > 0) {
      metrics.push(['CapEx', `€${activity.capex.toLocaleString()}`]);
    }
    if (activity.turnover && activity.turnover > 0) {
      metrics.push(['Turnover', `€${activity.turnover.toLocaleString()}`]);
    }

    return metrics;
  }

  /**
   * Construye datos DNSH reales
   */
  private buildDNSHData(activity: any): string[][] {
    const dnshData: string[][] = [];
    const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};

    // Solo incluir indicadores que tienen valores
    Object.keys(dnsh).forEach(key => {
      if (dnsh[key] !== undefined && dnsh[key] !== null) {
        const value = typeof dnsh[key] === 'number' ? dnsh[key].toFixed(1) : String(dnsh[key]);
        const friendlyName = this.getDNSHFriendlyName(key);
        dnshData.push([friendlyName, `${value}${typeof dnsh[key] === 'number' ? '%' : ''}`]);
      }
    });

    return dnshData;
  }

  /**
   * Calcula promedio DNSH real
   */
  private calculateAverageDNSH(activities: any[]): number {
    let total = 0;
    let count = 0;

    activities.forEach(activity => {
      const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};
      Object.values(dnsh).forEach(value => {
        if (typeof value === 'number') {
          total += value;
          count++;
        }
      });
    });

    return count > 0 ? total / count : 0;
  }

  /**
   * Genera recomendaciones prácticas basadas en datos reales disponibles
   */
  private generatePracticalRecommendations(activities: any[], ghgData?: any): any[] {
    const recommendations = [];
    const realData = this.extractRealData(activities);

    // Recomendaciones de EU Taxonomy (siempre disponibles)
    if (realData.alignedPercentage < 50) {
      recommendations.push({
        title: 'Increase Taxonomy Alignment',
        description: `Current alignment is ${realData.alignedPercentage.toFixed(1)}%. Focus on transitioning non-eligible activities to taxonomy-aligned alternatives.`,
        priority: 'HIGH'
      });
    }

    // Recomendación basada en DNSH
    const avgDNSH = this.calculateAverageDNSH(activities);
    if (avgDNSH < 70) {
      recommendations.push({
        title: 'Improve DNSH Compliance',
        description: `Average DNSH score is ${avgDNSH.toFixed(1)}%. Implement measures to address environmental safeguards.`,
        priority: 'HIGH'
      });
    }

    // Recomendaciones de GHG (solo si hay datos de calculadora)
    if (ghgData?.hasGhgCalculation) {
      const totalEmissions = ghgData.totalEmissions || 0;
      
      if (totalEmissions > 100) {
        recommendations.push({
          title: 'Reduce Carbon Emissions',
          description: `Current emissions are ${totalEmissions.toFixed(1)} tCO2e. Consider implementing carbon reduction strategies and renewable energy adoption.`,
          priority: 'HIGH'
        });
      }

      if (ghgData.scope2Total && ghgData.scope2Total > ghgData.scope1Total) {
        recommendations.push({
          title: 'Switch to Renewable Energy',
          description: 'Scope 2 emissions from electricity are significant. Switching to renewable energy sources can significantly reduce your carbon footprint.',
          priority: 'MEDIUM'
        });
      }
    }

    // Recomendación basada en diversificación
    if (activities.length < 3) {
      recommendations.push({
        title: 'Diversify Economic Activities',
        description: 'Consider expanding into additional EU Taxonomy eligible economic activities to reduce concentration risk.',
        priority: 'MEDIUM'
      });
    }

    // Siempre incluir al menos una recomendación
    if (recommendations.length === 0) {
      recommendations.push({
        title: 'Maintain Compliance Monitoring',
        description: 'Continue regular monitoring and reporting of EU Taxonomy compliance metrics.',
        priority: 'LOW'
      });
    }

    return recommendations.slice(0, 5); // Máximo 5 recomendaciones
  }

  // ===========================================
  // 🎨 MÉTODOS DE DISEÑO MINIMALISTA
  // ===========================================

  /**
   * Dibuja tarjeta KPI minimalista
   */
  private drawKPICard(doc: any, x: number, y: number, width: number, height: number, 
                      title: string, value: string, color: string) {
    // Fondo con borde sutil
    doc.rect(x, y, width, height)
       .fillAndStroke(this.colors.backgroundLight, this.colors.border);

    // Título
    doc.fontSize(10)
       .fillColor(this.colors.textLight)
       .font('Helvetica')
       .text(title, x + 15, y + 15);

    // Valor principal
    doc.fontSize(16)
       .fillColor(color)
       .font('Helvetica-Bold')
       .text(value, x + 15, y + 35, { width: width - 30, ellipsis: true });
  }

  /**
   * Calcula DNSH promedio para una actividad específica
   */
  private calculateActivityDNSH(activity: any): number {
    const dnsh = activity.dnshIndicators || activity.dnshCompliance || {};
    const values = Object.values(dnsh).filter(v => typeof v === 'number') as number[];
    return values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
  }

  /**
   * Agrega subtítulo de sección
   */
  private addSubSectionTitle(doc: any, title: string) {
    doc.fontSize(14)
       .fillColor(this.colors.textLight)
       .font('Helvetica-Bold')
       .text(title, 50, doc.y + 5);
    
    doc.y += 20;
  }

  /**
   * Dibuja tabla compacta con mejor espaciado y soporte para headers
   */
  private drawCompactTable(doc: any, x: number, y: number, data: string[][], title?: string, headers?: string[]): number {
    let currentY = y;
    const tableWidth = 500;
    const colWidth = headers ? tableWidth / headers.length : 250;

    // Título opcional
    if (title) {
      doc.fontSize(12)
         .fillColor(this.colors.text)
         .font('Helvetica-Bold')
         .text(title, x, currentY);
      currentY += 20;
    }

    // Headers si se proporcionan
    if (headers) {
      // Fondo del header
      doc.rect(x, currentY, tableWidth, 18)
         .fill(this.colors.primary);

      // Texto del header
      headers.forEach((header, index) => {
        doc.fontSize(10)
           .fillColor('#ffffff')
           .font('Helvetica-Bold')
           .text(header, x + 5 + (index * colWidth), currentY + 4, { width: colWidth - 10, ellipsis: true });
      });
      
      currentY += 20;
    }

    // Filas de datos
    data.forEach((row, index) => {
      const rowY = currentY + (index * 18);
      
      // Fondo alternado muy sutil
      if (index % 2 === 1) {
        doc.rect(x, rowY - 2, tableWidth, 16)
           .fill(this.colors.backgroundLight);
      }

      if (headers) {
        // Tabla con múltiples columnas
        row.forEach((cell, colIndex) => {
          doc.fontSize(9)
             .fillColor(colIndex === 0 ? this.colors.textLight : this.colors.text)
             .font(colIndex === 0 ? 'Helvetica' : 'Helvetica-Bold')
             .text(cell, x + 5 + (colIndex * colWidth), rowY, { width: colWidth - 10, ellipsis: true });
        });
      } else {
        // Tabla simple de 2 columnas
        doc.fontSize(10)
           .fillColor(this.colors.textLight)
           .font('Helvetica')
           .text(row[0], x + 5, rowY);

        doc.fontSize(10)
           .fillColor(this.colors.text)
           .font('Helvetica-Bold')
           .text(row[1], x + 200, rowY);
      }
    });

    return currentY + (data.length * 18) + 10;
  }

  /**
   * Agrega título de sección minimalista
   */
  private addSectionTitle(doc: any, title: string) {
    // Verificar espacio para título y algo de contenido
    this.checkAndAddPageIfNeeded(doc, 100);

    doc.fontSize(18)
       .fillColor(this.colors.primary)
       .font('Helvetica-Bold')
       .text(title, 30, doc.y + 20);
    
    // Línea decorativa
    doc.rect(30, doc.y + 8, 60, 2)
       .fill(this.colors.primary);
    
    doc.y += 25;
  }

  /**
   * Verifica si necesitamos una nueva página basado en el espacio requerido
   */
  private checkAndAddPageIfNeeded(doc: any, requiredSpace: number = 150) {
    // Solo agregar página si realmente necesitamos el espacio
    // A4 height is ~842 points, leaving margin for footer
    if (doc.y + requiredSpace > 750) {
      doc.addPage();
    }
  }

  /**
   * Inicia nueva página si es necesario (método legacy - no usar)
   */
  private startNewPage(doc: any) {
    doc.addPage();
  }

  /**
   * Obtiene color para DNSH según score
   */
  private getDNSHColor(score: number): string {
    if (score >= 80) return this.colors.success;
    if (score >= 60) return this.colors.warning;
    return this.colors.error;
  }

  /**
   * Convierte claves DNSH a nombres amigables
   */
  private getDNSHFriendlyName(key: string): string {
    const names: { [key: string]: string } = {
      climateChangeMitigation: 'Climate Mitigation',
      climateChangeAdaptation: 'Climate Adaptation', 
      circularEconomy: 'Circular Economy',
      water: 'Water Resources',
      pollution: 'Pollution Prevention',
      biodiversity: 'Biodiversity'
    };
    return names[key] || key;
  }
}