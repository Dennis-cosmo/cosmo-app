import { NextRequest, NextResponse } from "next/server";

// Mock data para testing del análisis por actividades
const mockQuickBooksExpenses = [
  {
    id: "qb-1",
    date: "2024-01-15",
    description: "Consultoría en desarrollo de software sostenible",
    amount: 2500.0,
    currency: "EUR",
    category: "Servicios profesionales",
    supplier: "TechGreen Solutions",
    sourceSystem: "quickbooks" as const,
    sourceId: "qb-1",
    notes: "Desarrollo de aplicaciones verdes",
    paymentMethod: "Transferencia bancaria",
  },
  {
    id: "qb-2",
    date: "2024-01-20",
    description: "Instalación paneles solares fotovoltaicos",
    amount: 15000.0,
    currency: "EUR",
    category: "Inversiones",
    supplier: "SolarTech Iberia",
    sourceSystem: "quickbooks" as const,
    sourceId: "qb-2",
    notes: "Sistema solar 10kW para oficinas",
    paymentMethod: "Transferencia bancaria",
  },
  {
    id: "qb-3",
    date: "2024-01-25",
    description: "Auditoría energética y certificación verde",
    amount: 800.0,
    currency: "EUR",
    category: "Servicios profesionales",
    supplier: "EcoAudit Consulting",
    sourceSystem: "quickbooks" as const,
    sourceId: "qb-3",
    notes: "Certificación ISO 14001",
    paymentMethod: "Transferencia bancaria",
  },
  {
    id: "qb-4",
    date: "2024-02-01",
    description: "Mantenimiento sistemas IT eficiencia energética",
    amount: 450.0,
    currency: "EUR",
    category: "Mantenimiento",
    supplier: "GreenIT Services",
    sourceSystem: "quickbooks" as const,
    sourceId: "qb-4",
    notes: "Optimización consumo servidores",
    paymentMethod: "Tarjeta corporativa",
  },
  {
    id: "qb-5",
    date: "2024-02-10",
    description: "Combustible vehículos empresa (gasóleo)",
    amount: 320.0,
    currency: "EUR",
    category: "Transporte",
    supplier: "Estación Servicio Central",
    sourceSystem: "quickbooks" as const,
    sourceId: "qb-5",
    notes: "Flota comercial convencional",
    paymentMethod: "Tarjeta corporativa",
  },
];

export async function GET(request: NextRequest) {
  try {
    console.log("📊 Endpoint QuickBooks llamado - devolviendo datos mock");

    // Simular delay de API real
    await new Promise((resolve) => setTimeout(resolve, 500));

    return NextResponse.json(mockQuickBooksExpenses, { status: 200 });
  } catch (error) {
    console.error("❌ Error en endpoint QuickBooks:", error);
    return NextResponse.json(
      { error: "Error al obtener datos de QuickBooks" },
      { status: 500 }
    );
  }
}
