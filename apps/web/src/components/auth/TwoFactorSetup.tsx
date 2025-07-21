"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  Download,
  Copy,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

interface TwoFactorSetupProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

interface SetupData {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export default function TwoFactorSetup({
  isOpen,
  onClose,
  onComplete,
}: TwoFactorSetupProps) {
  const [step, setStep] = useState<"setup" | "verify" | "backup" | "complete">(
    "setup"
  );
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [verificationToken, setVerificationToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedBackupCodes, setCopiedBackupCodes] = useState(false);

  // Inicializar setup cuando se abre el modal
  useEffect(() => {
    if (isOpen && !setupData) {
      initializeSetup();
    }
  }, [isOpen]);

  const initializeSetup = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Error al generar configuración 2FA");
      }

      const data = await response.json();
      setSetupData(data);
      setStep("setup");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const verifyAndComplete = async () => {
    if (!verificationToken || verificationToken.length !== 6) {
      setError("Por favor ingresa un código de 6 dígitos");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/auth/2fa/verify-setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          verificationToken,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Código de verificación inválido");
      }

      setStep("backup");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al verificar código"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyBackupCodes = () => {
    if (setupData?.backupCodes) {
      const codesText = setupData.backupCodes.join("\n");
      navigator.clipboard.writeText(codesText);
      setCopiedBackupCodes(true);
      setTimeout(() => setCopiedBackupCodes(false), 2000);
    }
  };

  const downloadBackupCodes = () => {
    if (setupData?.backupCodes) {
      const codesText = setupData.backupCodes.join("\n");
      const blob = new Blob([codesText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cosmo-2fa-backup-codes.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleClose = () => {
    setStep("setup");
    setSetupData(null);
    setVerificationToken("");
    setError("");
    setCopiedBackupCodes(false);
    onClose();
  };

  const handleComplete = () => {
    setStep("complete");
    setTimeout(() => {
      handleClose();
      onComplete();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-gray-700 w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-primary-green" />
            <h2 className="text-xl font-semibold text-white">
              Configurar Autenticación 2FA
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-white"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-green mx-auto mb-4"></div>
              <p className="text-gray-400">Configurando 2FA...</p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Step 1: Setup */}
          {step === "setup" && setupData && !loading && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-medium text-white mb-2">
                  1. Escanea el código QR
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  Usa una app como Google Authenticator, Authy o Microsoft
                  Authenticator
                </p>

                <div className="bg-white p-4 rounded-lg inline-block">
                  <img
                    src={setupData.qrCodeUrl}
                    alt="Código QR para 2FA"
                    className="w-48 h-48"
                  />
                </div>
              </div>

              <div className="text-center">
                <h3 className="text-lg font-medium text-white mb-2">
                  2. Ingresa el código de verificación
                </h3>
                <p className="text-gray-400 text-sm mb-4">
                  Ingresa el código de 6 dígitos que aparece en tu app
                </p>

                <input
                  type="text"
                  value={verificationToken}
                  onChange={(e) =>
                    setVerificationToken(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white text-center text-xl tracking-wider focus:border-primary-green focus:outline-none"
                  maxLength={6}
                />
              </div>

              <button
                onClick={verifyAndComplete}
                disabled={loading || verificationToken.length !== 6}
                className="w-full px-4 py-3 bg-primary-green hover:bg-primary-green/80 text-black font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Verificar y Activar 2FA
              </button>
            </div>
          )}

          {/* Step 2: Backup Codes */}
          {step === "backup" && setupData && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">
                  ¡2FA Activado Exitosamente!
                </h3>
                <p className="text-gray-400 text-sm">
                  Guarda estos códigos de respaldo en un lugar seguro
                </p>
              </div>

              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-white">
                    Códigos de Respaldo
                  </h4>
                  <div className="flex gap-2">
                    <button
                      onClick={copyBackupCodes}
                      className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedBackupCodes ? "¡Copiado!" : "Copiar"}
                    </button>
                    <button
                      onClick={downloadBackupCodes}
                      className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded"
                    >
                      <Download className="w-3 h-3" />
                      Descargar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  {setupData.backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="bg-gray-900 p-2 rounded text-center text-gray-300"
                    >
                      {code}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-500 mb-1">
                      Importante
                    </h4>
                    <p className="text-yellow-300 text-sm">
                      Estos códigos te permitirán acceder a tu cuenta si pierdes
                      tu dispositivo 2FA. Cada código solo se puede usar una
                      vez.
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleComplete}
                className="w-full px-4 py-3 bg-primary-green hover:bg-primary-green/80 text-black font-medium rounded-lg transition-colors"
              >
                Finalizar Configuración
              </button>
            </div>
          )}

          {/* Step 3: Complete */}
          {step === "complete" && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-white mb-2">
                ¡Configuración Completa!
              </h3>
              <p className="text-gray-400">
                Tu cuenta está protegida con autenticación de dos factores
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
