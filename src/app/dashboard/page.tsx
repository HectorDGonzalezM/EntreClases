"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Coffee,
  MapPin,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { ModalTutoria } from "@/components/ModalTutoria";
import { Navbar } from "@/components/Navbar";
import { DEMO_GROUPS, INITIAL_TUTORING_REQUESTS } from "@/lib/demoData";
import { computeGroupMatch, formatHour } from "@/lib/matchEngine";
import { DAYS_OF_WEEK, EstadoTutoria, TutoringRequest } from "@/lib/types";

const REWARD_LABELS = {
  CAFE: "☕ Café",
  ALMUERZO: "🥪 Almuerzo",
  AGRADECIMIENTO: "⭐ Agradecimiento",
} as const;

export default function DashboardPage() {
  const [selectedGroupId, setSelectedGroupId] = useState(DEMO_GROUPS[0].id);
  const [tutorias, setTutorias] = useState<TutoringRequest[]>(
    INITIAL_TUTORING_REQUESTS
  );
  const [modalOpen, setModalOpen] = useState(false);

  const activeGroup = useMemo(
    () =>
      DEMO_GROUPS.find((g) => g.id === selectedGroupId) ?? DEMO_GROUPS[0],
    [selectedGroupId]
  );

  const matchResult = useMemo(
    () => computeGroupMatch(activeGroup.id, activeGroup.miembros, 2),
    [activeGroup]
  );

  useEffect(() => {
    fetch("/api/tutorias")
      .then((res) => res.json())
      .then((data: { tutorias?: TutoringRequest[] }) => {
        if (Array.isArray(data.tutorias)) {
          setTutorias(data.tutorias);
        }
      })
      .catch(() => {
        // Fallback al estado inicial demo si no hay respuesta
      });
  }, []);

  async function handleChangeEstado(id: string, estado: EstadoTutoria) {
    try {
      const res = await fetch("/api/tutorias", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, estado, tutorNombre: "Héctor" }),
      });

      const data = (await res.json()) as { tutoria?: TutoringRequest };
      if (res.ok && data.tutoria) {
        setTutorias((prev) =>
          prev.map((item) => (item.id === id ? data.tutoria! : item))
        );
      }
    } catch {
      // Mantiene estado actual ante error de red
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        groups={DEMO_GROUPS}
        selectedGroupId={activeGroup.id}
        onSelectGroup={setSelectedGroupId}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Panel del estudiante
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Aprovecha tus huecos entre clases
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Visualiza cuándo coincide tu equipo sin intercambiar capturas de
              horario o solicita una tutoría flash en campus.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/grupo/${activeGroup.id}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-100"
            >
              Ver matriz semanal
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Zap className="h-4 w-4" />
              Pedir tutoría flash
            </button>
          </div>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
              <span>Próximo hueco común</span>
              <Clock className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-3 text-xl font-bold text-slate-900">
              {matchResult.bestGap
                ? `${matchResult.bestGap.diaNombre} ${formatHour(matchResult.bestGap.horaInicio)}–${formatHour(matchResult.bestGap.horaFin)}`
                : "Sin coincidencia"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {matchResult.bestGap
                ? `${matchResult.bestGap.duracionHoras} horas continuas libres para todo el grupo`
                : "Prueba ajustar el filtro de horas"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
              <span>Compañeros conectados</span>
              <Users className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-3 text-xl font-bold text-slate-900">
              {activeGroup.miembros.length} estudiantes
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {activeGroup.nombre} · Código {activeGroup.codigoInvite}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
              <span>Tutorías flash</span>
              <Coffee className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-3 text-xl font-bold text-slate-900">
              {tutorias.filter((t) => t.estado === "PUBLICADA").length} abiertas
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Ayuda entre pares a cambio de un café o almuerzo
            </p>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">
              Huecos detectados ({matchResult.sharedGaps.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Resultado del cruce lógico bit a bit sobre 60 bloques semanales.
            </p>

            <div className="mt-4 space-y-3">
              {matchResult.sharedGaps.map((gap) => (
                <div
                  key={`${gap.diaSemana}-${gap.horaInicio}`}
                  className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {gap.diaNombre} · {formatHour(gap.horaInicio)}–
                      {formatHour(gap.horaFin)}
                    </p>
                    <p className="text-xs text-emerald-700">
                      Todos libres ({gap.duracionHoras}h)
                    </p>
                  </div>
                  <Link
                    href={`/grupo/${activeGroup.id}`}
                    className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-600 hover:text-white"
                  >
                    Abrir
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Red de tutorías de proximidad
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Ciclo transaccional: Publicada → Aceptada → Finalizada
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                + Nueva solicitud
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {tutorias.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.estado === "PUBLICADA"
                            ? "bg-blue-100 text-blue-700"
                            : item.estado === "ACEPTADA"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {item.estado}
                      </span>
                      <span className="text-xs text-slate-500">
                        {DAYS_OF_WEEK[item.diaSemana]}{" "}
                        {formatHour(item.horaInicio)}–{formatHour(item.horaFin)}
                      </span>
                      <span className="text-xs text-slate-400">
                        · {item.createdAt}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                      {item.tema}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {item.puntoEncuentro}
                      </span>
                      <span>{REWARD_LABELS[item.recompensa]}</span>
                      <span>Por: {item.solicitanteNombre}</span>
                      {item.tutorNombre && (
                        <span className="text-emerald-700">
                          · Tutor: {item.tutorNombre}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    {item.estado === "PUBLICADA" && (
                      <button
                        type="button"
                        onClick={() => handleChangeEstado(item.id, "ACEPTADA")}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                      >
                        Aceptar tutoría
                      </button>
                    )}
                    {item.estado === "ACEPTADA" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleChangeEstado(item.id, "FINALIZADA")
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Marcar finalizada
                      </button>
                    )}
                    {item.estado === "FINALIZADA" && (
                      <span className="text-xs font-semibold text-slate-400">
                        Completada
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <ModalTutoria
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        availableCount={activeGroup.miembros.length}
        selectedGap={matchResult.bestGap}
        onCreated={(nueva) => setTutorias((prev) => [nueva, ...prev])}
      />
    </div>
  );
}
