"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "../../hooks/useTranslation";
import { QuickBooksExpense } from "../../lib/quickbooks/types";
import { CSVExpense } from "../../lib/csv/types";
import { useSustainabilityAnalysisByActivities } from "../../hooks/useSustainabilityAnalysisByActivities";
import { ActivitiesAnalysisResults } from "../../components/sustainability/ActivitiesAnalysisResults";
import { SavedAnalysesList } from "../../components/sustainability/SavedAnalysesList";
import { BatchProgressBar } from "../../components/ui/BatchProgressBar";
import { useUserProfile } from "../../hooks/useUserProfile";
import CachedExpensesList from "../../components/expenses/CachedExpensesList";
import CSVUploadButton from "../../components/expenses/CSVUploadButton";
import QuickBooksSyncStatus from "../../components/expenses/QuickBooksSyncStatus";
import { useToast, ToastContainer } from "../../components/ui/Toast";
import { BarChart3, Leaf, RotateCcw, Sparkles } from "lucide-react";

// Tipo unificado para gastos
type UnifiedExpense = QuickBooksExpense | CSVExpense;

export default function ExpensesPage() {
  const { data: session, status } = useSession();
  const { t } = useTranslation();

  const [expenses, setExpenses] = useState<UnifiedExpense[]>([]);
  const [dataSource, setDataSource] = useState<"quickbooks" | "csv" | null>(
    null
  );
  const [syncStatus, setSyncStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Hook para perfil de usuario (actividades económicas)
  const { profile, loading: profileLoading } = useUserProfile();

  // Hook para análisis de sostenibilidad por actividades
  const {
    isAnalyzing,
    analysisResult,
    error: analysisError,
    isSaving,
    savedAnalyses,
    isLoadingSaved,
    batchProgress,
    jobInfo,
    isNewAnalysis, // Nuevo estado para distinguir análisis nuevos vs cargados
    analyzeByActivities,
    saveAnalysis,
    loadSavedAnalyses,
    resetNewAnalysisFlag, // Función para resetear el flag
  } = useSustainabilityAnalysisByActivities();

  // Hook para toasts
  const { toasts, removeToast, addToast } = useToast();

  // Ref para rastrear si ya se mostró el toast para este análisis
  const toastShownRef = useRef<string | null>(null);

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

  // Verificar autenticación y redirección temprana
  // Hooks deben ir antes de cualquier return
  useEffect(() => {
    if (status !== "loading" && !session) {
      redirect("/auth/login");
    }
  }, [status, session]);

  // Mostrar toast cuando el análisis se complete exitosamente (solo para análisis nuevos)
  useEffect(() => {
    if (
      session &&
      analysisResult &&
      !isAnalyzing &&
      !analysisError &&
      isNewAnalysis
    ) {
      // Crear un ID único para este análisis basado en el resultado
      const analysisId = `${analysisResult.summary.totalExpensesAnalyzed}-${analysisResult.summary.overallSustainablePercentage}-${Date.now()}`;

      // Solo mostrar toast si no se ha mostrado ya para este análisis
      if (toastShownRef.current !== analysisId) {
        addToast(
          "success",
          `${t("expenses.page.toasts.analysis_complete")} ✨ ${t("expenses.page.toasts.sustainability_score")}: ${analysisResult.summary.overallSustainablePercentage.toFixed(1)}%. ${t("expenses.page.toasts.check_results")}`
        );

        // Marcar este análisis como mostrado
        toastShownRef.current = analysisId;

        // Resetear el flag para análisis futuros
        resetNewAnalysisFlag();
      }
    }
  }, [
    session,
    analysisResult,
    isAnalyzing,
    analysisError,
    isNewAnalysis,
    addToast,
    resetNewAnalysisFlag,
  ]);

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
      // Aquí deberías llamar a la función que obtiene los gastos de QuickBooks
      // Por ahora, simulamos la carga
      const response = await fetch("/api/expenses/quickbooks", {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      if (response.ok) {
        const qbData = await response.json();
        handleQuickBooksDataLoaded(qbData);
      } else {
        console.error("Error al cargar datos de QuickBooks");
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

  // Función para manejar nuevo análisis por actividades
  const handleNewAnalysisByActivities = async () => {
    if (!expenses.length) {
      console.error("❌ No hay gastos para analizar");
      addToast(
        "error",
        t("expenses.page.toasts.no_data")
      );
      return;
    }

    if (!profile?.euTaxonomyActivities?.length) {
      console.error("❌ No hay actividades económicas configuradas");
      addToast(
        "error",
        t("expenses.page.toasts.no_activities")
      );
      return;
    }

    console.log("🚀 Iniciando análisis por actividades...", {
      expensesCount: expenses.length,
      activitiesCount: profile.euTaxonomyActivities.length,
      expensesSample: expenses.slice(0, 3),
      activities: profile.euTaxonomyActivities.map((a) => a.name),
      totalAmount: expenses.reduce((sum, exp) => sum + exp.amount, 0),
    });

    // Mostrar toast de inicio de análisis
    addToast(
      "info",
      `${t("expenses.page.toasts.analysis_started")}: ${t("expenses.page.toasts.analyzing_expenses")}`
    );

    const userContext = {
      organizationName: profile.organizationName || "Mi Empresa",
      euTaxonomyActivities: profile.euTaxonomyActivities,
    };

    try {
      // Limpiar la ref al iniciar un nuevo análisis
      toastShownRef.current = null;

      await analyzeByActivities(expenses, userContext);

      // Toast de éxito se mostrará automáticamente cuando analysisResult se actualice
    } catch (error: any) {
      addToast(
        "error",
        `${t("expenses.page.toasts.analysis_error")}: ${error.message || t("expenses.page.toasts.could_not_complete")}`
      );
    }
  };

  // Función para guardar análisis
  const handleSaveAnalysis = async () => {
    if (!analysisResult) {
      console.error("❌ No hay resultado de análisis para guardar");
      addToast("error", "No hay resultado de análisis para guardar");
      return;
    }

    try {
      const savedId = await saveAnalysis(analysisResult);

      if (savedId) {
        // Mostrar toast de éxito
        addToast(
          "success",
          `${t("expenses.page.toasts.analysis_saved")} ${t("expenses.page.toasts.sustainability_score")} de ${analysisResult.summary.overallSustainablePercentage.toFixed(1)}% ha sido guardado correctamente.`
        );

        // Solo cargar análisis guardados DESPUÉS de guardar exitosamente
        await loadSavedAnalyses(5); // Cargar solo los últimos 5

        // Mostrar información adicional
        setTimeout(() => {
          addToast(
            "info",
            t("expenses.page.toasts.profile_updated")
          );
        }, 1500);
      } else {
        addToast(
          "error",
          t("expenses.page.toasts.save_error")
        );
      }
    } catch (error: any) {
      console.error("Error saving analysis:", error);
      addToast(
        "error",
        `${t("expenses.page.toasts.analysis_error")}: ${error.message || t("expenses.page.toasts.save_error")}`
      );
    }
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
    { label: t("expenses.page.stats.categories"), value: categoriesCount.toString() },
    { label: t("expenses.page.stats.items"), value: expenses.length.toString() },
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
            <h1 className="text-2xl font-bold text-white">{t("expenses.page.title")}</h1>
            <p className="mt-1 text-sm text-gray-400">
              {t("expenses.page.subtitle")}
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            {expenses.length > 0 && profile?.euTaxonomyActivities?.length && (
              <button
                onClick={handleNewAnalysisByActivities}
                disabled={isAnalyzing || profileLoading}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-black bg-primary-green hover:bg-primary-green-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green disabled:opacity-50 transition-all duration-200 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow"
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2"></div>
                    {t("expenses.page.analyzing")}
                  </>
                ) : (
                  <>
                    <svg
                      className="-ml-1 mr-2 h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {t("expenses.page.analyze_by_activities")}
                  </>
                )}
              </button>
            )}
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

          {dataSource === "quickbooks" && (
            <button
              onClick={loadQuickBooksData}
              disabled={isLoading}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-black bg-primary-green hover:bg-primary-green-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green disabled:opacity-50 transition-all duration-200 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow"
            >
              {isLoading ? (
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4"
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
              ) : (
                <svg
                  className="-ml-1 mr-2 h-4 w-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
              {isLoading ? t("expenses.page.loading") : t("expenses.page.reload_quickbooks")}
            </button>
          )}

          {dataSource && (
            <button
              onClick={clearData}
              className="px-4 py-2 border border-error-red/30 text-error-red hover:bg-error-red/10 rounded-md transition-colors duration-200 backdrop-blur-sm"
            >
              {t("expenses.page.clear_data")}
            </button>
          )}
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

        {/* Barra de Progreso para Procesamiento por Lotes */}
        {isAnalyzing && (
          <div className="mb-8">
            <BatchProgressBar
              batchProgress={batchProgress}
              jobInfo={jobInfo}
              className="border-border-subtle bg-gray-950"
            />
          </div>
        )}

        {/* Análisis de Sostenibilidad por Actividades */}
        {analysisError && (
          <div className="mb-8 bg-error-red/10 border border-error-red/30 rounded-lg p-4 backdrop-blur-sm">
            <h3 className="text-lg font-medium text-error-red mb-2">
              {t("expenses.page.analysis_error")}
            </h3>
            <p className="text-error-red-light">{analysisError}</p>
            <button
              onClick={handleNewAnalysisByActivities}
              className="mt-3 px-4 py-2 bg-error-red/20 text-error-red rounded-md hover:bg-error-red/30 text-sm transition-colors duration-200 backdrop-blur-sm"
            >
              {t("expenses.page.retry")}
            </button>
          </div>
        )}

        {analysisResult && (
          <div className="mb-8">
            <ActivitiesAnalysisResults
              analysisResult={analysisResult}
              onSaveAnalysis={handleSaveAnalysis}
              isSaving={isSaving}
            />
          </div>
        )}

        {/* Lista de Análisis Guardados - Solo se muestra después de hacer análisis */}
        {analysisResult && savedAnalyses.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-4">
              {t("expenses.page.saved_analyses")}
            </h2>
            <SavedAnalysesList
              analyses={savedAnalyses}
              isLoading={isLoadingSaved}
              onRefresh={loadSavedAnalyses}
            />
          </div>
        )}

        {/* Información de estado cuando no hay actividades configuradas */}
        {expenses.length > 0 &&
          !profile?.euTaxonomyActivities?.length &&
          !profileLoading && (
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
