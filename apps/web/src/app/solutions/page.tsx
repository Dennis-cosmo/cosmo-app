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

interface Solution {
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
  BarChart3,
  Shield,
  Coins,
  PieChart,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Zap,
  Scale,
  Activity,
  Factory,
  TreePine,
  Target,
  Users,
  Globe,
  Lightbulb,
  TrendingUp,
  Award,
  Heart,
  Building2,
  FileText,
  Database,
  Layers,
  Grid,
  Monitor,
  Smartphone,
  Tablet,
  Mail,
  Phone,
  MessageSquare,
  Send,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Percent,
  DollarSign,
  Euro,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  RefreshCw,
  RotateCcw,
  Maximize2,
  Minimize2,
  Copy,
  ExternalLink,
  Calendar,
  Clock,
  Filter,
  Search,
  Trash2,
  Brain,
  Cpu,
  Network,
  Lock,
  Eye,
  BarChart,
  LineChart,
  PieChart as PieChartIcon,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  BookOpen,
  Briefcase,
  Handshake,
  Leaf,
  Recycle,
  Wind,
  Sun,
  Droplets,
  Mountain,
  Waves,
} from "lucide-react";

export default function SolutionsPage() {
  const { t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [hoveredSolution, setHoveredSolution] = useState<string | null>(null);

  // Scroll event handler with throttling
  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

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

  // Check if mobile
  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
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
            const index = Array.from(sections).indexOf(entry.target);
            if (index !== -1) {
              setActiveSection(index);
            }
          }
        });
      },
      { threshold: 0.3, rootMargin: "-10% 0px -10% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Define the solutions data with improved structure
  const solutions: Solution[] = [
    {
      id: "reporting",
      title: t("solutions.reporting.title"),
      subtitle: t("solutions.reporting.subtitle"),
      description: t("solutions.reporting.description"),
      icon: Brain,
      gradient: "from-emerald-500 to-teal-400",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/20",
      stats: {
        timeReduction: "75%",
        frameworks: "15+",
        companies: "500+",
      },
      features: [
        {
          icon: Cpu,
          title: t("solutions.reporting.features.0.title"),
          description: t("solutions.reporting.features.0.description"),
        },
        {
          icon: Database,
          title: t("solutions.reporting.features.1.title"),
          description: t("solutions.reporting.features.1.description"),
        },
        {
          icon: Shield,
          title: t("solutions.reporting.features.2.title"),
          description: t("solutions.reporting.features.2.description"),
        },
        {
          icon: BarChart3,
          title: t("solutions.reporting.features.3.title"),
          description: t("solutions.reporting.features.3.description"),
        },
      ],
      benefits: [
        t("solutions.reporting.benefits.0"),
        t("solutions.reporting.benefits.1"),
        t("solutions.reporting.benefits.2"),
        t("solutions.reporting.benefits.3"),
      ],
    },
    {
      id: "risk-analysis",
      title: t("solutions.risk_analysis.title"),
      subtitle: t("solutions.risk_analysis.subtitle"),
      description: t("solutions.risk_analysis.description"),
      icon: Target,
      gradient: "from-blue-500 to-cyan-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
      stats: {
        riskFactors: "50+",
        accuracy: "95%",
        coverage: "100%",
      },
      features: [
        {
          icon: TrendingDown,
          title: t("solutions.risk_analysis.features.0.title"),
          description: t("solutions.risk_analysis.features.0.description"),
        },
        {
          icon: Users,
          title: t("solutions.risk_analysis.features.1.title"),
          description: t("solutions.risk_analysis.features.1.description"),
        },
        {
          icon: Scale,
          title: t("solutions.risk_analysis.features.2.title"),
          description: t("solutions.risk_analysis.features.2.description"),
        },
        {
          icon: Network,
          title: t("solutions.risk_analysis.features.3.title"),
          description: t("solutions.risk_analysis.features.3.description"),
        },
      ],
      benefits: [
        t("solutions.risk_analysis.benefits.0"),
        t("solutions.risk_analysis.benefits.1"),
        t("solutions.risk_analysis.benefits.2"),
        t("solutions.risk_analysis.benefits.3"),
      ],
    },
    {
      id: "green-financing",
      title: t("solutions.green_financing.title"),
      subtitle: t("solutions.green_financing.subtitle"),
      description: t("solutions.green_financing.description"),
      icon: Handshake,
      gradient: "from-purple-500 to-pink-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
      stats: {
        investors: "200+",
        capital: "$2B+",
        success: "85%",
      },
      features: [
        {
          icon: Eye,
          title: t("solutions.green_financing.features.0.title"),
          description: t("solutions.green_financing.features.0.description"),
        },
        {
          icon: Star,
          title: t("solutions.green_financing.features.1.title"),
          description: t("solutions.green_financing.features.1.description"),
        },
        {
          icon: DollarSign,
          title: t("solutions.green_financing.features.2.title"),
          description: t("solutions.green_financing.features.2.description"),
        },
        {
          icon: Briefcase,
          title: t("solutions.green_financing.features.3.title"),
          description: t("solutions.green_financing.features.3.description"),
        },
      ],
      benefits: [
        t("solutions.green_financing.benefits.0"),
        t("solutions.green_financing.benefits.1"),
        t("solutions.green_financing.benefits.2"),
        t("solutions.green_financing.benefits.3"),
      ],
    },
    {
      id: "portfolio-builder",
      title: t("solutions.portfolio_builder.title"),
      subtitle: t("solutions.portfolio_builder.subtitle"),
      description: t("solutions.portfolio_builder.description"),
      icon: PieChart,
      gradient: "from-orange-500 to-red-400",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/20",
      stats: {
        portfolios: "1000+",
        assets: "$5B+",
        performance: "12%",
      },
      features: [
        {
          icon: BarChart,
          title: t("solutions.portfolio_builder.features.0.title"),
          description: t("solutions.portfolio_builder.features.0.description"),
        },
        {
          icon: TreePine,
          title: t("solutions.portfolio_builder.features.1.title"),
          description: t("solutions.portfolio_builder.features.1.description"),
        },
        {
          icon: Wind,
          title: t("solutions.portfolio_builder.features.2.title"),
          description: t("solutions.portfolio_builder.features.2.description"),
        },
        {
          icon: TrendingUp,
          title: t("solutions.portfolio_builder.features.3.title"),
          description: t("solutions.portfolio_builder.features.3.description"),
        },
      ],
      benefits: [
        t("solutions.portfolio_builder.benefits.0"),
        t("solutions.portfolio_builder.benefits.1"),
        t("solutions.portfolio_builder.benefits.2"),
        t("solutions.portfolio_builder.benefits.3"),
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-24 px-4 overflow-hidden">
        {/* Enhanced Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-72 h-72 sm:w-96 sm:h-96 lg:w-[600px] lg:h-[600px] bg-gradient-to-r from-eco-green/30 to-lime-accent/20 rounded-full blur-3xl animate-pulse"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.01) * 40}px) translateY(${Math.cos(scrollY * 0.008) * 30}px)`,
            }}
          />
          <div
            className="absolute bottom-1/3 right-1/3 w-56 h-56 sm:w-80 sm:h-80 lg:w-96 lg:h-96 bg-gradient-to-r from-lime-accent/25 to-eco-green/15 rounded-full blur-3xl animate-pulse opacity-70 sm:opacity-100"
            style={{
              animationDelay: "1.5s",
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.008) * -50}px) translateY(${Math.cos(scrollY * 0.01) * 35}px)`,
            }}
          />
          <div
            className="absolute top-2/3 left-1/2 w-20 h-20 sm:w-32 sm:h-32 lg:w-40 lg:h-40 bg-eco-green/40 rounded-full blur-2xl"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.015) * 70}px) translateY(${Math.cos(scrollY * 0.012) * 40}px)`,
            }}
          />
        </div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-5xl mx-auto text-center"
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
              {t("solutions.hero.title")}
            </motion.h1>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-4xl font-semibold mb-8 text-eco-green"
            >
              {t("solutions.hero.subtitle")}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed"
            >
              {t("solutions.hero.description")}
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
                {t("solutions.cta.primary_button")}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="transform hover:scale-105 transition-all duration-500 text-lg px-8 py-4"
              >
                <Play className="w-6 h-6 mr-3" />
                {t("solutions.cta.secondary_button")}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Solutions Overview with Enhanced Cards */}
      <section className="py-24 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-5xl font-bold mb-8 text-eco-green">
              {t("solutions.overview.title")}
            </h2>
            <p className="text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed">
              {t("solutions.overview.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {solutions.map((solution, index) => (
              <motion.div
                key={solution.id}
                data-section={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.03 }}
                onHoverStart={() => setHoveredSolution(solution.id)}
                onHoverEnd={() => setHoveredSolution(null)}
                className={`relative p-10 rounded-3xl border-2 ${solution.borderColor} ${solution.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-500 overflow-hidden`}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
                </div>

                {/* Header */}
                <div className="relative z-10 mb-8">
                  <div className="flex items-start space-x-6 mb-6">
                    <div
                      className={`p-4 rounded-2xl ${solution.bgColor} ${solution.borderColor} border-2 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <solution.icon className="h-8 w-8 text-eco-green" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-white mb-3">
                        {solution.title}
                      </h3>
                      <p className="text-eco-green font-semibold text-lg mb-3">
                        {solution.subtitle}
                      </p>
                      <p className="text-white/80 leading-relaxed">
                        {solution.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="relative z-10 grid grid-cols-3 gap-4 mb-8">
                  {Object.entries(solution.stats).map(
                    ([key, value], statIndex) => (
                      <motion.div
                        key={key}
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 * statIndex, duration: 0.5 }}
                        viewport={{ once: true }}
                        className="text-center p-4 bg-black/20 rounded-xl border border-white/10"
                      >
                        <div className="text-2xl font-bold text-eco-green mb-1">
                          {value}
                        </div>
                        <div className="text-xs text-white/70 uppercase tracking-wide">
                          {t(`solutions.stats.${key}`)}
                        </div>
                      </motion.div>
                    )
                  )}
                </div>

                {/* Features Preview */}
                <div className="relative z-10">
                  <div className="grid grid-cols-2 gap-3">
                    {solution.features
                      .slice(0, 4)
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
                          className="flex items-center space-x-3 p-3 bg-black/20 rounded-lg border border-white/10"
                        >
                          <feature.icon className="w-4 h-4 text-eco-green flex-shrink-0" />
                          <span className="text-sm text-white/90 truncate">
                            {feature.title}
                          </span>
                        </motion.div>
                      ))}
                  </div>
                </div>

                {/* Hover Effect */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                {/* Glow Effect */}
                <div
                  className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-r ${solution.gradient}`}
                ></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Solutions Sections */}
      {solutions.map((solution, index) => (
        <section
          key={solution.id}
          id={solution.id}
          data-section={index + 4}
          className={`py-24 px-4 ${index % 2 === 0 ? "bg-gradient-to-b from-gray-900/30 to-transparent" : ""}`}
        >
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="max-w-7xl mx-auto"
            >
              {/* Solution Header */}
              <div className="text-center mb-20">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-8 border-2 border-eco-green/30"
                >
                  <solution.icon className="w-12 h-12 text-eco-green" />
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="text-5xl font-bold mb-6 text-eco-green"
                >
                  {solution.title}
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="text-2xl text-white/90 mb-6"
                >
                  {solution.subtitle}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  viewport={{ once: true }}
                  className="text-xl text-white/80 max-w-4xl mx-auto leading-relaxed"
                >
                  {solution.description}
                </motion.p>
              </div>

              {/* Features Grid */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                viewport={{ once: true }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
              >
                {solution.features.map(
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
                  {t("solutions.benefits.title")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {solution.benefits.map(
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
            </motion.div>
          </div>
        </section>
      ))}

      {/* Enhanced CTA Section */}
      <section className="py-24 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-3xl p-16 text-center border-2 border-eco-green/30 backdrop-blur-sm relative overflow-hidden"
          >
            {/* Background Pattern */}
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
                {t("solutions.cta.title")}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                viewport={{ once: true }}
                className="text-2xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed"
              >
                {t("solutions.cta.subtitle")}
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
                  {t("solutions.cta.primary_button")}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="transform hover:scale-105 transition-all duration-500 text-xl px-12 py-6"
                >
                  <Users className="w-6 h-6 mr-3" />
                  {t("solutions.cta.secondary_button")}
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
