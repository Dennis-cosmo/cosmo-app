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
      <div className="hidden md:flex md:w-1/2 bg-slate-900 relative overflow-hidden group">
        {/* Enhanced animated gradient background with better contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-slate-900 via-emerald-900/90 to-slate-800 
          animate-gradient-shift bg-[length:400%_400%]"
        ></div>

        {/* Secondary gradient overlay for depth and contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-tr from-eco-green/20 via-transparent to-lime-400/10 
          opacity-80"
        ></div>

        {/* Animated grid pattern */}
        <div
          className="absolute inset-0 bg-[url('/assets/images/pattern-grid.svg')] opacity-5 
          animate-pulse-slow"
        ></div>

        {/* Enhanced floating elements with better animations */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Primary floating orb */}
          <div
            className="absolute top-1/4 left-1/4 w-64 h-64 bg-lime-400/25 rounded-full blur-3xl 
            animate-float-slow transform-gpu"
          ></div>

          {/* Secondary floating orb */}
          <div
            className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl 
            animate-float-reverse transform-gpu"
          ></div>

          {/* Tertiary smaller orbs */}
          <div
            className="absolute top-1/2 right-1/4 w-32 h-32 bg-lime-300/15 rounded-full blur-2xl 
            animate-float-fast transform-gpu"
          ></div>

          <div
            className="absolute bottom-1/4 left-1/3 w-48 h-48 bg-emerald-300/12 rounded-full blur-2xl 
            animate-float-medium transform-gpu"
          ></div>

          {/* Enhanced particles with better visibility */}
          <div className="absolute inset-0">
            <div
              className="absolute top-1/6 left-1/6 w-2 h-2 bg-lime-300/60 rounded-full animate-twinkle 
              shadow-[0_0_8px_rgba(190,242,100,0.6)]"
            ></div>
            <div
              className="absolute top-2/3 left-1/5 w-1 h-1 bg-emerald-300/70 rounded-full animate-twinkle-delayed
              shadow-[0_0_6px_rgba(110,231,183,0.7)]"
            ></div>
            <div
              className="absolute top-1/3 right-1/4 w-1.5 h-1.5 bg-lime-200/50 rounded-full animate-twinkle-slow
              shadow-[0_0_10px_rgba(217,249,157,0.5)]"
            ></div>
            <div
              className="absolute bottom-1/5 right-1/6 w-1 h-1 bg-emerald-200/65 rounded-full animate-twinkle-fast
              shadow-[0_0_8px_rgba(167,243,208,0.6)]"
            ></div>
          </div>
        </div>

        {/* Enhanced light rays with better visibility */}
        <div className="absolute inset-0 opacity-30">
          <div
            className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-lime-300/0 via-lime-300/50 to-lime-300/0 
            animate-shimmer transform rotate-12 shadow-[0_0_4px_rgba(190,242,100,0.4)]"
          ></div>
          <div
            className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-emerald-300/0 via-emerald-300/40 to-emerald-300/0 
            animate-shimmer-delayed transform -rotate-12 shadow-[0_0_4px_rgba(110,231,183,0.4)]"
          ></div>
        </div>

        {/* Content with enhanced animations */}
        <div
          className="relative flex flex-col justify-center px-12 w-full z-10 
          animate-fade-in-up"
        >
          <div className="mb-8 transform transition-all duration-700 hover:scale-105">
            <LogoPrincipal
              width={180}
              height={45}
              className="text-lime-300 drop-shadow-[0_0_25px_rgba(190,242,100,0.8)] 
                animate-glow-breathing filter transition-all duration-300 
                hover:drop-shadow-[0_0_35px_rgba(190,242,100,1)] hover:text-lime-200"
            />
          </div>
          <h2
            className="text-4xl font-bold mb-6 animate-fade-in-up animation-delay-200 
            bg-gradient-to-r from-white via-lime-300 to-emerald-200 bg-clip-text text-transparent
            drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
          >
            {t("auth.login_page.title")}
          </h2>
          <p
            className="text-emerald-100 text-lg animate-fade-in-up animation-delay-400 
            transition-all duration-300 hover:text-lime-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]
            font-medium leading-relaxed"
          >
            {t("auth.login_page.subtitle")}
          </p>
        </div>

        {/* Interactive hover effect with improved visibility */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-lime-400/15 via-emerald-400/10 to-transparent 
          opacity-0 group-hover:opacity-100 transition-all duration-700 pointer-events-none"
        ></div>
      </div>

      {/* Right Panel - Login Form */}
      <div
        className="flex-1 flex flex-col justify-center items-center px-6 py-12 bg-black 
        relative overflow-hidden"
      >
        {/* Enhanced subtle background effects */}
        <div
          className="absolute inset-0 bg-gradient-to-tl from-lime-400/8 via-transparent to-emerald-400/6 
          opacity-40"
        ></div>

        {/* Enhanced animated dots with better visibility */}
        <div className="absolute inset-0 opacity-30">
          <div
            className="absolute top-1/4 right-1/4 w-1 h-1 bg-lime-400/60 rounded-full animate-twinkle-slow
            shadow-[0_0_6px_rgba(163,230,53,0.5)]"
          ></div>
          <div
            className="absolute bottom-1/3 left-1/5 w-0.5 h-0.5 bg-emerald-400/50 rounded-full animate-twinkle-fast
            shadow-[0_0_4px_rgba(52,211,153,0.5)]"
          ></div>
          <div
            className="absolute top-1/2 left-1/4 w-1.5 h-1.5 bg-lime-300/40 rounded-full animate-twinkle-delayed
            shadow-[0_0_8px_rgba(190,242,100,0.4)]"
          ></div>
        </div>

        <div className="w-full max-w-md space-y-8 relative z-10 animate-fade-in-up animation-delay-200">
          {/* Mobile Logo */}
          <div className="md:hidden flex justify-center mb-8 animate-fade-in-up">
            <LogoPrincipal
              width={150}
              height={38}
              className="text-lime-300 drop-shadow-[0_0_15px_rgba(190,242,100,0.7)] 
                animate-glow-breathing hover:scale-105 transition-transform duration-300
                hover:text-lime-200 hover:drop-shadow-[0_0_25px_rgba(190,242,100,0.9)]"
            />
          </div>

          <div className="text-center mb-8 animate-fade-in-up animation-delay-300">
            <h1
              className="text-2xl font-bold text-white mb-2 
              bg-gradient-to-r from-white to-lime-accent/90 bg-clip-text"
            >
              {t("auth.login_page.welcome_back")}
            </h1>
            <p className="text-emerald-200/60 transition-all duration-300 hover:text-emerald-200/80">
              {t("auth.login_page.login_description")}
            </p>
          </div>

          <div
            className="bg-brand-tertiary/50 backdrop-blur-sm rounded-xl border border-lime-accent/20 p-8 
            shadow-2xl shadow-eco-green/10 animate-fade-in-up animation-delay-400
            hover:shadow-eco-green/20 hover:border-lime-accent/30 transition-all duration-500
            hover:bg-brand-tertiary/60 group"
          >
            {/* Glow effect on hover */}
            <div
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-eco-green/5 to-lime-accent/5 
              opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            ></div>

            <div className="relative z-10">
              {status === "loading" ? (
                <div className="py-8 text-center animate-fade-in-up">
                  <div className="inline-flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-emerald-400 border-t-transparent"></div>
                    <span className="text-lime-accent/60">
                      {t("auth.login_page.checking_session")}
                    </span>
                  </div>
                </div>
              ) : status === "authenticated" ? (
                <div className="py-8 text-center space-y-2 animate-fade-in-up">
                  <IconPrincipal
                    width={32}
                    height={32}
                    className="mx-auto text-emerald-400 animate-bounce"
                  />
                  <p className="text-eco-green font-medium animate-pulse">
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
          </div>

          <div className="text-center mt-6 animate-fade-in-up animation-delay-500">
            <p className="text-emerald-200/60">
              {t("auth.login_page.no_account")}{" "}
              <a
                href="/auth/register"
                className="text-eco-green hover:text-lime-accent transition-all duration-200 
                  hover:underline underline-offset-2 font-medium"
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
