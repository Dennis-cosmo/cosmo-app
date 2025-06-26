"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useCSVUpload } from "../../hooks/useCSVUpload";
import CSVPreview from "./CSVPreview";
import { CSVColumnMapping } from "../../lib/csv/types";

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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#1A1A1A] rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#3E9D0A]/20">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-[#E1E1E1]">
              Subir Gastos desde CSV
            </h2>
            <button
              onClick={handleClose}
              className="text-[#E1E1E1]/60 hover:text-[#E1E1E1] transition-colors"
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
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? "border-[#3E9D0A] bg-[#3E9D0A]/10"
                    : "border-[#3E9D0A]/40 hover:border-[#3E9D0A]/60"
                }`}
              >
                <input {...getInputProps()} />
                <svg
                  className="mx-auto h-12 w-12 text-[#3E9D0A]/60"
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
                <p className="mt-4 text-lg text-[#E1E1E1]">
                  {isDragActive
                    ? "Suelta el archivo aquí..."
                    : "Arrastra y suelta tu archivo CSV aquí, o haz clic para seleccionar"}
                </p>
                <p className="mt-2 text-sm text-[#E1E1E1]/60">
                  Solo archivos CSV. Máximo 10MB.
                </p>
              </div>
            </div>
          )}

          {step === "preview" && uploadedFile && (
            <div>
              <div className="mb-4">
                <h3 className="text-lg font-medium text-[#E1E1E1] mb-2">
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
                  className="px-4 py-2 border border-[#3E9D0A]/20 rounded-md text-[#E1E1E1] hover:bg-[#3E9D0A]/10"
                >
                  Volver
                </button>
                <button
                  onClick={handleProcessFile}
                  disabled={isUploading || isProcessing}
                  className="px-4 py-2 bg-[#3E9D0A] text-black rounded-md hover:bg-[#3E9D0A]/90 disabled:opacity-50"
                >
                  {isUploading || isProcessing
                    ? "Procesando..."
                    : "Procesar Archivo"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-500/20 rounded-md">
              <p className="text-red-300">{error}</p>
            </div>
          )}

          {data && (
            <div className="mt-4 p-4 bg-[#3E9D0A]/10 border border-[#3E9D0A]/20 rounded-md">
              <p className="text-[#3E9D0A]">
                ✅ Archivo procesado exitosamente. {data.length} gastos
                cargados.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
