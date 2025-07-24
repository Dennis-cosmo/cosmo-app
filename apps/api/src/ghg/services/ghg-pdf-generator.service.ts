import { Injectable, Logger } from "@nestjs/common";
import { GhgCalculation } from "@cosmo/database/entities/ghg-calculation.entity";
import { GhgActivityData } from "@cosmo/database/entities/ghg-activity-data.entity";

const PDFDocument = require("pdfkit");

export interface GhgReportData {
  companyName: string;
  reportDate: Date;
  periodStart: Date;
  periodEnd: Date;
  calculation: GhgCalculation;
  activityData: GhgActivityData[];
  metadata?: {
    totalEmissions: number;
    scope1Emissions: number;
    scope2Emissions: number;
    scope3Emissions: number;
    emissionsPerEmployee?: number;
    emissionsPerRevenue?: number;
    emissionsPerUnit?: number;
    intensityUnit?: string;
  };
}

@Injectable()
export class GhgPdfGeneratorService {
  private readonly logger = new Logger(GhgPdfGeneratorService.name);

  // Paleta de colores para reportes GHG
  private readonly colors = {
    primary: "#00FF9D", // Verde COSMO
    scope1: "#ef4444", // Rojo para Scope 1
    scope2: "#f59e0b", // Amarillo para Scope 2
    scope3: "#3b82f6", // Azul para Scope 3
    dark: "#1A1A1A",
    medium: "#666666",
    light: "#F5F5F5",
    white: "#FFFFFF",
    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#EF4444",
  };

  /**
   * Genera un PDF del reporte GHG
   */
  async generateGhgReport(reportData: GhgReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          info: {
            Title: `GHG Emissions Report - ${reportData.companyName}`,
            Author: "COSMO Sustainability Platform",
            Subject: "GHG Protocol Corporate Standard Report",
            Keywords:
              "GHG, emissions, carbon footprint, scope 1, scope 2, scope 3",
            Creator: "COSMO",
          },
        });

        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", (err: any) => reject(err));

        // Generar contenido del reporte
        this.generateCoverPage(doc, reportData);
        this.generateExecutiveSummary(doc, reportData);
        this.generateEmissionsBreakdown(doc, reportData);
        this.generateActivityDetails(doc, reportData);
        this.generateIntensityMetrics(doc, reportData);
        this.generateMethodologyPage(doc, reportData);
        this.addFooters(doc);

        doc.end();
      } catch (error: any) {
        this.logger.error(`Error generando PDF GHG: ${error.message}`);
        reject(error);
      }
    });
  }

  /**
   * Genera portada del reporte GHG
   */
  private generateCoverPage(doc: any, reportData: GhgReportData) {
    // Header con logo
    this.drawHeader(doc, "GHG EMISSIONS REPORT", true);

    const centerX = 297;
    let currentY = 180;

    // Nombre de la empresa
    doc
      .fontSize(28)
      .fillColor(this.colors.dark)
      .text(reportData.companyName, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 60;

    // Total de emisiones
    const totalEmissions = reportData.calculation.totalEmissions || 0;
    doc
      .fontSize(48)
      .fillColor(this.colors.primary)
      .text(`${this.formatEmissions(totalEmissions)}`, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 60;

    doc
      .fontSize(16)
      .fillColor(this.colors.medium)
      .text("Total CO₂e Emissions", 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 80;

    // Período de reporte
    doc
      .fontSize(12)
      .fillColor(this.colors.medium)
      .text(
        `Reporting Period: ${this.formatDate(reportData.periodStart)} - ${this.formatDate(reportData.periodEnd)}`,
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );

    currentY += 30;

    // Fecha de generación
    doc
      .fontSize(10)
      .fillColor(this.colors.medium)
      .text(
        `Report Generated: ${this.formatDate(reportData.reportDate)}`,
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );

    currentY += 60;

    // Estándar utilizado
    doc
      .fontSize(12)
      .fillColor(this.colors.dark)
      .text(
        "Prepared in accordance with the GHG Protocol Corporate Standard",
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );
  }

  /**
   * Genera resumen ejecutivo
   */
  private generateExecutiveSummary(doc: any, reportData: GhgReportData) {
    this.addPage(doc);
    this.drawHeader(doc, "Executive Summary");

    let currentY = 120;

    // Introducción
    doc
      .fontSize(14)
      .fillColor(this.colors.dark)
      .text("Greenhouse Gas Emissions Summary", 50, currentY);

    currentY += 30;

    doc
      .fontSize(11)
      .fillColor(this.colors.medium)
      .text(
        `This report presents the greenhouse gas (GHG) emissions inventory for ${reportData.companyName} ` +
          `for the reporting period from ${this.formatDate(reportData.periodStart)} to ${this.formatDate(reportData.periodEnd)}. ` +
          "The inventory has been prepared in accordance with the GHG Protocol Corporate Accounting and Reporting Standard.",
        50,
        currentY,
        { width: 495, align: "justify" }
      );

    currentY += 60;

    // Métricas principales
    const metrics = [
      {
        title: "Total Emissions",
        value: this.formatEmissions(reportData.calculation.totalEmissions || 0),
        color: this.colors.primary,
      },
      {
        title: "Scope 1 Emissions",
        value: this.formatEmissions(reportData.calculation.scope1Total || 0),
        color: this.colors.scope1,
      },
      {
        title: "Scope 2 Emissions",
        value: this.formatEmissions(reportData.calculation.scope2Total || 0),
        color: this.colors.scope2,
      },
      {
        title: "Scope 3 Emissions",
        value: this.formatEmissions(reportData.calculation.scope3Total || 0),
        color: this.colors.scope3,
      },
    ];

    // Dibujar métricas en grid 2x2
    const cardWidth = 220;
    const cardHeight = 80;
    const spacing = 20;

    metrics.forEach((metric, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 50 + col * (cardWidth + spacing);
      const y = currentY + row * (cardHeight + spacing);

      this.drawMetricCard(doc, x, y, cardWidth, cardHeight, metric);
    });

    currentY += 200;

    // Intensidad de emisiones
    if (
      reportData.calculation.emissionsPerEmployee ||
      reportData.calculation.emissionsPerRevenue ||
      reportData.calculation.emissionsPerUnit
    ) {
      doc
        .fontSize(14)
        .fillColor(this.colors.dark)
        .text("Emissions Intensity", 50, currentY);

      currentY += 25;

      const intensity = {
        emissionsPerEmployee: reportData.calculation.emissionsPerEmployee,
        emissionsPerRevenue: reportData.calculation.emissionsPerRevenue,
        emissionsPerUnit: reportData.calculation.emissionsPerUnit,
        intensityUnit: reportData.calculation.intensityUnit,
      };

      if (intensity.emissionsPerEmployee) {
        doc
          .fontSize(11)
          .fillColor(this.colors.medium)
          .text(
            `• ${intensity.emissionsPerEmployee.toFixed(2)} t CO₂e per employee`,
            50,
            currentY
          );
        currentY += 20;
      }

      if (intensity.emissionsPerRevenue) {
        doc
          .fontSize(11)
          .fillColor(this.colors.medium)
          .text(
            `• ${(intensity.emissionsPerRevenue * 1000).toFixed(4)} kg CO₂e per $ revenue`,
            50,
            currentY
          );
        currentY += 20;
      }

      if (intensity.emissionsPerUnit) {
        const unit = intensity.intensityUnit || "unit";
        doc
          .fontSize(11)
          .fillColor(this.colors.medium)
          .text(
            `• ${intensity.emissionsPerUnit.toFixed(4)} t CO₂e per ${unit}`,
            50,
            currentY
          );
      }
    }
  }

  /**
   * Genera desglose de emisiones por scope
   */
  private generateEmissionsBreakdown(doc: any, reportData: GhgReportData) {
    this.addPage(doc);
    this.drawHeader(doc, "Emissions Breakdown by Scope");

    let currentY = 120;

    // Descripción de scopes
    const scopeDescriptions = [
      {
        scope: "Scope 1",
        title: "Direct Emissions",
        description:
          "Direct GHG emissions from sources owned or controlled by the organization.",
        color: this.colors.scope1,
        emissions: reportData.calculation.scope1Total || 0,
      },
      {
        scope: "Scope 2",
        title: "Indirect Energy Emissions",
        description:
          "Indirect GHG emissions from purchased electricity, steam, heating, and cooling.",
        color: this.colors.scope2,
        emissions: reportData.calculation.scope2Total || 0,
      },
      {
        scope: "Scope 3",
        title: "Other Indirect Emissions",
        description:
          "All other indirect emissions in the value chain (optional for this report).",
        color: this.colors.scope3,
        emissions: reportData.calculation.scope3Total || 0,
      },
    ];

    scopeDescriptions.forEach((scope, index) => {
      if (scope.emissions > 0) {
        // Título del scope
        doc
          .fontSize(14)
          .fillColor(scope.color)
          .text(`${scope.scope}: ${scope.title}`, 50, currentY);

        currentY += 25;

        // Descripción
        doc
          .fontSize(10)
          .fillColor(this.colors.medium)
          .text(scope.description, 50, currentY, { width: 350 });

        // Emisiones
        doc
          .fontSize(16)
          .fillColor(this.colors.dark)
          .text(this.formatEmissions(scope.emissions), 420, currentY - 25);

        currentY += 40;

        // Desglose por categorías si está disponible
        const scopeBreakdown = (() => {
          if (
            scope.scope === "Scope 1" &&
            reportData.calculation.scope1Breakdown
          ) {
            return {
              categories: Object.entries(
                reportData.calculation.scope1Breakdown
              ).map(([category, emissions]) => ({
                category,
                totalCo2eEmissions: emissions * 1000,
              })),
            };
          } else if (
            scope.scope === "Scope 2" &&
            reportData.calculation.scope2Breakdown
          ) {
            return {
              categories: Object.entries(
                reportData.calculation.scope2Breakdown
              ).map(([category, emissions]) => ({
                category,
                totalCo2eEmissions: emissions * 1000,
              })),
            };
          } else if (
            scope.scope === "Scope 3" &&
            reportData.calculation.scope3Breakdown
          ) {
            return {
              categories: Object.entries(
                reportData.calculation.scope3Breakdown
              ).map(([category, emissions]) => ({
                category,
                totalCo2eEmissions: emissions * 1000,
              })),
            };
          }
          return null;
        })();

        if (
          scopeBreakdown?.categories &&
          scopeBreakdown.categories.length > 0
        ) {
          scopeBreakdown.categories.forEach((category: any) => {
            doc
              .fontSize(9)
              .fillColor(this.colors.medium)
              .text(
                `  • ${this.formatCategoryName(category.category)}: ${this.formatEmissions(category.totalCo2eEmissions / 1000)}`,
                70,
                currentY
              );
            currentY += 15;
          });
        }

        currentY += 20;
      }
    });
  }

  /**
   * Genera detalles de actividades
   */
  private generateActivityDetails(doc: any, reportData: GhgReportData) {
    this.addPage(doc);
    this.drawHeader(doc, "Activity Data Details");

    let currentY = 120;

    doc
      .fontSize(11)
      .fillColor(this.colors.medium)
      .text(
        "The following table presents the detailed activity data used in the emissions calculations:",
        50,
        currentY
      );

    currentY += 30;

    // Encabezados de tabla
    const headers = [
      "Activity",
      "Scope",
      "Amount",
      "Unit",
      "Emissions (t CO₂e)",
    ];
    const colWidths = [150, 60, 80, 60, 100];
    let x = 50;

    headers.forEach((header, index) => {
      doc
        .fontSize(10)
        .fillColor(this.colors.dark)
        .text(header, x, currentY, { width: colWidths[index] });
      x += colWidths[index];
    });

    currentY += 20;

    // Línea separadora
    doc
      .strokeColor(this.colors.light)
      .lineWidth(1)
      .moveTo(50, currentY)
      .lineTo(500, currentY)
      .stroke();

    currentY += 10;

    // Datos de actividades
    reportData.activityData.forEach((activity, index) => {
      if (currentY > 700) {
        this.addPage(doc);
        this.drawHeader(doc, "Activity Data Details (continued)");
        currentY = 120;
      }

      x = 50;
      const rowData = [
        activity.name || "N/A",
        activity.scope.replace("_", " ").toUpperCase(),
        activity.activityAmount?.toString() || "0",
        activity.activityUnit || "N/A",
        this.formatEmissions(activity.totalCo2eEmissions || 0),
      ];

      rowData.forEach((data, colIndex) => {
        doc
          .fontSize(9)
          .fillColor(this.colors.medium)
          .text(data, x, currentY, { width: colWidths[colIndex] });
        x += colWidths[colIndex];
      });

      currentY += 15;
    });
  }

  /**
   * Genera métricas de intensidad
   */
  private generateIntensityMetrics(doc: any, reportData: GhgReportData) {
    if (
      !reportData.calculation.emissionsPerEmployee ||
      !reportData.calculation.emissionsPerRevenue ||
      !reportData.calculation.emissionsPerUnit
    )
      return;

    this.addPage(doc);
    this.drawHeader(doc, "Emissions Intensity Metrics");

    let currentY = 120;

    doc
      .fontSize(11)
      .fillColor(this.colors.medium)
      .text(
        "Emissions intensity metrics provide context for the organization's emissions relative to business metrics:",
        50,
        currentY
      );

    currentY += 40;

    const intensity = {
      emissionsPerEmployee: reportData.calculation.emissionsPerEmployee,
      emissionsPerRevenue: reportData.calculation.emissionsPerRevenue,
      emissionsPerUnit: reportData.calculation.emissionsPerUnit,
      intensityUnit: reportData.calculation.intensityUnit,
    };

    const intensityMetrics = [];

    if (intensity.emissionsPerEmployee) {
      intensityMetrics.push({
        title: "Emissions per Employee",
        value: `${intensity.emissionsPerEmployee.toFixed(2)} t CO₂e`,
        description: "Total emissions divided by number of employees",
      });
    }

    if (intensity.emissionsPerRevenue) {
      intensityMetrics.push({
        title: "Emissions per Revenue",
        value: `${(intensity.emissionsPerRevenue * 1000).toFixed(4)} kg CO₂e/$`,
        description: "Total emissions divided by annual revenue",
      });
    }

    if (intensity.emissionsPerUnit) {
      const unit = intensity.intensityUnit || "unit";
      intensityMetrics.push({
        title: `Emissions per ${unit}`,
        value: `${intensity.emissionsPerUnit.toFixed(4)} t CO₂e`,
        description: `Total emissions divided by production units (${unit})`,
      });
    }

    intensityMetrics.forEach((metric, index) => {
      const cardY = currentY + index * 100;

      // Título
      doc
        .fontSize(14)
        .fillColor(this.colors.dark)
        .text(metric.title, 50, cardY);

      // Valor
      doc
        .fontSize(20)
        .fillColor(this.colors.primary)
        .text(metric.value, 50, cardY + 25);

      // Descripción
      doc
        .fontSize(10)
        .fillColor(this.colors.medium)
        .text(metric.description, 50, cardY + 55, { width: 400 });
    });
  }

  /**
   * Genera página de metodología
   */
  private generateMethodologyPage(doc: any, reportData: GhgReportData) {
    this.addPage(doc);
    this.drawHeader(doc, "Methodology & Data Sources");

    let currentY = 120;

    const methodologyText = [
      {
        title: "Reporting Standard",
        content:
          "This inventory has been prepared in accordance with the GHG Protocol Corporate Accounting and Reporting Standard (Revised Edition).",
      },
      {
        title: "Operational Boundaries",
        content:
          "The inventory includes Scope 1 and Scope 2 emissions. Scope 3 emissions are included where data is available and material.",
      },
      {
        title: "Emission Factors",
        content:
          "Emission factors are sourced from authoritative databases including EPA, DEFRA, IEA, and IPCC guidelines. All factors are regularly updated to ensure accuracy.",
      },
      {
        title: "Global Warming Potentials",
        content:
          "GWP values are based on the IPCC Fifth Assessment Report (AR5) with a 100-year time horizon.",
      },
      {
        title: "Data Quality",
        content:
          "Activity data quality varies by source. Primary data is preferred where available, with estimation methods documented for each data point.",
      },
    ];

    methodologyText.forEach((section) => {
      doc
        .fontSize(12)
        .fillColor(this.colors.dark)
        .text(section.title, 50, currentY);

      currentY += 20;

      doc
        .fontSize(10)
        .fillColor(this.colors.medium)
        .text(section.content, 50, currentY, { width: 495, align: "justify" });

      currentY += 40;
    });
  }

  /**
   * Dibuja header de página
   */
  private drawHeader(doc: any, title: string, isFirstPage: boolean = false) {
    if (!isFirstPage) {
      // Logo/marca pequeña
      doc.fontSize(10).fillColor(this.colors.primary).text("COSMO", 50, 20);
    }

    // Título
    doc
      .fontSize(isFirstPage ? 20 : 16)
      .fillColor(this.colors.dark)
      .text(title, isFirstPage ? 0 : 50, isFirstPage ? 80 : 50, {
        align: isFirstPage ? "center" : "left",
        width: isFirstPage ? doc.page.width : 495,
      });

    // Línea separadora
    if (!isFirstPage) {
      doc
        .strokeColor(this.colors.primary)
        .lineWidth(2)
        .moveTo(50, 75)
        .lineTo(545, 75)
        .stroke();
    }
  }

  /**
   * Dibuja tarjeta de métrica
   */
  private drawMetricCard(
    doc: any,
    x: number,
    y: number,
    width: number,
    height: number,
    metric: any
  ) {
    // Fondo de la tarjeta
    doc
      .rect(x, y, width, height)
      .fillColor(this.colors.light)
      .fill()
      .strokeColor(metric.color)
      .lineWidth(2)
      .stroke();

    // Título
    doc
      .fontSize(10)
      .fillColor(this.colors.medium)
      .text(metric.title, x + 15, y + 15);

    // Valor
    doc
      .fontSize(18)
      .fillColor(metric.color)
      .text(metric.value, x + 15, y + 35);
  }

  /**
   * Añade footers a todas las páginas
   */
  private addFooters(doc: any) {
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);

      doc
        .fontSize(8)
        .fillColor(this.colors.medium)
        .text(
          `COSMO GHG Emissions Report | Page ${i + 1} of ${range.count} | Generated ${new Date().toLocaleDateString()}`,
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

  private formatEmissions(value: number): string {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(2)} kt CO₂e`;
    }
    return `${value.toFixed(2)} t CO₂e`;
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

  private formatCategoryName(category: string): string {
    return category
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l: string) => l.toUpperCase());
  }
}
