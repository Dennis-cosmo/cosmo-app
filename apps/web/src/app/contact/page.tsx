"use client";

import { useTranslation } from "../../hooks/useTranslation";
import { useCalendly } from "../../hooks/useCalendly";
import { Button } from "../../components/ui/Button";
import { Mail, Phone, MapPin, Calendar, Loader2 } from "lucide-react";

export default function ContactPage() {
  const { t } = useTranslation();
  
  // Calendly URL for Dennis Arango - SimplyCosmo
  const calendlyUrl = "https://calendly.com/dennisarango-simplycosmo/30min";
  const { isLoaded, isLoading } = useCalendly(calendlyUrl);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-eco-green/20 via-lime-accent/10 to-transparent"></div>
        <div className="container mx-auto relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-white to-eco-green bg-clip-text text-transparent">
              {t("contact.hero.title")}
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
              {t("contact.hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6 text-eco-green">
                {t("contact.methods.title")}
              </h2>
              <p className="text-xl text-white/90 max-w-3xl mx-auto">
                {t("contact.methods.subtitle")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Email */}
              <div className="text-center group">
                <div className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-2xl p-8 group-hover:scale-105 transition-transform duration-300 border border-eco-green/30">
                  <Mail className="w-12 h-12 text-eco-green mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-3">
                    {t("contact.methods.email.title")}
                  </h3>
                  <p className="text-white/80 mb-4">
                    {t("contact.methods.email.description")}
                  </p>
                  <a
                    href="mailto:hello@cosmo.com"
                    className="text-eco-green hover:text-lime-accent transition-colors font-semibold"
                  >
                    hello@cosmo.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="text-center group">
                <div className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-2xl p-8 group-hover:scale-105 transition-transform duration-300 border border-eco-green/30">
                  <Phone className="w-12 h-12 text-eco-green mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-3">
                    {t("contact.methods.phone.title")}
                  </h3>
                  <p className="text-white/80 mb-4">
                    {t("contact.methods.phone.description")}
                  </p>
                  <a
                    href="tel:+15551234567"
                    className="text-eco-green hover:text-lime-accent transition-colors font-semibold"
                  >
                    +1 (555) 123-4567
                  </a>
                </div>
              </div>

              {/* Address */}
              <div className="text-center group">
                <div className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-2xl p-8 group-hover:scale-105 transition-transform duration-300 border border-eco-green/30">
                  <MapPin className="w-12 h-12 text-eco-green mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-3">
                    {t("contact.methods.address.title")}
                  </h3>
                  <p className="text-white/80 mb-4">
                    {t("contact.methods.address.description")}
                  </p>
                  <p className="text-eco-green font-semibold">
                    San Francisco, CA
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule Meeting Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-6 text-eco-green">
                {t("contact.schedule.title")}
              </h2>
              <p className="text-xl text-white/90 max-w-3xl mx-auto">
                {t("contact.schedule.subtitle")}
              </p>
            </div>

            <div className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-2xl p-8 border border-eco-green/30">
              <div className="text-center">
                <Calendar className="w-16 h-16 text-eco-green mx-auto mb-6" />

                {/* Calendly Inline Widget */}
                {isLoaded && (
                  <div className="relative">
                    <div className="calendly-inline-widget calendly-dark-theme rounded-lg overflow-hidden"
                         data-url={calendlyUrl}
                         style={{ minWidth: '320px', height: '630px' }}>
                    </div>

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
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(163, 230, 53, 0.1));
                        pointer-events: none;
                        z-index: 1;
                      }
                    `}</style>
                  </div>
                )}

                {/* Enhanced Loading State */}
                {isLoading && !isLoaded && (
                  <div className="text-center py-20">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-eco-green/20 to-lime-accent/20 rounded-full blur-xl"></div>
                      <div className="relative">
                        <Loader2 className="w-16 h-16 text-eco-green mx-auto mb-6 animate-spin" />
                        <div className="space-y-3">
                          <h3 className="text-xl font-semibold text-white">
                            Cargando calendario...
                          </h3>
                          <p className="text-white/70">
                            Preparando tu experiencia de programación
                          </p>
                          <div className="flex justify-center space-x-1 mt-4">
                            <div className="w-2 h-2 bg-eco-green rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-eco-green rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-eco-green rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Fallback for when Calendly isn't loaded */}
                {!isLoaded && !isLoading && (
                  <div className="calendly-fallback text-center py-12">
                    <h3 className="text-2xl font-bold text-white mb-4">
                      {t("contact.schedule.placeholder.title")}
                    </h3>
                    <p className="text-white/80 mb-6">
                      {t("contact.schedule.placeholder.description")}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button 
                        variant="primary" 
                        size="lg"
                        onClick={() => window.location.href = 'mailto:hello@cosmo.com'}
                      >
                        <Mail className="w-5 h-5 mr-2" />
                        {t("contact.schedule.placeholder.email_cta")}
                      </Button>
                      <Button 
                        variant="secondary" 
                        size="lg"
                        onClick={() => window.location.href = 'tel:+15551234567'}
                      >
                        <Phone className="w-5 h-5 mr-2" />
                        {t("contact.schedule.placeholder.chat_cta")}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Contact Form */}
      <section className="py-20 px-4 bg-gray-900/50">
        <div className="container mx-auto">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-6 text-eco-green">
                {t("contact.form.title")}
              </h2>
              <p className="text-xl text-white/90">
                {t("contact.form.subtitle")}
              </p>
            </div>

            <div className="bg-gradient-to-br from-eco-green/20 to-lime-accent/20 rounded-2xl p-8 border border-eco-green/30">
              <form className="space-y-6">
                <div>
                  <label className="block text-white font-medium mb-2">
                    {t("contact.form.email")}
                  </label>
                  <input
                    type="email"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-eco-green/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-eco-green/50 focus:border-eco-green"
                    placeholder={t("contact.form.email_placeholder")}
                  />
                </div>

                <div>
                  <label className="block text-white font-medium mb-2">
                    {t("contact.form.message")}
                  </label>
                  <textarea
                    rows={6}
                    className="w-full px-4 py-3 bg-gray-900/50 border border-eco-green/30 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-eco-green/50 focus:border-eco-green resize-none"
                    placeholder={t("contact.form.message_placeholder")}
                  ></textarea>
                </div>

                <Button variant="primary" size="lg" className="w-full">
                  {t("contact.form.submit")}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
