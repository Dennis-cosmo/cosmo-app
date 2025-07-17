"use client";

import React, { useState } from "react";
import { Shield, AlertTriangle } from "lucide-react";

interface TwoFactorVerifyProps {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (token: string) => Promise<void>;
  loading?: boolean;
  error?: string;
}

export default function TwoFactorVerify({
  isOpen,
  onClose,
  onVerify,
  loading = false,
  error = "",
}: TwoFactorVerifyProps) {
  const [token, setToken] = useState("");
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("=== SUBMIT 2FA MODAL ===");
    console.log("Token length:", token.length, "Token:", token);

    if (token.length !== 6) {
      console.log("Token inválido - longitud incorrecta");
      setLocalError("Por favor ingresa un código de 6 dígitos");
      return;
    }

    console.log("Llamando a onVerify con token:", token);
    setLocalError("");
    await onVerify(token);
  };

  const handleClose = () => {
    setToken("");
    setLocalError("");
    onClose();
  };

  if (!isOpen) return null;

  const displayError = error || localError;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-gray-700 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary-green" />
            <h2 className="text-xl font-semibold text-white">
              Verificación 2FA
            </h2>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="text-center mb-6">
            <h3 className="text-lg font-medium text-white mb-2">
              Código de Autenticación
            </h3>
            <p className="text-gray-400 text-sm">
              Ingresa el código de 6 dígitos de tu aplicación authenticator
            </p>
          </div>

          {displayError && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <p className="text-red-400 text-sm">{displayError}</p>
              </div>
            </div>
          )}

          <div className="mb-6">
            <input
              type="text"
              value={token}
              onChange={(e) =>
                setToken(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              disabled={loading}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white text-center text-xl tracking-wider focus:border-primary-green focus:outline-none disabled:opacity-50"
              maxLength={6}
              autoComplete="one-time-code"
              autoFocus
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || token.length !== 6}
              className="flex-1 px-4 py-3 bg-primary-green hover:bg-primary-green/80 text-black font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verificando..." : "Verificar"}
            </button>
          </div>

          <div className="mt-4 text-center">
            <p className="text-gray-400 text-sm">
              ¿No tienes acceso a tu dispositivo?{" "}
              <button
                type="button"
                onClick={() => {
                  // TODO: Implementar modal para códigos de respaldo
                  alert(
                    "Función de códigos de respaldo próximamente disponible"
                  );
                }}
                disabled={loading}
                className="text-primary-green hover:text-primary-green/80 underline disabled:opacity-50"
              >
                Usar código de respaldo
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
