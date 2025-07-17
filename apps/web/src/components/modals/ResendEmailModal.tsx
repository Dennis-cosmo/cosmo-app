"use client";

import { useState } from "react";
import { X, Mail, Loader2, CheckCircle } from "lucide-react";
import { Button } from "../ui/Button";

interface ResendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function ResendEmailModal({
  isOpen,
  onClose,
  onSuccess,
}: ResendEmailModalProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setStatus("error");
      setMessage("Por favor, ingresa tu email");
      return;
    }

    // Validación básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setStatus("error");
      setMessage("Por favor, ingresa un email válido");
      return;
    }

    setIsLoading(true);
    setStatus("idle");

    try {
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setStatus("success");
        setMessage(
          result.message || "Email de verificación enviado correctamente"
        );

        // Cerrar modal después de 3 segundos
        setTimeout(() => {
          onClose();
          onSuccess?.();
        }, 3000);
      } else {
        setStatus("error");
        setMessage(result.message || "Error al enviar email de verificación");
      }
    } catch (error) {
      console.error("Error enviando email:", error);
      setStatus("error");
      setMessage("Error de conexión. Por favor, intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setEmail("");
      setStatus("idle");
      setMessage("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-cosmo-400 rounded-lg shadow-lg w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Reenviar email de verificación
          </h3>
          {!isLoading && (
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6">
          {status !== "success" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Dirección de email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    disabled={isLoading}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg 
                             focus:ring-2 focus:ring-[#3E9D0A] focus:border-[#3E9D0A] 
                             bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                             disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400">
                Enviaremos un nuevo enlace de verificación a esta dirección de
                email si existe en nuestro sistema.
              </p>

              {/* Mensaje de error */}
              {status === "error" && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {message}
                  </p>
                </div>
              )}

              {/* Botones */}
              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  onClick={handleClose}
                  variant="secondary"
                  disabled={isLoading}
                  className="flex-1"
                >
                  Cancelar
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isLoading || !email.trim()}
                  className="flex-1"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Enviar
                    </>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            // Estado de éxito
            <div className="text-center">
              <div className="mb-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full">
                  <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
              </div>

              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                ¡Email enviado!
              </h4>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {message}
              </p>

              <p className="text-xs text-gray-500 dark:text-gray-500">
                Esta ventana se cerrará automáticamente...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
