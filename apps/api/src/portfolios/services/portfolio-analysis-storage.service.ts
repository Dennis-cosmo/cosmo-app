import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PortfolioAnalysis } from "@cosmo/database";

@Injectable()
export class PortfolioAnalysisStorageService {
  constructor(
    @InjectRepository(PortfolioAnalysis)
    private portfolioAnalysisRepository: Repository<PortfolioAnalysis>
  ) {}

  async saveAnalysis(
    portfolioId: string,
    analysisData: any,
    metadata: {
      confidenceLevel: number;
      dataQuality: string;
      analysisDate: Date;
      processingTime: number;
      aiProvider: string;
    }
  ): Promise<PortfolioAnalysis> {
    const analysis = this.portfolioAnalysisRepository.create({
      portfolioId,
      analysisData,
      metadata,
      status: "completed",
    });

    return await this.portfolioAnalysisRepository.save(analysis);
  }

  async getLatestAnalysis(
    portfolioId: string
  ): Promise<PortfolioAnalysis | null> {
    return await this.portfolioAnalysisRepository.findOne({
      where: { portfolioId, status: "completed" },
      order: { createdAt: "DESC" },
    });
  }

  async createPendingAnalysis(portfolioId: string): Promise<PortfolioAnalysis> {
    const analysis = this.portfolioAnalysisRepository.create({
      portfolioId,
      analysisData: null,
      metadata: {
        confidenceLevel: 0,
        dataQuality: "pending",
        analysisDate: new Date(),
        processingTime: 0,
        aiProvider: "pending",
      },
      status: "pending",
    });

    return await this.portfolioAnalysisRepository.save(analysis);
  }

  async updateAnalysisStatus(
    analysisId: string,
    status: "pending" | "processing" | "completed" | "failed",
    errorMessage?: string
  ): Promise<void> {
    await this.portfolioAnalysisRepository.update(analysisId, {
      status,
      errorMessage,
    });
  }

  async updateAnalysisData(
    analysisId: string,
    analysisData: any,
    metadata: {
      confidenceLevel: number;
      dataQuality: string;
      analysisDate: Date;
      processingTime: number;
      aiProvider: string;
    }
  ): Promise<void> {
    await this.portfolioAnalysisRepository.update(analysisId, {
      analysisData,
      metadata,
      status: "completed",
    });
  }
}

