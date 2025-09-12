"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "../../hooks/useTranslation";

// Define types for better TypeScript support
interface Feature {
  icon: any;
  title: string;
  description: string;
}

interface Audience {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: any;
  gradient: string;
  bgColor: string;
  borderColor: string;
  stats: Record<string, string>;
  features: Feature[];
  benefits: string[];
}

import { Button } from "../../components/ui/Button";
import {
  Building2,
  Users,
  Banknote,
  ArrowRight,
  Play,
  Sparkles,
  CheckCircle,
  Target,
  TrendingUp,
  Shield,
  Network,
  BarChart3,
  PieChart,
  Briefcase,
  Handshake,
  Eye,
  Star,
  DollarSign,
  Cpu,
  Database,
  Scale,
  TreePine,
  Wind,
  TrendingDown,
  Users as UsersIcon,
  BarChart,
  LineChart,
  PieChart as PieChartIcon,
  Brain,
  Lock,
  Mountain,
  Waves,
} from "lucide-react";

export default function AudiencesPage() {
  const { t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [hoveredAudience, setHoveredAudience] = useState<string | null>(null);

  // Handle scroll and mobile detection
  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const handleScroll = () => setScrollY(window.scrollY);
    const handleResize = () => setIsMobile(window.innerWidth < 768);

    handleResize();
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Handle hash navigation on page load
  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const handleHashNavigation = () => {
      const hash = window.location.hash;
      if (hash) {
        // Wait for the page to be fully loaded
        setTimeout(() => {
          const element = document.getElementById(hash.substring(1));
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      }
    };

    // Handle initial load
    handleHashNavigation();

    // Handle hash changes
    window.addEventListener("hashchange", handleHashNavigation);
    return () => window.removeEventListener("hashchange", handleHashNavigation);
  }, []);

  // Intersection Observer for section detection
  useEffect(() => {
    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const sectionIndex = parseInt(
              entry.target.getAttribute("data-section") || "0"
            );
            setActiveSection(sectionIndex);
          }
        });
      },
      { threshold: 0.3, rootMargin: "-10% 0px -10% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Define the audiences data with improved structure
  const audiences: Audience[] = [
    {
      id: "companies",
      title: t("audiences.companies.title"),
      subtitle: t("audiences.companies.subtitle"),
      description: t("audiences.companies.description"),
      icon: Building2,
      gradient: "from-emerald-500 to-teal-400",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/20",
      stats: {
        greenLoans: "500+",
        investors: "200+",
        success: "85%",
      },
      features: [
        {
          icon: Handshake,
          title: t("audiences.companies.features.0.title"),
          description: t("audiences.companies.features.0.description"),
        },
        {
          icon: Eye,
          title: t("audiences.companies.features.1.title"),
          description: t("audiences.companies.features.1.description"),
        },
        {
          icon: Star,
          title: t("audiences.companies.features.2.title"),
          description: t("audiences.companies.features.2.description"),
        },
        {
          icon: Briefcase,
          title: t("audiences.companies.features.3.title"),
          description: t("audiences.companies.features.3.description"),
        },
      ],
      benefits: [
        t("audiences.companies.benefits.0"),
        t("audiences.companies.benefits.1"),
        t("audiences.companies.benefits.2"),
        t("audiences.companies.benefits.3"),
        t("audiences.companies.benefits.4"),
      ],
    },
    {
      id: "investors",
      title: t("audiences.investors.title"),
      subtitle: t("audiences.investors.subtitle"),
      description: t("audiences.investors.description"),
      icon: TrendingUp,
      gradient: "from-blue-500 to-cyan-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
      stats: {
        portfolios: "1000+",
        assets: "$5B+",
        performance: "12%",
      },
      features: [
        {
          icon: PieChart,
          title: t("audiences.investors.features.0.title"),
          description: t("audiences.investors.features.0.description"),
        },
        {
          icon: Target,
          title: t("audiences.investors.features.1.title"),
          description: t("audiences.investors.features.1.description"),
        },
        {
          icon: BarChart3,
          title: t("audiences.investors.features.2.title"),
          description: t("audiences.investors.features.2.description"),
        },
        {
          icon: Shield,
          title: t("audiences.investors.features.3.title"),
          description: t("audiences.investors.features.3.description"),
        },
      ],
      benefits: [
        t("audiences.investors.benefits.0"),
        t("audiences.investors.benefits.1"),
        t("audiences.investors.benefits.2"),
        t("audiences.investors.benefits.3"),
      ],
    },
    {
      id: "banks",
      title: t("audiences.banks.title"),
      subtitle: t("audiences.banks.subtitle"),
      description: t("audiences.banks.description"),
      icon: Banknote,
      gradient: "from-purple-500 to-pink-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
      stats: {
        clients: "500+",
        portfolios: "1000+",
        automation: "90%",
      },
      features: [
        {
          icon: Network,
          title: t("audiences.banks.features.0.title"),
          description: t("audiences.banks.features.0.description"),
        },
        {
          icon: Shield,
          title: t("audiences.banks.features.1.title"),
          description: t("audiences.banks.features.1.description"),
        },
        {
          icon: Briefcase,
          title: t("audiences.banks.features.2.title"),
          description: t("audiences.banks.features.2.description"),
        },
        {
          icon: BarChart,
          title: t("audiences.banks.features.3.title"),
          description: t("audiences.banks.features.3.description"),
        },
      ],
      benefits: [
        t("audiences.banks.benefits.0"),
        t("audiences.banks.benefits.1"),
        t("audiences.banks.benefits.2"),
        t("audiences.banks.benefits.3"),
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 px-4 overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-eco-green/20 to-lime-accent/20 rounded-full blur-3xl"
            animate={{
              x: Math.sin(scrollY * 0.001) * 50,
              y: Math.cos(scrollY * 0.001) * 30,
              scale: 1 + Math.sin(scrollY * 0.002) * 0.1,
            }}
            transition={{ duration: 0.1 }}
          />
          <motion.div
            className="absolute top-3/4 right-1/4 w-80 h-80 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-full blur-3xl"
            animate={{
              x: Math.cos(scrollY * 0.001) * -40,
              y: Math.sin(scrollY * 0.001) * 20,
              scale: 1 + Math.cos(scrollY * 0.002) * 0.1,
            }}
            transition={{ duration: 0.1 }}
          />
          <motion.div
            className="absolute top-1/2 right-1/3 w-64 h-64 bg-gradient-to-r from-purple-500/20 to-pink-400/20 rounded-full blur-3xl"
            animate={{
              x: Math.sin(scrollY * 0.0015) * 30,
              y: Math.cos(scrollY * 0.0015) * -25,
              scale: 1 + Math.sin(scrollY * 0.003) * 0.1,
            }}
            transition={{ duration: 0.1 }}
          />
        </div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-6xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-8 border border-eco-green/30"
            >
              <Sparkles className="w-10 h-10 text-eco-green" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-7xl font-bold mb-8 bg-gradient-to-r from-white via-eco-green to-lime-accent bg-clip-text text-transparent"
            >
              {t("audiences.hero.title")}
            </motion.h1>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-4xl font-semibold mb-8 text-eco-green"
            >
              {t("audiences.hero.subtitle")}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed"
            >
              {t("audiences.hero.description")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="flex flex-col sm:flex-row gap-6 justify-center"
            >
              <Button
                variant="primary"
                size="lg"
                className="transform hover:scale-110 hover:shadow-[0_0_30px_rgba(163,230,53,0.6)] transition-all duration-500 text-lg px-8 py-4"
              >
                <ArrowRight className="w-6 h-6 mr-3" />
                {t("audiences.cta.primary_button")}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="transform hover:scale-105 transition-all duration-500 text-lg px-8 py-4"
              >
                <Play className="w-6 h-6 mr-3" />
                {t("audiences.cta.secondary_button")}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Audiences Overview Section */}
      <section className="relative py-24 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl font-bold mb-8 text-eco-green">
              {t("audiences.overview.title")}
            </h2>
            <p className="text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed">
              {t("audiences.overview.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {audiences.map((audience, index) => (
              <motion.div
                key={audience.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2, duration: 0.8 }}
                viewport={{ once: true }}
                className="group relative bg-gradient-to-br from-gray-900/90 to-gray-800/90 rounded-3xl p-8 border border-gray-700/50 backdrop-blur-sm hover:border-eco-green/30 transition-all duration-500 cursor-pointer overflow-hidden"
                onMouseEnter={() => setHoveredAudience(audience.id)}
                onMouseLeave={() => setHoveredAudience(null)}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0 bg-gradient-to-br from-eco-green/20 to-transparent"></div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-eco-green/10 to-transparent rounded-full blur-2xl"></div>
                </div>

                <div className="relative z-10">
                  {/* Header Section */}
                  <div className="flex items-center space-x-4 mb-6">
                    <div
                      className={`p-4 rounded-2xl ${audience.bgColor} ${audience.borderColor} border-2 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <audience.icon className="h-8 w-8 text-eco-green" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-white mb-1">
                        {audience.title}
                      </h3>
                      <p className="text-eco-green font-semibold text-sm">
                        {audience.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-white/80 leading-relaxed mb-6 text-sm">
                    {audience.description}
                  </p>

                  {/* Stats Section */}
                  {/* <div className="grid grid-cols-3 gap-3 mb-6">
                    {Object.entries(audience.stats).map(
                      ([key, value], statIndex) => (
                        <motion.div
                          key={key}
                          initial={{ opacity: 0, scale: 0.8 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.1 * statIndex, duration: 0.5 }}
                          viewport={{ once: true }}
                          className="text-center p-3 bg-black/30 rounded-xl border border-white/10 group-hover:border-eco-green/20 transition-colors duration-300"
                        >
                          <div className="text-xl font-bold text-eco-green mb-1">
                            {value}
                          </div>
                          <div className="text-xs text-white/70 uppercase tracking-wide">
                            {t(`audiences.stats.${key}`)}
                          </div>
                        </motion.div>
                      )
                    )}
                  </div> */}

                  {/* Key Features */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-eco-green mb-3">
                      {t("audiences.key_features")}
                    </h4>
                    {audience.features
                      .slice(0, 3)
                      .map((feature: Feature, featureIndex: number) => (
                        <motion.div
                          key={featureIndex}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 0.1 * featureIndex,
                            duration: 0.5,
                          }}
                          viewport={{ once: true }}
                          className="flex items-center space-x-3 p-2 bg-black/20 rounded-lg border border-white/5 group-hover:border-eco-green/10 transition-colors duration-300"
                        >
                          <feature.icon className="w-4 h-4 text-eco-green flex-shrink-0" />
                          <span className="text-sm text-white/90">
                            {feature.title}
                          </span>
                        </motion.div>
                      ))}
                  </div>

                  {/* Hover Effect - Full Coverage */}
                  <div
                    className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-70 transition-opacity duration-500`}
                    style={{
                      background: `linear-gradient(135deg, ${audience.gradient.replace("from-", "").replace("to-", "")})`,
                    }}
                  ></div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Audiences Sections */}
      {audiences.map((audience, index) => (
        <section
          key={audience.id}
          id={audience.id}
          data-section={index + 4}
          className={`py-24 px-4 ${index % 2 === 0 ? "bg-gradient-to-b from-gray-900/30 to-transparent" : ""}`}
        >
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <div className="flex items-center justify-center w-20 h-20 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-8 border border-eco-green/30 mx-auto">
                <audience.icon className="w-12 h-12 text-eco-green" />
              </div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-5xl font-bold mb-8 text-white"
              >
                {audience.title}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-2xl text-eco-green font-semibold mb-6"
              >
                {audience.subtitle}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-xl text-white/90 max-w-4xl mx-auto leading-relaxed"
              >
                {audience.description}
              </motion.p>
            </motion.div>

            {/* Features Grid */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
            >
              {audience.features.map(
                (feature: Feature, featureIndex: number) => (
                  <motion.div
                    key={featureIndex}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * featureIndex, duration: 0.8 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -5, scale: 1.05 }}
                    className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-2xl p-8 border border-gray-700/50 backdrop-blur-sm group hover:border-eco-green/30 transition-all duration-300"
                  >
                    <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-xl mb-6 border border-eco-green/30 group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="w-8 h-8 text-eco-green" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-4">
                      {feature.title}
                    </h3>
                    <p className="text-white/80 leading-relaxed">
                      {feature.description}
                    </p>
                  </motion.div>
                )
              )}
            </motion.div>

            {/* Benefits Section */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-eco-green/10 to-lime-accent/10 rounded-3xl p-12 border border-eco-green/20 backdrop-blur-sm"
            >
              <h3 className="text-3xl font-bold text-white mb-8 text-center">
                {t("audiences.benefits.title")}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {audience.benefits.map(
                  (benefit: string, benefitIndex: number) => (
                    <motion.div
                      key={benefitIndex}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.1 * benefitIndex,
                        duration: 0.8,
                      }}
                      viewport={{ once: true }}
                      className="flex items-start space-x-4"
                    >
                      <CheckCircle className="w-6 h-6 text-eco-green mt-1 flex-shrink-0" />
                      <p className="text-white/90 text-lg leading-relaxed">
                        {benefit}
                      </p>
                    </motion.div>
                  )
                )}
              </div>
            </motion.div>
          </div>
        </section>
      ))}

      {/* CTA Section */}
      <section className="relative py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-eco-green/5 to-lime-accent/5"></div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center max-w-6xl mx-auto"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-gradient-to-r from-eco-green/20 to-lime-accent/20"></div>
            </div>

            <div className="relative z-10">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-5xl font-bold mb-8 text-white"
              >
                {t("audiences.cta.title")}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed"
              >
                {t("audiences.cta.subtitle")}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                viewport={{ once: true }}
                className="flex flex-col sm:flex-row gap-6 justify-center"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className="transform hover:scale-110 hover:shadow-[0_0_30px_rgba(163,230,53,0.6)] transition-all duration-500 text-xl px-12 py-6"
                >
                  <ArrowRight className="w-6 h-6 mr-3" />
                  {t("audiences.cta.primary_button")}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="transform hover:scale-105 transition-all duration-500 text-xl px-12 py-6"
                >
                  <Users className="w-6 h-6 mr-3" />
                  {t("audiences.cta.secondary_button")}
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
