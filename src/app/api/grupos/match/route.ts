import { NextRequest, NextResponse } from "next/server";
import { DEMO_GROUPS } from "@/lib/demoData";
import { computeGroupMatch } from "@/lib/matchEngine";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const grupoId = searchParams.get("grupoId") ?? DEMO_GROUPS[0].id;
  const minHours = Number(searchParams.get("minHours") ?? "2");

  const group = DEMO_GROUPS.find((g) => g.id === grupoId);
  if (!group) {
    return NextResponse.json(
      { error: "Grupo de estudio no encontrado" },
      { status: 404 }
    );
  }

  const result = computeGroupMatch(
    group.id,
    group.miembros,
    Number.isFinite(minHours) && minHours > 0 ? minHours : 2
  );

  return NextResponse.json({
    grupo: {
      id: group.id,
      nombre: group.nombre,
      materia: group.materia,
      totalMiembros: group.miembros.length,
    },
    match: result,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      grupoId?: string;
      minHours?: number;
    };

    const group =
      DEMO_GROUPS.find((g) => g.id === body.grupoId) ?? DEMO_GROUPS[0];
    const minHours =
      typeof body.minHours === "number" && body.minHours > 0
        ? body.minHours
        : 2;

    const result = computeGroupMatch(group.id, group.miembros, minHours);
    return NextResponse.json({ match: result });
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de solicitud inválido" },
      { status: 400 }
    );
  }
}
