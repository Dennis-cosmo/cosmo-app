import { getServerApiUrl } from "./../../../../lib/api-urls";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";

// Marcar como ruta dinámica para evitar pre-renderizado estático
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// API URL handled by getServerApiUrl()

export async function POST(request: Request) {
  try {
    // Verificar que el usuario está autenticado
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { profileId } = body;

    if (!profileId) {
      return NextResponse.json(
        { error: "Profile ID is required" },
        { status: 400 }
      );
    }

    // Llamar al API de NestJS
    const response = await fetch(
      `${getServerApiUrl()}/taxonomy/validation/company-profile/${profileId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          countries: ["EU", "CO", "CR", "PA"],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("NestJS API error:", errorText);
      return NextResponse.json(
        { error: "Validation failed" },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Taxonomy validation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
