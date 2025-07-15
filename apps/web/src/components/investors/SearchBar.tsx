"use client";

import { motion } from "framer-motion";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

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
      <div className="relative flex items-center bg-gray-900/80 rounded-xl px-4 py-3 border border-border-subtle focus-within:border-primary-green/50 transition-all duration-300 backdrop-blur-sm hover:border-primary-green/30">
        <MagnifyingGlassIcon className="h-5 w-5 text-primary-green group-hover:text-primary-green-light transition-colors duration-300" />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Buscar por nombre de compañía, ISIN o actividad sostenible..."
          className="flex-1 ml-3 bg-transparent text-white placeholder-gray-400 focus:placeholder-gray-300 
                   focus:outline-none transition-all"
        />

        {/* Tecla de acceso rápido */}
        <div className="hidden md:flex items-center space-x-1 ml-2">
          <kbd className="px-2 py-1 text-xs text-gray-400 bg-gray-800/50 rounded-lg border border-border-subtle backdrop-blur-sm">
            ⌘
          </kbd>
          <kbd className="px-2 py-1 text-xs text-gray-400 bg-gray-800/50 rounded-lg border border-border-subtle backdrop-blur-sm">
            K
          </kbd>
        </div>
      </div>
    </motion.div>
  );
}
