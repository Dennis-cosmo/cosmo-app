"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

interface DropdownItem {
  href: string;
  label: string;
  isActive?: boolean;
}

interface DropdownMenuProps {
  label: string;
  items: DropdownItem[];
  isActive?: boolean;
  className?: string;
  onItemClick?: (href: string) => void;
}

export function DropdownMenu({ 
  label, 
  items, 
  isActive = false, 
  className = "",
  onItemClick 
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleItemClick = (href: string) => {
    setIsOpen(false);
    if (onItemClick) {
      onItemClick(href);
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
        relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
        after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
        after:transition-transform after:duration-300 hover:after:scale-x-100
        hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] 
        flex items-center space-x-1 ${
          isActive
            ? "text-eco-green after:scale-x-100 bg-eco-green/5"
            : "text-white/90 hover:text-eco-green"
        }`}
      >
        <span>{label}</span>
        <ChevronDown 
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`} 
        />
      </button>

      {/* Dropdown Menu */}
      <div
        className={`absolute top-full left-0 mt-1 w-56 bg-black/95 backdrop-blur-sm rounded-lg shadow-lg border border-eco-green/20 z-50 transition-all duration-200 transform origin-top ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="py-2">
          {items.map((item, index) => (
            <a
              key={index}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleItemClick(item.href);
              }}
              className={`block px-4 py-3 text-sm transition-all duration-200 hover:pl-6 ${
                item.isActive
                  ? "text-eco-green bg-eco-green/10 border-l-2 border-eco-green"
                  : "text-white/90 hover:text-eco-green hover:bg-eco-green/5"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// Versión móvil del dropdown
interface MobileDropdownMenuProps {
  label: string;
  items: DropdownItem[];
  isActive?: boolean;
  className?: string;
  onItemClick?: (href: string) => void;
}

export function MobileDropdownMenu({ 
  label, 
  items, 
  isActive = false, 
  className = "",
  onItemClick 
}: MobileDropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleItemClick = (href: string) => {
    setIsOpen(false);
    if (onItemClick) {
      onItemClick(href);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-between ${
          isActive
            ? "text-eco-green"
            : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
        }`}
      >
        <span>{label}</span>
        <ChevronDown 
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`} 
        />
      </button>

      {/* Mobile Dropdown Items */}
      {isOpen && (
        <div className="ml-4 mt-1 space-y-1">
          {items.map((item, index) => (
            <a
              key={index}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleItemClick(item.href);
              }}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                item.isActive
                  ? "text-eco-green"
                  : "text-white/80 hover:text-eco-green hover:bg-cosmo-300"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
