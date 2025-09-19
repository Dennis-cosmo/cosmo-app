"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "../../hooks/useTranslation";
import { Button } from "../../components/ui/Button";
import {
  Target,
  Users,
  Globe,
  Lightbulb,
  Shield,
  TrendingUp,
  Award,
  Heart,
  Leaf,
  Building2,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Zap,
  Scale,
  BarChart3,
  PieChart,
  Activity,
  Coins,
  Factory,
  TreePine,
} from "lucide-react";

export default function AboutPage() {
  const { t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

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

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Define the data arrays directly since the translation system doesn't handle complex objects well
  const features = [
    {
      title: t("about.what_we_do.features.0.title"),
      description: t("about.what_we_do.features.0.description"),
      icon: BarChart3,
      gradient: "from-emerald-500 to-emerald-400",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/20",
    },
    {
      title: t("about.what_we_do.features.1.title"),
      description: t("about.what_we_do.features.1.description"),
      icon: Coins,
      gradient: "from-blue-500 to-blue-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
    },
    {
      title: t("about.what_we_do.features.2.title"),
      description: t("about.what_we_do.features.2.description"),
      icon: PieChart,
      gradient: "from-purple-500 to-purple-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
    },
    {
      title: t("about.what_we_do.features.3.title"),
      description: t("about.what_we_do.features.3.description"),
      icon: Scale,
      gradient: "from-orange-500 to-orange-400",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/20",
    },
  ];

  const partners = [
    {
      title: t("about.who_we_work_with.partners.0.title"),
      description: t("about.who_we_work_with.partners.0.description"),
      icon: Building2,
      gradient: "from-emerald-500 to-emerald-400",
    },
    {
      title: t("about.who_we_work_with.partners.1.title"),
      description: t("about.who_we_work_with.partners.1.description"),
      icon: Coins,
      gradient: "from-blue-500 to-blue-400",
    },
    {
      title: t("about.who_we_work_with.partners.2.title"),
      description: t("about.who_we_work_with.partners.2.description"),
      icon: TrendingUp,
      gradient: "from-purple-500 to-purple-400",
    },
    {
      title: t("about.who_we_work_with.partners.3.title"),
      description: t("about.who_we_work_with.partners.3.description"),
      icon: Shield,
      gradient: "from-orange-500 to-orange-400",
    },
  ];

  const values = [
    {
      title: t("about.values.items.0.title"),
      description: t("about.values.items.0.description"),
      icon: Heart,
      gradient: "from-red-500 to-red-400",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/20",
    },
    {
      title: t("about.values.items.1.title"),
      description: t("about.values.items.1.description"),
      icon: Shield,
      gradient: "from-blue-500 to-blue-400",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/20",
    },
    {
      title: t("about.values.items.2.title"),
      description: t("about.values.items.2.description"),
      icon: Lightbulb,
      gradient: "from-yellow-500 to-yellow-400",
      bgColor: "bg-yellow-500/10",
      borderColor: "border-yellow-500/20",
    },
    {
      title: t("about.values.items.3.title"),
      description: t("about.values.items.3.description"),
      icon: Users,
      gradient: "from-green-500 to-green-400",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/20",
    },
    {
      title: t("about.values.items.4.title"),
      description: t("about.values.items.4.description"),
      icon: BarChart3,
      gradient: "from-purple-500 to-purple-400",
      bgColor: "bg-purple-500/10",
      borderColor: "border-purple-500/20",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-64 h-64 sm:w-96 sm:h-96 lg:w-[500px] lg:h-[500px] bg-eco-green/20 rounded-full blur-3xl animate-pulse"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.01) * 30}px) translateY(${Math.cos(scrollY * 0.008) * 20}px)`,
            }}
          />
          <div
            className="absolute bottom-1/3 right-1/3 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-lime-accent/20 rounded-full blur-3xl animate-pulse opacity-70 sm:opacity-100"
            style={{
              animationDelay: "1s",
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.008) * -40}px) translateY(${Math.cos(scrollY * 0.01) * 25}px)`,
            }}
          />
          <div
            className="absolute top-2/3 left-1/2 w-16 h-16 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-eco-green/30 rounded-full blur-2xl"
            style={{
              transform: isMobile
                ? "none"
                : `translateX(${Math.sin(scrollY * 0.015) * 60}px) translateY(${Math.cos(scrollY * 0.012) * 30}px)`,
            }}
          />
        </div>

        <div className="container mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-6xl font-bold mb-6 bg-gradient-to-r from-white to-eco-green bg-clip-text text-transparent"
            >
              {t("about.hero.title")}
            </motion.h1>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-3xl font-semibold mb-6 text-eco-green"
            >
              {t("about.hero.subtitle")}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-xl text-white/90 mb-6 max-w-3xl mx-auto"
            >
              {t("about.hero.description")}
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-lg text-white/80 mb-8 max-w-2xl mx-auto"
            >
              {t("about.hero.bridge_text")}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="flex justify-center space-x-4"
            >
              <Button
                variant="primary"
                size="lg"
                className="transform hover:scale-110 hover:shadow-[0_0_20px_rgba(163,230,53,0.6)] transition-all duration-500"
              >
                {t("about.hero.cta_primary")}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="transform hover:scale-105 transition-all duration-500"
              >
                {t("about.hero.cta_secondary")}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-6 border border-eco-green/30">
                <Target className="w-10 h-10 text-eco-green" />
              </div>
              <h2 className="text-4xl font-bold mb-6 text-eco-green">
                {t("about.mission.title")}
              </h2>
              <p className="text-xl text-white/90 mb-6">
                {t("about.mission.description")}
              </p>
              <p className="text-lg text-white/80">
                {t("about.mission.detailed_description")}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="py-20 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-6 text-eco-green">
              {t("about.what_we_do.title")}
            </h2>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              {t("about.what_we_do.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative p-8 rounded-2xl border ${feature.borderColor} ${feature.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-300`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`p-3 rounded-xl ${feature.bgColor} ${feature.borderColor} border`}
                  >
                    <feature.icon className="h-6 w-6 text-eco-green" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-white/80">{feature.description}</p>
                  </div>
                </div>

                {/* Efecto de brillo en hover */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <p className="text-lg text-white/90 max-w-4xl mx-auto">
              {t("about.what_we_do.conclusion")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Who We Work With Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-6 text-eco-green">
              {t("about.who_we_work_with.title")}
            </h2>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              {t("about.who_we_work_with.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {partners.map((partner, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.05 }}
                className="text-center group"
              >
                <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-2xl p-6 group-hover:scale-105 transition-transform duration-300 border border-gray-700/50 backdrop-blur-sm">
                  <div className="w-16 h-16 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-eco-green/30">
                    <partner.icon className="w-8 h-8 text-eco-green" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3">
                    {partner.title}
                  </h3>
                  <p className="text-white/80 text-sm">{partner.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Cosmo Section */}
      <section className="py-20 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-6 border border-eco-green/30">
              <Sparkles className="w-10 h-10 text-eco-green" />
            </div>
            <h2 className="text-4xl font-bold mb-6 text-eco-green">
              {t("about.why_cosmo.title")}
            </h2>
            <p className="text-xl text-white/90 mb-6">
              {t("about.why_cosmo.description")}
            </p>
            <p className="text-lg text-white/80">
              {t("about.why_cosmo.conclusion")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full mb-6 border border-eco-green/30">
                <Globe className="w-10 h-10 text-eco-green" />
              </div>
              <h2 className="text-4xl font-bold mb-6 text-eco-green">
                {t("about.vision.title")}
              </h2>
              <p className="text-xl text-white/90 mb-6">
                {t("about.vision.description")}
              </p>
              <p className="text-lg text-white/80">
                {t("about.vision.conclusion")}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-6 text-eco-green">
              {t("about.values.title")}
            </h2>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              {t("about.values.subtitle")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.8 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.02 }}
                className={`relative p-8 rounded-2xl border ${value.borderColor} ${value.bgColor} backdrop-blur-sm group cursor-pointer transition-all duration-300 h-full`}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-full flex items-center justify-center border border-eco-green/30">
                      <span className="text-eco-green font-bold text-lg">
                        {index + 1}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {value.title}
                    </h3>
                    <p className="text-white/80">{value.description}</p>
                  </div>
                </div>

                {/* Efecto de brillo en hover */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-3xl p-12 text-center border border-eco-green/30 backdrop-blur-sm"
          >
            <h2 className="text-4xl font-bold mb-6 text-white">
              {t("about.cta.title")}
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              {t("about.cta.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="primary"
                href="/auth/register"
                size="lg"
                className="transform hover:scale-110 hover:shadow-[0_0_20px_rgba(163,230,53,0.6)] transition-all duration-500"
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                {t("about.cta.primary_button")}
              </Button>
              <Button
                variant="secondary"
                href="/contact"
                size="lg"
                className="transform hover:scale-105 transition-all duration-500"
              >
                <Users className="w-5 h-5 mr-2" />
                {t("about.cta.secondary_button")}
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
