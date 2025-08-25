import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  console.log("🔍 API SignIn route accessed");
  console.log("URL:", request.url);
  console.log("Search params:", request.nextUrl.searchParams.toString());

  // Obtener el callbackUrl si existe
  const callbackUrl =
    request.nextUrl.searchParams.get("callbackUrl") || "/dashboard";

  // Redirigir a la página de login con el callbackUrl
  const baseUrl = process.env.NEXTAUTH_URL || process.env.FRONTEND_URL || request.url;
  const loginUrl = new URL("/auth/login", baseUrl);
  if (callbackUrl) {
    loginUrl.searchParams.set("callbackUrl", callbackUrl);
  }

  console.log("Redirecting to:", loginUrl.toString());

  return NextResponse.redirect(loginUrl);
}

export async function POST(request: NextRequest) {
  console.log("🔍 API SignIn POST route accessed");

  // Para POST requests, también redirigir al login
  const baseUrl = process.env.NEXTAUTH_URL || process.env.FRONTEND_URL || request.url;
  const loginUrl = new URL("/auth/login", baseUrl);
  return NextResponse.redirect(loginUrl);
}
