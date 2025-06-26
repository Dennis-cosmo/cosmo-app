import { useState, useCallback } from "react";
import { CSVExpense, CSVUploadState, CSVColumnMapping } from "../lib/csv/types";
import { CSVParser } from "../lib/csv/parser";

export function useCSVUpload() {
  const [state, setState] = useState<CSVUploadState>({
    isUploading: false,
    isProcessing: false,
    error: null,
    data: null,
    fileName: null,
    totalRows: 0,
    processedRows: 0,
  });

  const uploadCSV = useCallback(
    async (file: File, mapping?: CSVColumnMapping) => {
      setState((prev) => ({
        ...prev,
        isUploading: true,
        error: null,
        data: null,
      }));

      try {
        // Parsear el CSV
        setState((prev) => ({ ...prev, isProcessing: true }));

        const expenses = await CSVParser.parseCSV(file, mapping);

        setState((prev) => ({
          ...prev,
          isUploading: false,
          isProcessing: false,
          data: expenses,
          fileName: file.name,
          totalRows: expenses.length,
          processedRows: expenses.length,
          error: null,
        }));

        // Guardar en sessionStorage para persistencia
        sessionStorage.setItem("csvExpenses", JSON.stringify(expenses));
        sessionStorage.setItem("csvFileName", file.name);
        sessionStorage.setItem("csvUploadTime", new Date().toISOString());

        return expenses;
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isUploading: false,
          isProcessing: false,
          error: error instanceof Error ? error.message : "Error desconocido",
        }));
        throw error;
      }
    },
    []
  );

  const clearData = useCallback(() => {
    setState({
      isUploading: false,
      isProcessing: false,
      error: null,
      data: null,
      fileName: null,
      totalRows: 0,
      processedRows: 0,
    });

    sessionStorage.removeItem("csvExpenses");
    sessionStorage.removeItem("csvFileName");
    sessionStorage.removeItem("csvUploadTime");
  }, []);

  const loadFromStorage = useCallback(() => {
    const storedData = sessionStorage.getItem("csvExpenses");
    const fileName = sessionStorage.getItem("csvFileName");

    if (storedData && fileName) {
      try {
        const expenses = JSON.parse(storedData);
        setState((prev) => ({
          ...prev,
          data: expenses,
          fileName,
          totalRows: expenses.length,
          processedRows: expenses.length,
        }));
        return expenses;
      } catch (error) {
        console.error("Error al cargar datos del storage:", error);
        clearData();
      }
    }
    return null;
  }, [clearData]);

  return {
    ...state,
    uploadCSV,
    clearData,
    loadFromStorage,
  };
}
