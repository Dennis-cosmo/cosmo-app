"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, TrendingUp, Globe, Building } from "lucide-react";
import { BenchmarkSearchResult } from "../../hooks/useBenchmarks";

interface BenchmarkSearchProps {
  onSearch: (keywords: string) => Promise<void>;
  searchResults: BenchmarkSearchResult[];
  loading: boolean;
  onSelectBenchmark: (benchmark: BenchmarkSearchResult) => void;
}

export default function BenchmarkSearch({
  onSearch,
  searchResults,
  loading,
  onSelectBenchmark,
}: BenchmarkSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      setShowResults(true);
      await onSearch(searchTerm);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleSelectBenchmark = (benchmark: BenchmarkSearchResult) => {
    onSelectBenchmark(benchmark);
    setSearchTerm("");
    setShowResults(false);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setShowResults(false);
  };

  return (
    <div className="relative">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Buscar benchmarks (ej: ESG, S&P 500, MSCI...)"
          className="w-full pl-12 pr-12 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-green/50 focus:border-primary-green/50 transition-all duration-200"
        />
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center space-x-2">
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="p-1 hover:bg-gray-700 rounded-full transition-colors"
            >
              <X className="h-4 w-4 text-gray-400 hover:text-white" />
            </button>
          )}
          <button
            onClick={handleSearch}
            disabled={loading || !searchTerm.trim()}
            className="px-4 py-1.5 bg-primary-green hover:bg-primary-green-dark disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-all duration-200"
          >
            {loading ? "Buscando..." : "Buscar"}
          </button>
        </div>
      </div>

      {/* Search Results */}
      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto"
          >
            {loading ? (
              <div className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-green mx-auto mb-3"></div>
                <p className="text-gray-400">Buscando benchmarks...</p>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="p-2">
                {searchResults.map((benchmark, index) => (
                  <motion.div
                    key={benchmark.symbol}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleSelectBenchmark(benchmark)}
                    className="flex items-center space-x-3 p-3 hover:bg-gray-800/50 rounded-lg cursor-pointer transition-colors group"
                  >
                    <div className="flex-shrink-0">
                      {benchmark.type === "ETF" ? (
                        <TrendingUp className="h-5 w-5 text-blue-400" />
                      ) : benchmark.type === "Index" ? (
                        <Globe className="h-5 w-5 text-green-400" />
                      ) : (
                        <Building className="h-5 w-5 text-purple-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-white group-hover:text-primary-green transition-colors">
                          {benchmark.symbol}
                        </span>
                        <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                          {benchmark.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 truncate">
                        {benchmark.name}
                      </p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-xs text-gray-500">
                          {benchmark.region}
                        </span>
                        <span className="text-xs text-gray-500">
                          {benchmark.currency}
                        </span>
                        <span className="text-xs text-primary-green">
                          {benchmark.matchScore}% match
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center">
                <Search className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-400">No se encontraron benchmarks</p>
                <p className="text-sm text-gray-500 mt-1">
                  Intenta con otros términos de búsqueda
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
