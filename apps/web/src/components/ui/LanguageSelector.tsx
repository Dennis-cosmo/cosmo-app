"use client";

import { useState, useRef, useEffect } from "react";
import { useTranslation } from "../../hooks/useTranslation";
import {
  ChevronDownIcon,
  LanguageIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import ReactWorldFlags from "react-world-flags";

// Type assertion to fix TypeScript compatibility issue
const Flag = ReactWorldFlags as any;

const languages = {
  es: {
    name: "Español",
    code: "ES",
    locale: "es-ES",
    shortName: "ES",
  },
  en: {
    name: "English",
    code: "US",
    locale: "en-US",
    shortName: "EN",
  },
  de: {
    name: "Deutsch",
    code: "DE",
    locale: "de-DE",
    shortName: "DE",
  },
} as const;

interface LanguageSelectorProps {
  className?: string; 
  compact?: boolean;
  showIcon?: boolean;
  position?: "left" | "right";
}

export function LanguageSelector({
  className = "",
  compact = false,
  showIcon = true,
  position = "right",
}: LanguageSelectorProps) {
  const { currentLanguage, changeLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown on escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  const handleLanguageChange = async (newLocale: string) => {
    if (newLocale === currentLanguage || isChanging) return;

    setIsChanging(true);
    try {
      await changeLanguage(newLocale);
      setIsOpen(false);
    } catch (error) {
      console.error("Error changing language:", error);
    } finally {
      setIsChanging(false);
    }
  };

  const currentLang =
    languages[currentLanguage as keyof typeof languages] || languages.en;

  // Compact mode - optimized for mobile and small spaces
  if (compact) {
    return (
      <div className={`relative inline-block ${className}`}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          disabled={isChanging}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white/90 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 hover:border-white/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Change language"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <div className="w-4 h-3 overflow-hidden rounded-sm border border-white/20">
            <Flag
              code={currentLang.code}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="hidden sm:inline">{currentLang.shortName}</span>
          <ChevronDownIcon
            className={`w-3 h-3 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            className={`absolute ${
              position === "right" ? "right-0" : "left-0"
            } z-50 mt-1 min-w-[140px] origin-top rounded-lg bg-white/95 backdrop-blur-sm shadow-xl ring-1 ring-black/5 border border-white/10 animate-in fade-in-0 zoom-in-95 duration-200`}
          >
            <div className="py-1" role="menu" aria-orientation="vertical">
              {Object.entries(languages).map(([code, lang]) => (
                <button
                  key={code}
                  onClick={() => handleLanguageChange(code)}
                  disabled={isChanging}
                  className={`${
                    currentLanguage === code
                      ? "bg-emerald-50 text-emerald-600 border-l-2 border-emerald-500"
                      : "text-gray-900 hover:bg-gray-50"
                  } group flex w-full items-center px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                  role="menuitem"
                >
                  <div className="w-4 h-3 mr-3 overflow-hidden rounded-sm border border-gray-200">
                    <Flag
                      code={lang.code}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span>{lang.name}</span>
                  {currentLanguage === code && (
                    <CheckIcon className="ml-auto w-4 h-4 text-emerald-600" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Full mode - optimized for desktop and headers
  return (
    <div
      className={`relative inline-block text-left ${className}`}
      ref={dropdownRef}
    >
      <div className="group">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={isChanging}
          className="inline-flex items-center justify-center w-full rounded-lg border border-white/20 bg-cosmo-800/60 backdrop-blur-sm px-4 py-2.5 text-sm font-medium text-white/90 hover:text-white hover:bg-cosmo-700/60 hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-label="Change language"
        >
          {showIcon && <LanguageIcon className="w-4 h-4 mr-2" />}
          <div className="w-5 h-4 mr-2 overflow-hidden rounded-sm border border-white/20">
            <Flag
              code={currentLang.code}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="hidden sm:inline">{currentLang.name}</span>
          <ChevronDownIcon
            className={`w-4 h-4 ml-2 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            className={`absolute ${
              position === "right" ? "right-0" : "left-0"
            } z-50 mt-2 w-48 origin-top-right rounded-lg bg-cosmo-800/95 backdrop-blur-sm shadow-xl ring-1 ring-black/20 border border-white/10 animate-in fade-in-0 zoom-in-95 duration-200`}
          >
            <div className="py-2" role="menu" aria-orientation="vertical">
              {Object.entries(languages).map(([code, lang]) => (
                <button
                  key={code}
                  onClick={() => handleLanguageChange(code)}
                  disabled={isChanging}
                  className={`${
                    currentLanguage === code
                      ? "bg-emerald-500/20 text-emerald-400 border-l-2 border-emerald-500"
                      : "text-white/90 hover:text-white hover:bg-cosmo-700/60"
                  } group flex w-full items-center px-4 py-2.5 text-sm transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed`}
                  role="menuitem"
                >
                  <div className="w-5 h-4 mr-3 overflow-hidden rounded-sm border border-white/20">
                    <Flag
                      code={lang.code}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span>{lang.name}</span>
                  {currentLanguage === code && (
                    <CheckIcon className="ml-auto w-4 h-4 text-emerald-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
