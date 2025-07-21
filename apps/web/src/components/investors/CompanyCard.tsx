"use client";

import { motion } from "framer-motion";
import {
  ChartBarIcon,
  GlobeAltIcon,
  SparklesIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";

interface CompanyCardProps {
  company: {
    id: number;
    name: string;
    country: string;
    sector: string;
    alignedPercentage: number;
    eligiblePercentage: number;
    description?: string;
    riskLevel?: string;
    esgScore?: number;
  };
  ranking: number;
}

export default function CompanyCard({ company, ranking }: CompanyCardProps) {
  // Función para obtener el color del nivel de riesgo
  const getRiskColor = (riskLevel?: string) => {
    switch (riskLevel?.toLowerCase()) {
      case "bajo":
        return "text-primary-green bg-primary-green-glow border-primary-green/30";
      case "medio":
        return "text-warning-yellow bg-warning-yellow/20 border-warning-yellow/30";
      case "alto":
        return "text-error-red bg-error-red/20 border-error-red/30";
      default:
        return "text-gray-400 bg-gray-500/10 border-gray-500/20";
    }
  };

  // Función para obtener el color del ESG Score
  const getESGColor = (score?: number) => {
    if (!score) return "text-gray-400";
    if (score >= 80) return "text-primary-green";
    if (score >= 60) return "text-warning-yellow";
    return "text-error-red";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group relative overflow-hidden rounded-2xl bg-gray-950 border border-border-subtle backdrop-blur-sm hover:border-primary-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-green-glow"
    >
      {/* Efecto de brillo en hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-green-glow via-primary-green-glow to-primary-green-glow opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* Contenido principal */}
      <div className="relative p-6">
        <div className="flex items-start gap-6">
          {/* Ranking */}
          <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center bg-primary-green-glow rounded-xl border border-primary-green/30 backdrop-blur-sm">
            <span className="text-3xl font-bold text-primary-green">
              #{ranking}
            </span>
          </div>

          {/* Información principal de la compañía */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-medium text-primary-green group-hover:text-primary-green-light transition-colors mb-1">
                  {company.name}
                </h3>
                {company.description && (
                  <p className="text-sm text-gray-400 mb-2 line-clamp-1">
                    {company.description}
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center text-gray-400">
                    <GlobeAltIcon className="h-4 w-4 mr-1" />
                    <span>{company.country}</span>
                  </div>
                  <div className="flex items-center text-gray-400">
                    <ChartBarIcon className="h-4 w-4 mr-1" />
                    <span>{company.sector}</span>
                  </div>
                </div>
              </div>

              {/* Badges de información adicional */}
              <div className="flex flex-col gap-2">
                {company.riskLevel && (
                  <div
                    className={`px-2 py-1 rounded-md text-xs font-medium border backdrop-blur-sm ${getRiskColor(company.riskLevel)}`}
                  >
                    <ShieldCheckIcon className="h-3 w-3 inline mr-1" />
                    Riesgo {company.riskLevel}
                  </div>
                )}
                {company.esgScore && (
                  <div
                    className={`px-2 py-1 rounded-md text-xs font-medium bg-primary-green-glow border border-primary-green/30 backdrop-blur-sm ${getESGColor(company.esgScore)}`}
                  >
                    <SparklesIcon className="h-3 w-3 inline mr-1" />
                    ESG {company.esgScore}
                  </div>
                )}
              </div>
            </div>

            {/* Métricas de sostenibilidad */}
            <div className="flex items-center gap-8">
              <div className="relative">
                <div className="text-2xl font-medium text-primary-green group-hover:text-primary-green-light transition-colors">
                  {company.alignedPercentage}%
                </div>
                <div className="text-sm text-gray-400">Aligned</div>
                {/* Barra de progreso */}
                <div className="absolute -bottom-2 left-0 w-full h-1 bg-border-subtle rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${company.alignedPercentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary-green/60"
                  />
                </div>
              </div>
              <div className="relative">
                <div className="text-2xl font-medium text-primary-green group-hover:text-primary-green-light transition-colors">
                  {company.eligiblePercentage}%
                </div>
                <div className="text-sm text-gray-400">Eligible</div>
                {/* Barra de progreso */}
                <div className="absolute -bottom-2 left-0 w-full h-1 bg-border-subtle rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${company.eligiblePercentage}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary-green/60"
                  />
                </div>
              </div>

              {/* Botón de acción */}
              <div className="ml-auto">
                <button className="px-4 py-2 bg-primary-green-glow hover:bg-primary-green/30 border border-primary-green/30 text-primary-green rounded-lg transition-all duration-200 text-sm font-medium group-hover:scale-105 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow">
                  <InformationCircleIcon className="h-4 w-4 inline mr-1" />
                  Ver Detalles
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
