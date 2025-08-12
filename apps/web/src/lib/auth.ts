import NextAuth from "next-auth";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {

        if (!credentials?.email || !credentials?.password) {
          console.error("❌ Auth.ts - Credenciales incompletas:", {
            email: !!credentials?.email,
            password: !!credentials?.password,
          });
          return null;
        }

        try {
          console.log(`Intentando login para: ${credentials.email}`);
          console.log(
            `URL de la API: ${process.env.NEXT_PUBLIC_API_URL}/auth/login`
          );

          const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
          console.log(`Usando API URL: ${apiUrl}`);

          const response = await fetch(`${apiUrl}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error("Login failed:", {
              status: response.status,
              statusText: response.statusText,
              body: errorText,
            });
            return null;
          }

          const data = await response.json();
          console.log("🔍 Auth.ts - Login exitoso - Raw data:", data);
          console.log("🔍 Auth.ts - data.user:", data.user);
          console.log("🔍 Auth.ts - data.accessToken presente:", !!data.accessToken);

          if (data && data.accessToken) {
            const userObject = {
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
            console.log("🔍 Auth.ts - Returning user object:", userObject);
            return userObject;
          }

          console.error("Datos de respuesta incompletos:", data);
          return null;
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Debug temporal
      console.log("🔍 JWT Callback - user:", user);
      console.log("🔍 JWT Callback - token before:", token);
      
      if (user) {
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
        
        console.log("🔍 JWT Callback - token after:", token);
      }
      return token;
    },
    async session({ session, token }) {
      console.log("🔍 Session Callback - EJECUTÁNDOSE!");
      console.log("🔍 Session Callback - token recibido:", token);
      console.log("🔍 Session Callback - session inicial:", session);
      
      if (token && session?.user) {
        // Asignar campos uno por uno con validación
        if (token.id) session.user.id = token.id as string;
        if (token.email) session.user.email = token.email as string;
        if (token.name) session.user.name = token.name as string;
        if (token.firstName) session.user.firstName = token.firstName as string;
        if (token.lastName) session.user.lastName = token.lastName as string;
        if (token.isAdmin !== undefined) session.user.isAdmin = token.isAdmin as boolean;
        if (token.organizationName) session.user.organizationName = token.organizationName as string;
        if (token.onboardingCompleted !== undefined) session.user.onboardingCompleted = token.onboardingCompleted as boolean;
        if (token.registrationType) session.user.registrationType = token.registrationType as string;
        if (token.accessToken) session.accessToken = token.accessToken as string;
        
        console.log("🔍 Session Callback - session final:", session);
      } else {
        console.log("❌ Session Callback - token o session.user es null/undefined");
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
    signOut: "/",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 horas (consistente con [...nextauth])
    updateAge: 60 * 60, // Actualizar cada hora
  },
  debug: process.env.NODE_ENV === "development",
};

export default NextAuth(authOptions);
