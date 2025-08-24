"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "../../hooks/useTranslation";
import { extractSustainabilityScores, getBestAvailableScore, formatSustainabilityScore } from "../../lib/sustainability-helpers";
import { QuickBooksExpense } from "../../lib/quickbooks/types";
import { CSVExpense } from "../../lib/csv/types";
import { PersistentAnalysisCard } from "../../components/sustainability/PersistentAnalysisCard";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useOrganizationTaxonomies } from "../../hooks/useOrganizationTaxonomies";
import CachedExpensesList from "../../components/expenses/CachedExpensesList";
import CSVUploadButton from "../../components/expenses/CSVUploadButton";
import QuickBooksSyncStatus from "../../components/expenses/QuickBooksSyncStatus";
import AnalysisAccessRequest from "../../components/analysis/AnalysisAccessRequest";
import AnalysisRequestStatus from "../../components/analysis/AnalysisRequestStatus";
import { useAnalysisRequests } from "../../hooks/use-analysis-requests";
import { useToast, ToastContainer } from "../../components/ui/Toast";
// Iconos importados en componentes específicos según necesidad

// Tipo unificado para gastos
type UnifiedExpense = QuickBooksExpense | CSVExpense;

// Componente interno que usa useSearchParams
function ExpensesPageContent() {
  const { data: session, status } = useSession();
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const { showSuccess } = useToast();

  const [expenses, setExpenses] = useState<UnifiedExpense[]>([]);
  const [dataSource, setDataSource] = useState<"quickbooks" | "csv" | null>(
    null
  );
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAnalysisAccess, setHasAnalysisAccess] = useState<boolean | null>(null);

  // Hook para perfil de usuario
  const { profile, loading: profileLoading } = useUserProfile();

  // Hook para taxonomías de organización (nueva fuente de actividades económicas)
  const {
    getAllActivities,
    hasTaxonomies,
    loading: taxonomiesLoading,
  } = useOrganizationTaxonomies();

  // Hook para estado de solicitudes de análisis
  const { hasPendingRequest } = useAnalysisRequests();

  // Estado local para análisis (ahora manejado por PersistentAnalysisCard)
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Hook para toasts
  const { toasts, removeToast, addToast } = useToast();

  // Verificar acceso al análisis
  const checkAnalysisAccess = useCallback(async () => {
    if (!session?.accessToken) {
      setHasAnalysisAccess(false);
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/analysis-requests/status`,
        {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setHasAnalysisAccess(data.hasAccess);
      } else {
        setHasAnalysisAccess(false);
      }
    } catch (error) {
      console.error("Error checking analysis access:", error);
      setHasAnalysisAccess(false);
    }
  }, [session?.accessToken]);

  // Cargar datos desde sessionStorage al iniciar
  useEffect(() => {
    const loadStoredData = () => {
      const storedExpenses = sessionStorage.getItem("currentExpenses");
      const storedDataSource = sessionStorage.getItem("currentDataSource");
      const storedSyncStatus = sessionStorage.getItem("quickBooksSyncStatus");

      if (storedExpenses && storedDataSource) {
        try {
          const parsedExpenses = JSON.parse(storedExpenses);
          setExpenses(parsedExpenses);
          setDataSource(storedDataSource as "quickbooks" | "csv");
        } catch (error) {
          console.error("Error al cargar datos del storage:", error);
        }
      }

      if (storedSyncStatus) {
        try {
          const parsedSyncStatus = JSON.parse(storedSyncStatus);
          setSyncStatus(parsedSyncStatus);
        } catch (error) {
          console.error("Error al cargar estado de sincronización:", error);
        }
      }
    };

    loadStoredData();
  }, [session]);

  // Verificar acceso al análisis cuando se carga la sesión
  useEffect(() => {
    if (session?.accessToken) {
      checkAnalysisAccess();
    }
  }, [session?.accessToken, checkAnalysisAccess]);

  // Verificar autenticación y redirección temprana
  // Hooks deben ir antes de cualquier return
  useEffect(() => {
    if (status !== "loading" && !session) {
      redirect("/auth/login");
    }
  }, [status, session]);

  // Manejar resultado de análisis completado
  const handleAnalysisComplete = useCallback(
    (result: any) => {
      // Manejar diferentes tipos de resultados
      if (result?.type === "confirmation") {
        // Mensaje de confirmación de inicio
        addToast("info", result.message);
        return;
      }

      if (result?.type === "job_started") {
        // Mensaje de job iniciado con éxito
        addToast("success", result.message);
        return;
      }

      if (result?.type === "recovery") {
        // Análisis recuperado - no mostrar toast para evitar spam
        setAnalysisResult(result);
        setAnalysisError(null);
        return;
      }

      if (result?.type === "completed") {
        // Análisis recién completado - mostrar notificación especial
        setAnalysisResult(result);
        setAnalysisError(null);

        const scores = extractSustainabilityScores(result);
        const score = getBestAvailableScore(scores);
        if (score !== null && score !== undefined) {
          addToast(
            "success",
            `🎉 ${t("expenses.page.toasts.analysis_complete")} ✨ ${t("expenses.page.toasts.sustainability_score")}: ${score.toFixed(1)}%. ${t("expenses.page.toasts.check_results")}`
          );
        }
        return;
      }

      // Resultado normal de análisis completado (nuevo análisis)
      setAnalysisResult(result);
      setAnalysisError(null);

      const scores = extractSustainabilityScores(result);
      const score = getBestAvailableScore(scores);
      if (score !== null && score !== undefined) {
        addToast(
          "success",
          `${t("expenses.page.toasts.analysis_complete")} ✨ ${t("expenses.page.toasts.sustainability_score")}: ${score.toFixed(1)}%. ${t("expenses.page.toasts.check_results")}`
        );
      }
    },
    [addToast, t]
  );

  // Manejar errores de análisis
  const handleAnalysisError = useCallback(
    (error: string) => {
      setAnalysisError(error);
      addToast(
        "error",
        `${t("expenses.page.toasts.analysis_error")}: ${error}`
      );
    },
    [addToast, t]
  );

  // Manejar redirección desde QuickBooks sincronización
  useEffect(() => {
    const source = searchParams.get("source");
    if (source === "quickbooks" && session?.accessToken) {
      showSuccess(
        "Sincronización Completada",
        "Los datos de QuickBooks han sido importados exitosamente. Cargando datos...",
        3000
      );

      // Auto-cargar los datos de QuickBooks
      setTimeout(() => {
        loadQuickBooksData();
      }, 1000); // Delay pequeño para que el usuario vea el mensaje

      // Limpiar el parámetro de la URL sin recargar la página
      window.history.replaceState({}, "", "/expenses");
    }
  }, [searchParams, showSuccess, session?.accessToken]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-green"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  // Función para cargar gastos de QuickBooks
  const loadQuickBooksData = async () => {
    setIsLoading(true);
    try {
      // Llamar al endpoint real de sincronización de QuickBooks
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/integrations/quickbooks/sync`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session?.accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const qbResponse = await response.json();

        // La respuesta viene en formato {success: true, data: [...]}
        const qbData = qbResponse.data || [];
        console.log("📦 QuickBooks data received:", qbData);

        if (Array.isArray(qbData)) {
          if (qbData.length === 0) {
            showSuccess(
              "Sin Datos QuickBooks",
              "No se encontraron transacciones en QuickBooks. Se mostrarán datos de ejemplo para demostración.",
              5000
            );
          }
          handleQuickBooksDataLoaded(qbData);
        } else {
          console.error("❌ QuickBooks data is not an array:", qbData);
          showSuccess(
            "Error",
            "Los datos recibidos no tienen el formato correcto",
            3000
          );
        }
      } else {
        const errorText = await response.text();
        console.error("❌ Error al cargar datos de QuickBooks:", errorText);
        showSuccess(
          "Error",
          "No se pudieron cargar los datos de QuickBooks",
          3000
        );
      }
    } catch (error) {
      console.error("Error al cargar datos de QuickBooks:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCSVDataLoaded = (csvData: CSVExpense[]) => {
    console.log("🔍 CSV data loaded:", {
      totalRecords: csvData.length,
      sampleRecord: csvData[0],
      totalAmount: csvData.reduce((sum, expense) => sum + expense.amount, 0),
    });

    // Normalizar los datos CSV para que sean compatibles
    const normalizedData = csvData.map((expense, index) => ({
      ...expense,
      id: expense.id || `csv-${index}`,
      sourceSystem: "csv" as const,
      sourceId: expense.id || `csv-${index}`,
    }));

    console.log("✅ Normalized expenses:", {
      count: normalizedData.length,
      sampleNormalized: normalizedData[0],
    });

    setExpenses(normalizedData);
    setDataSource("csv");

    // Guardar en sessionStorage para persistencia
    sessionStorage.setItem("currentExpenses", JSON.stringify(normalizedData));
    sessionStorage.setItem("currentDataSource", "csv");

    // Mostrar toast de éxito
    const totalAmount = normalizedData.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );
    addToast(
      "success",
      `${t("expenses.page.toasts.csv_loaded")}: ${normalizedData.length} ${t("expenses.page.toasts.expenses_ready")} por un total de €${totalAmount.toFixed(2)}`
    );
  };

  // NO CARGAR ANÁLISIS AUTOMÁTICAMENTE - Solo cuando el usuario lo solicite
  // Los análisis se cargan solo después de hacer un nuevo análisis o al hacer click en "Ver Guardados"

  const handleQuickBooksDataLoaded = (qbData: QuickBooksExpense[]) => {
    setExpenses(qbData);
    setDataSource("quickbooks");

    // Guardar en sessionStorage para persistencia
    sessionStorage.setItem("currentExpenses", JSON.stringify(qbData));
    sessionStorage.setItem("currentDataSource", "quickbooks");
  };

  const clearData = () => {
    setExpenses([]);
    setDataSource(null);
    sessionStorage.removeItem("currentExpenses");
    sessionStorage.removeItem("currentDataSource");

    addToast(
      "info",
      `${t("expenses.page.toasts.data_cleared")} 🧹: ${t("expenses.page.toasts.all_expenses_removed")}`
    );
  };

  // Calcular estadísticas básicas
  const totalAmount = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const categoriesSet = new Set(
    expenses.map((expense) => expense.category).filter(Boolean)
  );
  const categoriesCount = categoriesSet.size;

  // Estadísticas de gastos
  const expenseStats = [
    {
      label: t("expenses.page.stats.total"),
      value: `${expenses[0]?.currency || "EUR"} ${totalAmount.toFixed(2)}`,
    },
    {
      label: t("expenses.page.stats.categories"),
      value: categoriesCount.toString(),
    },
    {
      label: t("expenses.page.stats.items"),
      value: expenses.length.toString(),
    },
    {
      label: t("expenses.page.stats.source"),
      value:
        dataSource === "quickbooks"
          ? "QuickBooks"
          : dataSource === "csv"
            ? "CSV"
            : t("expenses.page.stats.none"),
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Encabezado de la página */}
        <div className="mb-8 sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {t("expenses.page.title")}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              {t("expenses.page.subtitle")}
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <Link
              href="/integrations/quickbooks"
              className="inline-flex items-center px-4 py-2 border border-border-subtle shadow-sm text-sm font-medium rounded-md text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green focus:ring-offset-black transition-all duration-200 backdrop-blur-sm"
            >
              <svg
                className="-ml-1 mr-2 h-5 w-5 text-gray-400"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
              {t("expenses.page.sync_quickbooks")}
            </Link>
          </div>
        </div>

        {/* Data Source Status */}
        {dataSource && (
          <div className="mb-6">
            {dataSource === "csv" ? (
              <div className="bg-primary-green-glow border border-primary-green/30 rounded-lg p-4 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 text-primary-green mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-primary-green font-medium">
                      {t("expenses.page.showing_csv_data")} ({expenses.length}{" "}
                      {t("expenses.page.expenses_count")})
                    </span>
                  </div>
                  <button
                    onClick={clearData}
                    className="text-error-red hover:text-error-red-light text-sm transition-colors duration-200"
                  >
                    {t("expenses.page.clear")}
                  </button>
                </div>
              </div>
            ) : (
              <QuickBooksSyncStatus syncStatus={syncStatus} />
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mb-8 flex flex-wrap gap-4">
          <CSVUploadButton onDataLoaded={handleCSVDataLoaded} />

          {dataSource && (
            <button
              onClick={clearData}
              className="px-4 py-2 border border-error-red/30 text-error-red hover:bg-error-red/10 rounded-md transition-colors duration-200 backdrop-blur-sm"
            >
              {t("expenses.page.clear_data")}
            </button>
          )}
        </div>

        {/* Estado de Solicitudes de Análisis */}
        <div className="mb-8">
          <AnalysisRequestStatus />
        </div>

        {/* Estadísticas */}
        {expenses.length > 0 && (
          <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            {expenseStats.map((stat, index) => (
              <div
                key={index}
                className="bg-gray-950 p-4 rounded-lg border border-border-subtle backdrop-blur-sm hover:border-primary-green/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary-green-glow"
              >
                <h3 className="text-sm font-medium text-gray-400">
                  {stat.label}
                </h3>
                <p className="text-2xl font-bold text-primary-green mt-1">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Análisis de Sostenibilidad - Control de Acceso */}
        {expenses.length > 0 && (
          <div className="mb-8">
            {hasAnalysisAccess === true ? (
              <PersistentAnalysisCard
                expenses={expenses}
                userContext={{
                  organizationName: profile?.organizationName || "Mi Empresa",
                }}
                onAnalysisComplete={handleAnalysisComplete}
                onError={handleAnalysisError}
                className=""
              />
            ) : hasAnalysisAccess === false && !hasPendingRequest ? (
              <AnalysisAccessRequest 
                onRequestSent={checkAnalysisAccess}
                className=""
              />
            ) : (
              <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-green mr-3"></div>
                  <span className="text-gray-300">Verificando acceso al análisis...</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mostrar resultado del análisis si existe */}
        {analysisResult && (
          <div className="mb-8 bg-green-950 border border-green-800 rounded-lg p-6">
            <h3 className="text-lg font-medium text-green-200 mb-4">
              ✅ Resultado del Análisis de Sostenibilidad
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-green-900/50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-green-300 mb-2">
                  Puntuación General
                </h4>
                <p className="text-2xl font-bold text-green-100">
                  {formatSustainabilityScore(analysisResult.summary?.overallSustainablePercentage || null) ||
                    formatSustainabilityScore(analysisResult.summary?.overallSustainabilityScore || null) ||
                    "N/A"}
                </p>
              </div>
              <div className="bg-green-900/50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-green-300 mb-2">
                  Gastos Analizados
                </h4>
                <p className="text-2xl font-bold text-green-100">
                  {analysisResult.summary?.totalExpensesAnalyzed ||
                    analysisResult.classifiedExpenses?.length ||
                    0}
                </p>
              </div>
              <div className="bg-green-900/50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-green-300 mb-2">
                  Gastos Sostenibles
                </h4>
                <p className="text-2xl font-bold text-green-100">
                  {(() => {
                    // Para análisis por actividades, sumar de todas las actividades
                    if (
                      analysisResult.activitiesResults &&
                      Array.isArray(analysisResult.activitiesResults)
                    ) {
                      return analysisResult.activitiesResults.reduce(
                        (total: number, activity: any) =>
                          total +
                          (activity.sustainableExpenses?.length ||
                            activity.sustainableExpensesCount ||
                            0),
                        0
                      );
                    }
                    // Para análisis estándar
                    return (
                      analysisResult.summary?.sustainableExpensesCount ||
                      analysisResult.summary?.totalGreenExpenses ||
                      analysisResult.sustainableExpenses?.length ||
                      0
                    );
                  })()}
                </p>
              </div>
              <div className="bg-red-900/50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-red-300 mb-2">
                  Gastos No Sostenibles
                </h4>
                <p className="text-2xl font-bold text-red-100">
                  {(() => {
                    // Para análisis por actividades, sumar de todas las actividades
                    if (
                      analysisResult.activitiesResults &&
                      Array.isArray(analysisResult.activitiesResults)
                    ) {
                      return analysisResult.activitiesResults.reduce(
                        (total: number, activity: any) =>
                          total +
                          (activity.nonSustainableExpenses?.length ||
                            activity.nonSustainableExpensesCount ||
                            0),
                        0
                      );
                    }
                    // Para análisis estándar
                    return (
                      analysisResult.summary?.totalNonGreenExpenses ||
                      analysisResult.summary?.unassignedExpenses ||
                      (analysisResult.summary?.totalExpensesAnalyzed || 0) - (analysisResult.summary?.sustainableExpensesCount || 0) ||
                      0
                    );
                  })()}
                </p>
              </div>
            </div>

            {/* Mostrar actividades si existen */}
            {analysisResult.activitiesResults &&
              Array.isArray(analysisResult.activitiesResults) &&
              analysisResult.activitiesResults.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-lg font-medium text-green-200 mb-3">
                    Actividades Económicas Analizadas
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {analysisResult.activitiesResults.map(
                      (activity: any, index: number) => (
                        <div
                          key={index}
                          className="bg-green-900/30 p-4 rounded-lg border border-green-800/50"
                        >
                          <h5
                            className="font-medium text-green-100 mb-2 truncate"
                            title={activity.activityName}
                          >
                            {activity.activityName || `Actividad ${index + 1}`}
                          </h5>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-green-300">OPEX:</span>
                              <span className="text-green-100">
                                €{(activity.opex || 0).toFixed(0)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-green-300">CAPEX:</span>
                              <span className="text-green-100">
                                €{(activity.capex || 0).toFixed(0)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-green-300">
                                Total Gastos:
                              </span>
                              <span className="text-green-100">
                                {activity.totalExpenses ||
                                  (activity.sustainableExpensesCount || 0) + (activity.nonSustainableExpensesCount || 0) ||
                                  0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-green-300">
                                Sostenibles:
                              </span>
                              <span className="text-green-100">
                                {activity.sustainableExpenses?.length ||
                                  activity.sustainableExpensesCount ||
                                  0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-green-300">
                                No Sostenibles:
                              </span>
                              <span className="text-green-100">
                                {activity.nonSustainableExpenses?.length ||
                                  activity.nonSustainableExpensesCount ||
                                  0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-green-300">Score:</span>
                              <span className="text-green-100 font-medium">
                                {formatSustainabilityScore(analysisResult.summary?.overallSustainablePercentage || null) ||
                                  formatSustainabilityScore(analysisResult.summary?.overallSustainabilityScore || null) ||
                                  "N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {/* Mostrar error si existe */}
        {analysisError && (
          <div className="mb-8 bg-error-red/10 border border-error-red/30 rounded-lg p-4 backdrop-blur-sm">
            <h3 className="text-lg font-medium text-error-red mb-2">
              {t("expenses.page.analysis_error")}
            </h3>
            <p className="text-error-red-light">{analysisError}</p>
          </div>
        )}

        {/* Información de estado cuando no hay actividades configuradas */}
        {expenses.length > 0 &&
          !hasTaxonomies() &&
          !profileLoading &&
          !taxonomiesLoading && (
            <div className="mb-8 bg-warning-yellow/10 border border-warning-yellow/30 rounded-lg p-4 backdrop-blur-sm">
              <h3 className="text-lg font-medium text-warning-yellow mb-2">
                {t("expenses.page.configuration_required")}
              </h3>
              <p className="text-warning-yellow-light mb-3">
                {t("expenses.page.configure_activities_first")}
              </p>
              <Link
                href="/dashboard"
                className="inline-flex items-center px-4 py-2 bg-warning-yellow/20 text-warning-yellow rounded-md hover:bg-warning-yellow/30 text-sm transition-colors duration-200 backdrop-blur-sm"
              >
                {t("expenses.page.configure_activities")}
              </Link>
            </div>
          )}

        {/* Expenses List */}
        {expenses.length > 0 ? (
          <CachedExpensesList
            initialExpenses={expenses as QuickBooksExpense[]}
            isRealData={dataSource === "quickbooks"}
          />
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">
              {t("expenses.page.no_expenses_loaded")}
            </h3>
            <p className="text-gray-400 mb-6">
              {t("expenses.page.upload_csv_or_sync")}
            </p>
            <div className="flex justify-center gap-4">
              <CSVUploadButton onDataLoaded={handleCSVDataLoaded} />
              <button
                onClick={loadQuickBooksData}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-black bg-primary-green hover:bg-primary-green-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green transition-all duration-200 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow"
              >
                {t("expenses.page.load_from_quickbooks")}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ExpensesPageContent />
    </Suspense>
  );
}
