"use client";

/**
 * Button Component - Componente de botón unificado para toda la aplicación
 *
 * Variantes disponibles:
 * - primary: Botón principal verde neón con texto negro consistente
 * - secondary: Botón secundario con borde transparente
 * - ghost: Botón sin fondo para acciones sutiles
 * - destructive: Botón rojo para acciones destructivas
 *
 * Tamaños disponibles:
 * - sm: Pequeño (px-4 py-2 text-sm)
 * - md: Mediano (px-4 py-2.5 text-base) - Por defecto
 * - lg: Grande (px-4 py-2.5 text-lg)
 * - xl: Extra grande (px-4 py-2.5 text-xl)
 *
 * Uso como botón: <Button variant="primary" size="md">Texto</Button>
 * Uso como link: <Button asChild href="/ruta" variant="secondary">Texto</Button>
 */

import { ButtonHTMLAttributes, AnchorHTMLAttributes, forwardRef } from "react";
import Link from "next/link";

// Definir tipos para las variantes
type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg" | "xl";

// Función para generar las clases del botón
const getButtonClasses = (
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md"
) => {
  // Base styles - comunes para todos los botones
  const baseClasses =
    "inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden";

  // Variantes de estilo - Nueva paleta futurista
  const variantClasses = {
    primary:
      "bg-primary-green hover:bg-primary-green-hover text-black hover:text-black font-medium hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 focus:ring-primary-green/30 shadow-lg shadow-primary-green-glow hover:shadow-primary-green-glow",
    secondary:
      "bg-transparent border-2 border-border-strong hover:border-primary-green hover:bg-primary-green-glow text-white hover:text-primary-green hover:shadow-lg hover:shadow-primary-green-glow hover:scale-105 disabled:hover:scale-100 focus:ring-primary-green/30 backdrop-blur-sm",
    ghost:
      "bg-transparent hover:bg-glass-effect text-gray-300 hover:text-white border-none focus:ring-primary-green/30",
    destructive:
      "bg-gradient-to-r from-error-red to-error-red-dark hover:from-error-red-dark hover:to-error-red text-white font-semibold shadow-lg hover:shadow-error-red/25 hover:scale-105 disabled:hover:scale-100 focus:ring-error-red/30",
  };

  // Tamaños
  const sizeClasses = {
    sm: "px-4 py-2 text-sm rounded-lg",
    md: "px-4 py-2.5 text-base rounded-lg",
    lg: "px-4 py-2.5 text-lg rounded-lg",
    xl: "px-4 py-2.5 text-xl rounded-lg",
  };

  return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`;
};

// Tipos para las props del botón
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: false;
  loading?: boolean;
  loadingText?: string;
}

// Tipos para las props del link
export interface LinkButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild: true;
  href: string;
  loading?: boolean;
  loadingText?: string;
}

type Props = ButtonProps | LinkButtonProps;

// Componente Button con forwardRef
const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, Props>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      asChild,
      loading,
      loadingText,
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = getButtonClasses(variant, size);
    const finalClasses = className
      ? `${baseClasses} ${className}`
      : baseClasses;

    // Efecto de shimmer removido para mantener consistencia
    const shimmerEffect = null;

    // Contenido del loading
    const loadingContent = loading && (
      <div className="flex items-center justify-center gap-2">
        <svg
          className="animate-spin h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {loadingText || "Cargando..."}
      </div>
    );

    // Si es un link
    if (asChild && "href" in props) {
      const { href, ...linkProps } = props as LinkButtonProps;
      return (
        <Link
          href={href}
          className={finalClasses}
          ref={ref as React.Ref<HTMLAnchorElement>}
          {...linkProps}
        >
          {loading ? loadingContent : children}
        </Link>
      );
    }

    // Si es un botón normal
    const buttonProps = props as ButtonProps;
    return (
      <button
        className={finalClasses}
        disabled={loading || buttonProps.disabled}
        ref={ref as React.Ref<HTMLButtonElement>}
        {...buttonProps}
      >
        {loading ? loadingContent : children}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
