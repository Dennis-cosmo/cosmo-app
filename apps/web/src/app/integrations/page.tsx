"use client";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../lib/auth";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import {
  Search,
  Settings,
  Zap,
  Rocket,
  Database,
  Building2,
  Calculator,
  CreditCard,
  FileSpreadsheet,
  Calendar,
  Clock,
  Tag,
  ArrowRight,
  HelpCircle,
  FileText,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: "available" | "coming_soon";
  category: string;
  setupTime: string;
  features: string[];
  dataTypes: string[];
  complexity: string;
  popular?: boolean;
  monthlySync?: string;
  estimatedRelease?: string;
}

export default function IntegrationsPage() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [connectedIntegrations, setConnectedIntegrations] = useState<string[]>(
    []
  );

  // Datos de integraciones disponibles con más información
  const availableIntegrations: Integration[] = [
    {
      id: "sap",
      name: "SAP ERP",
      description:
        "Connect with your SAP system to automatically import expense data and financial records.",
      icon: "building2",
      status: "available",
      category: "ERP",
      setupTime: "30-45 min",
      popular: true,
      features: ["Expense Import", "Purchase Orders", "Vendor Management"],
      dataTypes: ["Financial", "Procurement", "HR"],
      complexity: "advanced",
      monthlySync: "Unlimited",
    },
    {
      id: "quickbooks",
      name: "QuickBooks",
      description:
        "Import expenses and invoices from QuickBooks for comprehensive sustainability analysis.",
      icon: "calculator",
      status: "available",
      category: "Accounting",
      setupTime: "15-20 min",
      popular: true,
      features: ["Expense Tracking", "Invoice Import", "Tax Reports"],
      dataTypes: ["Financial", "Tax", "Billing"],
      complexity: "beginner",
      monthlySync: "Unlimited",
    },
  ];

  // Integraciones que se añadirán próximamente
  const comingSoonIntegrations: Integration[] = [
    {
      id: "xero",
      name: "Xero",
      description: "Import financial data from Xero accounting platform.",
      icon: "calculator",
      status: "coming_soon",
      category: "Accounting",
      setupTime: "10-15 min",
      estimatedRelease: "Q2 2025",
      features: ["Financial Reports", "Bank Reconciliation"],
      dataTypes: ["Financial"],
      complexity: "beginner",
    },
    {
      id: "oracle",
      name: "Oracle NetSuite",
      description:
        "Connect with Oracle NetSuite to import financial and purchasing data.",
      icon: "building2",
      status: "coming_soon",
      category: "ERP",
      setupTime: "30-40 min",
      estimatedRelease: "Q3 2025",
      features: ["Financial Management", "Supply Chain"],
      dataTypes: ["Financial", "Procurement"],
      complexity: "advanced",
    },
    {
      id: "microsoft",
      name: "Microsoft Dynamics",
      description:
        "Import data from Microsoft Dynamics 365 Business Central or Finance.",
      icon: "building2",
      status: "coming_soon",
      category: "ERP",
      setupTime: "25-35 min",
      estimatedRelease: "Q3 2025",
      features: ["ERP Integration", "Financial Data"],
      dataTypes: ["Financial", "Operations"],
      complexity: "advanced",
    },
    {
      id: "sap-concur",
      name: "SAP Concur",
      description: "Automate expense management with SAP Concur integration.",
      icon: "fileSpreadsheet",
      status: "coming_soon",
      category: "Expense Management",
      setupTime: "20-30 min",
      estimatedRelease: "Q4 2025",
      features: ["Expense Reports", "Travel Management"],
      dataTypes: ["Expenses", "Travel"],
      complexity: "intermediate",
    },
  ];

  const categories = [
    {
      id: "all",
      name: t("integrations.page.categories.all"),
      count: availableIntegrations.length + comingSoonIntegrations.length,
    },
    {
      id: "ERP",
      name: t("integrations.page.categories.erp"),
      count: [...availableIntegrations, ...comingSoonIntegrations].filter(
        (i) => i.category === "ERP"
      ).length,
    },
    {
      id: "Accounting",
      name: t("integrations.page.categories.accounting"),
      count: [...availableIntegrations, ...comingSoonIntegrations].filter(
        (i) => i.category === "Accounting"
      ).length,
    },
    {
      id: "Expense Management",
      name: t("integrations.page.categories.expense_management"),
      count: [...availableIntegrations, ...comingSoonIntegrations].filter(
        (i) => i.category === "Expense Management"
      ).length,
    },
  ];

  // Filtrar integraciones
  const allIntegrations = [...availableIntegrations, ...comingSoonIntegrations];
  const filteredIntegrations = allIntegrations.filter((integration) => {
    const matchesCategory =
      selectedCategory === "all" || integration.category === selectedCategory;
    const matchesSearch =
      integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const availableFiltered = filteredIntegrations.filter(
    (i) => i.status === "available"
  );
  const comingSoonFiltered = filteredIntegrations.filter(
    (i) => i.status === "coming_soon"
  );

  // Estadísticas
  const stats = {
    connected: connectedIntegrations.length,
    available: availableIntegrations.length,
    comingSoon: comingSoonIntegrations.length,
    totalDataSynced: "2.4TB",
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case "beginner":
        return "text-green-400 bg-green-400/10";
      case "intermediate":
        return "text-yellow-400 bg-yellow-400/10";
      case "advanced":
        return "text-red-400 bg-red-400/10";
      default:
        return "text-gray-400 bg-gray-400/10";
    }
  };

  const getComplexityText = (complexity: string) => {
    switch (complexity) {
      case "beginner":
        return t("integrations.page.complexity.easy");
      case "intermediate":
        return t("integrations.page.complexity.intermediate");
      case "advanced":
        return t("integrations.page.complexity.advanced");
      default:
        return "N/A";
    }
  };

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "building2":
        return Building2;
      case "calculator":
        return Calculator;
      case "creditCard":
        return CreditCard;
      case "fileSpreadsheet":
        return FileSpreadsheet;
      default:
        return Settings;
    }
  };

  return (
    <main className="min-h-screen bg-black text-white">
      {/* Header Section */}
      <div className="bg-gradient-to-b from-gray-900/50 to-black border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              {t("integrations.page.title")}
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              {t("integrations.page.subtitle")}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-primary-green/20 rounded-lg">
                  <Settings className="w-5 h-5 text-primary-green" />
                </div>
                <span className="text-xs text-gray-400">{t("integrations.page.stats.active")}</span>
              </div>
              <div className="text-2xl font-bold text-primary-green mb-1">
                {stats.connected}
              </div>
              <div className="text-sm text-gray-400">
                {t("integrations.page.stats.connected_integrations")}
              </div>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <span className="text-xs text-gray-400">{t("integrations.page.stats.available")}</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {stats.available}
              </div>
              <div className="text-sm text-gray-400">{t("integrations.page.stats.ready_to_connect")}</div>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Rocket className="w-5 h-5 text-purple-400" />
                </div>
                <span className="text-xs text-gray-400">{t("integrations.page.stats.coming_soon")}</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {stats.comingSoon}
              </div>
              <div className="text-sm text-gray-400">{t("integrations.page.stats.in_development")}</div>
            </div>

            <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <Database className="w-5 h-5 text-green-400" />
                </div>
                <span className="text-xs text-gray-400">{t("integrations.page.stats.synced")}</span>
              </div>
              <div className="text-2xl font-bold text-white mb-1">
                {stats.totalDataSynced}
              </div>
              <div className="text-sm text-gray-400">{t("integrations.page.stats.processed_data")}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search and Filters */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder={t("integrations.page.search_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-lg bg-gray-900/50 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg transition-all duration-300 font-medium whitespace-nowrap ${
                    selectedCategory === category.id
                      ? "bg-primary-green text-black border border-primary-green"
                      : "bg-gray-800 text-gray-300 border border-gray-700 hover:border-gray-600 hover:text-white"
                  }`}
                >
                  {category.name} ({category.count})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Available Integrations */}
        {availableFiltered.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {t("integrations.page.sections.available.title")}
                </h2>
                <p className="text-gray-400 mt-1">
                  {t("integrations.page.sections.available.subtitle")}
                </p>
              </div>
              <span className="text-sm text-gray-400">
                {availableFiltered.length} {t("integrations.page.sections.available.available_count")}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {availableFiltered.map((integration) => {
                const IconComponent = getIconComponent(integration.icon);
                return (
                  <div
                    key={integration.id}
                    className="bg-gray-900/50 rounded-xl border border-gray-700/50 hover:border-primary-green/30 transition-all duration-300 group hover:shadow-xl hover:shadow-primary-green/10 overflow-hidden"
                  >
                    {/* Card Header */}
                    <div className="p-6 border-b border-gray-700/30">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-gray-700 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                            <IconComponent className="w-6 h-6 text-gray-300" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold text-white group-hover:text-primary-green transition-colors">
                                {integration.name}
                              </h3>
                              {integration.popular && (
                                <span className="px-2 py-1 text-xs font-medium bg-primary-green/20 text-primary-green rounded-full">
                                  {t("integrations.page.cards.popular")}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                {integration.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {integration.setupTime}
                              </span>
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${getComplexityColor(integration.complexity)}`}
                              >
                                {getComplexityText(integration.complexity)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Link
                          href={`/integrations/${integration.id}`}
                          className="px-4 py-2 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium group-hover:scale-105 transform duration-300 flex items-center gap-1"
                        >
                          {t("integrations.page.cards.connect")}
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        {integration.description}
                      </p>
                    </div>

                    {/* Card Content */}
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-6">
                        {/* Features */}
                        <div>
                          <h4 className="text-sm font-medium text-white mb-3">
                            {t("integrations.page.cards.features")}
                          </h4>
                          <ul className="space-y-2">
                            {integration.features.map((feature, index) => (
                              <li
                                key={index}
                                className="text-xs text-gray-400 flex items-center gap-2"
                              >
                                <CheckCircle className="w-3 h-3 text-primary-green" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Data Types */}
                        <div>
                          <h4 className="text-sm font-medium text-white mb-3">
                            Tipos de Datos
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {integration.dataTypes.map((type, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 text-xs bg-gray-800 text-gray-300 rounded-md"
                              >
                                {type}
                              </span>
                            ))}
                          </div>
                          <div className="mt-3 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Database className="w-3 h-3" />
                              {t("integrations.page.cards.sync")}:{" "}
                              {integration.monthlySync || t("integrations.page.cards.manual")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Coming Soon Integrations */}
        {comingSoonFiltered.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">{t("integrations.page.sections.coming_soon.title")}</h2>
                <p className="text-gray-400 mt-1">
                  {t("integrations.page.sections.coming_soon.subtitle")}
                </p>
              </div>
              <span className="text-sm text-gray-400">
                {comingSoonFiltered.length} {t("integrations.page.sections.coming_soon.in_development_count")}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {comingSoonFiltered.map((integration) => {
                const IconComponent = getIconComponent(integration.icon);
                return (
                  <div
                    key={integration.id}
                    className="bg-gray-900/30 rounded-xl border border-gray-700/30 transition-all duration-300 overflow-hidden opacity-75"
                  >
                    {/* Card Header */}
                    <div className="p-6 border-b border-gray-700/30">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-gray-700 rounded-lg flex items-center justify-center">
                            <IconComponent className="w-6 h-6 text-gray-500" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-semibold text-white">
                                {integration.name}
                              </h3>
                              <span className="px-2 py-1 text-xs font-medium bg-purple-500/20 text-purple-300 rounded-full">
                                {t("integrations.page.cards.coming_soon")}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                              <span className="flex items-center gap-1">
                                <Tag className="w-3 h-3" />
                                {integration.category}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {integration.setupTime}
                              </span>
                              <span
                                className={`px-2 py-1 rounded-full text-xs ${getComplexityColor(integration.complexity)}`}
                              >
                                {getComplexityText(integration.complexity)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="px-4 py-2 bg-gray-700 text-gray-400 rounded-lg text-sm font-medium cursor-not-allowed flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {integration.estimatedRelease || t("integrations.page.cards.coming_soon")}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-400 text-sm leading-relaxed">
                        {integration.description}
                      </p>
                    </div>

                    {/* Card Content */}
                    <div className="p-6">
                      <div className="grid grid-cols-2 gap-6">
                        {/* Features */}
                        <div>
                          <h4 className="text-sm font-medium text-white mb-3">
                            {t("integrations.page.cards.planned_features")}
                          </h4>
                          <ul className="space-y-2">
                            {integration.features.map((feature, index) => (
                              <li
                                key={index}
                                className="text-xs text-gray-500 flex items-center gap-2"
                              >
                                <XCircle className="w-3 h-3 text-gray-600" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Data Types */}
                        <div>
                          <h4 className="text-sm font-medium text-white mb-3">
                            Tipos de Datos
                          </h4>
                          <div className="flex flex-wrap gap-1">
                            {integration.dataTypes.map((type, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 text-xs bg-gray-800/50 text-gray-500 rounded-md"
                              >
                                {type}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredIntegrations.length === 0 && (
          <div className="text-center py-12">
            <div className="flex justify-center mb-4">
              <Search className="w-16 h-16 text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              {t("integrations.page.empty_state.title")}
            </h3>
            <p className="text-gray-400 mb-6">
              {t("integrations.page.empty_state.subtitle")}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium"
            >
              {t("integrations.page.empty_state.view_all")}
            </button>
          </div>
        )}

        {/* Help Section */}
        <div className="mt-16 bg-gradient-to-r from-primary-green/10 to-blue-500/10 rounded-xl p-8 border border-primary-green/20">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-white mb-4">
              {t("integrations.page.help.title")}
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              {t("integrations.page.help.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-6 py-3 bg-primary-green hover:bg-primary-green-hover text-black rounded-lg transition-colors font-medium flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                {t("integrations.page.help.contact_support")}
              </button>
              <button className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors font-medium border border-gray-700 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                {t("integrations.page.help.view_documentation")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
