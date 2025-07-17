"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import LogoPrincipal from "@cosmo/web/components/logos/LogoPrincipal";
import IconPrincipal from "@cosmo/web/components/logos/IconPrincipal";
import TwoFactorSetup from "@cosmo/web/components/auth/TwoFactorSetup";
import BackupCodesModal from "@cosmo/web/components/auth/BackupCodesModal";
import {
  User,
  Mail,
  Building2,
  Globe,
  Calendar,
  AlertTriangle,
  Trash2,
  Shield,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

// Modal de confirmación para eliminar cuenta
const DeleteAccountModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}) => {
  const { t } = useTranslation();
  const [confirmText, setConfirmText] = useState("");

  if (!isOpen) return null;

  const isConfirmValid = confirmText === "ELIMINAR";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-900 p-6 rounded-lg border border-red-500/30 max-w-md w-full mx-4">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <h3 className="text-xl font-semibold text-white">Eliminar Cuenta</h3>
        </div>

        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            Esta acción eliminará permanentemente tu cuenta y todos los datos
            asociados. No podrás recuperar tu información una vez eliminada.
          </p>

          <p className="text-gray-300 mb-4">
            Para confirmar, escribe{" "}
            <span className="font-bold text-red-400">ELIMINAR</span> en el
            campo:
          </p>

          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder="Escriba ELIMINAR"
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={!isConfirmValid || loading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Eliminando..." : "Eliminar Cuenta"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showTwoFactorSetup, setShowTwoFactorSetup] = useState(false);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [twoFactorStatus, setTwoFactorStatus] = useState({
    enabled: false,
    verified: false,
    hasBackupCodes: false,
    backupCodesCount: 0,
    loading: true,
  });

  // Redirigir si no está autenticado
  React.useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push("/auth/login");
      return;
    }
  }, [status, router]);

  // Cargar estado de 2FA
  React.useEffect(() => {
    if (status === "authenticated") {
      loadTwoFactorStatus();
    }
  }, [status]);

  const loadTwoFactorStatus = async () => {
    try {
      const response = await fetch("/api/auth/2fa/status");
      if (response.ok) {
        const data = await response.json();
        setTwoFactorStatus({ ...data, loading: false });
      } else {
        setTwoFactorStatus((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error("Error al cargar estado 2FA:", error);
      setTwoFactorStatus((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleTwoFactorComplete = () => {
    setShowTwoFactorSetup(false);
    loadTwoFactorStatus(); // Recargar estado
  };

  const handleDisableTwoFactor = async () => {
    const token = prompt(
      "Ingresa tu código 2FA para desactivar la autenticación de dos factores:"
    );

    if (!token) return;

    try {
      const response = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        await loadTwoFactorStatus();
        alert("2FA desactivado exitosamente");
      } else {
        const errorData = await response.json();
        alert(errorData.error || "Error al desactivar 2FA");
      }
    } catch (error) {
      console.error("Error al desactivar 2FA:", error);
      alert("Error al desactivar 2FA");
    }
  };

  const handleRegenerateBackupCodes = async (): Promise<string[]> => {
    try {
      const response = await fetch("/api/auth/2fa/backup-codes/regenerate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Error al regenerar códigos");
      }

      const data = await response.json();
      await loadTwoFactorStatus(); // Recargar estado
      return data.backupCodes || [];
    } catch (error) {
      console.error("Error al regenerar códigos:", error);
      throw error;
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);

    try {
      const response = await fetch("/api/users/delete-account", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        // Cerrar sesión y redirigir
        await import("next-auth/react").then(({ signOut }) =>
          signOut({ callbackUrl: "/" })
        );
      } else {
        throw new Error("Error al eliminar la cuenta");
      }
    } catch (error) {
      console.error("Error al eliminar cuenta:", error);
      alert("Error al eliminar la cuenta. Por favor intenta nuevamente.");
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  const user = session?.user;
  const getRegistrationTypeLabel = (type: string) => {
    switch (type) {
      case "company":
        return "Empresa";
      case "bank":
        return "Banco";
      case "investment":
        return "Inversión";
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="w-full py-8 px-6 border-b border-border-subtle bg-black">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <LogoPrincipal
                width={120}
                height={30}
                className="text-primary-green drop-shadow-[0_0_15px_rgba(165,206,58,0.5)]"
              />
              <IconPrincipal width={32} height={32} className="ml-2" />
            </div>
            <span className="text-2xl font-semibold tracking-tight">
              Mi Perfil
            </span>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              ← Volver al Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Información del Usuario */}
        <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle mb-8">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <User className="w-6 h-6 text-primary-green" />
            Información Personal
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  Nombre
                </label>
                <div className="flex items-center gap-2 text-white">
                  <User className="w-4 h-4 text-gray-400" />
                  {user?.firstName} {user?.lastName}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  Correo Electrónico
                </label>
                <div className="flex items-center gap-2 text-white">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {user?.email}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  Tipo de Registro
                </label>
                <div className="flex items-center gap-2 text-white">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  {getRegistrationTypeLabel(user?.registrationType || "")}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {user?.organizationName && (
                <div>
                  <label className="block text-gray-400 text-sm mb-1">
                    Organización
                  </label>
                  <div className="flex items-center gap-2 text-white">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    {user.organizationName}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  Estado
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-400">Activo</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuración de Cuenta */}
        <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
          <h2 className="text-xl font-semibold text-white mb-6">
            Configuración de Cuenta
          </h2>

          <div className="space-y-6">
            {/* Navegación rápida */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => router.push("/company-profile")}
                className="flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-left"
              >
                <Building2 className="w-5 h-5 text-primary-green" />
                <div>
                  <div className="font-medium text-white">
                    Perfil de Empresa
                  </div>
                  <div className="text-sm text-gray-400">
                    Gestionar información de la empresa
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push("/integrations")}
                className="flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-left"
              >
                <Globe className="w-5 h-5 text-primary-green" />
                <div>
                  <div className="font-medium text-white">Integraciones</div>
                  <div className="text-sm text-gray-400">
                    Conectar servicios externos
                  </div>
                </div>
              </button>
            </div>

            {/* Sección de Seguridad - 2FA */}
            <div className="mt-8 pt-6 border-t border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-green" />
                Seguridad de la Cuenta
              </h3>

              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-primary-green mt-1" />
                    <div>
                      <h4 className="font-medium text-white mb-1">
                        Autenticación de Dos Factores (2FA)
                      </h4>
                      <p className="text-gray-400 text-sm">
                        Agrega una capa adicional de seguridad a tu cuenta
                      </p>

                      {!twoFactorStatus.loading && (
                        <div className="flex items-center gap-2 mt-2">
                          {twoFactorStatus.enabled ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-green-400 text-sm">
                                2FA Activado
                              </span>
                              {twoFactorStatus.hasBackupCodes && (
                                <span className="text-gray-400 text-sm">
                                  • {twoFactorStatus.backupCodesCount} códigos
                                  de respaldo disponibles
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-400 text-sm">
                                2FA Desactivado
                              </span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {twoFactorStatus.loading ? (
                      <div className="animate-pulse bg-gray-700 h-10 w-24 rounded"></div>
                    ) : twoFactorStatus.enabled ? (
                      <>
                        <button
                          onClick={() => setShowBackupCodes(true)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
                        >
                          Ver Códigos
                        </button>
                        <button
                          onClick={handleDisableTwoFactor}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
                        >
                          Desactivar
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setShowTwoFactorSetup(true)}
                        className="px-4 py-2 bg-primary-green hover:bg-primary-green/80 text-black font-medium rounded-lg transition-colors text-sm"
                      >
                        Configurar 2FA
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Zona de Peligro */}
            <div className="mt-8 pt-6 border-t border-red-500/30">
              <h3 className="text-lg font-semibold text-red-400 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Zona de Peligro
              </h3>

              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-white mb-2">
                      Eliminar Cuenta
                    </h4>
                    <p className="text-gray-300 text-sm">
                      Esta acción eliminará permanentemente tu cuenta y todos
                      los datos asociados. Esta acción no se puede deshacer.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors ml-4"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar Cuenta
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de confirmación */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        loading={isDeleting}
      />

      {/* Modal de configuración 2FA */}
      <TwoFactorSetup
        isOpen={showTwoFactorSetup}
        onClose={() => setShowTwoFactorSetup(false)}
        onComplete={handleTwoFactorComplete}
      />

      {/* Modal de códigos de respaldo */}
      <BackupCodesModal
        isOpen={showBackupCodes}
        onClose={() => setShowBackupCodes(false)}
        onRegenerate={handleRegenerateBackupCodes}
      />
    </div>
  );
}
