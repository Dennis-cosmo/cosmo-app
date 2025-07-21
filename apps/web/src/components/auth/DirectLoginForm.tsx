"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/Button";
import TwoFactorVerify from "./TwoFactorVerify";
import { useI18n } from "../../providers/I18nProvider";

export default function DirectLoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [twoFactorError, setTwoFactorError] = useState("");
  const [isTwoFactorLoading, setIsTwoFactorLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Primero intentar login directo para verificar si 2FA es requerido
      const response = await fetch("/api/auth/login-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || t("auth.login_form.invalid_credentials"));
        return;
      }

      // Si requiere 2FA, mostrar modal
      if (data.requiresTwoFactor) {
        setShowTwoFactorModal(true);
        return;
      }

      // Si no requiere 2FA o ya fue verificado, hacer login con NextAuth
      if (data.accessToken) {
        const result = await signIn("credentials", {
          redirect: false,
          email,
          password,
        });

        if (result?.ok) {
          // Obtener la sesión actualizada para verificar el tipo de usuario
          const session = await getSession();

          if (session?.user?.registrationType) {
            const { registrationType } = session.user;

            // Redirigir según el tipo de usuario
            if (
              registrationType === "bank" ||
              registrationType === "investment"
            ) {
              router.push("/investors");
            } else {
              router.push("/dashboard");
            }
          } else {
            // Fallback al dashboard si no hay tipo especificado
            router.push("/dashboard");
          }
        }
      }
    } catch (err) {
      setError(t("auth.login_form.login_error"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleTwoFactorVerify = async (token: string) => {
    console.log("=== INICIANDO VERIFICACIÓN 2FA ===");
    setTwoFactorError("");
    setIsTwoFactorLoading(true);
    console.log("Verificando token 2FA:", token);

    try {
      // Hacer login con el token 2FA
      const response = await fetch("/api/auth/login-2fa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          twoFactorToken: token,
        }),
      });

      console.log("Respuesta 2FA status:", response.status);
      const data = await response.json();
      console.log("Datos de respuesta 2FA:", data);

      if (!response.ok) {
        console.log("Error en verificación 2FA:", data.error);
        setTwoFactorError(data.error || "Código 2FA inválido");
        return;
      }

      // Si el login con 2FA es exitoso
      if (data.accessToken && !data.requiresTwoFactor) {
        setShowTwoFactorModal(false);

        // Crear sesión usando un endpoint especial que no requiere validación 2FA adicional
        const sessionResponse = await fetch("/api/auth/create-session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user: data.user,
            accessToken: data.accessToken,
          }),
        });

        if (sessionResponse.ok) {
          console.log("Sesión creada exitosamente, redirigiendo...");

          // Redirigir según el tipo de usuario
          const { registrationType } = data.user;

          if (
            registrationType === "bank" ||
            registrationType === "investment"
          ) {
            window.location.href = "/investors";
          } else {
            window.location.href = "/dashboard";
          }
        } else {
          console.log(
            "Error en create-session, intentando fallback con NextAuth"
          );
          const sessionError = await sessionResponse.text();
          console.log("Error del endpoint create-session:", sessionError);

          // Fallback: usar NextAuth normal (puede requerir login nuevamente)
          const result = await signIn("credentials", {
            redirect: false,
            email,
            password,
          });

          if (result?.ok) {
            const session = await getSession();
            const userType =
              session?.user?.registrationType || data.user.registrationType;

            if (userType === "bank" || userType === "investment") {
              router.push("/investors");
            } else {
              router.push("/dashboard");
            }
          } else {
            console.log("Error en fallback NextAuth:", result?.error);
            setTwoFactorError(
              "Error al crear la sesión. Por favor, inicia sesión nuevamente."
            );
          }
        }
      }
    } catch (err) {
      console.error("Error en handleTwoFactorVerify:", err);
      setTwoFactorError(
        "Error al verificar código 2FA: " +
          (err instanceof Error ? err.message : String(err))
      );
    } finally {
      setIsTwoFactorLoading(false);
    }
  };

  return (
    <>
      <form
        className="space-y-6 animate-fade-in-up animation-delay-200"
        onSubmit={handleSubmit}
      >
        <div className="space-y-4">
          <div className="space-y-2 animate-fade-in-up animation-delay-300 group">
            <label
              htmlFor="email"
              className="block text-emerald-200/80 text-sm font-medium transition-colors duration-200 
                group-focus-within:text-eco-green"
            >
              {t("auth.login_form.email_label")}
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                required
                className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-eco-green/40 focus:border-eco-green/60 
                  hover:border-emerald-700/40 transition-all duration-300 backdrop-blur-sm 
                  placeholder-emerald-200/30 hover:bg-cosmo-800/40 focus:bg-cosmo-800/50
                  hover:shadow-lg hover:shadow-eco-green/5 focus:shadow-xl focus:shadow-eco-green/10"
                placeholder={t("auth.login_form.email_placeholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {/* Subtle glow effect */}
              <div
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-eco-green/5 to-lime-accent/5 
                opacity-0 focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"
              ></div>
            </div>
          </div>

          <div className="space-y-2 animate-fade-in-up animation-delay-400 group">
            <label
              htmlFor="password"
              className="block text-emerald-200/80 text-sm font-medium transition-colors duration-200 
                group-focus-within:text-eco-green"
            >
              {t("auth.login_form.password_label")}
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 
                  focus:outline-none focus:ring-2 focus:ring-eco-green/40 focus:border-eco-green/60 
                  hover:border-emerald-700/40 transition-all duration-300 backdrop-blur-sm 
                  placeholder-emerald-200/30 hover:bg-cosmo-800/40 focus:bg-cosmo-800/50
                  hover:shadow-lg hover:shadow-eco-green/5 focus:shadow-xl focus:shadow-eco-green/10"
                placeholder={t("auth.login_form.password_placeholder")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {/* Subtle glow effect */}
              <div
                className="absolute inset-0 rounded-lg bg-gradient-to-r from-eco-green/5 to-lime-accent/5 
                opacity-0 focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"
              ></div>
            </div>
          </div>
        </div>

        {error && (
          <div
            className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg 
            relative animate-fade-in-up text-sm text-center shadow-lg backdrop-blur-sm
            border-l-4 border-l-red-500/60"
          >
            <div className="flex items-center justify-center gap-2">
              <svg
                className="w-4 h-4 animate-bounce"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
          </div>
        )}

        <div className="animate-fade-in-up animation-delay-500">
          <Button
            type="submit"
            variant="primary"
            loading={isLoading}
            loadingText={t("auth.login_form.logging_in")}
            disabled={isLoading}
            className="w-full transform transition-all duration-300 hover:scale-[1.02] 
              hover:shadow-xl hover:shadow-eco-green/20 active:scale-[0.98]
              focus:ring-4 focus:ring-eco-green/30"
          >
            {t("auth.login_form.login_button")}
          </Button>
        </div>
      </form>

      {/* Modal de verificación 2FA - FUERA del formulario principal */}
      <TwoFactorVerify
        isOpen={showTwoFactorModal}
        onClose={() => {
          setShowTwoFactorModal(false);
          setTwoFactorError("");
          setIsTwoFactorLoading(false); // Reset loading state when closing
        }}
        onVerify={handleTwoFactorVerify}
        loading={isTwoFactorLoading}
        error={twoFactorError}
      />
    </>
  );
}
