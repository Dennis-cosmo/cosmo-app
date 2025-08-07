import NextAuth from "next-auth";
import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import z from "zod";

// Para NextAuth (servidor), usar SERVER_API_URL, para desarrollo usar localhost
const API_URL = process.env.SERVER_API_URL || process.env.NEXT_PUBLIC_API_URL;

console.log(`URL de la API configurada para autenticación: ${API_URL}`);
console.log(`NEXTAUTH_URL: ${process.env.NEXTAUTH_URL}`);
console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
console.log(
  `NEXTAUTH_SECRET: ${process.env.NEXTAUTH_SECRET ? "SET" : "NOT SET"}`
);
console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
console.log("NEXTAUTH_URL:", process.env.NEXTAUTH_URL);
console.log("API_INTERNAL_URL:", process.env.API_INTERNAL_URL);
console.log("NEXT_PUBLIC_API_URL:", process.env.NEXT_PUBLIC_API_URL);
console.log(
  "NEXTAUTH_SECRET:",
  process.env.NEXTAUTH_SECRET ? "[CONFIGURADO]" : "[NO CONFIGURADO]"
);

// Validar que tenemos una API_URL válida
if (!API_URL) {
  console.error(
    "❌ ERROR: API_URL no está configurada. NextAuth no funcionará correctamente."
  );
  console.error(
    "Verifica que API_INTERNAL_URL o NEXT_PUBLIC_API_URL estén configuradas."
  );
}

// Esquema de validación para las credenciales (futuro uso)
const _credentialsSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

// Definimos las opciones de autenticación
const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials, _req) {
        console.log("Inicio de authorize en [...nextauth]/route.ts");
        console.log(`Intentando autenticar usuario: ${credentials?.email}`);

        const fullUrl = `${API_URL}/auth/login`;
        console.log(`URL completa para autenticación: ${fullUrl}`);

        try {
          console.log(
            `Enviando credenciales a ${fullUrl}: email=${credentials?.email}`
          );
          const res = await fetch(fullUrl, {
            method: "POST",
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
            }),
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });

          if (!res.ok) {
            // Intentamos obtener el detalle del error
            let errorMessage = `Error ${res.status}: ${res.statusText}`;
            try {
              const errorData = await res.json();
              errorMessage = errorData.message || errorMessage;
            } catch (e) {
              console.error("No se pudo parsear la respuesta de error:", e);
            }

            console.error("Error en la respuesta:", {
              status: res.status,
              statusText: res.statusText,
              message: errorMessage,
            });
            throw new Error(errorMessage);
          }

          const data = await res.json();

          if (!data || !data.accessToken || !data.user) {
            console.error("Datos de respuesta incompletos:", data);
            throw new Error("Respuesta del servidor incompleta");
          }

          console.log("Login exitoso:", {
            userId: data.user.id,
            email: data.user.email,
            tokenReceived: !!data.accessToken,
          });

          return {
            id: data.user.id,
            email: data.user.email,
            name: `${data.user.firstName} ${data.user.lastName}`,
            firstName: data.user.firstName,
            lastName: data.user.lastName,
            isAdmin: data.user.isAdmin,
            organizationName: data.user.organizationName,
            onboardingCompleted: data.user.onboardingCompleted,
            accessToken: data.accessToken,
            registrationType: data.user.registrationType,
          };
        } catch (error) {
          console.error("Error en la autenticación:", error);
          if (error instanceof Error) {
            throw new Error(error.message);
          }
          throw new Error("Error inesperado en la autenticación");
        }
      },
    }),
  ],
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/auth/error",
  },
  // Configuración adicional para producción
  useSecureCookies: process.env.NODE_ENV === "production",
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 horas
    updateAge: 24 * 60 * 60, // Actualizar solo cuando expire la sesión
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  // Habilitar debugging en desarrollo y producción para debugging
  debug:
    process.env.NODE_ENV === "development" ||
    process.env.NODE_ENV === "production",
  // Usar el secreto configurado o uno por defecto
  secret: process.env.NEXTAUTH_SECRET,
  // Configuración para evitar redirecciones automáticas en API routes
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log("jwt callback - user encontrado:", user.email);
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.isAdmin = user.isAdmin;
        token.organizationName = user.organizationName;
        token.onboardingCompleted = user.onboardingCompleted;
        token.accessToken = user.accessToken;
        token.registrationType = user.registrationType;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        // Solo loggear una vez para evitar spam
        if (process.env.NODE_ENV === "development") {
          console.log("session callback - token presente");
        }

        // Asegurarnos de que el objeto session.user existe y tiene las propiedades necesarias
        if (!session.user) {
          session.user = {
            id: "",
            email: "",
            name: "",
            firstName: "",
            lastName: "",
            isAdmin: false,
            organizationName: "",
            onboardingCompleted: false,
            registrationType: "company" as "company" | "bank" | "investment",
          };
        }

        // Solo actualizar si los valores son diferentes para evitar loops
        if (session.user.id !== token.id) session.user.id = token.id as string;
        if (session.user.email !== token.email)
          session.user.email = token.email as string;
        if (session.user.name !== token.name)
          session.user.name = token.name as string;
        if (session.user.firstName !== token.firstName)
          session.user.firstName = token.firstName as string;
        if (session.user.lastName !== token.lastName)
          session.user.lastName = token.lastName as string;
        if (session.user.isAdmin !== token.isAdmin)
          session.user.isAdmin = token.isAdmin as boolean;
        if (session.user.organizationName !== token.organizationName)
          session.user.organizationName = token.organizationName as string;
        if (session.user.onboardingCompleted !== token.onboardingCompleted)
          session.user.onboardingCompleted =
            token.onboardingCompleted as boolean;
        if (session.user.registrationType !== token.registrationType)
          session.user.registrationType = token.registrationType as
            | "company"
            | "bank"
            | "investment";
        if (session.accessToken !== token.accessToken)
          session.accessToken = token.accessToken as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Para rutas API, no redirigir automáticamente
      if (url.startsWith("/api/")) {
        return url;
      }
      // Para otras rutas, usar la lógica normal
      if (url.startsWith(baseUrl)) return url;
      else if (url.startsWith("/")) return `${baseUrl}${url}`;
      else return baseUrl;
    },
  },
};

// Exportar los handlers de NextAuth
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
