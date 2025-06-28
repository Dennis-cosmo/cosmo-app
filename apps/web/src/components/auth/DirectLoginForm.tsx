"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/Button";

export default function DirectLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result?.error) {
        setError("Credenciales inválidas");
        return;
      }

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
    } catch (err) {
      setError("Error al iniciar sesión. Por favor, intente de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="space-y-4">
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
              required
              className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="block text-emerald-200/80 text-sm font-medium"
          >
            Contraseña
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full bg-cosmo-800/30 border border-emerald-900/20 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all duration-200 backdrop-blur-sm placeholder-emerald-200/30"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg relative animate-fadeIn text-sm text-center">
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        loading={isLoading}
        loadingText="Iniciando sesión..."
        disabled={isLoading}
        className="w-full"
      >
        Iniciar sesión
      </Button>
    </form>
  );
}
