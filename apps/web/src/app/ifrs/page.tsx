"use client";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { ifrsMetrics } from "../../data/ifrs-metrics";
import SectorSpecificQuestions from "../../components/SectorSpecificQuestions";

interface IFRSFormData {
  sector: string;
  activity: string;
  reportingPeriodStart: Date;
  reportingPeriodEnd: Date;
  sustainabilityReport: {
    governance: {
      description: string;
      processes: string;
      responsibilities: string;
      oversight: string;
    };
    strategy: {
      description: string;
      timeHorizons: string;
      risks: string;
      opportunities: string;
      impact: string;
    };
    riskManagement: {
      processes: string;
      integration: string;
      identification: string;
      prioritization: string;
    };
    metrics: {
      targets: string[];
      performance: Record<string, number>;
      methodologies: string;
    };
  };
  climateReport: {
    strategy: {
      transition: string;
      physicalRisks: string;
      opportunities: string;
      resilience: string;
    };
    riskManagement: {
      processes: string;
      integration: string;
      mitigation: string;
    };
    metrics: {
      emissions: {
        scope1: number;
        scope2: number;
        scope3: number;
      };
      targets: {
        shortTerm: string;
        mediumTerm: string;
        longTerm: string;
      };
    };
  };
}

export default function IFRSPage() {
  const form = useForm<IFRSFormData>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("sustainability");

  const onSubmit = async (data: IFRSFormData) => {
    try {
      setIsSubmitting(true);

      const response = await fetch("/api/ifrs/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Error al enviar el reporte");
      }

      const result = await response.json();
      setReportUrl(result.pdfUrl);

      // Mostrar mensaje de éxito usando alert en lugar de toast
      alert("IFRS report generated successfully!");
    } catch (error) {
      console.error("Error:", error);
      // Mostrar mensaje de error usando alert en lugar de toast
      alert("Error generating IFRS report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <h1 className="text-3xl font-bold mb-6">IFRS Sustainability Report</h1>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">
                Economic Sector
              </label>
              <select
                {...form.register("sector")}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
              >
                <option value="">Select a sector...</option>
                {ifrsMetrics.map((industry) => (
                  <option key={industry.name} value={industry.name}>
                    {industry.name}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-400">
                Select your company's main economic sector
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">
                Economic Activity
              </label>
              <select
                {...form.register("activity")}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
              >
                <option value="">Select an activity...</option>
                {form.watch("sector") && 
                  ifrsMetrics
                    .find(i => i.name === form.watch("sector"))
                    ?.activities.map((activity) => (
                      <option key={activity.name} value={activity.name}>
                        {activity.name}
                      </option>
                    ))
                }
              </select>
            </div>
          </div>
        </div>

        {form.watch("sector") && form.watch("activity") && (
          <SectorSpecificQuestions
            sector={form.watch("sector")}
            activity={form.watch("activity")}
            register={form.register}
          />
        )}

        <div className="bg-gray-900/50 rounded-xl border border-gray-700/50">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px" aria-label="Tabs">
              <button
                type="button"
                onClick={() => setActiveTab("sustainability")}
                className={`
                  w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                    activeTab === "sustainability"
                      ? "border-primary-green text-primary-green"
                      : "border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-700"
                  }`}
              >
                Sustainability Information
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("climate")}
                className={`
                  w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm ${
                    activeTab === "climate"
                      ? "border-primary-green text-primary-green"
                      : "border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-700"
                  }`}
              >
                Climate-Related Information
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "sustainability" ? (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold mb-4 text-white">
                  Sustainability Reporting Information
                </h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white">
                      Governance Structure & Oversight
                    </label>
                    <textarea
                      {...form.register(
                        "sustainabilityReport.governance.description"
                      )}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
                      placeholder="Describe your organization's governance structure for sustainability-related risks and opportunities"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white">
                      Sustainability Strategy
                    </label>
                    <textarea
                      {...form.register("sustainabilityReport.strategy.description")}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
                      placeholder="Detail your organization's strategy for addressing sustainability-related risks and opportunities"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white">
                      Risk Management Approach
                    </label>
                    <textarea
                      {...form.register("sustainabilityReport.riskManagement.processes")}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
                      placeholder="Explain how your organization identifies, assesses, and manages sustainability-related risks"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold mb-4 text-white">
                  Climate-Related Information
                </h3>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white">
                      Climate Strategy & Transition Plan
                    </label>
                    <textarea
                      {...form.register("climateReport.strategy.transition")}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
                      placeholder="Describe your organization's strategy for addressing climate-related risks and opportunities"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white">
                      Climate Risk Management
                    </label>
                    <textarea
                      {...form.register("climateReport.riskManagement.processes")}
                      rows={4}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
                      placeholder="Explain how your organization identifies, assesses, and manages climate-related risks"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium disabled:opacity-50 disabled:hover:bg-primary-green"
          >
            {isSubmitting ? "Generating Report..." : "Generate IFRS Report"}
          </button>
        </div>
      </form>

      {reportUrl && (
        <div className="mt-4 p-4 bg-gray-900/50 border border-primary-green/30 rounded-xl">
          <p className="text-primary-green">
            Your IFRS report is ready!{" "}
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-green underline hover:text-primary-green-hover"
            >
              Download Report
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
