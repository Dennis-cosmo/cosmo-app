"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import DirectLoginForm from "./DirectLoginForm";
import LogoPrincipal from "../logos/LogoPrincipal";
import IconPrincipal from "../logos/IconPrincipal";
import { useI18n } from "../../providers/I18nProvider";

export default function LoginPageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useI18n();

  // Si el usuario ya está autenticado, redirigir según su tipo
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const { registrationType } = session.user;

      // Redirigir según el tipo de usuario
      if (registrationType === "bank" || registrationType === "investment") {
        router.push("/investors");
      } else {
        router.push("/dashboard");
      }
    }
  }, [status, session, router]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Panel - Decorative */}
      <div className="hidden md:flex md:w-1/2 bg-brand-tertiary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-eco-green/90 to-brand-tertiary/90"></div>
        <div className="absolute inset-0 bg-[url('/assets/images/pattern-grid.svg')] opacity-5"></div>

        {/* Floating elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-eco-green/10 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-lime-accent/10 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        {/* Content */}
        <div className="relative flex flex-col justify-center px-12 w-full">
          <div className="mb-8">
            <LogoPrincipal
              width={180}
              height={45}
              className="text-eco-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
            />
          </div>
          <h2 className="text-4xl font-bold text-white mb-6">
            {t("auth.login_page.title")}
          </h2>
          <p className="text-lime-accent/80 text-lg">
            {t("auth.login_page.subtitle")}
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-black">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="md:hidden flex justify-center mb-8">
            <LogoPrincipal
              width={150}
              height={38}
              className="text-eco-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
            />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">
              {t("auth.login_page.welcome_back")}
            </h1>
            <p className="text-emerald-200/60">
              {t("auth.login_page.login_description")}
            </p>
          </div>

          <div className="bg-brand-tertiary/50 backdrop-blur-sm rounded-xl border border-lime-accent/20 p-8 shadow-2xl shadow-eco-green/10">
            {status === "loading" ? (
              <div className="py-8 text-center">
                <div className="inline-flex items-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-emerald-400 border-t-transparent"></div>
                  <span className="text-lime-accent/60">
                    {t("auth.login_page.checking_session")}
                  </span>
                </div>
              </div>
            ) : status === "authenticated" ? (
              <div className="py-8 text-center space-y-2">
                <IconPrincipal
                  width={32}
                  height={32}
                  className="mx-auto text-emerald-400"
                />
                <p className="text-eco-green font-medium">
                  {t("auth.login_page.login_successful")}
                </p>
                <p className="text-lime-accent/60">
                  {t("auth.login_page.redirecting")}
                </p>
              </div>
            ) : (
              <DirectLoginForm />
            )}
          </div>

          <div className="text-center mt-6">
            <p className="text-emerald-200/60">
              {t("auth.login_page.no_account")}{" "}
              <a
                href="/auth/register"
                className="text-eco-green hover:text-lime-accent transition-colors duration-200"
              >
                {t("auth.login_page.register_here")}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
