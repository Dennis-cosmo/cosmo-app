import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { encode } from "next-auth/jwt";

export async function POST(request: NextRequest) {
  try {
    console.log("=== Iniciando create-session ===");
    const { user, accessToken } = await request.json();
    console.log("Usuario recibido:", {
      id: user?.id,
      email: user?.email,
      registrationType: user?.registrationType,
    });
    console.log("AccessToken recibido:", !!accessToken);

    if (!user || !accessToken) {
      console.log("ERROR: Faltan datos de usuario o token");
      return NextResponse.json(
        { error: "Datos de usuario o token faltantes" },
        { status: 400 }
      );
    }

    // Crear un token JWT compatible con NextAuth
    const tokenPayload = {
      id: user.id,
      sub: user.id,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
      firstName: user.firstName,
      lastName: user.lastName,
      isAdmin: user.isAdmin,
      organizationName: user.organizationName,
      onboardingCompleted: user.onboardingCompleted,
      accessToken: accessToken,
      registrationType: user.registrationType,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 horas
    };

    // Codificar el token usando la configuración de NextAuth
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) {
      console.log("ERROR: NEXTAUTH_SECRET no está configurado");
      throw new Error("NEXTAUTH_SECRET no está configurado");
    }

    console.log("Codificando token JWT...");
    const sessionToken = await encode({
      token: tokenPayload,
      secret,
      maxAge: 24 * 60 * 60, // 24 horas
    });
    console.log("Token JWT codificado exitosamente");

    // Crear la respuesta con la cookie de sesión
    const response = NextResponse.json({ success: true });

    // Establecer la cookie de sesión de NextAuth
    const cookieName =
      process.env.NODE_ENV === "production"
        ? "__Secure-next-auth.session-token"
        : "next-auth.session-token";

    console.log("Estableciendo cookie:", cookieName);
    response.cookies.set(cookieName, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 24 horas
      path: "/",
    });

    console.log("=== Sesión creada exitosamente ===");
    return response;
  } catch (error) {
    console.error("Error creando sesión:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
