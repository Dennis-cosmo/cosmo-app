import { useTranslation } from "../../hooks/useTranslation";

interface SectionLinkProps {
  sectionId: string;
  children: React.ReactNode;
  className?: string;
}

export function SectionLink({
  sectionId,
  children,
  className = "",
}: SectionLinkProps) {
  const { t } = useTranslation();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    // Si estamos en la página principal, hacer scroll a la sección
    if (window.location.pathname === "/") {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // Si estamos en otra página, redirigir a la página principal con la sección
      window.location.href = `/#${sectionId}`;
    }
  };

  return (
    <a href={`#${sectionId}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
