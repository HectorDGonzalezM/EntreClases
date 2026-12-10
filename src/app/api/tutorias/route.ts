import { NextRequest, NextResponse } from "next/server";
import { INITIAL_TUTORING_REQUESTS } from "@/lib/demoData";
import {
  EstadoTutoria,
  RecompensaTutoria,
  TutoringRequest,
} from "@/lib/types";

const tutorias: TutoringRequest[] = [...INITIAL_TUTORING_REQUESTS];

const ALLOWED_TRANSITIONS: Record<EstadoTutoria, EstadoTutoria[]> = {
  BORRADOR: ["PUBLICADA"],
  PUBLICADA: ["ACEPTADA"],
  ACEPTADA: ["FINALIZADA"],
  FINALIZADA: [],
};

export async function GET() {
  return NextResponse.json({ tutorias });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      tema?: string;
      puntoEncuentro?: string;
      recompensa?: RecompensaTutoria;
      diaSemana?: number;
      horaInicio?: number;
      horaFin?: number;
      solicitanteNombre?: string;
    };

    const tema = body.tema?.trim();
    const puntoEncuentro = body.puntoEncuentro?.trim();

    if (!tema || !puntoEncuentro) {
      return NextResponse.json(
        { error: "El tema y el punto de encuentro son obligatorios." },
        { status: 400 }
      );
    }

    const nueva: TutoringRequest = {
      id: `tut-${Date.now()}`,
      tema,
      puntoEncuentro,
      recompensa: body.recompensa ?? "CAFE",
      estado: "PUBLICADA",
      diaSemana: typeof body.diaSemana === "number" ? body.diaSemana : 2,
      horaInicio: typeof body.horaInicio === "number" ? body.horaInicio : 12,
      horaFin: typeof body.horaFin === "number" ? body.horaFin : 14,
      solicitanteNombre: body.solicitanteNombre?.trim() || "Héctor",
      createdAt: "Ahora",
    };

    tutorias.unshift(nueva);
    return NextResponse.json({ tutoria: nueva }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear la solicitud de tutoría." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string;
      estado?: EstadoTutoria;
      tutorNombre?: string;
    };

    const idx = tutorias.findIndex((t) => t.id === body.id);
    if (idx === -1) {
      return NextResponse.json(
        { error: "Solicitud de tutoría no encontrada." },
        { status: 404 }
      );
    }

    const current = tutorias[idx];
    const nextState = body.estado;

    if (!nextState || !ALLOWED_TRANSITIONS[current.estado].includes(nextState)) {
      return NextResponse.json(
        {
          error: `Transición inválida de ${current.estado} a ${nextState ?? "desconocido"}.`,
        },
        { status: 409 }
      );
    }

    const updated: TutoringRequest = {
      ...current,
      estado: nextState,
      tutorNombre:
        nextState === "ACEPTADA"
          ? body.tutorNombre?.trim() || "Héctor"
          : current.tutorNombre,
    };

    tutorias[idx] = updated;
    return NextResponse.json({ tutoria: updated });
  } catch {
    return NextResponse.json(
      { error: "Error actualizando la tutoría." },
      { status: 400 }
    );
  }
}
