"use client";

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import {
  ChartBarIcon,
  GlobeAltIcon,
  SparklesIcon,
  BuildingLibraryIcon,
  BanknotesIcon,
  DocumentChartBarIcon,
  ShieldCheckIcon,
  CurrencyEuroIcon,
} from "@heroicons/react/24/outline";

export default function InvestorsLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const userType = session?.user?.registrationType;

  // Navegación específica para bancos
  const bankNavigationItems = [
    {
      name: "Productos Verdes",
      icon: BanknotesIcon,
      href: "#green-products",
    },
    {
      name: "Risk Assessment",
      icon: ShieldCheckIcon,
      href: "#risk-assessment",
    },
    {
      name: "Portfolio Bancario",
      icon: GlobeAltIcon,
      href: "#banking-portfolio",
    },
    {
      name: "Compliance EU",
      icon: DocumentChartBarIcon,
      href: "#compliance",
    },
    {
      name: "Volumen Verde",
      icon: CurrencyEuroIcon,
      href: "#green-volume",
    },
  ];

  // Navegación específica para inversores
  const investmentNavigationItems = [
    {
      name: "Portfolio Builder",
      icon: ChartBarIcon,
      href: "#portfolio",
    },
    {
      name: "Company Profiles",
      icon: GlobeAltIcon,
      href: "#profiles",
    },
    {
      name: "Impact Analysis",
      icon: SparklesIcon,
      href: "#impact",
    },
    {
      name: "ESG Screening",
      icon: ShieldCheckIcon,
      href: "#esg-screening",
    },
    {
      name: "Performance",
      icon: DocumentChartBarIcon,
      href: "#performance",
    },
  ];

  // Navegación por defecto
  const defaultNavigationItems = [
    {
      name: "Portfolio",
      icon: ChartBarIcon,
      href: "#portfolio",
    },
    {
      name: "Companies",
      icon: GlobeAltIcon,
      href: "#companies",
    },
    {
      name: "Sustainability",
      icon: SparklesIcon,
      href: "#sustainability",
    },
    {
      name: "Analysis",
      icon: DocumentChartBarIcon,
      href: "#analysis",
    },
  ];

  // Seleccionar la navegación según el tipo de usuario
  const getNavigationItems = () => {
    switch (userType) {
      case "bank":
        return bankNavigationItems;
      case "investment":
        return investmentNavigationItems;
      default:
        return defaultNavigationItems;
    }
  };

  const navigationItems = getNavigationItems();

  // Obtener el color del tema según el tipo de usuario
  const getThemeColor = () => {
    switch (userType) {
      case "bank":
        return "blue"; // Azul para bancos
      case "investment":
        return "green"; // Verde para inversores
      default:
        return "eco"; // Verde eco por defecto
    }
  };

  const themeColor = getThemeColor();

  return (
    <div className="min-h-screen bg-cosmo-900">
      {/* Subheader con navegación específica */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-16 z-10 bg-cosmo-900/80 backdrop-blur-lg border-b border-eco-green/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              {navigationItems.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.href}
                  whileHover={{ y: -2 }}
                  className={`group flex items-center space-x-2 text-white/60 hover:text-${
                    themeColor === "blue"
                      ? "blue-400"
                      : themeColor === "green"
                        ? "green-400"
                        : "eco-green"
                  } transition-colors duration-200`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{item.name}</span>

                  {/* Indicador de selección con color específico */}
                  <motion.div
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${
                      themeColor === "blue"
                        ? "bg-blue-400/70"
                        : themeColor === "green"
                          ? "bg-green-400/70"
                          : "bg-eco-green/70"
                    } opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
                    layoutId="navIndicator"
                  />
                </motion.a>
              ))}
            </div>

            {/* Información del usuario en el subheader */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-white/90">
                  {userType === "bank"
                    ? "🏦 Banco"
                    : userType === "investment"
                      ? "📈 Inversor"
                      : "🌱 Usuario"}
                </div>
                <div className="text-xs text-white/60">
                  {session?.user?.organizationName || "Organización"}
                </div>
              </div>
            </div>
          </nav>
        </div>
      </motion.div>

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
