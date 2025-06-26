"use client";

import { useState, useEffect } from "react";
import Papa from "papaparse";
import { CSVColumnMapping } from "../../lib/csv/types";

interface CSVPreviewProps {
  file: File;
  onMappingComplete: (mapping: CSVColumnMapping) => void;
}

export default function CSVPreview({
  file,
  onMappingComplete,
}: CSVPreviewProps) {
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [mapping, setMapping] = useState<CSVColumnMapping>({
    date: "",
    description: "",
    amount: "",
    currency: "",
    category: "",
    vendor: "",
    notes: "",
    paymentMethod: "",
  });

  useEffect(() => {
    Papa.parse(file, {
      header: true,
      preview: 5,
      complete: (results) => {
        if (results.data.length > 0) {
          setHeaders(Object.keys(results.data[0] as object));
          setPreviewData(results.data.slice(0, 5));

          // Auto-detect mapping
          const autoMapping = autoDetectMapping(
            Object.keys(results.data[0] as object)
          );
          setMapping(autoMapping);
          onMappingComplete(autoMapping);
        }
      },
    });
  }, [file, onMappingComplete]);

  const autoDetectMapping = (headers: string[]): CSVColumnMapping => {
    const mapping: CSVColumnMapping = {
      date: "",
      description: "",
      amount: "",
      currency: "",
      category: "",
      vendor: "",
      notes: "",
      paymentMethod: "",
    };

    headers.forEach((header) => {
      const lowerHeader = header.toLowerCase();

      if (lowerHeader.includes("date") || lowerHeader.includes("fecha")) {
        mapping.date = header;
      } else if (
        lowerHeader.includes("desc") ||
        lowerHeader.includes("concepto")
      ) {
        mapping.description = header;
      } else if (
        lowerHeader.includes("amount") ||
        lowerHeader.includes("monto") ||
        lowerHeader.includes("importe")
      ) {
        mapping.amount = header;
      } else if (
        lowerHeader.includes("currency") ||
        lowerHeader.includes("moneda")
      ) {
        mapping.currency = header;
      } else if (
        lowerHeader.includes("category") ||
        lowerHeader.includes("categoria")
      ) {
        mapping.category = header;
      } else if (
        lowerHeader.includes("vendor") ||
        lowerHeader.includes("proveedor") ||
        lowerHeader.includes("supplier")
      ) {
        mapping.vendor = header;
      } else if (
        lowerHeader.includes("notes") ||
        lowerHeader.includes("notas")
      ) {
        mapping.notes = header;
      } else if (
        lowerHeader.includes("payment") ||
        lowerHeader.includes("pago")
      ) {
        mapping.paymentMethod = header;
      }
    });

    return mapping;
  };

  const handleMappingChange = (
    field: keyof CSVColumnMapping,
    value: string
  ) => {
    const newMapping = { ...mapping, [field]: value };
    setMapping(newMapping);
    onMappingComplete(newMapping);
  };

  return (
    <div className="space-y-4">
      {/* Column Mapping */}
      <div className="bg-[#1A1A1A] p-4 rounded-lg border border-[#3E9D0A]/20">
        <h4 className="text-sm font-medium text-[#E1E1E1] mb-3">
          Mapeo de Columnas
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#E1E1E1]/60 mb-1">
              Fecha *
            </label>
            <select
              value={mapping.date}
              onChange={(e) => handleMappingChange("date", e.target.value)}
              className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded px-2 py-1 text-[#E1E1E1] text-sm"
            >
              <option value="">Seleccionar columna</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#E1E1E1]/60 mb-1">
              Descripción *
            </label>
            <select
              value={mapping.description}
              onChange={(e) =>
                handleMappingChange("description", e.target.value)
              }
              className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded px-2 py-1 text-[#E1E1E1] text-sm"
            >
              <option value="">Seleccionar columna</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#E1E1E1]/60 mb-1">
              Monto *
            </label>
            <select
              value={mapping.amount}
              onChange={(e) => handleMappingChange("amount", e.target.value)}
              className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded px-2 py-1 text-[#E1E1E1] text-sm"
            >
              <option value="">Seleccionar columna</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#E1E1E1]/60 mb-1">
              Moneda
            </label>
            <select
              value={mapping.currency}
              onChange={(e) => handleMappingChange("currency", e.target.value)}
              className="w-full bg-black/30 border border-[#3E9D0A]/20 rounded px-2 py-1 text-[#E1E1E1] text-sm"
            >
              <option value="">Seleccionar columna</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="bg-[#1A1A1A] rounded-lg border border-[#3E9D0A]/20 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#3E9D0A]/20">
          <h4 className="text-sm font-medium text-[#E1E1E1]">
            Vista Previa (Primeras 5 filas)
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-[#3E9D0A]/20">
            <thead className="bg-black/30">
              <tr>
                {headers.map((header) => (
                  <th
                    key={header}
                    className="px-4 py-2 text-left text-xs font-medium text-[#E1E1E1]/60 uppercase"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#3E9D0A]/20">
              {previewData.map((row, index) => (
                <tr key={index} className="bg-[#1A1A1A]">
                  {headers.map((header) => (
                    <td
                      key={header}
                      className="px-4 py-2 text-sm text-[#E1E1E1]"
                    >
                      {String(row[header] || "").substring(0, 50)}
                      {String(row[header] || "").length > 50 ? "..." : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
