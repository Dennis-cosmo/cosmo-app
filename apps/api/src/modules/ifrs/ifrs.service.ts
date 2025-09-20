import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { IFRSReport } from "@cosmo/database";
import { IfrsExcelGeneratorService } from "./services/ifrs-excel-generator.service";
import { S3Service } from "../../common/services/s3.service";

@Injectable()
export class IFRSService {
  private readonly logger = new Logger(IFRSService.name);
  private readonly CACHE_TTL = 3600; // 1 hour cache

  constructor(
    @InjectRepository(IFRSReport)
    private ifrsRepository: Repository<IFRSReport>,
    private readonly excelGeneratorService: IfrsExcelGeneratorService,
    private readonly s3Service: S3Service
  ) {}

  async createReport(
    data: Partial<IFRSReport>,
    companyId: number
  ): Promise<IFRSReport> {
    // Create basic report with analysis
    const report = this.ifrsRepository.create({
      ...data,
      companyId,
      aiAnalysis: {
        risks: {
          high: [],
          medium: [],
          low: [],
        },
        opportunities: [],
        recommendations: [],
        complianceScore: 0,
        sustainabilityScore: 0,
      },
    });

    const savedReport = await this.ifrsRepository.save(report);

    try {
      // Generate Excel report from templates
      const excelBuffer = await this.excelGeneratorService.generateIFRSExcelReport({
        report: savedReport,
        companyName: `Company ${companyId}`, // You might want to get the actual company name
        reportDate: new Date(),
        generatedBy: 'COSMO Platform'
      });

      // Upload Excel to S3
      const fileName = `ifrs_report_${new Date().getTime()}.xlsx`;
      const excelUrl = await this.s3Service.uploadExcel(
        excelBuffer,
        fileName,
        companyId.toString(),
        savedReport.id.toString()
      );

      // Update report with Excel URL
      savedReport.pdfUrl = excelUrl; // Reusing the pdfUrl field for Excel URL
      await this.ifrsRepository.save(savedReport);

      this.logger.log(
        `Generated and stored Excel report for IFRS report ${savedReport.id}`
      );
    } catch (error: any) {
      this.logger.error(
        `Error processing IFRS report ${savedReport.id}: ${
          error?.message || "Unknown error"
        }`
      );
      // Don't throw the error as we still want to return the saved report
    }

    return savedReport;
  }

  async getReportById(id: number): Promise<IFRSReport> {
    // Get from database if not in cache
    const report = await this.ifrsRepository.findOne({
      where: { id },
      relations: ["company"],
    });
    if (!report) {
      throw new Error(`IFRSReport with id ${id} not found`);
    }

    return report;
  }

  async getCompanyReports(companyId: number): Promise<IFRSReport[]> {
    return this.ifrsRepository.find({
      where: { companyId },
      order: { createdAt: "DESC" },
      relations: ["company"],
    });
  }

  async updateReport(
    id: number,
    data: Partial<IFRSReport>
  ): Promise<IFRSReport> {
    await this.ifrsRepository.update(id, data);
    return this.getReportById(id);
  }

  async deleteReport(id: number): Promise<void> {
    await this.ifrsRepository.delete(id);
  }
}
