import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const error = searchParams.get("error");

  console.log("🔍 Auth error endpoint accessed with error:", error);

  // Redirigir a la página de error de autenticación
  const errorUrl = new URL("/auth/error", request.url);
  if (error) {
    errorUrl.searchParams.set("error", error);
  }

  return NextResponse.redirect(errorUrl);
}

export async function POST(request: NextRequest) {
  // Para POST requests, también redirigir a la página de error
  const errorUrl = new URL("/auth/error", request.url);
  return NextResponse.redirect(errorUrl);
}
