import Link from "next/link";
import { useTranslation } from "../../hooks/useTranslation";

interface NavigationLinkProps {
  href: string;
  isActive: boolean;
  className?: string;
  children: React.ReactNode;
}

export function NavigationLink({
  href,
  isActive,
  className = "",
  children,
}: NavigationLinkProps) {
  const baseClasses = `px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 
    relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 
    after:bg-eco-green after:transform after:scale-x-0 after:origin-left 
    after:transition-transform after:duration-300 hover:after:scale-x-100
    hover:bg-eco-green/10 hover:drop-shadow-[0_0_8px_rgba(163,230,53,0.3)] ${
      isActive
        ? "text-eco-green after:scale-x-100 bg-eco-green/5"
        : "text-white/90 hover:text-eco-green"
    }`;

  return (
    <Link href={href} className={`${baseClasses} ${className}`}>
      {children}
    </Link>
  );
}

interface MobileNavigationLinkProps {
  href: string;
  isActive: boolean;
  className?: string;
  children: React.ReactNode;
}

export function MobileNavigationLink({
  href,
  isActive,
  className = "",
  children,
}: MobileNavigationLinkProps) {
  const baseClasses = `block px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
    isActive
      ? "text-eco-green"
      : "text-white/90 hover:text-eco-green hover:bg-cosmo-300"
  }`;

  return (
    <Link href={href} className={`${baseClasses} ${className}`}>
      {children}
    </Link>
  );
}
