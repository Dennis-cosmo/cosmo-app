"use client";
import React from "react";
import { Factory, Calculator, TrendingUp, ArrowRight, Zap, Plane } from "lucide-react";
import { Button } from "../ui/Button";
import { useTranslation } from "../../hooks/useTranslation";

interface GhgEmptyStateProps {
  onStartCalculation?: () => void;
}

export const GhgEmptyState: React.FC<GhgEmptyStateProps> = ({ 
  onStartCalculation 
}) => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-gray-900/50 rounded-xl p-12 border border-gray-700/50 text-center">
      <div className="flex justify-center mb-6">
        <div className="relative">
          <div className="p-4 bg-gray-800 rounded-full">
            <Factory className="w-16 h-16 text-gray-600" />
          </div>
          <div className="absolute -top-2 -right-2 p-2 bg-primary-green/20 rounded-full">
            <Calculator className="w-6 h-6 text-primary-green" />
          </div>
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-white mb-3">
        {t("dashboard.ghg.no_calculations.title")}
      </h3>
      
      <p className="text-gray-400 mb-8 max-w-md mx-auto">
        {t("dashboard.ghg.no_calculations.description")}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Factory className="w-6 h-6 text-red-400" />
            </div>
          </div>
          <h4 className="font-medium text-white mb-2">{t("dashboard.ghg.scopes.scope_1.name")}</h4>
          <p className="text-sm text-gray-400">
            {t("dashboard.ghg.scopes.scope_1.description")}
          </p>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Zap className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
          <h4 className="font-medium text-white mb-2">{t("dashboard.ghg.scopes.scope_2.name")}</h4>
          <p className="text-sm text-gray-400">
            {t("dashboard.ghg.scopes.scope_2.description")}
          </p>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
          <div className="flex justify-center mb-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Plane className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <h4 className="font-medium text-white mb-2">{t("dashboard.ghg.scopes.scope_3.name")}</h4>
          <p className="text-sm text-gray-400">
            {t("dashboard.ghg.scopes.scope_3.description")}
          </p>
        </div>
      </div>

      {onStartCalculation && (
        <Button
          onClick={onStartCalculation}
          className="bg-primary-green hover:bg-primary-green-hover text-black font-medium inline-flex items-center gap-2"
        >
          <Calculator className="w-4 h-4" />
{t("dashboard.ghg.no_calculations.start_button")}
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      <div className="mt-6 pt-6 border-t border-gray-700/50">
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
          <TrendingUp className="w-4 h-4" />
          <span>{t("dashboard.ghg.no_calculations.footer")}</span>
        </div>
      </div>
    </div>
  );
};