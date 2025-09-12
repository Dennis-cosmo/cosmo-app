"use client";

import { useTranslation } from "../../hooks/useTranslation";
import { Button } from "../../components/ui/Button";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactPage() {
  const { t } = useTranslation();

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
