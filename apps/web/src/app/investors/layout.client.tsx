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
import { TrendingUp, Leaf } from "lucide-react";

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
      href: "/portfolio-builder",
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
  const getThemeColorClasses = () => {
    switch (userType) {
      case "bank":
        return {
          hover: "hover:text-accent-blue",
          indicator: "bg-accent-blue",
        };
      case "investment":
        return {
          hover: "hover:text-primary-green",
          indicator: "bg-primary-green",
        };
      default:
        return {
          hover: "hover:text-primary-green",
          indicator: "bg-primary-green",
        };
    }
  };

  const themeClasses = getThemeColorClasses();

  return (
    <div className="min-h-screen bg-black">
      {/* Subheader con navegación específica */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-16 z-10 bg-black/80 backdrop-blur-lg border-b border-border-subtle"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              {navigationItems.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.href}
                  whileHover={{ y: -2 }}
                  className={`group flex items-center space-x-2 text-gray-400 ${themeClasses.hover} transition-colors duration-200 relative`}
                >
                  <item.icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{item.name}</span>

                  {/* Indicador de selección con color específico */}
                  <motion.div
                    className={`absolute bottom-0 left-0 right-0 h-0.5 ${themeClasses.indicator} opacity-0 group-hover:opacity-100 transition-opacity duration-200`}
                    layoutId="navIndicator"
                  />
                </motion.a>
              ))}
            </div>

            {/* Información del usuario en el subheader */}
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm text-gray-300">
                  {session?.user?.registrationType === "investment" ? (
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      Inversor
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Leaf className="w-4 h-4" />
                      Usuario
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400">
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
