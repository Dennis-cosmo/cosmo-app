import { useSession } from "next-auth/react";
import { useRef, useEffect, useState } from "react";

export function useStableSession() {
  const { data: session, status } = useSession();
  const [stableSession, setStableSession] = useState(session);
  const lastSessionRef = useRef(session);

  useEffect(() => {
    // Solo actualizar si la sesión realmente cambió
    if (session !== lastSessionRef.current) {
      lastSessionRef.current = session;
      setStableSession(session);
    }
  }, [session]);

  return {
    data: stableSession,
    status,
    // Proporcionar métodos para actualización manual si es necesario
    updateSession: setStableSession,
  };
}
