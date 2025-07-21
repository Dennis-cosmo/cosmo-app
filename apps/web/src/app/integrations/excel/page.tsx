import Link from "next/link";
import { useTranslation } from "../../../hooks/useTranslation";

// Force dynamic rendering to avoid SSG issues
export const dynamic = 'force-dynamic';

export default function ExcelIntegrationPage() {
  const { t } = useTranslation();

  return (
    <main className="py-6 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-deep-space min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/integrations"
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-4"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            {t("integrations.excel.back_to_integrations")}
          </Link>
          <div className="flex items-center">
            <span className="text-4xl mr-4">📝</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {t("integrations.excel.title")}
              </h1>
              <p className="text-gray-500 dark:text-gray-400">
                {t("integrations.excel.subtitle")}
              </p>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-8">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg
                className="h-5 w-5 text-green-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800 dark:text-green-300">
                {t("integrations.excel.status.title")}
              </h3>
              <div className="mt-2 text-sm text-green-700 dark:text-green-200">
                <p>{t("integrations.excel.status.description")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* File Upload */}
        <div className="bg-white dark:bg-cosmo-800 shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              {t("integrations.excel.upload.title")}
            </h3>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-cosmo-600 border-dashed rounded-md hover:border-eco-green transition-colors">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-600 dark:text-gray-300">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer bg-white dark:bg-cosmo-800 rounded-md font-medium text-eco-green hover:text-eco-green/80 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-eco-green"
                  >
                    <span>{t("integrations.excel.upload.upload_file")}</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      accept=".xlsx,.xls,.csv"
                    />
                  </label>
                  <p className="pl-1">
                    {t("integrations.excel.upload.or_drag_drop")}
                  </p>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t("integrations.excel.upload.file_types")}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <button
                type="button"
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-black bg-eco-green hover:bg-eco-green/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                {t("integrations.excel.upload.process_file")}
              </button>
            </div>
          </div>
        </div>

        {/* Format Requirements */}
        <div className="bg-white dark:bg-cosmo-800 shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              {t("integrations.excel.format.title")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  {t("integrations.excel.format.required_columns")}
                </h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>
                    • <strong>Date</strong> -{" "}
                    {t("integrations.excel.format.columns.date")}
                  </li>
                  <li>
                    • <strong>Description</strong> -{" "}
                    {t("integrations.excel.format.columns.description")}
                  </li>
                  <li>
                    • <strong>Amount</strong> -{" "}
                    {t("integrations.excel.format.columns.amount")}
                  </li>
                  <li>
                    • <strong>Currency</strong> -{" "}
                    {t("integrations.excel.format.columns.currency")}
                  </li>
                  <li>
                    • <strong>Category</strong> -{" "}
                    {t("integrations.excel.format.columns.category")}
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  {t("integrations.excel.format.optional_columns")}
                </h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>
                    • <strong>Vendor</strong> -{" "}
                    {t("integrations.excel.format.columns.vendor")}
                  </li>
                  <li>
                    • <strong>Location</strong> -{" "}
                    {t("integrations.excel.format.columns.location")}
                  </li>
                  <li>
                    • <strong>Project</strong> -{" "}
                    {t("integrations.excel.format.columns.project")}
                  </li>
                  <li>
                    • <strong>Tax</strong> -{" "}
                    {t("integrations.excel.format.columns.tax")}
                  </li>
                  <li>
                    • <strong>Notes</strong> -{" "}
                    {t("integrations.excel.format.columns.notes")}
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-4">
              <Link
                href="/templates/expenses-template.xlsx"
                className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-cosmo-600 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 dark:text-white bg-white dark:bg-cosmo-700 hover:bg-gray-50 dark:hover:bg-cosmo-600"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {t("integrations.excel.format.download_template")}
              </Link>
            </div>
          </div>
        </div>

        {/* Processing Steps */}
        <div className="bg-white dark:bg-cosmo-800 shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              {t("integrations.excel.process.title")}
            </h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-6 h-6 bg-primary-green rounded-full">
                    <span className="text-xs font-medium text-black">1</span>
                  </div>
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {t("integrations.excel.process.steps.validation.title")}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t(
                      "integrations.excel.process.steps.validation.description"
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-6 h-6 bg-primary-green rounded-full">
                    <span className="text-xs font-medium text-black">2</span>
                  </div>
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {t("integrations.excel.process.steps.classification.title")}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t(
                      "integrations.excel.process.steps.classification.description"
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-6 h-6 bg-primary-green rounded-full">
                    <span className="text-xs font-medium text-black">3</span>
                  </div>
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                    {t("integrations.excel.process.steps.reports.title")}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {t("integrations.excel.process.steps.reports.description")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Link
            href="/integrations"
            className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-cosmo-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-white bg-white dark:bg-cosmo-800 hover:bg-gray-50 dark:hover:bg-cosmo-700"
          >
            {t("integrations.excel.actions.cancel")}
          </Link>
          <Link
            href="/expenses"
            className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-black bg-eco-green hover:bg-eco-green/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-eco-green"
          >
            <svg
              className="w-4 h-4 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            {t("integrations.excel.actions.view_imported_data")}
          </Link>
        </div>
      </div>
    </main>
  );
}
