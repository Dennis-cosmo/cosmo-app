"use client";

import { motion } from "framer-motion";
import { Search, Command } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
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
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar por nombre de compañía, ISIN o actividad sostenible..."
          className="flex-1 ml-4 bg-transparent text-white placeholder-gray-400 focus:placeholder-gray-300 
                   focus:outline-none transition-all text-base"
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
    </motion.div>
  );
}
