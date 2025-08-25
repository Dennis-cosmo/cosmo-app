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

const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, _req) {
        try {
          // Validar credenciales
          const parsedCredentials = z
            .object({ email: z.string().email(), password: z.string().min(1) })
            .safeParse(credentials);

          if (!parsedCredentials.success) {
            console.log("❌ Credenciales inválidas");
            return null;
          }

          const { email, password } = parsedCredentials.data;

          // Llamar a la API de autenticación
          const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
          });

          if (!response.ok) {
            console.log(`❌ Error de autenticación: ${response.status}`);
            return null;
          }

          const data = await response.json();

          console.log("🔍 NextAuth - Raw response from backend:", data);

          if (data && data.user && data.accessToken) {
            console.log("✅ Usuario autenticado:", data.user.email);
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
          }

          return null;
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
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log("jwt callback - user encontrado:", {
          email: user.email,
          hasAccessToken: !!user.accessToken,
          accessTokenPreview: user.accessToken ? `${user.accessToken.substring(0, 20)}...` : 'NO TOKEN'
        });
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
      console.log("jwt callback - token después de asignación:", {
        hasAccessToken: !!token.accessToken,
        email: token.email
      });
      return token;
    },
    async session({ session, token }) {
      if (token) {
        // Solo loggear una vez para evitar spam
        if (process.env.NODE_ENV === "development") {
          console.log("session callback - token presente", {
            hasTokenId: !!token.id,
            hasTokenEmail: !!token.email,
            hasAccessToken: !!token.accessToken,
            accessTokenPreview: token.accessToken ? `${token.accessToken.toString().substring(0, 20)}...` : 'NO TOKEN'
          });
        }

        // Asegurar que session.user existe y asignar valores directamente
        session.user = {
          id: token.id as string,
          email: token.email as string,
          name: token.name as string,
          firstName: token.firstName as string,
          lastName: token.lastName as string,
          isAdmin: token.isAdmin as boolean,
          organizationName: token.organizationName as string,
          onboardingCompleted: token.onboardingCompleted as boolean,
          registrationType: token.registrationType as
            | "company"
            | "bank"
            | "investment",
        };

        // Asignar accessToken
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
  // Configurar baseUrl explícitamente para producción
  basePath: "/api/auth",
  // Confiar en el host para producción (necesario para NEXTAUTH_URL)
  trustHost: true,
};

// Exportar los handlers de NextAuth
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST, authOptions };
