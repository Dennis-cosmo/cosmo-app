"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";

// Esquema de validación
const loginSchema = z.object({
  email: z.string().email("Por favor, introduce un email válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export default function LoginForm() {
  const router = useRouter();
  const { status } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  // Si el usuario ya está autenticado, redirigir al dashboard
  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Limpiamos el error específico
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // Siempre limpiamos el error general al modificar cualquier campo
    if (generalError) {
      setGeneralError("");
    }
  };

  const validate = () => {
    try {
      loginSchema.parse(formData);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");

    if (!validate()) return;

    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (result?.error) {
        setGeneralError(result.error);
        setErrors((prev) => ({
          ...prev,
          password: " ",
        }));
      } else if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (error) {
      setGeneralError(
        "Ha ocurrido un error inesperado. Por favor, inténtalo de nuevo más tarde."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Si ya está autenticado, mostrar un mensaje de redirección
  if (status === "authenticated") {
    return (
      <div className="text-center py-8 space-y-2 animate-fadeIn">
        <div className="text-emerald-400 text-xl font-medium">
          Ya has iniciado sesión
        </div>
        <p className="text-emerald-200/60">Redirigiendo al dashboard...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {generalError && (
        <div
          className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg relative animate-fadeIn"
          role="alert"
        >
          <span className="block sm:inline">{generalError}</span>
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-emerald-200/80 text-sm font-medium"
        >
          Email
        </label>
        <div className="relative">
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={`w-full bg-cosmo-800/30 border ${
              errors.email ? "border-red-500/50" : "border-emerald-900/20"
            } text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm`}
            value={formData.email}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.email && errors.email.trim() && (
            <p className="mt-1 text-red-400 text-sm animate-fadeIn">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="password"
            className="block text-emerald-200/80 text-sm font-medium"
          >
            Contraseña
          </label>
          <a
            href="/auth/recover-password"
            className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors duration-200"
          >
            ¿Olvidaste tu contraseña?
          </a>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={`w-full bg-cosmo-800/30 border ${
              errors.password ? "border-red-500/50" : "border-emerald-900/20"
            } text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm`}
            value={formData.password}
            onChange={handleChange}
            disabled={isLoading}
          />
          {errors.password && errors.password.trim() && (
            <p className="mt-1 text-red-400 text-sm animate-fadeIn">
              {errors.password}
            </p>
          )}
        </div>
      </div>

      <div>
        <button
          type="submit"
          className="w-full bg-eco-green hover:bg-emerald-400 text-black font-medium py-2.5 px-4 rounded-lg transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 relative overflow-hidden group"
          disabled={isLoading}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/0 via-emerald-400/30 to-emerald-400/0 group-hover:translate-x-full transition-transform duration-1000"></div>
          {isLoading ? (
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
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Iniciando sesión...
            </div>
          ) : (
            "Iniciar sesión"
          )}
        </button>
      </div>

      <div className="text-xs text-emerald-200/40 mt-4 space-y-1 animate-fadeIn">
        <p className="font-medium text-emerald-200/60">
          Credenciales de prueba:
        </p>
        <p>Email: prueba@test.com</p>
        <p>Contraseña: Contraseña123!</p>
      </div>
    </form>
  );
}
