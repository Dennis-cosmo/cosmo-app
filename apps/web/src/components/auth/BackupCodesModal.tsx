"use client";

import React, { useState } from "react";
import { Shield, Download, Copy, RefreshCw, AlertTriangle } from "lucide-react";

interface BackupCodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  backupCodes?: string[];
  onRegenerate?: () => Promise<string[]>;
}

export default function BackupCodesModal({
  isOpen,
  onClose,
  backupCodes = [],
  onRegenerate,
}: BackupCodesModalProps) {
  const [loading, setLoading] = useState(false);
  const [codes, setCodes] = useState(backupCodes);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    setCodes(backupCodes);
  }, [backupCodes]);

  const handleRegenerate = async () => {
    if (!onRegenerate) return;

    const confirmed = confirm(
      "¿Estás seguro de que quieres regenerar los códigos de respaldo? Los códigos actuales quedarán inválidos."
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      const newCodes = await onRegenerate();
      setCodes(newCodes);
    } catch (error) {
      alert("Error al regenerar códigos de respaldo");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    const codesText = codes.join("\n");
    navigator.clipboard.writeText(codesText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCodes = () => {
    const codesText = codes.join("\n");
    const blob = new Blob([codesText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cosmo-2fa-backup-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
              Códigos de Respaldo 2FA
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-4">
            <p className="text-gray-400 text-sm mb-4">
              Estos códigos te permitirán acceder a tu cuenta si pierdes tu
              dispositivo 2FA. Cada código solo se puede usar una vez.
            </p>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-500 mb-1">
                    Importante
                  </h4>
                  <p className="text-yellow-300 text-sm">
                    Guarda estos códigos en un lugar seguro. Si pierdes estos
                    códigos y tu dispositivo 2FA, no podrás acceder a tu cuenta.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {codes.length > 0 && (
            <div className="bg-gray-800 p-4 rounded-lg mb-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-white">Códigos de Respaldo</h4>
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? "¡Copiado!" : "Copiar"}
                  </button>
                  <button
                    onClick={downloadCodes}
                    className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded"
                  >
                    <Download className="w-3 h-3" />
                    Descargar
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                {codes.map((code, index) => (
                  <div
                    key={index}
                    className="bg-gray-900 p-2 rounded text-center text-gray-300"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              Cerrar
            </button>

            {onRegenerate && (
              <button
                onClick={handleRegenerate}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                />
                {loading ? "Regenerando..." : "Regenerar"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
