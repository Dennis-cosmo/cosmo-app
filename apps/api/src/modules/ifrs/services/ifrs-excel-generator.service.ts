import { Injectable, Logger } from "@nestjs/common";
import { IFRSReport } from "@cosmo/database";
import * as ExcelJS from "exceljs";
import * as path from "path";

export interface IFRSExcelReportData {
  report: IFRSReport;
  companyName: string;
  reportDate: Date;
  generatedBy?: string;
}

@Injectable()
export class IfrsExcelGeneratorService {
  private readonly logger = new Logger(IfrsExcelGeneratorService.name);

  /**
   * Generates Excel reports from IFRS templates with company data
   */
  async generateIFRSExcelReport(
    reportData: IFRSExcelReportData
  ): Promise<Buffer> {
    try {
      this.logger.log(
        `Generating Excel report for company: ${reportData.companyName}`
      );

      // Create a new workbook
      const workbook = new ExcelJS.Workbook();

      // Load the IFRS S1 template
      const s1TemplatePath = path.join(
        process.cwd(),
        "taxonomies/excel-sources/Appendix A IFRS S1 Sample Worksheet.xlsx"
      );
      const s1Workbook = new ExcelJS.Workbook();
      await s1Workbook.xlsx.readFile(s1TemplatePath);

      // Load the IFRS S2 template
      const s2TemplatePath = path.join(
        process.cwd(),
        "taxonomies/excel-sources/Appendix B IFRS S2 Sample Worksheet.xlsx"
      );
      const s2Workbook = new ExcelJS.Workbook();
      await s2Workbook.xlsx.readFile(s2TemplatePath);

      // Copy S1 sheets to the new workbook
      await this.copyWorksheet(
        s1Workbook,
        workbook,
        "IFRS S1 - General Requirements"
      );

      // Copy S2 sheets to the new workbook
      await this.copyWorksheet(
        s2Workbook,
        workbook,
        "IFRS S2 - Climate Disclosures"
      );

      // Add company data to the worksheets
      await this.populateCompanyData(workbook, reportData);

      // Generate the Excel buffer
      const buffer = await workbook.xlsx.writeBuffer();

      this.logger.log(
        `Excel report generated successfully for ${reportData.companyName}`
      );
      return Buffer.from(buffer);
    } catch (error: any) {
      this.logger.error(
        `Error generating Excel report: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  /**
   * Copies a worksheet from source to destination workbook
   */
  private async copyWorksheet(
    sourceWorkbook: ExcelJS.Workbook,
    targetWorkbook: ExcelJS.Workbook,
    newSheetName: string
  ): Promise<void> {
    sourceWorkbook.eachSheet((sourceWorksheet: ExcelJS.Worksheet, sheetId: number) => {
      // Create new worksheet in target workbook
      const targetWorksheet = targetWorkbook.addWorksheet(newSheetName);

      // Copy all rows and cells
      sourceWorksheet.eachRow((sourceRow: ExcelJS.Row, rowNumber: number) => {
        const targetRow = targetWorksheet.getRow(rowNumber);

        sourceRow.eachCell((sourceCell: ExcelJS.Cell, colNumber: number) => {
          const targetCell = targetRow.getCell(colNumber);

          // Copy cell value
          targetCell.value = sourceCell.value;

          // Copy cell formatting
          if (sourceCell.font) {
            targetCell.font = { ...sourceCell.font };
          }
          if (sourceCell.fill) {
            targetCell.fill = { ...sourceCell.fill };
          }
          if (sourceCell.border) {
            targetCell.border = { ...sourceCell.border };
          }
          if (sourceCell.alignment) {
            targetCell.alignment = { ...sourceCell.alignment };
          }
        });
      });

      // Copy column widths
      sourceWorksheet.columns.forEach((sourceColumn: Partial<ExcelJS.Column>, index: number) => {
        if (sourceColumn.width) {
          targetWorksheet.getColumn(index + 1).width = sourceColumn.width;
        }
      });

      // Copy row heights
      sourceWorksheet.eachRow((sourceRow: ExcelJS.Row, rowNumber: number) => {
        if (sourceRow.height) {
          targetWorksheet.getRow(rowNumber).height = sourceRow.height;
        }
      });
    });
  }

  /**
   * Populates company-specific data into the Excel worksheets
   */
  private async populateCompanyData(
    workbook: ExcelJS.Workbook,
    reportData: IFRSExcelReportData
  ): Promise<void> {
    // Add a summary sheet with company information
    const summarySheet = workbook.addWorksheet("Company Summary", {
      properties: { tabColor: { argb: "FF3E9D0A" } },
    });

    // Company information section
    summarySheet.getCell("A1").value = "IFRS Sustainability Report";
    summarySheet.getCell("A1").font = {
      size: 16,
      bold: true,
      color: { argb: "FF3E9D0A" },
    };

    summarySheet.getCell("A3").value = "Company Information";
    summarySheet.getCell("A3").font = { size: 14, bold: true };

    summarySheet.getCell("A4").value = "Company Name:";
    summarySheet.getCell("B4").value = reportData.companyName;

    summarySheet.getCell("A5").value = "Report Date:";
    summarySheet.getCell("B5").value =
      reportData.reportDate.toLocaleDateString();

    summarySheet.getCell("A6").value = "Report ID:";
    summarySheet.getCell("B6").value = reportData.report.id;

    summarySheet.getCell("A7").value = "Generated By:";
    summarySheet.getCell("B7").value =
      reportData.generatedBy || "COSMO Platform";

    // AI Analysis Summary
    summarySheet.getCell("A9").value = "AI Analysis Summary";
    summarySheet.getCell("A9").font = { size: 14, bold: true };

    if (reportData.report.aiAnalysis) {
      const analysis = reportData.report.aiAnalysis;

      summarySheet.getCell("A10").value = "Compliance Score:";
      summarySheet.getCell("B10").value = `${analysis.complianceScore}%`;

      summarySheet.getCell("A11").value = "Sustainability Score:";
      summarySheet.getCell("B11").value = `${analysis.sustainabilityScore}%`;

      // Risks summary
      summarySheet.getCell("A13").value = "Risk Summary:";
      summarySheet.getCell("A13").font = { bold: true };

      summarySheet.getCell("A14").value = "High Risks:";
      summarySheet.getCell("B14").value = analysis.risks.high.length;

      summarySheet.getCell("A15").value = "Medium Risks:";
      summarySheet.getCell("B15").value = analysis.risks.medium.length;

      summarySheet.getCell("A16").value = "Low Risks:";
      summarySheet.getCell("B16").value = analysis.risks.low.length;

      summarySheet.getCell("A17").value = "Opportunities:";
      summarySheet.getCell("B17").value = analysis.opportunities.length;

      summarySheet.getCell("A18").value = "Recommendations:";
      summarySheet.getCell("B18").value = analysis.recommendations.length;
    }

    // Add detailed data to IFRS S1 sheet
    await this.populateIFRSS1Data(workbook, reportData);

    // Add detailed data to IFRS S2 sheet
    await this.populateIFRSS2Data(workbook, reportData);

    // Auto-fit columns for summary sheet
    summarySheet.columns.forEach((column: Partial<ExcelJS.Column>) => {
      if (!column.width) {
        column.width = 20;
      }
    });
  }

  /**
   * Populates IFRS S1 specific data
   */
  private async populateIFRSS1Data(
    workbook: ExcelJS.Workbook,
    reportData: IFRSExcelReportData
  ): Promise<void> {
    const s1Sheet = workbook.getWorksheet("IFRS S1 - General Requirements");
    if (!s1Sheet) return;

    // Add company data in a dedicated section
    const dataStartRow = 20; // Start after the template content

    s1Sheet.getCell(`A${dataStartRow}`).value = "COMPANY DATA - IFRS S1";
    s1Sheet.getCell(`A${dataStartRow}`).font = {
      size: 14,
      bold: true,
      color: { argb: "FF3E9D0A" },
    };

    s1Sheet.getCell(`A${dataStartRow + 1}`).value = "Company:";
    s1Sheet.getCell(`B${dataStartRow + 1}`).value = reportData.companyName;

    s1Sheet.getCell(`A${dataStartRow + 2}`).value = "Report Date:";
    s1Sheet.getCell(`B${dataStartRow + 2}`).value =
      reportData.reportDate.toLocaleDateString();

    // Add sustainability metrics if available
    const sustainabilityMetrics = (reportData.report as any)
      .sustainabilityMetrics;
    if (sustainabilityMetrics) {
      s1Sheet.getCell(`A${dataStartRow + 4}`).value = "Sustainability Metrics:";
      s1Sheet.getCell(`A${dataStartRow + 4}`).font = { bold: true };

      let currentRow = dataStartRow + 5;
      Object.entries(sustainabilityMetrics).forEach(([key, value]) => {
        s1Sheet.getCell(`A${currentRow}`).value = key;
        s1Sheet.getCell(`B${currentRow}`).value = value as
          | string
          | number
          | boolean
          | Date
          | null;
        currentRow++;
      });
    }
  }

  /**
   * Populates IFRS S2 specific data
   */
  private async populateIFRSS2Data(
    workbook: ExcelJS.Workbook,
    reportData: IFRSExcelReportData
  ): Promise<void> {
    const s2Sheet = workbook.getWorksheet("IFRS S2 - Climate Disclosures");
    if (!s2Sheet) return;

    // Add company data in a dedicated section
    const dataStartRow = 20; // Start after the template content

    s2Sheet.getCell(`A${dataStartRow}`).value = "COMPANY DATA - IFRS S2";
    s2Sheet.getCell(`A${dataStartRow}`).font = {
      size: 14,
      bold: true,
      color: { argb: "FF3E9D0A" },
    };

    s2Sheet.getCell(`A${dataStartRow + 1}`).value = "Company:";
    s2Sheet.getCell(`B${dataStartRow + 1}`).value = reportData.companyName;

    s2Sheet.getCell(`A${dataStartRow + 2}`).value = "Report Date:";
    s2Sheet.getCell(`B${dataStartRow + 2}`).value =
      reportData.reportDate.toLocaleDateString();

    // Add climate-specific metrics if available
    const climateMetrics = (reportData.report as any).climateMetrics;
    if (climateMetrics) {
      s2Sheet.getCell(`A${dataStartRow + 4}`).value = "Climate Metrics:";
      s2Sheet.getCell(`A${dataStartRow + 4}`).font = { bold: true };

      let currentRow = dataStartRow + 5;
      Object.entries(climateMetrics).forEach(
        ([key, value]) => {
          s2Sheet.getCell(`A${currentRow}`).value = key;
          s2Sheet.getCell(`B${currentRow}`).value = value as string | number | boolean | Date | null;
          currentRow++;
        }
      );
    }

    // Add risk analysis if available
    if (reportData.report.aiAnalysis?.risks) {
      s2Sheet.getCell(`A${dataStartRow + 10}`).value = "Climate Risk Analysis:";
      s2Sheet.getCell(`A${dataStartRow + 10}`).font = { bold: true };

      let currentRow = dataStartRow + 11;
      const risks = reportData.report.aiAnalysis.risks;

      s2Sheet.getCell(`A${currentRow}`).value = "High Priority Climate Risks:";
      s2Sheet.getCell(`A${currentRow}`).font = {
        bold: true,
        color: { argb: "FFEF4444" },
      };
      currentRow++;

      risks.high.forEach((risk, index) => {
        s2Sheet.getCell(`A${currentRow}`).value = `${index + 1}. ${risk}`;
        currentRow++;
      });

      s2Sheet.getCell(`A${currentRow}`).value =
        "Medium Priority Climate Risks:";
      s2Sheet.getCell(`A${currentRow}`).font = {
        bold: true,
        color: { argb: "FFF59E0B" },
      };
      currentRow++;

      risks.medium.forEach((risk, index) => {
        s2Sheet.getCell(`A${currentRow}`).value = `${index + 1}. ${risk}`;
        currentRow++;
      });
    }
  }
}
