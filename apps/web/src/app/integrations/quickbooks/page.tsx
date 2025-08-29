"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "../../../hooks/useTranslation";
import { useState, useEffect } from "react";

export default function QuickBooksIntegrationPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const [isConnected, setIsConnected] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    companyId: string | null;
    lastSyncTime: string | null;
    isRunning: boolean;
  }>({
    companyId: null,
    lastSyncTime: null,
    isRunning: false,
  });
  const [currentConfig, setCurrentConfig] = useState({
    dataTypes: ["expenses"],
    syncFrequency: "daily",
    importPeriod: "1month",
  });
  const [savedConfig, setSavedConfig] = useState<any>(null);
  const [isLoadingSync, setIsLoadingSync] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [companyId, setCompanyId] = useState<string | undefined>(undefined);
  const [connectionStatus, setConnectionStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  // Verificar parámetros de callback al cargar la página
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const status = urlParams.get("status");
      const error = urlParams.get("error");
      const company = urlParams.get("company");
      const connected = urlParams.get("connected");
      const message = urlParams.get("message");

      console.log("🔍 Parámetros de URL detectados:", {
        status,
        error,
        company,
        connected,
        message,
      });

      if (status === "success" && connected === "true") {
        console.log("✅ Conexión exitosa detectada, actualizando estado");
        setIsConnected(true);
        setCompanyId(company || undefined);
        setConnectionStatus({
          type: "success",
          message:
            "QuickBooks conectado exitosamente. Iniciando sincronización automática...",
        });

        // Limpiar parámetros de la URL después de procesarlos
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete("status");
        cleanUrl.searchParams.delete("company");
        cleanUrl.searchParams.delete("connected");
        window.history.replaceState({}, "", cleanUrl.toString());

        // Iniciar sincronización automática después de 2 segundos
        setTimeout(() => {
          handleSync();
        }, 2000);
      } else if (error) {
        console.error("❌ Error en callback detectado:", error, message);
        setConnectionStatus({
          type: "error",
          message: message
            ? decodeURIComponent(message)
            : "Error en la conexión con QuickBooks",
        });

        // Limpiar parámetros de error después de un tiempo
        setTimeout(() => {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete("error");
          cleanUrl.searchParams.delete("message");
          cleanUrl.searchParams.delete("timestamp");
          window.history.replaceState({}, "", cleanUrl.toString());
        }, 5000);
      }
    }
  }, []);

  useEffect(() => {
    if (sessionStatus === "loading") return;

    if (!session) {
      console.log("❌ No hay sesión, redirigiendo a login");
      router.push("/auth/login");
    }
  }, [session, sessionStatus, router]);

  // Cargar estado de conexión y configuración cuando la sesión esté lista
  useEffect(() => {
    if (session?.accessToken && isConnected) {
      loadConnectionStatus();
    }
  }, [session, isConnected]);

  const loadConnectionStatus = async () => {
    try {
      const response = await fetch(`/api/integrations/quickbooks/status`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Status cargado:", data);
        setSyncStatus((prev) => ({
          ...prev,
          companyId: data.data.companyId,
          lastSyncTime: data.data.lastSyncTime,
        }));
      }
    } catch (error) {
      console.error("Error cargando status:", error);
    }
  };

  const handleSavePreferences = async () => {
    if (!session?.accessToken) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/integrations/quickbooks/preferences`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(currentConfig),
      });

      if (response.ok) {
        setSavedConfig(currentConfig);
        setConnectionStatus({
          type: "success",
          message: "Preferencias guardadas correctamente",
        });
        setTimeout(
          () => setConnectionStatus({ type: null, message: "" }),
          3000
        );
      }
    } catch (error) {
      console.error("Error guardando preferencias:", error);
      setConnectionStatus({
        type: "error",
        message: "Error al guardar preferencias",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSync = async () => {
    if (!session?.accessToken || !isConnected) return;

    setIsLoadingSync(true);
    setSyncStatus((prev) => ({ ...prev, isRunning: true }));

    try {
      const response = await fetch(`/api/integrations/quickbooks/sync`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Sincronización exitosa:", data);

        setSyncStatus((prev) => ({
          ...prev,
          lastSyncTime: new Date().toISOString(),
          isRunning: false,
        }));

        setConnectionStatus({
          type: "success",
          message: `Sincronización completada. ${data.data?.length || 0} elementos importados.`,
        });

        // Redirigir a expenses después de un momento
        setTimeout(() => {
          router.push("/expenses?source=quickbooks");
        }, 2000);
      }
    } catch (error) {
      console.error("Error en sincronización:", error);
      setConnectionStatus({
        type: "error",
        message: "Error durante la sincronización",
      });
      setSyncStatus((prev) => ({ ...prev, isRunning: false }));
    } finally {
      setIsLoadingSync(false);
    }
  };

  return (
    <main className="py-6 px-4 sm:px-6 lg:px-8 bg-black text-white min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Navegación */}
        <div className="mb-6">
          <Link
            href="/integrations"
            className="flex items-center text-sm text-gray-400 hover:text-eco-green"
          >
            <svg
              className="mr-2 h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            {t("integrations.quickbooks.back_to_integrations")}
          </Link>
        </div>

        {/* Mensajes de estado de conexión */}
        {connectionStatus.type === "success" && (
          <div className="bg-green-900/30 border border-green-800 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-300">
                  ¡Conexión exitosa!
                </h3>
                <div className="mt-2 text-sm text-green-200">
                  <p className="text-white">
                    {connectionStatus.message}
                    {companyId && ` (ID de empresa: ${companyId})`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {connectionStatus.type === "error" && (
          <div className="bg-red-900/30 border border-red-800 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-300">
                  Error en la conexión
                </h3>
                <div className="mt-2 text-sm text-red-200">
                  <p className="text-white">{connectionStatus.message}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Encabezado */}
        <div className="bg-cosmo-800 shadow overflow-hidden sm:rounded-lg mb-8 border border-cosmo-700">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 h-16 w-16 bg-cosmo-700 rounded-lg p-2 flex items-center justify-center">
                <div className="text-2xl font-bold text-gray-300">QB</div>
              </div>
              <div className="ml-4">
                <h2 className="text-2xl font-bold text-white">
                  {t("integrations.quickbooks.page.title")}
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  {t("integrations.quickbooks.page.subtitle")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Información de OAuth */}
        {!isConnected && (
          <div className="bg-blue-900/30 border border-blue-800 rounded-lg p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-blue-400"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-white">
                  {t("integrations.quickbooks.page.about.title")}
                </h3>
                <div className="mt-2 text-sm text-white">
                  <p className="text-white">
                    {t("integrations.quickbooks.page.about.description")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Estado de sincronización */}
        {isConnected && (
          <div className="bg-cosmo-800 shadow overflow-hidden sm:rounded-lg mb-8 border border-cosmo-700">
            <div className="px-4 py-5 sm:px-6 border-b border-cosmo-700">
              <h3 className="text-lg leading-6 font-medium text-white">
                {t("integrations.quickbooks.page.connection_status.title")}
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center">
                <svg
                  className="h-8 w-8 text-green-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span className="ml-3 text-sm font-medium text-white">
                  {t(
                    "integrations.quickbooks.page.connection_status.connected"
                  )}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Pasos de configuración */}
        <div className="bg-cosmo-800 shadow overflow-hidden sm:rounded-lg mb-8 border border-cosmo-700">
          <div className="px-4 py-5 sm:px-6 border-b border-cosmo-700">
            <h3 className="text-lg leading-6 font-medium text-white">
              {t("integrations.quickbooks.page.steps.title")}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-400">
              {t("integrations.quickbooks.page.steps.subtitle")}
            </p>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <nav aria-label="Progress">
              <ol className="overflow-hidden">
                <li className="relative pb-10">
                  <div
                    className="absolute left-4 top-4 -ml-px mt-0.5 h-full w-0.5 bg-eco-green"
                    aria-hidden="true"
                  ></div>
                  <div className="relative flex items-start group">
                    <span className="h-9 flex items-center">
                      <span className="relative z-10 w-8 h-8 flex items-center justify-center bg-eco-green rounded-full">
                        <svg
                          className="w-5 h-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    </span>
                    <div className="ml-4 min-w-0">
                      <h4 className="text-lg font-medium text-white">
                        Prerequisites
                      </h4>
                      <p className="mt-1 text-sm text-gray-400">
                        Make sure you have:
                      </p>
                      <ul className="mt-2 text-sm text-gray-400 list-disc pl-5 space-y-1">
                        <li>An active QuickBooks Online account</li>
                        <li>
                          Administrator permissions in your QuickBooks account
                        </li>
                        <li>Updated browser with cookies enabled</li>
                      </ul>
                    </div>
                  </div>
                </li>

                <li className="relative pb-10">
                  <div
                    className={`absolute left-4 top-4 -ml-px mt-0.5 h-full w-0.5 ${
                      isConnected
                        ? "bg-eco-green"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                    aria-hidden="true"
                  ></div>
                  <div className="relative flex items-start group">
                    <span className="h-9 flex items-center">
                      <span
                        className={`relative z-10 w-8 h-8 flex items-center justify-center ${
                          isConnected
                            ? "bg-eco-green"
                            : "bg-white dark:bg-cosmo-700 border-2 border-gray-300 dark:border-gray-600"
                        } rounded-full`}
                      >
                        {isConnected ? (
                          <svg
                            className="w-5 h-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <span className="h-2.5 w-2.5 bg-transparent rounded-full"></span>
                        )}
                      </span>
                    </span>
                    <div className="ml-4 min-w-0">
                      <h4 className="text-lg font-medium text-white">
                        Connect with QuickBooks
                      </h4>
                      <p className="mt-1 text-sm text-gray-400">
                        Authorize our application to access your QuickBooks
                        data.
                      </p>
                      {!isConnected && (
                        <div className="mt-4">
                          <button
                            onClick={async () => {
                              try {
                                console.log(
                                  "🚀 Getting QuickBooks auth URL..."
                                );
                                const response = await fetch(
                                  "/api/integrations/quickbooks/get-auth-url",
                                  {
                                    headers: {
                                      "Content-Type": "application/json",
                                      "Authorization": `Bearer ${session.accessToken}`,
                                    },
                                    credentials: "include",
                                  }
                                );

                                if (!response.ok) {
                                  throw new Error(`Error: ${response.status}`);
                                }

                                const data = await response.json();
                                console.log("🔗 Redirecting to:", data.authUrl);
                                window.location.href = data.authUrl;
                              } catch (error) {
                                console.error(
                                  "❌ Error getting auth URL:",
                                  error
                                );
                                setConnectionStatus({
                                  type: "error",
                                  message:
                                    "Error al conectar con QuickBooks. Por favor, intenta de nuevo.",
                                });
                              }
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-eco-green hover:bg-lime-950 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green"
                          >
                            Connect with QuickBooks
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>

                <li className="relative pb-10">
                  <div
                    className={`absolute left-4 top-4 -ml-px mt-0.5 h-full w-0.5 ${
                      savedConfig
                        ? "bg-eco-green"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                    aria-hidden="true"
                  ></div>
                  <div className="relative flex items-start group">
                    <span className="h-9 flex items-center">
                      <span
                        className={`relative z-10 w-8 h-8 flex items-center justify-center ${
                          savedConfig
                            ? "bg-eco-green"
                            : "bg-white dark:bg-cosmo-700 border-2 border-gray-300 dark:border-gray-600"
                        } rounded-full`}
                      >
                        {savedConfig ? (
                          <svg
                            className="w-5 h-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <span className="h-2.5 w-2.5 bg-transparent rounded-full"></span>
                        )}
                      </span>
                    </span>
                    <div className="ml-4 min-w-0">
                      <h4 className="text-lg font-medium text-white">
                        Configure Preferences
                      </h4>
                      <p className="mt-1 text-sm text-gray-400">
                        Select the types of data you want to import and the sync
                        frequency.
                      </p>
                      {isConnected && (
                        <div className="mt-4">
                          <div className="bg-cosmo-700 p-4 rounded-md">
                            <h5 className="text-sm font-medium text-gray-300 mb-4">
                              Configurar Sincronización
                            </h5>

                            {/* Tipos de datos */}
                            <div className="mb-4">
                              <label className="text-sm font-medium text-white mb-2 block">
                                Datos a importar:
                              </label>
                              <div className="space-y-2">
                                {[
                                  { id: "expenses", label: "Gastos/Expenses" },
                                  {
                                    id: "invoices",
                                    label: "Facturas/Invoices",
                                  },
                                  {
                                    id: "vendors",
                                    label: "Proveedores/Vendors",
                                  },
                                ].map((option) => (
                                  <label
                                    key={option.id}
                                    className="flex items-center"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={currentConfig.dataTypes.includes(
                                        option.id
                                      )}
                                      onChange={(e) => {
                                        const newDataTypes = e.target.checked
                                          ? [
                                              ...currentConfig.dataTypes,
                                              option.id,
                                            ]
                                          : currentConfig.dataTypes.filter(
                                              (t) => t !== option.id
                                            );
                                        setCurrentConfig((prev) => ({
                                          ...prev,
                                          dataTypes: newDataTypes,
                                        }));
                                      }}
                                      className="mr-2 text-eco-green focus:ring-eco-green"
                                    />
                                    <span className="text-sm text-gray-300">
                                      {option.label}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>

                            {/* Frecuencia de sincronización */}
                            <div className="mb-4">
                              <label className="text-sm font-medium text-white mb-2 block">
                                Frecuencia de sincronización:
                              </label>
                              <select
                                value={currentConfig.syncFrequency}
                                onChange={(e) =>
                                  setCurrentConfig((prev) => ({
                                    ...prev,
                                    syncFrequency: e.target.value,
                                  }))
                                }
                                className="w-full p-2 bg-cosmo-800 border border-cosmo-600 rounded text-white text-sm focus:ring-eco-green focus:border-eco-green"
                              >
                                <option value="daily">Diario</option>
                                <option value="12hours">Cada 12 horas</option>
                                <option value="6hours">Cada 6 horas</option>
                                <option value="hourly">Cada hora</option>
                              </select>
                            </div>

                            {/* Período de importación */}
                            <div className="mb-4">
                              <label className="text-sm font-medium text-white mb-2 block">
                                Período de datos:
                              </label>
                              <select
                                value={currentConfig.importPeriod}
                                onChange={(e) =>
                                  setCurrentConfig((prev) => ({
                                    ...prev,
                                    importPeriod: e.target.value,
                                  }))
                                }
                                className="w-full p-2 bg-cosmo-800 border border-cosmo-600 rounded text-white text-sm focus:ring-eco-green focus:border-eco-green"
                              >
                                <option value="1month">Último mes</option>
                                <option value="3months">Últimos 3 meses</option>
                                <option value="6months">Últimos 6 meses</option>
                                <option value="1year">Último año</option>
                              </select>
                            </div>

                            <button
                              onClick={handleSavePreferences}
                              disabled={isSaving}
                              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-eco-green hover:bg-lime-950 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green disabled:opacity-50"
                            >
                              {isSaving
                                ? "Guardando..."
                                : "Guardar Configuración"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>

                <li className="relative">
                  <div className="relative flex items-start group">
                    <span className="h-9 flex items-center">
                      <span
                        className={`relative z-10 w-8 h-8 flex items-center justify-center ${
                          syncStatus.lastSyncTime
                            ? "bg-eco-green"
                            : "bg-white dark:bg-cosmo-700 border-2 border-gray-300 dark:border-gray-600"
                        } rounded-full`}
                      >
                        {syncStatus.lastSyncTime ? (
                          <svg
                            className="w-5 h-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <span className="h-2.5 w-2.5 bg-transparent rounded-full"></span>
                        )}
                      </span>
                    </span>
                    <div className="ml-4 min-w-0">
                      <h4 className="text-lg font-medium text-white">
                        Complete Setup
                      </h4>
                      <p className="mt-1 text-sm text-gray-400">
                        Once connection is authorized and preferences are
                        configured, you can start importing data.
                      </p>
                      <div className="mt-4 bg-cosmo-700 p-4 rounded-md">
                        <h5 className="text-sm font-medium text-gray-300 mb-2">
                          What happens next:
                        </h5>
                        <ul className="text-sm text-gray-400 list-disc pl-5 space-y-1">
                          <li>
                            We&apos;ll import your data according to the
                            selected configuration
                          </li>
                          <li>
                            We&apos;ll automatically classify expenses according
                            to our knowledge base
                          </li>
                          <li>
                            We&apos;ll calculate sustainability metrics for each
                            transaction
                          </li>
                          <li>
                            You can review and adjust the classification in the
                            expenses section
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Estado de la conexión */}
        <div className="bg-cosmo-800 shadow overflow-hidden sm:rounded-lg mb-8 border border-cosmo-700">
          <div className="px-4 py-5 sm:px-6 border-b border-cosmo-700">
            <h3 className="text-lg leading-6 font-medium text-white">
              {t("integrations.quickbooks.page.connection_status.title")}
            </h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center">
              {isConnected ? (
                <>
                  <svg
                    className="h-8 w-8 text-green-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="ml-3 text-sm font-medium text-white">
                    {t(
                      "integrations.quickbooks.page.connection_status.connected"
                    )}
                    {companyId && ` (Company ID: ${companyId})`}
                  </span>
                </>
              ) : (
                <>
                  <svg
                    className="h-8 w-8 text-gray-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 5.636a9 9 0 010 12.728m-3.536-3.536a5 5 0 010-7.07m-1.607 1.607a2 2 0 010 2.828"
                    />
                  </svg>
                  <span className="ml-3 text-sm font-medium text-white">
                    {t(
                      "integrations.quickbooks.page.connection_status.not_connected"
                    )}
                  </span>
                </>
              )}
            </div>

            {syncStatus.lastSyncTime && (
              <div className="mt-4 text-sm text-gray-400">
                {t("integrations.quickbooks.page.connection_status.last_sync")}{" "}
                {new Date(syncStatus.lastSyncTime).toLocaleString()}
              </div>
            )}

            {savedConfig?.nextSyncTime && (
              <div className="mt-2 text-sm text-gray-400">
                {t("integrations.quickbooks.page.connection_status.next_sync")}{" "}
                {new Date(savedConfig.nextSyncTime).toLocaleString()}
              </div>
            )}
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex justify-end space-x-3">
          <Link
            href="/integrations"
            className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-cosmo-800 hover:bg-cosmo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green"
          >
            {t("integrations.quickbooks.page.actions.cancel")}
          </Link>

          {/* Botón de sincronización */}
          <button
            onClick={handleSync}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-eco-green hover:bg-eco-green-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green disabled:opacity-50"
            disabled={!isConnected || isLoadingSync || syncStatus.isRunning}
          >
            {isLoadingSync || syncStatus.isRunning ? (
              <>
                <div className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-black"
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
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">
                      Sincronizando datos...
                    </span>
                    <span className="text-xs opacity-75">
                      Obteniendo gastos de QuickBooks
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <svg
                  className="mr-2 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Sincronizar Datos
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
