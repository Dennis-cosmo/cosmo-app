import { useState, useCallback } from 'react';
import {
  Toast,
  ToastTitle,
  ToastDescription,
  ToastProvider,
  ToastViewport,
} from './toast';

type ToastData = {
  id?: number;
  title: string;
  description?: string;
  status?: 'success' | 'error' | 'default';
};

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const toast = useCallback((data: ToastData) => {
    const id = Date.now();
    setToasts((current) => [...current, { ...data, id }]);
    setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const ToastContainer = useCallback(() => {
    return (
      <ToastProvider>
        {toasts.map((t) => (
          <Toast key={t.id} variant={t.status}>
            <ToastTitle>{t.title}</ToastTitle>
            {t.description && <ToastDescription>{t.description}</ToastDescription>}
          </Toast>
        ))}
        <ToastViewport />
      </ToastProvider>
    );
  }, [toasts]);

  return { toast, ToastContainer };
};
