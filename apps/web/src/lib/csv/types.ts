export interface CSVExpense {
  id?: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  category?: string;
  vendor?: string;
  notes?: string;
  paymentMethod?: string;
}

export interface CSVUploadState {
  isUploading: boolean;
  isProcessing: boolean;
  error: string | null;
  data: CSVExpense[] | null;
  fileName: string | null;
  totalRows: number;
  processedRows: number;
}

export interface CSVColumnMapping {
  date: string;
  description: string;
  amount: string;
  currency: string;
  category?: string;
  vendor?: string;
  notes?: string;
  paymentMethod?: string;
}
