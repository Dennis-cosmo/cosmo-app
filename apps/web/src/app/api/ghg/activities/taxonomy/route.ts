import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { getServerApiUrl } from "../../../../../lib/api-urls";

// Force dynamic rendering
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      console.log("❌ No session found for GHG activities taxonomy request");
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const accessToken = session.accessToken;
    if (!accessToken) {
      console.log(
        "❌ No access token found in session for GHG activities taxonomy"
      );
      return NextResponse.json(
        { error: "Token de acceso no disponible" },
        { status: 401 }
      );
    }

    const backendUrl = getServerApiUrl();
    const apiUrl = `${backendUrl}/ghg/activities/taxonomy`;

    console.log("🔄 Proxying GHG activities taxonomy request to:", apiUrl);

    const backendResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    console.log(
      "📡 Backend GHG activities taxonomy response status:",
      backendResponse.status
    );

    if (!backendResponse.ok) {
      console.error(
        "❌ Backend GHG activities taxonomy error:",
        backendResponse.status,
        backendResponse.statusText
      );
      return NextResponse.json(
        {
          error: "Error en el backend",
          status: backendResponse.status,
          statusText: backendResponse.statusText,
        },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log("✅ GHG activities taxonomy data received from backend");

    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error: any) {
    console.error("❌ Error in GHG activities taxonomy API route:", error);

    return NextResponse.json(
      {
        error: "Error interno del servidor",
        message: error.message || "Error desconocido",
      },
      { status: 500 }
    );
  }
}
