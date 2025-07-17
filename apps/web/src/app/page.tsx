"use client";
import { useState, useRef, useEffect } from "react";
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

  // Scroll state for animations
  const [scrollY, setScrollY] = useState(0);
  const [activeSection, setActiveSection] = useState(0);

  // Section refs for intersection observer
  const heroRef = useRef<HTMLElement>(null);
  const solutionsRef = useRef<HTMLElement>(null);
  const trackingRef = useRef<HTMLElement>(null);
  const valuesRef = useRef<HTMLElement>(null);
  const segmentsRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  // Scroll event handler with throttling
  useEffect(() => {
    let ticking = false;

    const updateScrollY = () => {
      setScrollY(window.scrollY);
      ticking = false;
    };

    const requestTick = () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollY);
        ticking = true;
      }
    };

    window.addEventListener("scroll", requestTick);
    return () => window.removeEventListener("scroll", requestTick);
  }, []);

  // Intersection Observer for section detection
  useEffect(() => {
    const sections = [
      heroRef,
      solutionsRef,
      trackingRef,
      valuesRef,
      segmentsRef,
      aboutRef,
      ctaRef,
      contactRef,
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sections.findIndex(
              (ref) => ref.current === entry.target
            );
            if (index !== -1) {
              setActiveSection(index);
            }
          }
        });
      },
      { threshold: 0.3, rootMargin: "-10% 0px -10% 0px" }
    );

    sections.forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, []);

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

  // Parallax and scroll effects (reduced for mobile)
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const parallaxOffset = isMobile ? 0 : scrollY * 0.5;
  const heroOpacity = Math.max(
    0,
    1 -
      (scrollY / (typeof window !== "undefined" ? window.innerHeight : 800)) *
        1.5
  );
  const heroScale = isMobile
    ? 1
    : Math.max(
        0.8,
        1 -
          (scrollY /
            (typeof window !== "undefined" ? window.innerHeight : 800)) *
            0.3
      );

  return (
    <>
      {/* Scroll Progress Indicator */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-900 z-50">
        <div
          className="h-full bg-gradient-to-r from-primary-green via-primary-green-light to-accent-blue transition-all duration-300 ease-out"
          style={{
            width: `${Math.min(100, (scrollY / (typeof document !== "undefined" ? document.documentElement.scrollHeight - window.innerHeight : 1)) * 100)}%`,
          }}
        />
      </div>

      {/* Floating Navigation Dots - Hidden on mobile */}
      <div className="hidden lg:flex fixed right-4 xl:right-8 top-1/2 transform -translate-y-1/2 z-40 flex-col space-y-3">
        {[...Array(8)].map((_, i) => (
          <button
            key={i}
            className={`w-2.5 h-2.5 xl:w-3 xl:h-3 rounded-full border-2 transition-all duration-500 ${
              activeSection === i
                ? "bg-primary-green border-primary-green shadow-[0_0_15px_rgba(165,206,58,0.8)] scale-125"
                : "border-gray-600 hover:border-primary-green/50 bg-transparent hover:scale-110"
            }`}
            onClick={() => {
              const sections = [
                heroRef,
                solutionsRef,
                trackingRef,
                valuesRef,
                segmentsRef,
                aboutRef,
                ctaRef,
                contactRef,
              ];
              sections[i]?.current?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="bg-black text-white min-h-screen relative overflow-hidden flex items-center px-4 sm:px-6"
        style={{
          transform: `translateY(${parallaxOffset}px) scale(${heroScale})`,
          opacity: heroOpacity,
        }}
      >
        {/* Dynamic Background - Simplified for mobile */}
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-gradient-to-br from-primary-green-glow via-accent-blue-glow to-transparent transition-all duration-1000 opacity-50 sm:opacity-100"
            style={{
              transform: isMobile
                ? "none"
                : `translateY(${scrollY * 0.3}px) rotate(${scrollY * 0.02}deg)`,
            }}
          />
          <div className="absolute inset-0 bg-[url('/assets/images/pattern-grid.svg')] opacity-5" />
        </div>

        {/* Animated floating elements - Reduced on mobile */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-32 h-32 sm:w-48 sm:h-48 lg:w-64 lg:h-64 bg-primary-green-glow rounded-full blur-3xl animate-pulse opacity-70 sm:opacity-100"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.01) * 30}px) translateY(${Math.cos(scrollY * 0.008) * 20}px)`,
            }}
          />
          <div
            className="absolute bottom-1/3 right-1/3 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-accent-blue-glow rounded-full blur-3xl animate-pulse opacity-70 sm:opacity-100"
            style={{
              animationDelay: "1s",
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.008) * -40}px) translateY(${Math.cos(scrollY * 0.01) * 25}px)`,
            }}
          />
          <div
            className="absolute top-2/3 left-1/2 w-16 h-16 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-primary-green-light/30 rounded-full blur-2xl"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.015) * 60}px) translateY(${Math.cos(scrollY * 0.012) * 30}px)`,
            }}
          />
        </div>

        <div className="container mx-auto relative z-10 w-full">
          <div className="max-w-5xl mx-auto text-center">
            <div className="mb-6 sm:mb-8 transform transition-all duration-1000 hover:scale-105 flex items-center justify-center">
              <LogoPrincipal
                width={280}
                height={62}
                className="drop-shadow-[0_0_20px_rgba(165,206,58,0.8)] sm:w-[350px] sm:h-[78px] lg:w-[450px] lg:h-[100px]"
              />
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6 sm:mb-8 transform transition-all duration-1000">
              <span className="text-white block mb-2 sm:mb-4 transform hover:scale-105 transition-transform duration-500">
                {t("landing.hero.title")}
              </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-green via-primary-green-light to-primary-green animate-gradient-x hover:animate-pulse transition-all duration-500">
                {t("landing.hero.title_highlight")}
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-12 text-gray-300 max-w-4xl mx-auto leading-relaxed transform transition-all duration-1000 hover:text-gray-200 px-4 sm:px-0">
              {t("landing.hero.subtitle")}
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 transform transition-all duration-1000 px-4 sm:px-0">
              <Button
                asChild
                href="/auth/register"
                variant="primary"
                size="lg"
                className="transform hover:scale-110 hover:shadow-[0_0_20px_rgba(165,206,58,0.6)] transition-all duration-500 w-full sm:w-auto"
              >
                {t("landing.hero.cta_primary")}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="transform hover:scale-105 hover:bg-glass-effect hover:backdrop-blur-md transition-all duration-500 w-full sm:w-auto"
              >
                {t("landing.hero.cta_secondary")}
              </Button>
            </div>
          </div>

          {/* Floating Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto mt-12 sm:mt-16 lg:mt-20 px-4 sm:px-0">
            {[
              {
                title: t("landing.metrics.esg_reports.title"),
                value: t("landing.metrics.esg_reports.value"),
                subtitle: t("landing.metrics.esg_reports.subtitle"),
                gradient: "from-primary-green to-primary-green-light",
                delay: 0,
              },
              {
                title: t("landing.metrics.green_capital.title"),
                value: t("landing.metrics.green_capital.value"),
                subtitle: t("landing.metrics.green_capital.subtitle"),
                gradient: "from-accent-blue to-accent-blue-light",
                delay: 200,
              },
              {
                title: t("landing.metrics.companies.title"),
                value: t("landing.metrics.companies.value"),
                subtitle: t("landing.metrics.companies.subtitle"),
                gradient: "from-primary-green to-accent-blue",
                delay: 400,
              },
            ].map((metric, index) => (
              <div
                key={index}
                className="group bg-gray-950/80 backdrop-blur-sm border border-border-subtle rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 hover:border-primary-green/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green-glow hover:-translate-y-2 lg:hover:-translate-y-4"
                style={{
                  animationDelay: `${metric.delay}ms`,
                  transform: isMobile
                    ? "none"
                    : `translateY(${Math.sin((scrollY + metric.delay) * 0.01) * 10}px)`,
                }}
              >
                <div className="text-center">
                  <div
                    className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r ${metric.gradient} group-hover:animate-pulse transition-all duration-500`}
                  >
                    {metric.value}
                  </div>
                  <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-white mb-2 group-hover:text-primary-green transition-colors duration-500">
                    {metric.title}
                  </h3>
                  <p className="text-gray-400 text-xs sm:text-sm group-hover:text-gray-300 transition-colors duration-500">
                    {metric.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="h-16 sm:h-24 lg:h-32 bg-gradient-to-b from-black via-gray-950 to-gray-900 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary-green-glow via-transparent to-accent-blue-glow opacity-30"
          style={{
            transform: isMobile ? "none" : `translateY(${scrollY * 0.1}px)`,
          }}
        />
      </div>

      {/* Core Solutions Section */}
      <section
        ref={solutionsRef}
        className="py-16 sm:py-24 lg:py-32 bg-gradient-to-b from-gray-900 to-gray-950 relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green-glow via-transparent to-accent-blue-glow opacity-20" />

        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20 transform transition-all duration-1000">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-primary-green to-white hover:scale-105 transform transition-all duration-500">
              {t("landing.solutions.title")}
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-3xl mx-auto px-4 sm:px-0">
              {t("landing.solutions.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 max-w-7xl mx-auto">
            {/* ESG Reporting */}
            <div className="group p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-border-subtle rounded-2xl sm:rounded-3xl hover:border-primary-green/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green-glow hover:-translate-y-2 lg:hover:-translate-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-primary-green-glow to-glass-effect rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-0 sm:mr-4 group-hover:rotate-6 group-hover:scale-110 transition-all duration-500 mx-auto sm:mx-0">
                  <svg
                    className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary-green group-hover:animate-pulse"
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
                <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-primary-green transition-colors duration-500 text-center sm:text-left">
                  {t("landing.solutions.esg_reporting.title")}
                </h3>
              </div>
              <p className="text-gray-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6 leading-relaxed group-hover:text-gray-200 transition-colors duration-500">
                {t("landing.solutions.esg_reporting.description")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                {tArray("landing.solutions.esg_reporting.features").map(
                  (feature: string, idx: number) => (
                    <div
                      key={feature}
                      className="flex items-center text-primary-green transform transition-all duration-500 hover:scale-105"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-primary-green-light animate-pulse flex-shrink-0"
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
                      <span className="text-xs sm:text-sm font-medium">
                        {feature}
                      </span>
                    </div>
                  )
                )}
              </div>
              <div className="bg-primary-green-glow border border-primary-green/30 rounded-lg sm:rounded-xl p-3 sm:p-4 group-hover:border-primary-green/60 transition-all duration-500">
                <p className="text-gray-300 text-xs sm:text-sm group-hover:text-gray-200 transition-colors duration-500">
                  <strong className="text-primary-green">
                    {t("landing.solutions.esg_reporting.automated_features")}
                  </strong>{" "}
                  {t("landing.solutions.esg_reporting.automated_description")}
                </p>
              </div>
            </div>

            {/* Continue with other solution cards with mobile-first adjustments... */}
            {/* Green Financing */}
            <div className="group p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-border-subtle rounded-2xl sm:rounded-3xl hover:border-accent-blue/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-accent-blue-glow hover:-translate-y-2 lg:hover:-translate-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-accent-blue-glow to-glass-effect rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-0 sm:mr-4 group-hover:rotate-6 group-hover:scale-110 transition-all duration-500 mx-auto sm:mx-0">
                  <svg
                    className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-accent-blue group-hover:animate-pulse"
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
                <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-accent-blue transition-colors duration-500 text-center sm:text-left">
                  {t("landing.solutions.green_financing.title")}
                </h3>
              </div>
              <p className="text-gray-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6 leading-relaxed group-hover:text-gray-200 transition-colors duration-500">
                {t("landing.solutions.green_financing.description")}
              </p>
              <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                {tArray("landing.solutions.green_financing.benefits").map(
                  (benefit: string, idx: number) => (
                    <div
                      key={benefit}
                      className="flex items-start text-gray-300 transform transition-all duration-500 hover:translate-x-2"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 mt-0.5 text-accent-blue-light flex-shrink-0 animate-pulse"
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
                      <span className="text-xs sm:text-sm group-hover:text-gray-200 transition-colors duration-500">
                        {benefit}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Continue with remaining cards... */}
            {/* I'll continue with the remaining sections in the same mobile-first pattern */}

            {/* Portfolio Builder */}
            <div className="group p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-border-subtle rounded-2xl sm:rounded-3xl hover:border-primary-green/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green-glow hover:-translate-y-2 lg:hover:-translate-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-primary-green-glow to-accent-blue-glow rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-0 sm:mr-4 group-hover:rotate-6 group-hover:scale-110 transition-all duration-500 mx-auto sm:mx-0">
                  <svg
                    className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary-green group-hover:animate-pulse"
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
                <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-primary-green transition-colors duration-500 text-center sm:text-left">
                  {t("landing.solutions.portfolio_builder.title")}
                </h3>
              </div>
              <p className="text-gray-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6 leading-relaxed group-hover:text-gray-200 transition-colors duration-500">
                {t("landing.solutions.portfolio_builder.description")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                {tArray("landing.solutions.portfolio_builder.features").map(
                  (feature: string, idx: number) => (
                    <div
                      key={feature}
                      className="flex items-center text-gray-300 bg-glass-effect rounded-lg p-3 border border-border-subtle hover:border-primary-green/30 transform transition-all duration-500 hover:scale-105"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 mr-3 text-primary-green-light animate-pulse"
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
                      <span className="text-xs sm:text-sm font-medium group-hover:text-gray-200 transition-colors duration-500">
                        {feature}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Risk Analysis */}
            <div className="group p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-border-subtle rounded-2xl sm:rounded-3xl hover:border-accent-blue/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-accent-blue-glow hover:-translate-y-2 lg:hover:-translate-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-accent-blue-glow to-glass-effect rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-0 sm:mr-4 group-hover:rotate-6 group-hover:scale-110 transition-all duration-500 mx-auto sm:mx-0">
                  <svg
                    className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-accent-blue group-hover:animate-pulse"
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
                <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-accent-blue transition-colors duration-500 text-center sm:text-left">
                  {t("landing.solutions.risk_analysis.title")}
                </h3>
              </div>
              <p className="text-gray-300 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6 leading-relaxed group-hover:text-gray-200 transition-colors duration-500">
                {t("landing.solutions.risk_analysis.description")}
              </p>
              <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                {[
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-accent-blue"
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
                    bgColor: "from-accent-blue-glow to-glass-effect",
                    borderColor: "border-accent-blue/30",
                  },
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary-green"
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
                    bgColor: "from-primary-green-glow to-glass-effect",
                    borderColor: "border-primary-green/30",
                  },
                  {
                    icon: (
                      <svg
                        className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-warning-yellow"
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
                    bgColor: "from-warning-yellow/20 to-glass-effect",
                    borderColor: "border-warning-yellow/30",
                  },
                ].map((risk, idx) => (
                  <div
                    key={risk.title}
                    className={`group/risk flex items-center bg-gradient-to-r ${risk.bgColor} rounded-xl sm:rounded-2xl p-3 sm:p-4 border ${risk.borderColor} hover:border-opacity-80 transition-all duration-500 hover:transform hover:scale-105 hover:shadow-lg lg:hover:shadow-xl backdrop-blur-sm hover:-translate-y-2 lg:hover:-translate-y-4`}
                    style={{ animationDelay: `${idx * 150}ms` }}
                  >
                    <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-glass-effect backdrop-blur-sm rounded-xl flex items-center justify-center mr-3 sm:mr-4 lg:mr-5 group-hover/risk:bg-border-strong group-hover/risk:scale-110 transition-all duration-500">
                      {risk.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-white font-semibold text-sm sm:text-base lg:text-lg group-hover/risk:text-gray-200 transition-colors duration-500">
                        {risk.title}
                      </h4>
                      <p className="text-gray-300 text-xs sm:text-sm lg:text-lg leading-relaxed group-hover/risk:text-gray-200 transition-colors duration-500">
                        {risk.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="h-16 sm:h-24 lg:h-32 bg-gradient-to-b from-gray-950 via-black to-gray-950 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-r from-accent-blue-glow via-transparent to-primary-green-glow opacity-30"
          style={{
            transform: isMobile
              ? "none"
              : `translateY(${scrollY * 0.1}px) rotate(180deg)`,
          }}
        />
      </div>

      {/* CAPEX/OPEX Tracking Section */}
      <section
        ref={trackingRef}
        className="py-16 sm:py-24 lg:py-32 bg-gradient-to-b from-gray-950 to-black relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary-green-glow via-transparent to-accent-blue-glow opacity-20" />

        <div className="container mx-auto relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12 sm:mb-16 lg:mb-20 transform transition-all duration-1000">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary-green-light via-primary-green to-accent-blue hover:scale-105 transform transition-all duration-500">
                {t("landing.green_tracking.title")}
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-gray-300 max-w-3xl mx-auto px-4 sm:px-0">
                {t("landing.green_tracking.subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 max-w-7xl mx-auto">
              <div className="space-y-4 sm:space-y-6 lg:space-y-8 transform transition-all duration-1000 hover:scale-105">
                <div className="bg-gradient-to-r from-primary-green-glow to-accent-blue-glow rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-border-subtle backdrop-blur-sm hover:border-primary-green/50 transition-all duration-700 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green-glow">
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-4 sm:mb-6">
                    {t("landing.green_tracking.transparency_title")}
                  </h3>
                  <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                    {tArray("landing.green_tracking.features").map(
                      (feature: string, index: number) => (
                        <div
                          key={index}
                          className="flex items-start transform transition-all duration-500 hover:translate-x-2"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-primary-green to-primary-green-light rounded-full flex items-center justify-center mr-3 sm:mr-4 lg:mr-5 mt-1 sm:mt-2 lg:mt-3 flex-shrink-0 hover:scale-110 transition-transform duration-300">
                            <svg
                              className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-black"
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
                          <p className="text-gray-300 hover:text-gray-200 transition-colors duration-500">
                            {feature}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 transform transition-all duration-1000 hover:scale-105">
                  {[
                    {
                      label: t(
                        "landing.green_tracking.stats.companies_tracking.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.companies_tracking.value"
                      ),
                      color: "from-primary-green to-primary-green-light",
                    },
                    {
                      label: t(
                        "landing.green_tracking.stats.green_capex.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.green_capex.value"
                      ),
                      color: "from-accent-blue to-accent-blue-light",
                    },
                    {
                      label: t(
                        "landing.green_tracking.stats.compliance_rate.label"
                      ),
                      value: t(
                        "landing.green_tracking.stats.compliance_rate.value"
                      ),
                      color: "from-primary-green to-accent-blue",
                    },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      className="text-center bg-gray-900/60 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 border border-border-subtle hover:border-primary-green/30 transform transition-all duration-500 hover:scale-110 hover:shadow-lg lg:hover:shadow-xl hover:shadow-primary-green-glow"
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      <div
                        className={`text-xl sm:text-2xl lg:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${stat.color} mb-2 sm:mb-3 lg:mb-4 hover:animate-pulse`}
                      >
                        {stat.value}
                      </div>
                      <div className="text-gray-400 text-xs sm:text-sm lg:text-lg hover:text-gray-300 transition-colors duration-500">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-900/80 to-black/60 rounded-3xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-border-subtle backdrop-blur-sm transform transition-all duration-1000 hover:scale-105 hover:border-accent-blue/50 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-accent-blue-glow">
                <div className="mb-4 sm:mb-6 lg:mb-8">
                  <h4 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 sm:mb-3 lg:mb-4">
                    {t("landing.green_tracking.dashboard.title")}
                  </h4>
                </div>

                <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                  <div className="flex justify-between items-center bg-primary-green-glow rounded-lg sm:rounded-xl p-3 sm:p-4 border border-primary-green/30 hover:border-primary-green/60 transform transition-all duration-500 hover:scale-105">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.title"
                        )}
                      </div>
                      <div className="text-gray-300 text-xs sm:text-sm lg:text-lg">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-primary-green font-bold text-sm sm:text-base lg:text-lg hover:animate-pulse">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.value"
                        )}
                      </div>
                      <div className="text-primary-green-light text-xs sm:text-sm lg:text-lg">
                        {t(
                          "landing.green_tracking.dashboard.green_capex.change"
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-accent-blue-glow rounded-lg sm:rounded-xl p-3 sm:p-4 border border-accent-blue/30 hover:border-accent-blue/60 transform transition-all duration-500 hover:scale-105">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.title"
                        )}
                      </div>
                      <div className="text-gray-300 text-xs sm:text-sm lg:text-lg">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-accent-blue font-bold text-sm sm:text-base lg:text-lg hover:animate-pulse">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.value"
                        )}
                      </div>
                      <div className="text-accent-blue-light text-xs sm:text-sm lg:text-lg">
                        {t(
                          "landing.green_tracking.dashboard.sustainable_opex.change"
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-glass-effect rounded-lg sm:rounded-xl p-3 sm:p-4 border border-border-strong hover:border-primary-green/30 transform transition-all duration-500 hover:scale-105">
                    <div>
                      <div className="text-white font-semibold">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.title"
                        )}
                      </div>
                      <div className="text-gray-300 text-xs sm:text-sm lg:text-lg">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.description"
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-bold text-sm sm:text-base lg:text-lg hover:animate-pulse">
                        {t(
                          "landing.green_tracking.dashboard.taxonomy_alignment.value"
                        )}
                      </div>
                      <div className="text-gray-400 text-xs sm:text-sm lg:text-lg">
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

      {/* Continue with remaining sections... */}
      {/* Section Separator */}
      <div className="h-16 sm:h-24 lg:h-32 bg-gradient-to-b from-black via-gray-950 to-gray-900 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary-green-glow via-transparent to-accent-blue-glow opacity-30"
          style={{
            transform: isMobile ? "none" : `translateY(${scrollY * 0.1}px)`,
          }}
        />
      </div>

      {/* Values Section */}
      <section
        ref={valuesRef}
        className="py-16 sm:py-24 lg:py-32 bg-gradient-to-b from-gray-900 to-black relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary-green/5 via-transparent to-accent-blue/5" />

        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20 transform transition-all duration-1000">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-primary-green to-white hover:scale-105 transform transition-all duration-500">
              {t("landing.values.title")}
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-green/80 max-w-3xl mx-auto px-4 sm:px-0">
              {t("landing.values.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
            {[
              {
                icon: (
                  <svg
                    className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-primary-green"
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
                    className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-primary-green-light"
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
                    className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-accent-blue"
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
                    className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-primary-green"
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
                className="group bg-gradient-to-br from-gray-900/40 to-black/30 backdrop-blur-sm border border-primary-green/30 rounded-3xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 text-center hover:border-primary-green/50 transition-all duration-700 hover:transform hover:-translate-y-4 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green/10 hover:scale-105"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 bg-gradient-to-br from-primary-green/20 to-primary-green-light/10 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 lg:mb-10 group-hover:scale-110 transition-transform duration-300">
                  {value.icon}
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-3 sm:mb-4 lg:mb-5 group-hover:text-primary-green transition-colors duration-500">
                  {value.title}
                </h3>
                <p className="text-primary-green/70 leading-relaxed sm:leading-relaxed lg:leading-relaxed group-hover:text-primary-green/90 transition-colors duration-500">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sections continúan... mantendré las secciones restantes con las mismas mejoras */}
      {/* Who We Serve Section */}
      <section
        ref={segmentsRef}
        className="py-16 sm:py-24 lg:py-32 bg-black relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green/5 via-transparent to-primary-green-light/5 animate-gradient-x" />

        <div className="container mx-auto relative z-10">
          <div className="text-center mb-12 sm:mb-16 lg:mb-20 transform transition-all duration-1000">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-primary-green to-white hover:scale-105 transform transition-all duration-500">
              {t("landing.segments.title")}
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-green/80 max-w-3xl mx-auto px-4 sm:px-0">
              {t("landing.segments.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-7xl mx-auto">
            {[
              {
                title: t("landing.segments.companies.title"),
                icon: (
                  <svg
                    className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 text-primary-green"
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
                    className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 text-primary-green"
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
                    className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 text-primary-green"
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
                className="group bg-gradient-to-br from-gray-900/60 to-black/40 backdrop-blur-sm border border-primary-green/30 rounded-3xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 hover:border-primary-green/50 transition-all duration-700 hover:transform hover:scale-105 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green/10 hover:-translate-y-4 lg:hover:-translate-y-6"
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className="text-center mb-6 sm:mb-8 lg:mb-10">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-primary-green/20 to-primary-green-light/10 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 lg:mb-8 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
                    {segment.icon}
                  </div>
                  <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white group-hover:text-primary-green transition-colors duration-500 mb-2 sm:mb-3 lg:mb-4">
                    {segment.title}
                  </h3>
                  <p className="text-primary-green/60 sm:text-primary-green/80 lg:text-primary-green/90 transition-colors duration-500">
                    {segment.subtitle}
                  </p>
                </div>

                <div className="space-y-2 sm:space-y-3 lg:space-y-4 mb-4 sm:mb-6 lg:mb-8">
                  {segment.benefits.map((benefit: string, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-start transform transition-all duration-500 hover:translate-x-2"
                      style={{ animationDelay: `${idx * 100}ms` }}
                    >
                      <svg
                        className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 mr-3 sm:mr-4 lg:mr-5 mt-0.5 sm:mt-1 lg:mt-2 text-primary-green-light flex-shrink-0 animate-pulse"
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
                      <span className="text-primary-green/80 sm:text-primary-green/90 lg:text-primary-green transition-colors duration-500">
                        {benefit}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  variant="primary"
                  className="w-full sm:w-auto transform hover:scale-105 hover:shadow-[0_0_15px_rgba(165,206,58,0.5)] transition-all duration-500"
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
      <section
        ref={aboutRef}
        className="py-16 sm:py-24 lg:py-32 bg-gradient-to-b from-black to-gray-900 relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary-green/5 via-transparent to-primary-green-light/5" />

        <div className="container mx-auto relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
              <div className="transform transition-all duration-1000 hover:scale-105">
                <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 sm:mb-8 text-transparent bg-clip-text bg-gradient-to-r from-primary-green via-primary-green-light to-primary-green">
                  {t("landing.about.title")}
                </h2>
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-green/90 mb-6 sm:mb-8 leading-relaxed">
                  {t("landing.about.description")}
                </p>

                <div className="space-y-4 sm:space-y-6 lg:space-y-8 mb-6 sm:mb-8">
                  <div className="relative group">
                    <div className="absolute -inset-2 bg-gradient-to-r from-primary-green/20 via-primary-green-light/20 to-primary-green/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100" />
                    <div className="relative bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-primary-green/20 rounded-2xl p-6 hover:border-primary-green/40 transition-all duration-500">
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-primary-green/10 to-primary-green-light/10 rounded-full border border-primary-green/30 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                            <svg
                              className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary-green"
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
                          <div className="absolute -top-1 -right-1 w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-primary-green-light to-primary-green rounded-full flex items-center justify-center">
                            <svg
                              className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-black"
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
                          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-3 sm:mb-4 lg:mb-5 group-hover:text-primary-green transition-colors duration-500">
                            {t("landing.about.mission.title")}
                          </h3>
                          <p className="text-white/80 sm:text-white/90 sm:leading-relaxed lg:leading-relaxed group-hover:text-white/90 transition-colors duration-500">
                            {t("landing.about.mission.description")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative group">
                    <div className="absolute -inset-2 bg-gradient-to-r from-primary-green-light/20 via-accent-blue/20 to-primary-green-light/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-0 group-hover:opacity-100" />
                    <div className="relative bg-gradient-to-br from-gray-900/80 to-black/60 backdrop-blur-sm border border-primary-green-light/20 rounded-2xl p-6 hover:border-primary-green-light/40 transition-all duration-500">
                      <div className="flex items-start space-x-4">
                        <div className="relative">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-primary-green-light/10 to-accent-blue/10 rounded-full border border-primary-green-light/30 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                            <svg
                              className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary-green-light"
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
                          <div className="absolute -top-1 -right-1 w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-gradient-to-r from-accent-blue to-primary-green-light rounded-full flex items-center justify-center">
                            <svg
                              className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-black"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-3 sm:mb-4 lg:mb-5 group-hover:text-primary-green-light transition-colors duration-500">
                            {t("landing.about.vision.title")}
                          </h3>
                          <p className="text-white/80 sm:text-white/90 sm:leading-relaxed lg:leading-relaxed group-hover:text-white/90 transition-colors duration-500">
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
                  className="transform hover:scale-110 hover:shadow-[0_0_20px_rgba(165,206,58,0.6)] transition-all duration-500 w-full sm:w-auto"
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

              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                {[
                  {
                    icon: (
                      <svg
                        className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-primary-green"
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
                        className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-primary-green"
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
                        className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-primary-green"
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
                        className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-primary-green"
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
                    className="group relative overflow-hidden bg-gradient-to-br from-primary-green/20 to-primary-green-light/10 backdrop-blur-sm border border-primary-green/20 rounded-3xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 hover:border-primary-green/40 transition-all duration-700 hover:transform hover:scale-[1.03] hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green/20 hover:-translate-y-2 lg:hover:-translate-y-4"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    {/* Animated background glow */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {/* Floating particles effect */}
                    <div className="absolute top-2 right-2 w-2 h-2 sm:w-3 sm:h-3 lg:w-4 lg:h-4 bg-primary-green/30 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping transition-all duration-700" />
                    <div className="absolute bottom-4 left-4 w-1 h-1 sm:w-2 sm:h-2 lg:w-3 lg:h-3 bg-primary-green-light/40 rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-all duration-500 delay-200" />

                    <div className="relative z-10">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-primary-green/10 to-primary-green-light/5 backdrop-blur-sm border border-primary-green/30 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6 lg:mb-8 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                        {value.icon}
                      </div>
                      <h4 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-3 sm:mb-4 lg:mb-5 group-hover:text-primary-green transition-colors duration-300">
                        {value.title}
                      </h4>
                      <p className="text-white/70 sm:text-white/90 sm:leading-relaxed lg:leading-relaxed group-hover:text-white/90 transition-colors duration-300">
                        {value.desc}
                      </p>

                      {/* Progress indicator */}
                      <div className="mt-4 h-0.5 bg-primary-green/20 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-transparent via-primary-green/60 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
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
      <section
        ref={ctaRef}
        className="py-16 sm:py-24 lg:py-32 bg-gradient-to-b from-gray-900 to-black relative overflow-hidden px-4 sm:px-6"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary-green/10 via-primary-green-light/5 to-primary-green/10 animate-gradient-x" />

        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center transform transition-all duration-1000 hover:scale-105">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 sm:mb-8 text-transparent bg-clip-text bg-gradient-to-r from-primary-green via-primary-green-light to-primary-green">
              {t("landing.cta_section.title")}
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-green/90 mb-8 sm:mb-12 leading-relaxed">
              {t("landing.cta_section.subtitle")}
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 mb-8 sm:mb-12">
              <Button
                asChild
                href="/auth/register"
                variant="primary"
                size="xl"
                className="transform hover:scale-110 hover:shadow-[0_0_20px_rgba(165,206,58,0.6)] transition-all duration-500 w-full sm:w-auto"
              >
                {t("landing.cta_section.cta_primary")}
              </Button>
              <Button
                variant="secondary"
                size="xl"
                className="transform hover:scale-105 hover:bg-glass-effect hover:backdrop-blur-md transition-all duration-500 w-full sm:w-auto"
              >
                {t("landing.cta_section.cta_secondary")}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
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
                  className="bg-primary-green/10 border border-primary-green/30 rounded-lg sm:rounded-xl p-4 sm:p-6 lg:p-8 transform transition-all duration-700 hover:scale-110 hover:border-primary-green/50 hover:shadow-lg lg:hover:shadow-xl hover:shadow-primary-green/20"
                  style={{ animationDelay: `${index * 200}ms` }}
                >
                  <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-primary-green mb-2 sm:mb-3 lg:mb-4 hover:animate-pulse">
                    {offer.value}
                  </div>
                  <div className="text-primary-green/70 sm:text-primary-green/90 lg:text-primary-green/90 transition-colors duration-500">
                    {offer.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section
        ref={contactRef}
        className="py-16 sm:py-24 lg:py-32 bg-black relative overflow-hidden px-4 sm:px-6"
      >
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8 sm:mb-12 lg:mb-16 transform transition-all duration-1000">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 text-white">
                {t("landing.contact.title")}
              </h2>
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-primary-green/80">
                {t("landing.contact.subtitle")}
              </p>
            </div>

            <div className="bg-gradient-to-br from-gray-900/60 to-black/40 backdrop-blur-sm border border-primary-green/30 rounded-3xl sm:rounded-3xl p-6 sm:p-8 transform transition-all duration-1000 hover:border-primary-green/50 hover:shadow-xl lg:hover:shadow-2xl hover:shadow-primary-green/20">
              <form
                ref={formRef}
                onSubmit={handleLeadSubmit}
                className="space-y-4 sm:space-y-6 lg:space-y-8"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                  <div>
                    <label className="block text-primary-green/80 text-sm sm:text-base lg:text-lg font-medium mb-2 sm:mb-3 lg:mb-4">
                      {t("landing.contact.organization_name")}{" "}
                      {t("landing.contact.required")}
                    </label>
                    <input
                      type="text"
                      name="organizationName"
                      required
                      className="w-full"
                      placeholder={t(
                        "landing.contact.placeholder.organization"
                      )}
                    />
                  </div>
                  <div>
                    <label className="block text-primary-green/80 text-sm sm:text-base lg:text-lg font-medium mb-2 sm:mb-3 lg:mb-4">
                      {t("landing.contact.contact_name")}{" "}
                      {t("landing.contact.required")}
                    </label>
                    <input
                      type="text"
                      name="contactName"
                      required
                      className="w-full"
                      placeholder={t("landing.contact.placeholder.name")}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-primary-green/80 text-sm sm:text-base lg:text-lg font-medium mb-2 sm:mb-3 lg:mb-4">
                    {t("landing.contact.contact_email")}{" "}
                    {t("landing.contact.required")}
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    required
                    className="w-full"
                    placeholder={t("landing.contact.placeholder.email")}
                  />
                </div>

                <div>
                  <label className="block text-primary-green/80 text-sm sm:text-base lg:text-lg font-medium mb-2 sm:mb-3 lg:mb-4">
                    {t("landing.contact.message")}
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    className="w-full resize-none"
                    placeholder={t("landing.contact.placeholder.message")}
                  />
                </div>

                {leadError && (
                  <div className="bg-error-red/10 border border-error-red/20 text-error-red px-4 py-3 rounded-lg">
                    {leadError}
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={leadStatus === "loading"}
                  loadingText={t("landing.contact.sending")}
                  className="w-full sm:w-auto transform hover:scale-105 hover:shadow-[0_0_15px_rgba(165,206,58,0.5)] transition-all duration-500"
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
        <div className="fixed bottom-8 right-8 bg-gradient-to-r from-primary-green to-primary-green-light text-black px-6 py-4 rounded-xl shadow-lg animate-slide-up z-50 transform hover:scale-105 transition-transform duration-300">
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
