"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle, XCircle, Info, AlertTriangle } from "lucide-react";

export interface ToastMessage {
  type: "success" | "error" | "info" | "warning";
  message: string;
  id: string;
}

interface ToastProps {
  toast: ToastMessage;
  onRemove: (id: string) => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  toast,
  onRemove,
  duration = 5000,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, onRemove, duration]);

  const getToastStyles = () => {
    switch (toast.type) {
      case "success":
        return "bg-green-600 border-green-500 text-white";
      case "error":
        return "bg-red-600 border-red-500 text-white";
      case "warning":
        return "bg-yellow-600 border-yellow-500 text-white";
      case "info":
        return "bg-blue-600 border-blue-500 text-white";
      default:
        return "bg-gray-600 border-gray-500 text-white";
    }
  };

  const getIcon = (type: ToastMessage["type"]) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5" />;
      case "error":
        return <XCircle className="w-5 h-5" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5" />;
      case "info":
        return <Info className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div
      className={`
        flex items-center px-6 py-3 rounded-lg shadow-lg border-l-4 
        animate-slideIn transition-all duration-300 hover:scale-105
        ${getToastStyles()}
      `}
    >
      <span className="text-lg mr-3">{getIcon(toast.type)}</span>
      <span className="flex-1 text-sm font-medium">{toast.message}</span>
      <button
        onClick={() => onRemove(toast.id)}
        className="ml-3 text-white/80 hover:text-white transition-colors"
      >
        ✕
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onRemove,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

// Hook para manejar toasts
export const useToast = () => {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const addToast = (type: ToastMessage["type"], message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { type, message, id }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const clearToasts = () => {
    setToasts([]);
  };

  // Funciones helper para cada tipo de toast
  const showSuccess = (title: string, message?: string, duration?: number) => {
    const fullMessage = message ? `${title}: ${message}` : title;
    addToast("success", fullMessage);
  };

  const showError = (title: string, message?: string, duration?: number) => {
    const fullMessage = message ? `${title}: ${message}` : title;
    addToast("error", fullMessage);
  };

  const showInfo = (title: string, message?: string, duration?: number) => {
    const fullMessage = message ? `${title}: ${message}` : title;
    addToast("info", fullMessage);
  };

  const showWarning = (title: string, message?: string, duration?: number) => {
    const fullMessage = message ? `${title}: ${message}` : title;
    addToast("warning", fullMessage);
  };

  return {
    toasts,
    addToast,
    removeToast,
    clearToasts,
    showSuccess,
    showError,
    showInfo,
    showWarning,
  };
};
