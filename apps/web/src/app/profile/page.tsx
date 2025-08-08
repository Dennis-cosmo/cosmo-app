"use client";

import React, { useState, useCallback } from "react";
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
import { useUserProfile } from "../../hooks/useUserProfile";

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
          <h3 className="text-xl font-semibold text-white">
            {t("profile.danger_zone.delete_account.confirm_title")}
          </h3>
        </div>

        <div className="mb-6">
          <p className="text-gray-300 mb-4">
            {t("profile.danger_zone.delete_account.confirm_description")}
          </p>

          <p className="text-gray-300 mb-4">
            {t("profile.danger_zone.delete_account.confirm_text")}{" "}
            <span className="font-bold text-red-400">ELIMINAR</span> en el
            campo:
          </p>

          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={t(
              "profile.danger_zone.delete_account.confirm_placeholder"
            )}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-red-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {t("profile.danger_zone.delete_account.cancel")}
          </button>
          <button
            onClick={onConfirm}
            disabled={!isConfirmValid || loading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? t("profile.danger_zone.delete_account.deleting")
              : t("profile.danger_zone.delete_account.delete_button")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const {
    profile,
    loading: profileLoading,
    error: profileError,
  } = useUserProfile();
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
    backupCodes: [] as string[],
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

  const loadTwoFactorStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/2fa/status");
      if (response.ok) {
        const data = await response.json();
        setTwoFactorStatus({ ...data, loading: false });
      } else {
        setTwoFactorStatus((prev) => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error(t("profile.security.two_factor.load_error"), error);
      setTwoFactorStatus((prev) => ({ ...prev, loading: false }));
    }
  }, [t]);

  const handleTwoFactorComplete = useCallback(() => {
    setShowTwoFactorSetup(false);
    loadTwoFactorStatus(); // Recargar estado
  }, [loadTwoFactorStatus]);

  const handleDisableTwoFactor = async () => {
    const token = prompt(t("profile.security.two_factor.disable_prompt"));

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
        alert(
          errorData.error || t("profile.security.two_factor.disable_error")
        );
      }
    } catch (error) {
      console.error("Error al desactivar 2FA:", error);
      alert(t("profile.security.two_factor.disable_error"));
    }
  };

  const handleRegenerateBackupCodes = useCallback(async (): Promise<
    string[]
  > => {
    try {
      const response = await fetch("/api/auth/2fa/backup-codes/regenerate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(t("profile.security.two_factor.regenerate_error"));
      }

      const data = await response.json();
      await loadTwoFactorStatus(); // Recargar estado
      return data.backupCodes || [];
    } catch (error) {
      console.error(t("profile.security.two_factor.regenerate_error"), error);
      throw error;
    }
  }, [t, loadTwoFactorStatus]);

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
        throw new Error(t("profile.danger_zone.delete_account.error_message"));
      }
    } catch (error) {
      console.error("Error al eliminar cuenta:", error);
      alert(t("profile.danger_zone.delete_account.error_message"));
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (status === "loading" || profileLoading) {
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

  // Usar datos completos del perfil si están disponibles, sino usar session.user como fallback
  const userData = profile || session?.user;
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
              {t("profile.title")}
            </span>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <button
              onClick={() => router.push("/dashboard")}
              className="px-5 py-2 rounded-md bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all duration-200 shadow-sm hover:scale-105"
            >
              {t("profile.back_to_dashboard")}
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
            {t("profile.personal_info.title")}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  {t("profile.personal_info.name")}
                </label>
                <div className="flex items-center gap-2 text-white">
                  <User className="w-4 h-4 text-gray-400" />
                  {userData?.firstName} {userData?.lastName}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  {t("profile.personal_info.email")}
                </label>
                <div className="flex items-center gap-2 text-white">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {userData?.email}
                </div>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  {t("profile.personal_info.registration_type")}
                </label>
                <div className="flex items-center gap-2 text-white">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  {getRegistrationTypeLabel(userData?.registrationType || "")}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {userData?.organizationName && (
                <div>
                  <label className="block text-gray-400 text-sm mb-1">
                    {t("profile.personal_info.organization")}
                  </label>
                  <div className="flex items-center gap-2 text-white">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    {userData.organizationName}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-gray-400 text-sm mb-1">
                  {t("profile.personal_info.status")}
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-400">
                    {t("profile.personal_info.active")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuración de Cuenta */}
        <div className="bg-gradient-to-r from-gray-950 to-gray-900 p-6 rounded-lg border border-border-subtle">
          <h2 className="text-xl font-semibold text-white mb-6">
            {t("profile.account_settings.title")}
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
                    {t("profile.account_settings.company_profile.title")}
                  </div>
                  <div className="text-sm text-gray-400">
                    {t("profile.account_settings.company_profile.description")}
                  </div>
                </div>
              </button>

              <button
                onClick={() => router.push("/integrations")}
                className="flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-left"
              >
                <Globe className="w-5 h-5 text-primary-green" />
                <div>
                  <div className="font-medium text-white">
                    {t("profile.account_settings.connected_services.title")}
                  </div>
                  <div className="text-sm text-gray-400">
                    {t(
                      "profile.account_settings.connected_services.description"
                    )}
                  </div>
                </div>
              </button>
            </div>

            {/* Sección de Seguridad - 2FA */}
            <div className="mt-8 pt-6 border-t border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-green" />
                {t("profile.security.title")}
              </h3>

              <div className="bg-gray-800 p-4 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-primary-green mt-1" />
                    <div>
                      <h4 className="font-medium text-white mb-1">
                        {t("profile.security.two_factor.title")}
                      </h4>
                      <p className="text-gray-400 text-sm">
                        {t("profile.security.two_factor.description")}
                      </p>

                      {!twoFactorStatus.loading && (
                        <div className="flex items-center gap-2 mt-2">
                          {twoFactorStatus.enabled ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-green-400 text-sm">
                                {t("profile.security.two_factor.enabled")}
                              </span>
                              {twoFactorStatus.hasBackupCodes && (
                                <span className="text-gray-400 text-sm">
                                  • {twoFactorStatus.backupCodesCount}{" "}
                                  {t(
                                    "profile.security.two_factor.backup_codes"
                                  )}
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-400 text-sm">
                                {t("profile.security.two_factor.disabled")}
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
                          {t("profile.security.two_factor.view_codes")}
                        </button>
                        <button
                          onClick={handleDisableTwoFactor}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
                        >
                          {t("profile.security.two_factor.disable")}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setShowTwoFactorSetup(true)}
                        className="px-4 py-2 bg-primary-green hover:bg-primary-green/80 text-black font-medium rounded-lg transition-colors text-sm"
                      >
                        {t("profile.security.two_factor.setup")}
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
                {t("profile.danger_zone.title")}
              </h3>

              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-white mb-2">
                      {t("profile.danger_zone.delete_account.title")}
                    </h4>
                    <p className="text-gray-300 text-sm">
                      {t("profile.danger_zone.delete_account.description")}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors ml-4"
                  >
                    <Trash2 className="w-4 h-4" />
                    {t("profile.danger_zone.delete_account.button")}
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
        backupCodes={twoFactorStatus.backupCodes || []}
        onRegenerate={handleRegenerateBackupCodes}
      />
    </div>
  );
}
