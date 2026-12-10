"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Sparkles, Zap } from "lucide-react";
import { DEMO_GROUPS, INITIAL_TUTORING_REQUESTS } from "@/lib/demoData";
import { computeGroupMatch, formatHour } from "@/lib/matchEngine";
import { SharedGap, TutoringRequest } from "@/lib/types";
import { MatrizSemanal } from "./MatrizSemanal";
import { ModalTutoria } from "./ModalTutoria";
import { Navbar } from "./Navbar";

interface GrupoMatrixViewProps {
  initialGroupId: string;
}

export function GrupoMatrixView({ initialGroupId }: GrupoMatrixViewProps) {
  const router = useRouter();
  const [groupId, setGroupId] = useState(initialGroupId);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGap, setSelectedGap] = useState<SharedGap | null>(null);
  const [tutorias, setTutorias] = useState<TutoringRequest[]>(
    INITIAL_TUTORING_REQUESTS
  );

  const group = useMemo(
    () => DEMO_GROUPS.find((g) => g.id === groupId) ?? DEMO_GROUPS[0],
    [groupId]
  );

  const matchResult = useMemo(
    () => computeGroupMatch(group.id, group.miembros, 2),
    [group]
  );

  function handleSelectGroup(nextId: string) {
    setGroupId(nextId);
    router.push(`/grupo/${nextId}`);
  }

  function handleOpenModal(gap: SharedGap | null) {
    setSelectedGap(gap ?? matchResult.bestGap);
    setModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        groups={DEMO_GROUPS}
        selectedGroupId={group.id}
        onSelectGroup={handleSelectGroup}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Menos chats. Más encuentros.
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Su próximo hueco, juntos.
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Cruza los horarios de tu grupo y encuentra tiempo para lo que
              importa.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-sm">
              <CalendarDays className="h-4 w-4 text-slate-400" />
              Matriz semanal · 60 bloques
            </span>
            <button
              type="button"
              onClick={() => handleOpenModal(matchResult.bestGap)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Zap className="h-4 w-4" />
              Tutoría flash
            </button>
          </div>
        </div>

        {matchResult.bestGap && (
          <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
                <Sparkles className="h-4 w-4" />
                Hueco compartido (Todos libres -{" "}
                {matchResult.bestGap.duracionHoras}h)
              </span>
              <p className="mt-1 text-sm font-medium text-slate-800">
                {matchResult.bestGap.diaNombre},{" "}
                {formatHour(matchResult.bestGap.horaInicio)}–
                {formatHour(matchResult.bestGap.horaFin)} · Un buen momento para
                estudiar en equipo.
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleOpenModal(matchResult.bestGap)}
              className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 shadow-sm transition hover:bg-emerald-600 hover:text-white"
            >
              {group.miembros.length} de {group.miembros.length} disponibles
            </button>
          </section>
        )}

        <section className="mt-6">
          <MatrizSemanal
            miembros={group.miembros}
            sharedVector={matchResult.sharedVector}
            sharedGaps={matchResult.sharedGaps}
            onSelectGap={(gap) => handleOpenModal(gap)}
          />
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Tutorías flash activas en este horario
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {tutorias.length} solicitudes registradas
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tutorias.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-600">
                    {item.estado}
                  </span>
                  <span className="text-slate-400">{item.createdAt}</span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-slate-900">
                  {item.tema}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  📍 {item.puntoEncuentro} · {formatHour(item.horaInicio)}–
                  {formatHour(item.horaFin)}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Solicita: <strong>{item.solicitanteNombre}</strong> · Invita:{" "}
                  <strong>{item.recompensa}</strong>
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ModalTutoria
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        availableCount={group.miembros.length}
        selectedGap={selectedGap}
        onCreated={(nueva) => setTutorias((prev) => [nueva, ...prev])}
      />
    </div>
  );
}
