import { Injectable, Logger } from "@nestjs/common";
import { SustainabilityAnalysisResult } from "@cosmo/database";

const PDFDocument = require("pdfkit");

export interface ReportData {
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
  };
}

@Injectable()
export class PdfGeneratorService {
  private readonly logger = new Logger(PdfGeneratorService.name);

  // Paleta de colores minimalista
  private readonly colors = {
    primary: "#3E9D0A", // Verde COSMO
    accent: "#C6FF00", // Verde lima
    dark: "#1A1A1A", // Gris oscuro
    medium: "#666666", // Gris medio
    light: "#F5F5F5", // Gris claro
    white: "#FFFFFF", // Blanco
    success: "#22C55E", // Verde éxito
    warning: "#F59E0B", // Amarillo advertencia
    danger: "#EF4444", // Rojo peligro
  };

  /**
   * Genera un PDF del reporte de sostenibilidad con diseño minimalista
   */
  async generateSustainabilityReport(reportData: ReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          info: {
            Title: `COSMO Sustainability Report - ${reportData.companyName}`,
            Author: "COSMO Sustainability Platform",
            Subject: "EU Taxonomy Sustainability Analysis",
            Keywords: "sustainability, EU taxonomy, ESG",
            Creator: "COSMO",
          },
        });

        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", (err: any) => reject(err));

        // Verificar datos disponibles
        const hasActivities =
          reportData.analysisData.activitiesAnalysis &&
          reportData.analysisData.activitiesAnalysis.length > 0;

        // Generar contenido minimalista
        this.generateCoverPage(doc, reportData);
        this.generateSummaryPage(doc, reportData);

        if (hasActivities) {
          this.generateActivitiesPage(doc, reportData);
        }

        this.generateRecommendationsPage(doc, reportData);
        this.addFooters(doc);

        doc.end();
      } catch (error: any) {
        this.logger.error(`Error generando PDF: ${error.message}`);
        reject(error);
      }
    });
  }

  /**
   * Genera portada minimalista
   */
  private generateCoverPage(doc: any, reportData: ReportData) {
    // Header simple
    this.drawHeader(doc, "SUSTAINABILITY REPORT", true);

    // Información principal centrada
    const centerX = 297; // Centro de página A4
    let currentY = 200;

    // Empresa
    doc
      .fontSize(24)
      .fillColor(this.colors.dark)
      .text(reportData.companyName, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 50;

    // Score principal
    const score = this.getSafeNumber(
      reportData.analysisData.overallSustainabilityScore ||
        this.calculateOverallSustainability(reportData.analysisData)
    );

    doc
      .fontSize(48)
      .fillColor(this.colors.primary)
      .text(`${score.toFixed(1)}%`, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 60;

    doc
      .fontSize(16)
      .fillColor(this.colors.medium)
      .text("EU Taxonomy Alignment", 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 80;

    // Período
    doc
      .fontSize(12)
      .fillColor(this.colors.medium)
      .text(
        `Analysis Period: ${this.formatDate(reportData.periodStart)} - ${this.formatDate(reportData.periodEnd)}`,
        0,
        currentY,
        { align: "center", width: doc.page.width }
      );

    currentY += 20;

    doc
      .fontSize(10)
      .fillColor(this.colors.medium)
      .text(
        `Generated on ${this.formatDate(reportData.reportDate)}`,
        0,
        currentY,
        { align: "center", width: doc.page.width }
      );

    this.addPage(doc);
  }

  /**
   * Genera página de resumen
   */
  private generateSummaryPage(doc: any, reportData: ReportData) {
    this.drawHeader(doc, "EXECUTIVE SUMMARY");

    let currentY = 120;

    // Métricas principales en grid
    const metrics = this.getKeyMetrics(reportData);
    const gridCols = 2;
    const cardWidth = 200;
    const cardHeight = 80;
    const spacing = 50;

    metrics.forEach((metric, index) => {
      const row = Math.floor(index / gridCols);
      const col = index % gridCols;
      const x = 50 + col * (cardWidth + spacing);
      const y = currentY + row * (cardHeight + spacing);

      this.drawMetricCard(doc, x, y, cardWidth, cardHeight, metric);
    });

    currentY +=
      Math.ceil(metrics.length / gridCols) * (cardHeight + spacing) + 40;

    // Resumen textual
    doc
      .fontSize(14)
      .fillColor(this.colors.dark)
      .text("Analysis Overview", 50, currentY);

    currentY += 25;

    const totalExpenses = reportData.analysisData.totalExpensesAnalyzed || 0;
    const totalAmount = this.getSafeNumber(
      reportData.analysisData.totalAmountAnalyzed
    );
    const activitiesCount =
      reportData.analysisData.activitiesAnalysis?.length || 0;

    const overview = `This sustainability analysis processed ${totalExpenses.toLocaleString()} expense entries totaling €${totalAmount.toLocaleString("es-ES")}, evaluating ${activitiesCount} economic activities according to EU Taxonomy Regulation (2020/852).`;

    doc
      .fontSize(11)
      .fillColor(this.colors.medium)
      .text(overview, 50, currentY, { width: 495, align: "justify" });

    this.addPage(doc);
  }

  /**
   * Genera página de actividades (solo si hay datos)
   */
  private generateActivitiesPage(doc: any, reportData: ReportData) {
    const activities = reportData.analysisData.activitiesAnalysis || [];

    if (activities.length === 0) return;

    this.drawHeader(doc, "ECONOMIC ACTIVITIES");

    let currentY = 120;

    // Mostrar top 5 actividades
    const topActivities = activities
      .sort(
        (a: any, b: any) =>
          this.getSafeNumber(b.sustainablePercentage) -
          this.getSafeNumber(a.sustainablePercentage)
      )
      .slice(0, 5);

    topActivities.forEach((activity: any, index: number) => {
      if (currentY > 650) {
        this.addPage(doc);
        this.drawHeader(doc, "ECONOMIC ACTIVITIES (continued)");
        currentY = 120;
      }

      this.drawActivityRow(doc, 50, currentY, 495, activity, index + 1);
      currentY += 70;
    });

    this.addPage(doc);
  }

  /**
   * Genera página de recomendaciones
   */
  private generateRecommendationsPage(doc: any, reportData: ReportData) {
    this.drawHeader(doc, "RECOMMENDATIONS");

    let currentY = 120;

    // Obtener recomendaciones
    const recommendations = this.getRecommendations(reportData);

    if (recommendations.length === 0) {
      doc
        .fontSize(12)
        .fillColor(this.colors.medium)
        .text(
          "No specific recommendations available for this analysis.",
          50,
          currentY
        );
      return;
    }

    recommendations.forEach((recommendation, index) => {
      if (currentY > 650) {
        this.addPage(doc);
        this.drawHeader(doc, "RECOMMENDATIONS (continued)");
        currentY = 120;
      }

      this.drawRecommendation(
        doc,
        50,
        currentY,
        495,
        recommendation,
        index + 1
      );
      currentY += 60;
    });
  }

  /**
   * Dibuja header minimalista
   */
  private drawHeader(doc: any, title: string, isFirstPage: boolean = false) {
    // Logo/Brand simple
    doc.fontSize(16).fillColor(this.colors.primary).text("COSMO", 50, 50);

    // Título
    doc
      .fontSize(isFirstPage ? 20 : 18)
      .fillColor(this.colors.dark)
      .text(title, isFirstPage ? 50 : 150, 50);

    // Línea separadora
    doc
      .moveTo(50, 85)
      .lineTo(545, 85)
      .strokeColor(this.colors.light)
      .lineWidth(1)
      .stroke();
  }

  /**
   * Dibuja tarjeta de métrica minimalista
   */
  private drawMetricCard(
    doc: any,
    x: number,
    y: number,
    width: number,
    height: number,
    metric: any
  ) {
    // Fondo
    doc.rect(x, y, width, height).fillColor(this.colors.light).fill();

    // Borde izquierdo de color
    doc.rect(x, y, 4, height).fillColor(metric.color).fill();

    // Valor
    doc
      .fontSize(20)
      .fillColor(this.colors.dark)
      .text(metric.value, x + 20, y + 15);

    // Label
    doc
      .fontSize(10)
      .fillColor(this.colors.medium)
      .text(metric.label, x + 20, y + 45);
  }

  /**
   * Dibuja fila de actividad minimalista
   */
  private drawActivityRow(
    doc: any,
    x: number,
    y: number,
    width: number,
    activity: any,
    rank: number
  ) {
    const sustainability = this.getSafeNumber(activity.sustainablePercentage);
    const color =
      sustainability >= 70
        ? this.colors.success
        : sustainability >= 50
          ? this.colors.warning
          : this.colors.danger;

    // Número de ranking
    doc
      .circle(x + 15, y + 20, 12)
      .fillColor(color)
      .fill();

    doc
      .fontSize(10)
      .fillColor(this.colors.white)
      .text(rank.toString(), x + 11, y + 16);

    // Nombre de actividad
    doc
      .fontSize(12)
      .fillColor(this.colors.dark)
      .text(activity.activityName || "Unnamed Activity", x + 40, y + 10, {
        width: 300,
      });

    // Score
    doc
      .fontSize(16)
      .fillColor(color)
      .text(`${sustainability.toFixed(1)}%`, x + width - 80, y + 10);

    // Métricas financieras
    const opex = this.getSafeNumber(activity.opex);
    const capex = this.getSafeNumber(activity.capex);

    doc
      .fontSize(9)
      .fillColor(this.colors.medium)
      .text(
        `OpEx: €${(opex / 1000).toFixed(0)}K | CapEx: €${(capex / 1000).toFixed(0)}K`,
        x + 40,
        y + 35
      );

    // Línea separadora
    doc
      .moveTo(x, y + 60)
      .lineTo(x + width, y + 60)
      .strokeColor(this.colors.light)
      .lineWidth(1)
      .stroke();
  }

  /**
   * Dibuja recomendación minimalista
   */
  private drawRecommendation(
    doc: any,
    x: number,
    y: number,
    width: number,
    text: string,
    number: number
  ) {
    // Número
    doc
      .circle(x + 12, y + 15, 10)
      .fillColor(this.colors.primary)
      .fill();

    doc
      .fontSize(9)
      .fillColor(this.colors.white)
      .text(number.toString(), x + 8, y + 11);

    // Texto
    doc
      .fontSize(11)
      .fillColor(this.colors.dark)
      .text(text, x + 35, y + 5, { width: width - 35, align: "left" });
  }

  /**
   * Obtiene métricas clave
   */
  private getKeyMetrics(reportData: ReportData) {
    const score = this.getSafeNumber(
      reportData.analysisData.overallSustainabilityScore ||
        this.calculateOverallSustainability(reportData.analysisData)
    );

    const totalSustainable = this.calculateTotalSustainable(
      reportData.analysisData
    );
    const totalAmount = this.getSafeNumber(
      reportData.analysisData.totalAmountAnalyzed
    );
    const activitiesCount =
      reportData.analysisData.activitiesAnalysis?.length || 0;
    const expensesCount = reportData.analysisData.totalExpensesAnalyzed || 0;

    return [
      {
        label: "Taxonomy Alignment",
        value: `${score.toFixed(1)}%`,
        color:
          score >= 70
            ? this.colors.success
            : score >= 50
              ? this.colors.warning
              : this.colors.danger,
      },
      {
        label: "Sustainable Amount",
        value: `€${totalSustainable.toLocaleString("es-ES")}`,
        color: this.colors.primary,
      },
      {
        label: "Total Analyzed",
        value: `€${totalAmount.toLocaleString("es-ES")}`,
        color: this.colors.medium,
      },
      {
        label: "Activities",
        value: activitiesCount.toString(),
        color: this.colors.primary,
      },
      {
        label: "Expenses",
        value: expensesCount.toLocaleString(),
        color: this.colors.medium,
      },
      {
        label: "Analysis Grade",
        value: this.getSustainabilityGrade(score),
        color: this.colors.primary,
      },
    ];
  }

  /**
   * Obtiene recomendaciones
   */
  private getRecommendations(reportData: ReportData): string[] {
    const activities = reportData.analysisData.activitiesAnalysis || [];

    // Recomendaciones reales de actividades
    let recommendations = activities
      .flatMap((a: any) => a.recommendations || [])
      .filter((rec: any) => rec && rec.trim().length > 0)
      .filter((rec: any, index: number, arr: any[]) => arr.indexOf(rec) === index)
      .slice(0, 4);

    // Si no hay suficientes, agregar genéricas
    if (recommendations.length < 3) {
      const score = this.getSafeNumber(
        reportData.analysisData.overallSustainabilityScore ||
          this.calculateOverallSustainability(reportData.analysisData)
      );

      const generic = this.generateGenericRecommendations(score);
      recommendations = [...recommendations, ...generic].slice(0, 5);
    }

    return recommendations;
  }

  /**
   * Genera recomendaciones genéricas
   */
  private generateGenericRecommendations(score: number): string[] {
    if (score < 30) {
      return [
        "Implement a comprehensive sustainability strategy to improve EU Taxonomy alignment.",
        "Focus on transitioning to renewable energy sources and sustainable practices.",
        "Establish clear sustainability KPIs and monitoring systems.",
      ];
    } else if (score < 60) {
      return [
        "Expand current sustainability initiatives to cover more business activities.",
        "Consider green financing options to support sustainability investments.",
        "Implement circular economy principles in operations.",
      ];
    } else {
      return [
        "Maintain current high sustainability standards and explore leadership opportunities.",
        "Share best practices with industry peers.",
        "Consider pursuing advanced sustainability certifications.",
      ];
    }
  }

  /**
   * Añade footers a todas las páginas
   */
  private addFooters(doc: any) {
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);

      // Footer simple
      doc
        .fontSize(8)
        .fillColor(this.colors.medium)
        .text(
          `COSMO Sustainability Platform | Page ${i + 1} of ${range.count} | Generated ${new Date().toLocaleDateString("en-US")}`,
          0,
          doc.page.height - 30,
          { align: "center", width: doc.page.width }
        );
    }
  }

  /**
   * Añade nueva página
   */
  private addPage(doc: any) {
    doc.addPage();
  }

  // Métodos auxiliares

  private getSafeNumber(value: any): number {
    return Number(value) || 0;
  }

  private formatDate(date: Date): string {
    if (!date || isNaN(date.getTime())) {
      return "N/A";
    }
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  private getSustainabilityGrade(percentage: number): string {
    const score = this.getSafeNumber(percentage);
    if (score >= 85) return "A+";
    if (score >= 70) return "A";
    if (score >= 55) return "B";
    if (score >= 40) return "C";
    return "D";
  }

  private calculateOverallSustainability(
    analysisData: SustainabilityAnalysisResult
  ): number {
    const activities = analysisData.activitiesAnalysis || [];
    if (activities.length === 0) return 0;

    const totalSustainable = activities.reduce(
      (sum: number, a: any) => sum + this.getSafeNumber(a.sustainableTotal),
      0
    );
    const totalAmount = activities.reduce(
      (sum: number, a: any) =>
        sum +
        this.getSafeNumber(a.sustainableTotal) +
        this.getSafeNumber(a.nonSustainableTotal),
      0
    );

    return totalAmount > 0 ? (totalSustainable / totalAmount) * 100 : 0;
  }

  private calculateTotalSustainable(
    analysisData: SustainabilityAnalysisResult
  ): number {
    const activities = analysisData.activitiesAnalysis || [];
    return activities.reduce(
      (sum: number, a: any) => sum + this.getSafeNumber(a.sustainableTotal),
      0
    );
  }
}
