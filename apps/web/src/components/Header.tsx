"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import React from "react";
import LogoPrincipal from "./logos/LogoPrincipal";
import { Button } from "./ui/Button";
import { LanguageSelector } from "./ui/LanguageSelector";
import { useTranslation } from "../hooks/useTranslation";
import { GlobalProgressIndicator } from "./global/GlobalProgressIndicator";
import { NavigationLink, MobileNavigationLink } from "./ui/NavigationLink";
import { SectionLink } from "./ui/SectionLink";
import { DropdownMenu, MobileDropdownMenu } from "./ui/DropdownMenu";

export default function Header() {
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const isAuthenticated = status === "authenticated";
  const isLoading = status === "loading";
  const [scrolled, setScrolled] = useState(false);
  const [gradientPosition, setGradientPosition] = useState(0);
  const isCompany = session?.user?.registrationType === "company";
  const isBankOrInvestment =
    session?.user?.registrationType === "bank" ||
    session?.user?.registrationType === "investment";
  const isAdmin = session?.user?.isAdmin === true;

  // Evitar hidratación mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (path: string) => {
    if (!pathname) return false;
    if (path === "/") {
      return pathname === path;
    }
    return pathname.startsWith(path);
  };

  // Actualiza la posición del gradiente periódicamente para crear un efecto de movimiento
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientPosition((prev) => (prev + 1) % 100);
    }, 100); // Increased interval to reduce re-renders

    return () => clearInterval(interval);
  }, []);

  // Monitor scroll position for animation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Cerrar el menú del perfil al hacer clic fuera
  const handleClickOutside = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (!target.closest(".profile-menu-container")) {
      setIsProfileMenuOpen(false);
    }
  };

  // Agregar y remover el event listener
  React.useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Función para obtener el texto de bienvenida según el tipo de usuario
  const getWelcomeText = () => {
    if (!session?.user) return "Usuario";

    const { registrationType, firstName, organizationName } = session.user;
    const name = firstName || "Usuario";

    switch (registrationType) {
      case "bank":
        return `${name} (${organizationName})`;
      case "investment":
        return `${name} (${organizationName})`;
      case "company":
      default:
        return name;
    }
  };

  return (
    <>
      {/* Espaciador para compensar el header fijo */}
      <div className="h-16"></div>
      <header
        className={`bg-gradient-to-r from-cosmo-900 via-cosmo-800 to-cosmo-900 text-pure-white border-b border-eco-green/20 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "shadow-lg shadow-eco-green/15 border-eco-green/25 after:opacity-100"
            : "after:opacity-0"
        } after:content-[''] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-eco-green/40 after:to-transparent after:transition-opacity after:duration-500`}
      >
        <div
          className="absolute inset-0 opacity-50 overflow-hidden"
          style={{
            background: `radial-gradient(circle at ${50 + Math.sin(gradientPosition * 0.05) * 30}% ${50 + Math.cos(gradientPosition * 0.05) * 20}%, rgba(87, 217, 163, 0.12) 0%, rgba(54, 179, 126, 0.07) 25%, transparent 50%)`,
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-eco-green/5 to-transparent"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center">
                <LogoPrincipal
                  className="h-8 w-auto transform transition-transform duration-300 hover:scale-110"
                  height={32}
                />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-4">
              <NavigationLink href="/" isActive={isActive("/")}>
                {t("navigation.home")}
              </NavigationLink>

              {/* Navigation for non-authenticated users */}
              {!isAuthenticated && (
                <>
                  <NavigationLink href="/about" isActive={isActive("/about")}>
                    {t("navigation.about")}
                  </NavigationLink>

                  <DropdownMenu
                    label={t("navigation.solutions")}
                    isActive={isActive("/solutions")}
                    items={[
                      {
                        href: "/solutions#reporting",
                        label: t("navigation.reporting"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#reporting",
                      },
                      {
                        href: "/solutions#green-financing",
                        label: t("navigation.green_financing"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#green-financing",
                      },
                      {
                        href: "/solutions#risk-analysis",
                        label: t("navigation.risk"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#risk-analysis",
                      },
                      {
                        href: "/solutions#portfolio-builder",
                        label: t("navigation.portfolio_builder"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#portfolio-builder",
                      },
                    ]}
                    onItemClick={(href) => {
                      window.location.href = href;
                    }}
                  />

                  <DropdownMenu
                    label={t("navigation.audiences")}
                    isActive={isActive("/audiences")}
                    items={[
                      {
                        label: t("navigation.for_companies"),
                        href: "/audiences#companies",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#companies",
                      },
                      {
                        label: t("navigation.for_investors"),
                        href: "/audiences#investors",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#investors",
                      },
                      {
                        label: t("navigation.for_financial_institutions"),
                        href: "/audiences#banks",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#banks",
                      },
                    ]}
                    onItemClick={(href) => {
                      if (window.location.pathname === "/audiences") {
                        const targetId = href.split("#")[1];
                        const element = document.getElementById(targetId);
                        if (element) {
                          element.scrollIntoView({ behavior: "smooth" });
                        }
                      } else {
                        window.location.href = href;
                      }
                    }}
                  />

                  <NavigationLink
                    href="/contact"
                    isActive={isActive("/contact")}
                  >
                    {t("navigation.contact")}
                  </NavigationLink>
                </>
              )}

              {isAuthenticated && (
                <>
                  {/* Navegación específica para empresas */}
                  {isCompany && (
                    <>
                      <Link
                        href="/dashboard"
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                        after:transition-transform after:duration-300 hover:after:scale-x-100
                        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                          isActive("/dashboard")
                            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                            : "text-white/90 hover:text-eco-green"
                        }`}
                      >
                        {t("navigation.dashboard")}
                      </Link>
                      <Link
                        href="/expenses"
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                        after:transition-transform after:duration-300 hover:after:scale-x-100
                        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                          isActive("/expenses")
                            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                            : "text-white/90 hover:text-eco-green"
                        }`}
                      >
                        {t("navigation.expenses")}
                      </Link>
                      <Link
                        href="/reports"
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                        after:transition-transform after:duration-300 hover:after:scale-x-100
                        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                          isActive("/reports")
                            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                            : "text-white/90 hover:text-eco-green"
                        }`}
                      >
                        {t("navigation.reports")}
                      </Link>
                      <Link
                        href="/integrations"
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                        after:transition-transform after:duration-300 hover:after:scale-x-100
                        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                          isActive("/integrations")
                            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                            : "text-white/90 hover:text-eco-green"
                        }`}
                      >
                        {t("navigation.integrations")}
                      </Link>
                      <Link
                        href="/company-profile"
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                        after:transition-transform after:duration-300 hover:after:scale-x-100
                        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                          isActive("/company-profile")
                            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                            : "text-white/90 hover:text-eco-green"
                        }`}
                      >
                        {t("navigation.company_profile")}
                      </Link>
                    </>
                  )}

                  {/* Navegación específica para bancos e inversores */}
                  {isBankOrInvestment && (
                    <Link
                      href="/investors"
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
                      relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
                      after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
                      after:transition-transform after:duration-300 hover:after:scale-x-100
                      hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
                        isActive("/investors")
                          ? "text-eco-green after:scale-x-100 bg-eco-green/5"
                          : "text-white/90 hover:text-eco-green"
                      }`}
                    >
                      {session?.user?.registrationType === "bank"
                        ? t("navigation.bank_portfolio")
                        : t("navigation.investment_portfolio")}
                    </Link>
                  )}
                </>
              )}
            </nav>

            {/* Progress Indicator & CTA Buttons */}
            <div className="hidden md:flex items-center space-x-3">
              {/* Global Progress Indicator */}
              {isAuthenticated && <GlobalProgressIndicator />}

              {/* Language Selector */}
              <LanguageSelector compact className="mr-2" />

              {!mounted || isLoading ? (
                // Mostrar placeholder durante loading/hydration
                <div className="flex items-center space-x-3">
                  <div className="bg-white/10 animate-pulse rounded-md px-4 py-2 w-16 h-9"></div>
                  <div className="bg-eco-green/20 animate-pulse rounded-md px-4 py-2 w-20 h-9"></div>
                </div>
              ) : isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-white/90">
                    {t("header.hello")}, {getWelcomeText()}
                  </span>
                  <div className="relative profile-menu-container">
                    <button
                      onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                      className="flex items-center space-x-1 text-white/90 hover:text-eco-green transition-colors"
                    >
                      <div
                        className="w-8 h-8 rounded-full bg-cosmo-400 flex items-center justify-center overflow-hidden
                        transform transition-all duration-300 hover:scale-110 hover:bg-eco-green"
                      >
                        <span className="text-xs font-medium">
                          {session?.user?.firstName?.charAt(0) || "U"}
                        </span>
                      </div>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isProfileMenuOpen ? "rotate-180" : ""
                        }`}
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    <div
                      className={`absolute right-0 mt-2 w-48 bg-black/95 backdrop-blur-sm rounded-md shadow-lg py-1 z-10 border border-white/20 transition-all duration-200 transform origin-top-right ${
                        isProfileMenuOpen
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                      }`}
                    >
                      <Link
                        href={isCompany ? "/dashboard" : "/investors"}
                        className={`block px-4 py-2 text-sm text-white/90 hover:bg-white/10 transition-all duration-200 hover:pl-6 ${
                          isActive(isCompany ? "/dashboard" : "/investors")
                            ? "bg-white/10"
                            : ""
                        }`}
                      >
                        {isCompany
                          ? t("navigation.dashboard")
                          : t("navigation.portfolio")}
                      </Link>
                      <Link
                        href="/profile"
                        className={`block px-4 py-2 text-sm text-white/90 hover:bg-white/10 transition-all duration-200 hover:pl-6 ${
                          isActive("/profile") ? "bg-white/10" : ""
                        }`}
                      >
                        {t("navigation.profile")}
                      </Link>

                      {/* Admin menu item - solo visible para administradores */}
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className={`block px-4 py-2 text-sm text-white/90 hover:bg-white/10 transition-all duration-200 hover:pl-6 border-t border-white/10 ${
                            isActive("/admin") ? "bg-white/10" : ""
                          }`}
                        >
                          🔧 Administración
                        </Link>
                      )}

                      <button
                        onClick={() => signOut({ callbackUrl: "/" })}
                        className="block w-full text-left px-4 py-2 text-sm text-white/90 hover:bg-white/10 transition-all duration-200 hover:pl-6 border-t border-white/10"
                      >
                        {t("auth.logout")}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <Button
                    asChild
                    href="/auth/login"
                    variant="secondary"
                    size="sm"
                  >
                    {t("auth.login")}
                  </Button>
                  <Button
                    asChild
                    href="/auth/register"
                    variant="primary"
                    size="sm"
                  >
                    {t("auth.register")}
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white/90 hover:text-eco-green transition-colors"
              >
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  {isMobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-cosmo-400 border-t border-white/10 animate-fadeIn">
            <div className="px-2 py-3 space-y-1">
              <MobileNavigationLink href="/" isActive={isActive("/")}>
                {t("navigation.home")}
              </MobileNavigationLink>

              {/* Mobile navigation for non-authenticated users */}
              {!isAuthenticated && (
                <>
                  <MobileNavigationLink
                    href="/about"
                    isActive={isActive("/about")}
                  >
                    {t("navigation.about")}
                  </MobileNavigationLink>

                  <MobileDropdownMenu
                    label={t("navigation.solutions")}
                    isActive={isActive("/solutions")}
                    items={[
                      {
                        href: "/solutions#reporting",
                        label: t("navigation.reporting"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#reporting",
                      },
                      {
                        href: "/solutions#green-financing",
                        label: t("navigation.green_financing"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#green-financing",
                      },
                      {
                        href: "/solutions#risk-analysis",
                        label: t("navigation.risk"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#risk-analysis",
                      },
                      {
                        href: "/solutions#portfolio-builder",
                        label: t("navigation.portfolio_builder"),
                        isActive:
                          isActive("/solutions") &&
                          window.location.hash === "#portfolio-builder",
                      },
                    ]}
                    onItemClick={(href) => {
                      window.location.href = href;
                    }}
                  />

                  <MobileDropdownMenu
                    label={t("navigation.audiences")}
                    isActive={isActive("/audiences")}
                    items={[
                      {
                        label: t("navigation.for_companies"),
                        href: "/audiences#companies",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#companies",
                      },
                      {
                        label: t("navigation.for_investors"),
                        href: "/audiences#investors",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#investors",
                      },
                      {
                        label: t("navigation.for_financial_institutions"),
                        href: "/audiences#banks",
                        isActive:
                          isActive("/audiences") &&
                          window.location.hash === "#banks",
                      },
                    ]}
                    onItemClick={(href) => {
                      if (href.includes("#")) {
                        const [path, hash] = href.split("#");
                        if (window.location.pathname === path) {
                          const element = document.getElementById(hash);
                          if (element) {
                            element.scrollIntoView({ behavior: "smooth" });
                          }
                        } else {
                          window.location.href = href;
                        }
                      } else {
                        window.location.href = href;
                      }
                    }}
                  />

                  <MobileNavigationLink
                    href="/contact"
                    isActive={isActive("/contact")}
                  >
                    {t("navigation.contact")}
                  </MobileNavigationLink>
                </>
              )}

              {isAuthenticated ? (
                <>
                  {/* Navegación móvil para empresas */}
                  {isCompany && (
                    <>
                      <Link
                        href="/dashboard"
                        className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                          isActive("/dashboard")
                            ? "text-eco-green"
                            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                        }`}
                      >
                        {t("navigation.dashboard")}
                      </Link>
                      <Link
                        href="/expenses"
                        className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                          isActive("/expenses")
                            ? "text-eco-green"
                            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                        }`}
                      >
                        {t("navigation.expenses")}
                      </Link>
                      <Link
                        href="/reports"
                        className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                          isActive("/reports")
                            ? "text-eco-green"
                            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                        }`}
                      >
                        {t("navigation.reports")}
                      </Link>
                      <Link
                        href="/integrations"
                        className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                          isActive("/integrations")
                            ? "text-eco-green"
                            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                        }`}
                      >
                        {t("navigation.integrations")}
                      </Link>
                      <Link
                        href="/company-profile"
                        className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                          isActive("/company-profile")
                            ? "text-eco-green"
                            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                        }`}
                      >
                        {t("navigation.company_profile")}
                      </Link>
                    </>
                  )}

                  {/* Navegación móvil para bancos e inversores */}
                  {isBankOrInvestment && (
                    <Link
                      href="/investors"
                      className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                        isActive("/investors")
                          ? "text-eco-green"
                          : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                      }`}
                    >
                      {session?.user?.registrationType === "bank"
                        ? t("navigation.bank_portfolio")
                        : t("navigation.investment_portfolio")}
                    </Link>
                  )}

                  <div className="pt-4 border-t border-white/10 mt-2">
                    <div className="block px-3 py-2 text-white/90">
                      <span>
                        {t("header.hello")}, {getWelcomeText()}
                      </span>
                    </div>
                    <Link
                      href={isCompany ? "/dashboard" : "/investors"}
                      className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                        isActive(isCompany ? "/dashboard" : "/investors")
                          ? "text-eco-green"
                          : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                      }`}
                    >
                      {isCompany
                        ? t("navigation.dashboard")
                        : t("navigation.portfolio")}
                    </Link>
                    <Link
                      href="/profile"
                      className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                        isActive("/profile")
                          ? "text-eco-green"
                          : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
                      }`}
                    >
                      {t("navigation.profile")}
                    </Link>
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-white/90 hover:text-eco-green hover:bg-cosmo-300 transition-all duration-200"
                    >
                      {t("auth.logout")}
                    </button>
                  </div>
                </>
              ) : (
                <div className="pt-4 flex flex-col space-y-2">
                  <Button
                    asChild
                    href="/auth/login"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                  >
                    {t("auth.login")}
                  </Button>
                  <Button
                    asChild
                    href="/auth/register"
                    variant="primary"
                    size="sm"
                    className="w-full"
                  >
                    {t("auth.register")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
