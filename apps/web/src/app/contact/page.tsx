"use client";

import { useTranslation } from "../../hooks/useTranslation";
import { useCalendly } from "../../hooks/useCalendly";
import { Button } from "../../components/ui/Button";
import { Mail, Loader2 } from "lucide-react";

export default function ContactPage() {
  const { t } = useTranslation();

  // Calendly URL for Dennis Arango - SimplyCosmo
  const calendlyUrl = "https://calendly.com/dennisarango-simplycosmo/30min";
  const { isLoaded, isLoading } = useCalendly(calendlyUrl);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Simple Header */}
      <section className="py-12 px-4">
        <div className="container mx-auto text-center">
          <h1 className="text-4xl font-bold mb-4 text-eco-green">
            {t("contact.hero.title")}
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            {t("contact.hero.subtitle")}
          </p>
        </div>
      </section>

      {/* Full Screen Calendly Widget */}
      <section className="px-4 pb-8">
        <div className="container mx-auto">
          {/* Calendly Inline Widget - Full Screen */}
          {isLoaded && (
            <div className="relative">
              <div
                className="calendly-inline-widget calendly-dark-theme rounded-lg overflow-hidden"
                data-url={calendlyUrl}
                style={{ minWidth: "320px", height: "80vh" }}
              ></div>

              {/* Custom CSS for dark theme */}
              <style jsx>{`
                .calendly-dark-theme {
                  background: #111111 !important;
                  border-radius: 12px;
                  overflow: hidden;
                }

                /* Override Calendly styles for dark theme */
                .calendly-inline-widget iframe {
                  filter: invert(1) hue-rotate(180deg) !important;
                  border-radius: 12px;
                }

                /* Fix specific elements that might look weird with invert */
                .calendly-inline-widget iframe::after {
                  content: "";
                  position: absolute;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  background: linear-gradient(
                    135deg,
                    rgba(34, 197, 94, 0.1),
                    rgba(163, 230, 53, 0.1)
                  );
                  pointer-events: none;
                  z-index: 1;
                }
              `}</style>
            </div>
          )}

          {/* Loading State */}
          {isLoading && !isLoaded && (
            <div className="text-center py-20">
              <Loader2 className="w-12 h-12 text-eco-green mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Cargando calendario...
              </h3>
              <p className="text-white/70">
                Preparando tu experiencia de programación
              </p>
            </div>
          )}

          {/* Fallback */}
          {!isLoaded && !isLoading && (
            <div className="text-center py-20">
              <h3 className="text-2xl font-bold text-white mb-4">
                {t("contact.schedule.placeholder.title")}
              </h3>
              <p className="text-white/80 mb-6">
                {t("contact.schedule.placeholder.description")}
              </p>
              <Button
                variant="primary"
                size="lg"
                onClick={() =>
                  (window.location.href = "mailto:contact@simplycosmo.com")
                }
                className="bg-eco-green hover:bg-lime-accent text-black"
              >
                <Mail className="w-5 h-5 mr-2" />
                {t("contact.schedule.placeholder.email_cta")}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Simple Contact Info */}
      <section className="py-8 px-4 bg-gray-900/30">
        <div className="container mx-auto text-center">
          <p className="text-white/80 mb-2">
            ¿Prefieres contactarnos directamente?
          </p>
          <a
            href="mailto:contact@simplycosmo.com"
            className="text-eco-green hover:text-lime-accent transition-colors font-semibold"
          >
            contact@simplycosmo.com
          </a>
        </div>
      </section>
    </div>
  );
}
