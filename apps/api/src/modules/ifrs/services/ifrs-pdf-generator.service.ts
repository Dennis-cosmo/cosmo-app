import { Injectable, Logger } from '@nestjs/common';
const PDFDocument = require("pdfkit");

@Injectable()
export class IfrsPdfGeneratorService {
  private readonly logger = new Logger(IfrsPdfGeneratorService.name);

  // Color palette matching COSMO theme
  private readonly colors = {
    primary: "#667FFF", // COSMO Blue Primary
    secondary: "#00FF9D", // COSMO Green Secondary
    dark: "#1A1A1A", // COSMO Background Dark
    darker: "#111111", // COSMO Background Darker
    medium: "#666666", // COSMO Gray Medium
    light: "#F5F5F5", // COSMO Gray Light
    white: "#FFFFFF",
    success: "#22C55E", // Success State
    warning: "#F59E0B", // Warning State
    danger: "#EF4444", // Error State
    purple: "#9333EA", // COSMO Purple
    accent: "#3B82F6", // COSMO Blue Accent
    eco: "#16A34A", // COSMO Eco Green
  };

  async generateIFRSReport(reportData: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
          info: {
            Title: `IFRS Sustainability Report - ${reportData.companyName || 'Company'}`,
            Author: "COSMO Sustainability Platform",
            Subject: "IFRS Sustainability Report",
            Keywords: "IFRS, sustainability, ESG, climate, governance",
            Creator: "COSMO",
          },
        });

        const chunks: Buffer[] = [];
        doc.on("data", (chunk: Buffer) => chunks.push(chunk));
        doc.on("end", () => resolve(Buffer.concat(chunks)));
        doc.on("error", (err: any) => reject(err));

        // Generate report content
        this.generateCoverPage(doc, reportData);
        this.generateExecutiveSummary(doc, reportData);
        this.generateSustainabilitySection(doc, reportData);
        this.generateClimateSection(doc, reportData);
        this.generateMethodologyPage(doc);
        this.addFooters(doc);

        doc.end();
      } catch (error: any) {
        this.logger.error(`Error generating IFRS PDF: ${error.message}`);
        reject(error);
      }
    });
  }

  private generateCoverPage(doc: any, reportData: any) {
    // Header with logo
    this.drawHeader(doc, "IFRS SUSTAINABILITY REPORT", true);

    let currentY = 180;

    // Company name
    doc
      .fontSize(28)
      .fillColor(this.colors.dark)
      .text(reportData.companyName || 'Company', 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 60;

    // Sector and Activity
    doc
      .fontSize(16)
      .fillColor(this.colors.primary)
      .text(`Sector: ${reportData.sector}`, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 30;

    doc
      .fontSize(16)
      .fillColor(this.colors.primary)
      .text(`Activity: ${reportData.activity}`, 0, currentY, {
        align: "center",
        width: doc.page.width,
      });

    currentY += 80;

    // Reporting period
    doc
      .fontSize(12)
      .fillColor(this.colors.medium)
      .text(
        `Reporting Period: ${this.formatDate(reportData.reportingPeriodStart)} - ${this.formatDate(reportData.reportingPeriodEnd)}`,
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );

    currentY += 30;

    // Generation date
    doc
      .fontSize(10)
      .fillColor(this.colors.medium)
      .text(
        `Report Generated: ${this.formatDate(new Date())}`,
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );

    currentY += 60;

    // Standard used
    doc
      .fontSize(12)
      .fillColor(this.colors.dark)
      .text(
        "Prepared in accordance with IFRS S1 and S2 Standards",
        0,
        currentY,
        {
          align: "center",
          width: doc.page.width,
        }
      );
  }

  private generateExecutiveSummary(doc: any, reportData: any) {
    this.addPage(doc);
    this.drawHeader(doc, "Executive Summary");

    let currentY = 120;

    doc
      .fontSize(14)
      .fillColor(this.colors.dark)
      .text("Sustainability and Climate-Related Disclosures", 50, currentY);

    currentY += 30;

    doc
      .fontSize(11)
      .fillColor(this.colors.medium)
      .text(
        `This report presents the sustainability and climate-related disclosures for ${reportData.companyName || 'Company'} ` +
        `for the reporting period from ${this.formatDate(reportData.reportingPeriodStart)} to ${this.formatDate(reportData.reportingPeriodEnd)}. ` +
        "The report has been prepared in accordance with IFRS S1 General Requirements for Disclosure of Sustainability-related Financial Information and " +
        "IFRS S2 Climate-related Disclosures standards.",
        50,
        currentY,
        { width: 495, align: "justify" }
      );
  }

  private generateSustainabilitySection(doc: any, reportData: any) {
    this.addPage(doc);
    this.drawHeader(doc, "Sustainability-Related Disclosures");

    let currentY = 120;

    const sections = [
      {
        title: "Governance",
        content: reportData.sustainabilityReport?.governance?.description || 'No governance information provided.',
      },
      {
        title: "Strategy",
        content: reportData.sustainabilityReport?.strategy?.description || 'No strategy information provided.',
      },
      {
        title: "Risk Management",
        content: reportData.sustainabilityReport?.riskManagement?.processes || 'No risk management information provided.',
      },
      {
        title: "Metrics and Targets",
        content: this.formatMetrics(reportData.sustainabilityReport?.metrics),
      },
    ];

    sections.forEach(section => {
      if (currentY > 650) {
        this.addPage(doc);
        this.drawHeader(doc, "Sustainability-Related Disclosures (continued)");
        currentY = 120;
      }

      doc
        .fontSize(14)
        .fillColor(this.colors.dark)
        .text(section.title, 50, currentY);

      currentY += 25;

      doc
        .fontSize(11)
        .fillColor(this.colors.medium)
        .text(section.content, 50, currentY, { width: 495, align: "justify" });

      currentY += 80;
    });
  }

  private generateClimateSection(doc: any, reportData: any) {
    this.addPage(doc);
    this.drawHeader(doc, "Climate-Related Disclosures");

    let currentY = 120;

    const sections = [
      {
        title: "Climate Strategy",
        content: reportData.climateReport?.strategy?.transition || 'No climate strategy information provided.',
      },
      {
        title: "Physical Climate Risks",
        content: reportData.climateReport?.strategy?.physicalRisks || 'No physical risks information provided.',
      },
      {
        title: "Climate Risk Management",
        content: reportData.climateReport?.riskManagement?.processes || 'No climate risk management information provided.',
      },
      {
        title: "GHG Emissions",
        content: this.formatEmissions(reportData.climateReport?.metrics?.emissions),
      },
    ];

    sections.forEach(section => {
      if (currentY > 650) {
        this.addPage(doc);
        this.drawHeader(doc, "Climate-Related Disclosures (continued)");
        currentY = 120;
      }

      doc
        .fontSize(14)
        .fillColor(this.colors.dark)
        .text(section.title, 50, currentY);

      currentY += 25;

      doc
        .fontSize(11)
        .fillColor(this.colors.medium)
        .text(section.content, 50, currentY, { width: 495, align: "justify" });

      currentY += 80;
    });
  }

  private generateMethodologyPage(doc: any) {
    this.addPage(doc);
    this.drawHeader(doc, "Methodology & Standards");

    let currentY = 120;

    const methodologyText = [
      {
        title: "Reporting Standards",
        content: "This report has been prepared in accordance with the IFRS Sustainability Disclosure Standards, specifically IFRS S1 and IFRS S2.",
      },
      {
        title: "Materiality Assessment",
        content: "The report content is based on a materiality assessment that identifies sustainability-related risks and opportunities that could reasonably be expected to affect the entity's cash flows, access to finance, or cost of capital over any time horizon.",
      },
      {
        title: "Data Quality",
        content: "Information presented in this report is based on the best available data and methodologies for measuring and tracking sustainability and climate-related metrics.",
      },
      {
        title: "Forward-Looking Statements",
        content: "This report contains forward-looking statements about our sustainability and climate-related goals, commitments, and initiatives. These statements are based on current expectations and assumptions that are subject to risks and uncertainties.",
      },
    ];

    methodologyText.forEach(section => {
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

  private drawHeader(doc: any, title: string, isFirstPage: boolean = false) {
    if (!isFirstPage) {
      // Small logo/brand
      doc.fontSize(10).fillColor(this.colors.primary).text("COSMO", 50, 20);
    }

    // Title
    doc
      .fontSize(isFirstPage ? 20 : 16)
      .fillColor(this.colors.dark)
      .text(title, isFirstPage ? 0 : 50, isFirstPage ? 80 : 50, {
        align: isFirstPage ? "center" : "left",
        width: isFirstPage ? doc.page.width : 495,
      });

    // Separator line
    if (!isFirstPage) {
      doc
        .strokeColor(this.colors.primary)
        .lineWidth(2)
        .moveTo(50, 75)
        .lineTo(545, 75)
        .stroke();
    }
  }

  private addFooters(doc: any) {
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);

      doc
        .fontSize(8)
        .fillColor(this.colors.medium)
        .text(
          `COSMO IFRS Sustainability Report | Page ${i + 1} of ${range.count} | Generated ${new Date().toLocaleDateString()}`,
          0,
          doc.page.height - 30,
          { align: "center", width: doc.page.width }
        );
    }
  }

  private addPage(doc: any) {
    doc.addPage();
  }

  // Helper methods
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

  private formatMetrics(metrics: any): string {
    if (!metrics) return 'No metrics information provided.';

    let text = '';
    if (metrics.targets && metrics.targets.length > 0) {
      text += "Targets:\n" + metrics.targets.map((t: string) => `• ${t}`).join("\n") + "\n\n";
    }
    if (metrics.methodologies) {
      text += `Methodologies:\n${metrics.methodologies}`;
    }
    return text || 'No specific metrics provided.';
  }

  private formatEmissions(emissions: any): string {
    if (!emissions) return 'No emissions data provided.';

    return `
    Scope 1: ${emissions.scope1 || 0} tCO₂e
    Scope 2: ${emissions.scope2 || 0} tCO₂e
    Scope 3: ${emissions.scope3 || 0} tCO₂e
    `;
  }
}
