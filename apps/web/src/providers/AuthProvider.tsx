"use client";

import { SessionProvider } from "next-auth/react";
import { ReactNode } from "react";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  return (
    <SessionProvider
      refetchInterval={5 * 60} // Refetch cada 5 minutos
      refetchOnWindowFocus={true} // Refetch cuando se enfoca la ventana
      // Permitir que NextAuth maneje la sesión automáticamente
    >
      {children}
    </SessionProvider>
  );
}
