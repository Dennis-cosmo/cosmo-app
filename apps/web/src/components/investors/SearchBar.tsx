"use client";

import { useAvailableCompanies } from "@cosmo/web/hooks/useAvailableCompanies";
import { useTranslation } from "@cosmo/web/hooks/useTranslation";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useState, useRef } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { t } = useTranslation();

  const { companies } = useAvailableCompanies();

  // Filtrar empresas por el texto
  const filteredCompanies = value
    ? companies.filter((c) =>
        c.name.toLowerCase().includes(value.toLowerCase())
      )
    : companies;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative group"
    >
      <div className="relative flex items-center bg-gradient-to-r from-gray-900/90 to-gray-800/90 rounded-2xl px-6 py-4 border border-border-subtle focus-within:border-primary-green/50 focus-within:shadow-lg focus-within:shadow-primary-green/20 transition-all duration-300 backdrop-blur-sm hover:border-primary-green/30 hover:shadow-lg hover:shadow-primary-green/10">
        <div className="relative">
          <Search className="h-5 w-5 text-primary-green group-hover:text-primary-green-light transition-colors duration-300" />
          <div className="absolute inset-0 bg-primary-green/20 rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 150)}
          placeholder={t("investors.filters.search_placeholder")}
          className="flex-1 ml-4 bg-transparent text-white placeholder-gray-400 focus:placeholder-gray-300 focus:outline-none transition-all text-base"
        />

        {/* Tecla de acceso rápido mejorada */}
        <div className="hidden md:flex items-center space-x-1 ml-4">
          <div className="flex items-center space-x-1">
            <kbd className="px-2 py-1 text-xs text-gray-300 bg-gray-800/80 rounded-lg border border-gray-700/50 backdrop-blur-sm shadow-sm">
              ⌘
            </kbd>
            <span className="text-gray-400 text-xs">+</span>
            <kbd className="px-2 py-1 text-xs text-gray-300 bg-gray-800/80 rounded-lg border border-gray-700/50 backdrop-blur-sm shadow-sm">
              K
            </kbd>
          </div>
        </div>

        {/* Indicador de estado */}
        {value && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="ml-3 w-2 h-2 bg-primary-green rounded-full"
          />
        )}

        {/* Efecto de brillo en hover */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-primary-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
      </div>

      {/* Dropdown de empresas */}
      {isFocused && filteredCompanies.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 bg-gray-900/95 border border-border-subtle rounded-xl shadow-xl z-50 max-h-64 overflow-y-auto">
          {filteredCompanies.map((company) => (
            <div
              key={company.id}
              className="px-6 py-3 cursor-pointer hover:bg-primary-green/10 transition-colors"
              onMouseDown={() => {
                onChange(company.name);
                setIsFocused(false);
                inputRef.current?.blur();
              }}
            >
              <span className="font-medium text-white">{company.name}</span>
              {company.sector && (
                <span className="ml-2 text-xs text-primary-green">
                  {company.sector}
                </span>
              )}
              {company.country && (
                <span className="ml-2 text-xs text-gray-400">
                  {company.country}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
