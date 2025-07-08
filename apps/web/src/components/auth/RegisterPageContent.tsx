"use client";

import Link from "next/link";
import RegisterForm from "./RegisterForm";
import LogoPrincipal from "../logos/LogoPrincipal";
import { useI18n } from "../../providers/I18nProvider";

export default function RegisterPageContent() {
  const { t } = useI18n();
  
  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel - Decorative - Sticky with height minus header */}
      <div className="hidden lg:flex lg:w-1/3 bg-cosmo-800 overflow-hidden sticky top-16 h-[calc(100vh-4rem)]">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/90 to-cosmo-900/90"></div>
        <div className="absolute inset-0 bg-[url('/assets/images/pattern-grid.svg')] opacity-5"></div>

        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        {/* Content */}
        <div className="relative flex flex-col justify-center px-12 w-full">
          <div className="mb-8">
            <LogoPrincipal
              width={180}
              height={45}
              className="text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]"
            />
          </div>
          <h2 className="text-4xl font-bold text-white mb-6">
            {t("auth.register_page.title")}
          </h2>
          <p className="text-emerald-200/80 text-lg">
            {t("auth.register_page.subtitle")}
          </p>
        </div>
      </div>

      {/* Right Panel - Register Form - Scrollable */}
      <div className="flex-1 min-h-screen bg-black">
        <div className="flex flex-col justify-center items-center px-6 py-12">
          <div className="w-full max-w-4xl space-y-8">
            {/* Mobile Logo */}
            <div className="md:hidden flex justify-center mb-8">
              <LogoPrincipal
                width={150}
                height={38}
                className="text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]"
              />
            </div>

            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">
                {t("auth.register_page.create_account")}
              </h1>
              <p className="text-emerald-200/60">
                {t("auth.register_page.form_description")}
              </p>
            </div>

            <div className="bg-cosmo-800/50 backdrop-blur-sm rounded-xl border border-emerald-900/20 p-8 shadow-2xl shadow-emerald-900/10">
              <RegisterForm />
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                {t("auth.register_page.already_have_account")} {" "}
                <Link
                  href="/auth/login"
                  className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  {t("auth.register_page.login_here")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
