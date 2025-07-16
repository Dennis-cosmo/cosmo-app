"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import IconPrincipal from "../../../components/logos/IconPrincipal";
import LogoPrincipal from "../../../components/logos/LogoPrincipal";
import { Button } from "../../../components/ui/Button";
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import ResendEmailModal from "../../../components/modals/ResendEmailModal";

interface VerificationResult {
  success: boolean;
  message: string;
}

function VerifyEmailContent() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Token de verificación no encontrado en la URL");
      return;
    }

    verifyEmail(token);
  }, [token]);

  const verifyEmail = async (verificationToken: string) => {
    try {
      setStatus("loading");

      const response = await fetch(
        `/api/auth/verify-email?token=${verificationToken}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result: VerificationResult = await response.json();

      if (response.ok && result.success) {
        setStatus("success");
        setMessage(result.message || "Email verificado correctamente");

        // Redirigir al login después de 3 segundos
        setTimeout(() => {
          router.push("/auth/login?verified=true");
        }, 3000);
      } else {
        setStatus("error");
        setMessage(result.message || "Error al verificar el email");
      }
    } catch (error) {
      console.error("Error verificando email:", error);
      setStatus("error");
      setMessage("Error de conexión. Por favor, intenta de nuevo.");
    }
  };

  const handleResendEmail = () => {
    setIsModalOpen(true);
  };

  const handleModalSuccess = () => {
    // Opcional: mostrar un mensaje de éxito o actualizar el estado
    console.log("Email de verificación reenviado exitosamente");
  };

  const getStatusIcon = () => {
    switch (status) {
      case "loading":
        return <Loader2 className="h-16 w-16 text-[#3E9D0A] animate-spin" />;
      case "success":
        return <CheckCircle className="h-16 w-16 text-[#3E9D0A]" />;
      case "error":
        return <XCircle className="h-16 w-16 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "loading":
        return "text-[#3E9D0A]";
      case "success":
        return "text-[#3E9D0A]";
      case "error":
        return "text-red-600";
    }
  };

  const getTitle = () => {
    switch (status) {
      case "loading":
        return "Verificando tu email...";
      case "success":
        return "¡Email verificado!";
      case "error":
        return "Error de verificación";
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pure-white dark:bg-deep-space">
      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center">
            <IconPrincipal width={48} height={48} />
            <LogoPrincipal width={120} height={30} className="ml-2" />
          </div>
        </div>

        {/* Card principal */}
        <div className="bg-pure-white dark:bg-cosmo-400 rounded-lg shadow-card p-8 mb-6">
          {/* Icono de estado */}
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-lime-accent/20 flex items-center justify-center">
              {getStatusIcon()}
            </div>
          </div>

          {/* Título */}
          <h1 className={`text-3xl font-bold mb-4 ${getStatusColor()}`}>
            {getTitle()}
          </h1>

          {/* Mensaje */}
          <p className="text-grey-stone mb-6 text-lg">{message}</p>

          {/* Acciones según el estado */}
          {status === "success" && (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <p className="text-sm text-green-700 dark:text-green-300">
                  Serás redirigido al login automáticamente en unos segundos...
                </p>
              </div>

              <Button
                asChild
                href="/auth/login?verified=true"
                variant="primary"
                size="lg"
                className="w-full"
              >
                Ir al login ahora
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              {/* Información de ayuda */}
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Mail className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-red-700 dark:text-red-300 text-left">
                    <p className="font-medium mb-1">Posibles causas:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>El enlace ha expirado (válido por 24 horas)</li>
                      <li>El token ya fue utilizado</li>
                      <li>El enlace está incompleto o dañado</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex flex-col space-y-3">
                <Button
                  onClick={handleResendEmail}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Reenviar email de verificación
                </Button>

                <Button
                  asChild
                  href="/auth/login"
                  variant="secondary"
                  size="lg"
                  className="w-full"
                >
                  Volver al login
                </Button>
              </div>
            </div>
          )}

          {status === "loading" && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Estamos procesando tu verificación. Esto puede tomar unos
                segundos...
              </p>
            </div>
          )}
        </div>

        {/* Enlaces de ayuda */}
        <div className="text-center space-y-2">
          <p className="text-sm text-grey-stone">
            ¿Necesitas ayuda?{" "}
            <Link
              href="mailto:soporte@cosmo-app.com"
              className="text-[#3E9D0A] hover:underline font-medium"
            >
              Contacta soporte
            </Link>
          </p>

          <p className="text-sm text-grey-stone">
            <Link
              href="/auth/register"
              className="text-[#3E9D0A] hover:underline font-medium"
            >
              Crear una nueva cuenta
            </Link>
          </p>
        </div>
      </div>

      {/* Modal de reenvío */}
      <ResendEmailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-pure-white dark:bg-deep-space">
          <div className="flex items-center space-x-3">
            <Loader2 className="h-6 w-6 text-[#3E9D0A] animate-spin" />
            <span className="text-grey-stone">Cargando...</span>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
