"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useCSVUpload } from "../../hooks/useCSVUpload";
import CSVPreview from "./CSVPreview";
import { CSVColumnMapping } from "../../lib/csv/types";
import { CheckCircle } from "lucide-react";

interface CSVUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataLoaded: (data: any[]) => void;
}

export default function CSVUploadModal({
  isOpen,
  onClose,
  onDataLoaded,
}: CSVUploadModalProps) {
  const [step, setStep] = useState<"upload" | "preview" | "mapping">("upload");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [columnMapping, setColumnMapping] = useState<CSVColumnMapping>({
    date: "date",
    description: "description",
    amount: "amount",
    currency: "currency",
    category: "category",
    vendor: "vendor",
    notes: "notes",
    paymentMethod: "paymentMethod",
  });

  const { uploadCSV, isUploading, isProcessing, error, data, fileName } =
    useCSVUpload();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedFile(file);
      setStep("preview");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
    },
    multiple: false,
  });

  const handleProcessFile = async () => {
    if (!uploadedFile) return;

    try {
      const expenses = await uploadCSV(uploadedFile, columnMapping);
      onDataLoaded(expenses);
    } catch (error) {
      console.error("Error al procesar el archivo:", error);
    }
  };

  const handleClose = () => {
    setStep("upload");
    setUploadedFile(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-overlay-dark flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-gray-950 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-border-subtle backdrop-blur-sm">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border-subtle">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">
              Subir Gastos desde CSV
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-white transition-colors duration-200 hover:scale-110"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === "upload" && (
            <div>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 backdrop-blur-sm ${
                  isDragActive
                    ? "border-primary-green bg-primary-green-glow shadow-lg shadow-primary-green-glow"
                    : "border-border-subtle hover:border-primary-green/50 hover:bg-primary-green-glow"
                }`}
              >
                <input {...getInputProps()} />
                <svg
                  className="mx-auto h-12 w-12 text-primary-green"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="mt-4 text-lg text-white">
                  {isDragActive
                    ? "Suelta el archivo aquí..."
                    : "Arrastra y suelta tu archivo CSV aquí, o haz clic para seleccionar"}
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  Solo archivos CSV. Máximo 10MB.
                </p>
              </div>
            </div>
          )}

          {step === "preview" && uploadedFile && (
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-medium text-white mb-2">
                  Vista previa del archivo: {uploadedFile.name}
                </h3>
                <CSVPreview
                  file={uploadedFile}
                  onMappingComplete={setColumnMapping}
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setStep("upload")}
                  className="px-4 py-2 border border-border-subtle rounded-md text-white hover:bg-glass-effect transition-all duration-200 backdrop-blur-sm"
                >
                  Volver
                </button>
                <button
                  onClick={handleProcessFile}
                  disabled={isUploading || isProcessing}
                  className="px-4 py-2 bg-primary-green text-black rounded-md hover:bg-primary-green-hover disabled:opacity-50 transition-all duration-200 backdrop-blur-sm hover:shadow-lg hover:shadow-primary-green-glow"
                >
                  {isUploading || isProcessing
                    ? "Procesando..."
                    : "Procesar Archivo"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-error-red/10 border border-error-red/30 rounded-md backdrop-blur-sm">
              <p className="text-error-red">{error}</p>
            </div>
          )}

          {data && (
            <div className="mt-4 p-4 bg-primary-green-glow border border-primary-green/30 rounded-md backdrop-blur-sm">
              <p className="text-primary-green flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Archivo procesado exitosamente. {data.length} gastos cargados.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
