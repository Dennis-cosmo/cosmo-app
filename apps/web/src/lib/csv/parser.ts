import Papa from "papaparse";
import { CSVExpense, CSVColumnMapping } from "./types";

export class CSVParser {
  private static defaultMapping: CSVColumnMapping = {
    date: "date",
    description: "description",
    amount: "amount",
    currency: "currency",
    category: "category",
    vendor: "vendor",
    notes: "notes",
    paymentMethod: "paymentMethod",
  };

  static parseCSV(
    file: File,
    mapping: CSVColumnMapping = this.defaultMapping
  ): Promise<CSVExpense[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          try {
            const expenses = this.transformData(results.data, mapping);
            resolve(expenses);
          } catch (error) {
            reject(error);
          }
        },
        error: (error) => {
          reject(error);
        },
      });
    });
  }

  private static transformData(
    data: any[],
    mapping: CSVColumnMapping
  ): CSVExpense[] {
    return data.map((row, index) => {
      // Validar campos requeridos
      if (
        !row[mapping.date] ||
        !row[mapping.description] ||
        !row[mapping.amount]
      ) {
        throw new Error(
          `Fila ${index + 1}: Faltan campos requeridos (fecha, descripción, monto)`
        );
      }

      // Parsear el monto
      const amountStr = String(row[mapping.amount]).replace(/[^\d.,]/g, "");
      const amount = parseFloat(amountStr.replace(",", "."));

      if (isNaN(amount)) {
        throw new Error(
          `Fila ${index + 1}: Monto inválido: ${row[mapping.amount]}`
        );
      }

      // Parsear la fecha
      const date = this.parseDate(row[mapping.date]);
      if (!date) {
        throw new Error(
          `Fila ${index + 1}: Fecha inválida: ${row[mapping.date]}`
        );
      }

      return {
        id: `csv-${index}-${Date.now()}`,
        date: date.toISOString().split("T")[0],
        description: String(row[mapping.description]).trim(),
        amount: amount,
        currency: String(row[mapping.currency] || "EUR").toUpperCase(),
        category:
          mapping.category && row[mapping.category]
            ? String(row[mapping.category]).trim()
            : undefined,
        vendor:
          mapping.vendor && row[mapping.vendor]
            ? String(row[mapping.vendor]).trim()
            : undefined,
        notes:
          mapping.notes && row[mapping.notes]
            ? String(row[mapping.notes]).trim()
            : undefined,
        paymentMethod:
          mapping.paymentMethod && row[mapping.paymentMethod]
            ? String(row[mapping.paymentMethod]).trim()
            : undefined,
      };
    });
  }

  private static parseDate(dateStr: string): Date | null {
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
  }

  static getColumnHeaders(file: File): Promise<string[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        preview: 1,
        complete: (results) => {
          if (results.data.length > 0) {
            resolve(Object.keys(results.data[0] as object));
          } else {
            resolve([]);
          }
        },
        error: (error) => {
          reject(error);
        },
      });
    });
  }
}
