"use client";
import { useState, useRef } from "react";
import LogoPrincipal from "../components/logos/LogoPrincipal";
import { Button } from "../components/ui/Button";
import { useTranslation } from "../hooks/useTranslation";

export default function Home() {
  const { t, tArray } = useTranslation();

  // Form feedback state
  const [leadStatus, setLeadStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [leadError, setLeadError] = useState<string>("");
  const [showToast, setShowToast] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Form submission handler
  const handleLeadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLeadStatus("loading");
    setLeadError("");
    const form = e.currentTarget;
    const data = {
      organizationName: form.organizationName.value,
      contactEmail: form.contactEmail.value,
      contactName: form.contactName.value,
      message: form.message.value,
    };
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(t("landing.contact.error"));
      setLeadStatus("success");
      setShowToast(true);
      form.reset();
      setTimeout(() => setShowToast(false), 4000);
    } catch (err: any) {
      setLeadStatus("error");
      setLeadError(err.message || t("landing.contact.unknown_error"));
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="bg-black text-white min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-eco-green/30 via-lime-accent/10 to-transparent"></div>
        <div className="absolute inset-0 bg-[url('/assets/images/pattern-grid.svg')] opacity-5"></div>

        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="container mx-auto px-4 relative z-10 pt-32 pb-20">
          <div className="max-w-5xl mx-auto text-center mb-16">
            <div className="mb-8 opacity-0 animate-[fadeIn_1s_ease-out_forwards] transform transition-all duration-700 hover:scale-105 flex items-center justify-center">
              <LogoPrincipal
                width={450}
                height={100}
                className="drop-shadow-[0_0_30px_rgba(52,211,153,0.5)]"
              />
            </div>
            <h1 className="text-6xl font-bold leading-tight mb-8 opacity-0 animate-[fadeIn_1s_ease-out_0.3s_forwards]">
              <span className="text-white">{t("landing.hero.title")} </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-500 animate-gradient-x">
                {t("landing.hero.title_highlight")}
              </span>
            </h1>
            <p className="text-2xl mb-12 text-emerald-200/90 max-w-4xl mx-auto opacity-0 animate-[fadeIn_1s_ease-out_0.6s_forwards] leading-relaxed">
              {t("landing.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-6 opacity-0 animate-[fadeIn_1s_ease-out_0.9s_forwards]">
              <Button asChild href="/auth/register" variant="primary" size="lg">
                {t("landing.hero.cta_primary")}
              </Button>
              <Button variant="secondary" size="lg">
                {t("landing.hero.cta_secondary")}
              </Button>
            </div>
          </div>

          {/* Key Metrics Dashboard Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto opacity-0 animate-[fadeIn_1s_ease-out_1.2s_forwards]">
            {[
              {
                title: t("landing.metrics.esg_reports.title"),
                value: t("landing.metrics.esg_reports.value"),
                subtitle: t("landing.metrics.esg_reports.subtitle"),
                gradient: "from-emerald-500 to-lime-400",
              },
              {
                title: t("landing.metrics.green_capital.title"),
                value: t("landing.metrics.green_capital.value"),
                subtitle: t("landing.metrics.green_capital.subtitle"),
                gradient: "from-lime-400 to-emerald-500",
              },
              {
                title: t("landing.metrics.companies.title"),
                value: t("landing.metrics.companies.value"),
                subtitle: t("landing.metrics.companies.subtitle"),
                gradient: "from-emerald-400 to-teal-400",
              },
            ].map((metric, index) => (
              <div
                key={index}
                className={`bg-cosmo-800/40 backdrop-blur-sm border border-emerald-900/30 rounded-2xl p-8 hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/10 group animate-[slideUp_0.8s_ease-out_${1.4 + index * 0.2}s_forwards] opacity-0`}
              >
                <div className="text-center">
                  <div
                    className={`text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r ${metric.gradient} group-hover:animate-pulse`}
                  >
                    {metric.value}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                    {metric.title}
                  </h3>
                  <p className="text-emerald-200/60 text-sm">
                    {metric.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Solutions Section */}
      <section className="py-24 bg-gradient-to-b from-black to-cosmo-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-lime-500/5"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-emerald-300 to-white">
              {t("landing.solutions.title")}
            </h2>
            <p className="text-xl text-emerald-200/80 max-w-3xl mx-auto">
              {t("landing.solutions.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-7xl mx-auto">
            {/* ESG Reporting */}
            <div className="group p-8 bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-102 hover:shadow-2xl hover:shadow-emerald-500/10">
              <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl flex items-center justify-center mr-4">
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {t("landing.solutions.esg_reporting.title")}
                </h3>
              </div>
              <p className="text-emerald-200/80 text-lg mb-6 leading-relaxed">
                {t("landing.solutions.esg_reporting.description")}
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {tArray("landing.solutions.esg_reporting.features").map(
                  (feature: string) => (
                    <div
                      key={feature}
                      className="flex items-center text-emerald-300"
                    >
                      <svg
                        className="w-5 h-5 mr-2 text-lime-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-sm font-medium">{feature}</span>
                    </div>
                  )
                )}
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                <p className="text-emerald-200 text-sm">
                  <strong className="text-emerald-300">
                    {t("landing.solutions.esg_reporting.automated_features")}
                  </strong>{" "}
                  {t("landing.solutions.esg_reporting.automated_description")}
                </p>
              </div>
            </div>

            {/* Green Financing */}
            <div className="group p-8 bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-102 hover:shadow-2xl hover:shadow-emerald-500/10">
              <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl flex items-center justify-center mr-4">
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {t("landing.solutions.green_financing.title")}
                </h3>
              </div>
              <p className="text-emerald-200/80 text-lg mb-6 leading-relaxed">
                {t("landing.solutions.green_financing.description")}
              </p>
              <div className="space-y-3 mb-6">
                {tArray("landing.solutions.green_financing.benefits").map(
                  (benefit: string) => (
                    <div
                      key={benefit}
                      className="flex items-start text-emerald-200"
                    >
                      <svg
                        className="w-5 h-5 mr-3 mt-0.5 text-lime-400 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                        />
                      </svg>
                      <span className="text-sm">{benefit}</span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Portfolio Builder */}
            <div className="group p-8 bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-102 hover:shadow-2xl hover:shadow-emerald-500/10">
              <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl flex items-center justify-center mr-4">
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2M7 7h10"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {t("landing.solutions.portfolio_builder.title")}
                </h3>
              </div>
              <p className="text-emerald-200/80 text-lg mb-6 leading-relaxed">
                {t("landing.solutions.portfolio_builder.description")}
              </p>
              <div className="grid grid-cols-1 gap-3 mb-6">
                {tArray("landing.solutions.portfolio_builder.features").map(
                  (feature: string) => (
                    <div
                      key={feature}
                      className="flex items-center text-emerald-200 bg-emerald-500/5 rounded-lg p-3"
                    >
                      <svg
                        className="w-4 h-4 mr-3 text-teal-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-sm font-medium">{feature}</span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Risk Analysis */}
            <div className="group p-8 bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-102 hover:shadow-2xl hover:shadow-emerald-500/10">
              <div className="flex items-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl flex items-center justify-center mr-4">
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {t("landing.solutions.risk_analysis.title")}
                </h3>
              </div>
              <p className="text-emerald-200/80 text-lg mb-6 leading-relaxed">
                {t("landing.solutions.risk_analysis.description")}
              </p>
              <div className="space-y-4">
                {[
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    ),
                    title: t(
                      "landing.solutions.risk_analysis.ghg_emissions.title"
                    ),
                    desc: t(
                      "landing.solutions.risk_analysis.ghg_emissions.description"
                    ),
                    bgColor: "from-blue-500/20 to-cyan-500/10",
                    borderColor: "border-blue-500/30",
                  },
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 text-purple-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    ),
                    title: t(
                      "landing.solutions.risk_analysis.social_impact.title"
                    ),
                    desc: t(
                      "landing.solutions.risk_analysis.social_impact.description"
                    ),
                    bgColor: "from-purple-500/20 to-pink-500/10",
                    borderColor: "border-purple-500/30",
                  },
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 text-amber-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    ),
                    title: t(
                      "landing.solutions.risk_analysis.governance.title"
                    ),
                    desc: t(
                      "landing.solutions.risk_analysis.governance.description"
                    ),
                    bgColor: "from-amber-500/20 to-orange-500/10",
                    borderColor: "border-amber-500/30",
                  },
                ].map((risk) => (
                  <div
                    key={risk.title}
                    className={`group flex items-center bg-gradient-to-r ${risk.bgColor} rounded-xl p-4 border ${risk.borderColor} hover:border-opacity-60 transition-all duration-300 hover:transform hover:scale-[1.02] hover:shadow-lg`}
                  >
                    <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center mr-4 group-hover:bg-white/15 transition-all duration-300">
                      {risk.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-semibold text-lg group-hover:text-white/90 transition-colors">
                        {risk.title}
                      </h4>
                      <p className="text-white/70 text-sm leading-relaxed">
                        {risk.desc}
                      </p>
                    </div>
                    {/* <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </div> */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPEX/OPEX Tracking Section */}
      <section className="py-24 bg-gradient-to-b from-cosmo-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-lime-500/5 via-transparent to-emerald-500/5"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-lime-400 via-emerald-400 to-teal-400">
                {t("landing.green_tracking.title")}
              </h2>
              <p className="text-xl text-emerald-200/80 max-w-3xl mx-auto">
                {t("landing.green_tracking.subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="bg-gradient-to-r from-emerald-500/10 to-lime-500/10 rounded-2xl p-8 border border-emerald-500/20">
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {t("landing.green_tracking.transparency_title")}
                  </h3>
                  <div className="space-y-4">
                    {tArray("landing.green_tracking.features").map(
                      (feature: string, index: number) => (
                        <div key={index} className="flex items-start">
                          <div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-lime-400 rounded-full flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                            <svg
                              className="w-3 h-3 text-black"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="3"
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                          </div>
                          <p className="text-emerald-200/80">{feature}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {[
                    {
                      label: t(
                        "landing.green_tracking.stats.companies_tracking.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.companies_tracking.value"
                      ),
                      color: "from-emerald-400 to-lime-400",
                    },
                    {
                      label: t(
                        "landing.green_tracking.stats.green_capex.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.green_capex.value"
                      ),
                      color: "from-lime-400 to-teal-400",
                    },
                    {
                      label: t(
                        "landing.green_tracking.stats.compliance_rate.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.compliance_rate.value"
                      ),
                      color: "from-teal-400 to-emerald-400",
                    },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      className="text-center bg-cosmo-800/40 rounded-xl p-4"
                    >
                      <div
                        className={`text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${stat.color} mb-1`}
                      >
                        {stat.value}
                      </div>
                      <div className="text-emerald-200/60 text-sm">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 rounded-3xl p-8 border border-emerald-500/20">
                <div className="mb-6">
                  <h4 className="text-xl font-bold text-white mb-4">
                    {t("landing.green_tracking.dashboard.title")}
                  </h4>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-emerald-500/10 rounded-lg p-4">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.title"
                        )}
                      </div>
                      <div className="text-emerald-200/60 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-emerald-400 font-bold text-lg">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.value"
                        )}
                      </div>
                      <div className="text-emerald-300 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.change"
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-lime-500/10 rounded-lg p-4">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.title"
                        )}
                      </div>
                      <div className="text-emerald-200/60 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lime-400 font-bold text-lg">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.value"
                        )}
                      </div>
                      <div className="text-lime-300 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.change"
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-teal-500/10 rounded-lg p-4">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.title"
                        )}
                      </div>
                      <div className="text-emerald-200/60 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-teal-400 font-bold text-lg">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.value"
                        )}
                      </div>
                      <div className="text-teal-300 text-sm">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.status"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gradient-to-b from-cosmo-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-lime-500/5 via-transparent to-emerald-500/5"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-emerald-300 to-white">
              {t("landing.values.title")}
            </h2>
            <p className="text-xl text-emerald-200/80 max-w-3xl mx-auto">
              {t("landing.values.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {[
              {
                icon: (
                  <svg
                    className="w-12 h-12 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                ),
                title: t("landing.values.purpose_driven.title"),
                description: t("landing.values.purpose_driven.description"),
              },
              {
                icon: (
                  <svg
                    className="w-12 h-12 text-lime-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                ),
                title: t("landing.values.transparency.title"),
                description: t("landing.values.transparency.description"),
              },
              {
                icon: (
                  <svg
                    className="w-12 h-12 text-teal-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                ),
                title: t("landing.values.collaboration.title"),
                description: t("landing.values.collaboration.description"),
              },
              {
                icon: (
                  <svg
                    className="w-12 h-12 text-emerald-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                ),
                title: t("landing.values.data_driven.title"),
                description: t("landing.values.data_driven.description"),
              },
            ].map((value, index) => (
              <div
                key={index}
                className="group bg-gradient-to-br from-cosmo-800/40 to-cosmo-900/30 backdrop-blur-sm border border-emerald-900/30 rounded-3xl p-8 text-center hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10"
              >
                <div className="w-24 h-24 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  {value.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors">
                  {value.title}
                </h3>
                <p className="text-emerald-200/70 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Serve Section */}
      <section className="py-24 bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-lime-500/5 animate-gradient-x"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-emerald-300 to-white">
              {t("landing.segments.title")}
            </h2>
            <p className="text-xl text-emerald-200/80 max-w-3xl mx-auto">
              {t("landing.segments.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {[
              {
                title: t("landing.segments.companies.title"),
                icon: (
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                ),
                subtitle: t("landing.segments.companies.subtitle"),
                benefits: tArray("landing.segments.companies.benefits"),
                cta: t("landing.segments.companies.cta"),
              },
              {
                title: t("landing.segments.investors.title"),
                icon: (
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                ),
                subtitle: t("landing.segments.investors.subtitle"),
                benefits: tArray("landing.segments.investors.benefits"),
                cta: t("landing.segments.investors.cta"),
              },
              {
                title: t("landing.segments.banks.title"),
                icon: (
                  <svg
                    className="w-16 h-16 text-emerald-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M4 7l8-4 8 4M6 7v14M18 7v14"
                    />
                  </svg>
                ),
                subtitle: t("landing.segments.banks.subtitle"),
                benefits: tArray("landing.segments.banks.benefits"),
                cta: t("landing.segments.banks.cta"),
              },
            ].map((segment, index) => (
              <div
                key={index}
                className="group bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl p-8 hover:border-emerald-500/50 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/10"
              >
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    {segment.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors mb-2">
                    {segment.title}
                  </h3>
                  <p className="text-emerald-200/60">{segment.subtitle}</p>
                </div>

                <div className="space-y-3 mb-8">
                  {segment.benefits.map((benefit: string, idx: number) => (
                    <div key={idx} className="flex items-start">
                      <svg
                        className="w-5 h-5 mr-3 mt-0.5 text-lime-400 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      <span className="text-emerald-200/80 text-sm">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => (window.location.href = "/auth/register")}
                >
                  {segment.cta}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-24 bg-gradient-to-b from-black to-cosmo-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-lime-500/5"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-5xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-500">
                  {t("landing.about.title")}
                </h2>
                <p className="text-xl text-emerald-200/90 mb-8 leading-relaxed">
                  {t("landing.about.description")}
                </p>

                <div className="space-y-8 mb-8">
                  <div className="relative group">
                    <div className="absolute -inset-2 bg-gradient-to-r from-emerald-400/20 via-lime-400/20 to-emerald-400/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
                    <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-emerald-400/20 rounded-2xl p-6 hover:border-emerald-400/40 transition-all duration-500">
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-gradient-to-br from-emerald-400/10 to-lime-400/10 rounded-full border border-emerald-400/30 flex items-center justify-center backdrop-blur-sm">
                            <svg
                              className="w-8 h-8 text-emerald-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M13 10V3L4 14h7v7l9-11h-7z"
                              />
                            </svg>
                          </div>
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-lime-400 to-emerald-400 rounded-full flex items-center justify-center">
                            <svg
                              className="w-3 h-3 text-black"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors">
                            {t("landing.about.mission.title")}
                          </h3>
                          <p className="text-slate-300 leading-relaxed">
                            {t("landing.about.mission.description")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute -inset-2 bg-gradient-to-r from-lime-400/20 via-teal-400/20 to-lime-400/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100"></div>
                    <div className="relative bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-sm border border-lime-400/20 rounded-2xl p-6 hover:border-lime-400/40 transition-all duration-500">
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <div className="w-16 h-16 bg-gradient-to-br from-lime-400/10 to-teal-400/10 rounded-full border border-lime-400/30 flex items-center justify-center backdrop-blur-sm">
                            <svg
                              className="w-8 h-8 text-lime-300"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          </div>
                          <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-teal-400 to-lime-400 rounded-full flex items-center justify-center">
                            <svg
                              className="w-3 h-3 text-black"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-lime-300 transition-colors">
                            {t("landing.about.vision.title")}
                          </h3>
                          <p className="text-slate-300 leading-relaxed">
                            {t("landing.about.vision.description")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <Button
                  asChild
                  href="/auth/register"
                  variant="primary"
                  size="lg"
                >
                  {t("landing.about.cta")}
                  <svg
                    className="w-5 h-5 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {[
                  {
                    icon: (
                      <svg
                        className="w-10 h-10 text-emerald-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                    ),
                    title: t("landing.values.purpose_driven.title"),
                    desc: t("landing.values.purpose_driven.description"),
                  },
                  {
                    icon: (
                      <svg
                        className="w-10 h-10 text-emerald-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                        />
                      </svg>
                    ),
                    title: t("landing.values.transparency.title"),
                    desc: t("landing.values.transparency.description"),
                  },
                  {
                    icon: (
                      <svg
                        className="w-10 h-10 text-emerald-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    ),
                    title: t("landing.values.collaboration.title"),
                    desc: t("landing.values.collaboration.description"),
                  },
                  {
                    icon: (
                      <svg
                        className="w-10 h-10 text-emerald-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    ),
                    title: t("landing.values.data_driven.title"),
                    desc: t("landing.values.data_driven.description"),
                  },
                ].map((value, index) => (
                  <div
                    key={index}
                    className="group relative overflow-hidden bg-gradient-to-br from-emerald-500/20 to-lime-500/10 backdrop-blur-sm border border-emerald-400/20 rounded-3xl p-6 hover:border-emerald-400/40 transition-all duration-500 hover:transform hover:scale-[1.03] hover:shadow-2xl hover:shadow-emerald-500/20"
                  >
                    {/* Animated background glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Floating particles effect */}
                    <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-400/30 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-700"></div>
                    <div className="absolute bottom-4 left-4 w-1 h-1 bg-lime-400/40 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-all duration-500 delay-200"></div>

                    <div className="relative z-10">
                      <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/10 to-lime-500/5 backdrop-blur-sm border border-emerald-400/30 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                        {value.icon}
                      </div>
                      <h4 className="text-lg font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors duration-300">
                        {value.title}
                      </h4>
                      <p className="text-white/70 text-sm leading-relaxed group-hover:text-white/90 transition-colors duration-300">
                        {value.desc}
                      </p>

                      {/* Progress indicator */}
                      <div className="mt-4 h-0.5 bg-emerald-400/20 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-cosmo-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-lime-500/5 to-emerald-500/10 animate-gradient-x"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-5xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-500">
              {t("landing.cta_section.title")}
            </h2>
            <p className="text-xl text-emerald-200/90 mb-12 leading-relaxed">
              {t("landing.cta_section.subtitle")}
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-6 mb-16">
              <Button asChild href="/auth/register" variant="primary" size="xl">
                {t("landing.cta_section.cta_primary")}
              </Button>
              <Button variant="secondary" size="xl">
                {t("landing.cta_section.cta_secondary")}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              {[
                {
                  value: t("landing.cta_section.offers.no_setup.title"),
                  desc: t("landing.cta_section.offers.no_setup.description"),
                },
                {
                  value: t("landing.cta_section.offers.free_trial.title"),
                  desc: t("landing.cta_section.offers.free_trial.description"),
                },
                {
                  value: t("landing.cta_section.offers.expert_support.title"),
                  desc: t(
                    "landing.cta_section.offers.expert_support.description"
                  ),
                },
              ].map((offer, index) => (
                <div
                  key={index}
                  className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6"
                >
                  <div className="text-2xl font-bold text-emerald-400 mb-2">
                    {offer.value}
                  </div>
                  <div className="text-emerald-200/70">{offer.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-24 bg-black relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6 text-white">
                {t("landing.contact.title")}
              </h2>
              <p className="text-xl text-emerald-200/80">
                {t("landing.contact.subtitle")}
              </p>
            </div>

            <div className="bg-gradient-to-br from-cosmo-800/60 to-cosmo-900/40 backdrop-blur-sm border border-emerald-900/30 rounded-3xl p-8">
              <form
                ref={formRef}
                onSubmit={handleLeadSubmit}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-emerald-200/80 text-sm font-medium mb-2">
                      {t("landing.contact.organization_name")}{" "}
                      {t("landing.contact.required")}
                    </label>
                    <input
                      type="text"
                      name="organizationName"
                      required
                      className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200"
                      placeholder={t(
                        "landing.contact.placeholder.organization"
                      )}
                    />
                  </div>
                  <div>
                    <label className="block text-emerald-200/80 text-sm font-medium mb-2">
                      {t("landing.contact.contact_name")}{" "}
                      {t("landing.contact.required")}
                    </label>
                    <input
                      type="text"
                      name="contactName"
                      required
                      className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200"
                      placeholder={t("landing.contact.placeholder.name")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-emerald-200/80 text-sm font-medium mb-2">
                    {t("landing.contact.contact_email")}{" "}
                    {t("landing.contact.required")}
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    required
                    className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200"
                    placeholder={t("landing.contact.placeholder.email")}
                  />
                </div>

                <div>
                  <label className="block text-emerald-200/80 text-sm font-medium mb-2">
                    {t("landing.contact.message")}
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 resize-none"
                    placeholder={t("landing.contact.placeholder.message")}
                  />
                </div>

                {leadError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg">
                    {leadError}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={leadStatus === "loading"}
                  loadingText={t("landing.contact.sending")}
                  className="w-full"
                >
                  {t("landing.contact.send")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-emerald-500 to-lime-400 text-black px-6 py-4 rounded-xl shadow-lg animate-slide-up z-50">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 13l4 4L19 7"
              />
            </svg>
            {t("landing.contact.success")}
          </div>
        </div>
      )}
    </>
  );
}
