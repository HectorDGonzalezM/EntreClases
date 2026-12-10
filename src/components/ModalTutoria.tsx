"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatHour } from "@/lib/matchEngine";
import {
  RecompensaTutoria,
  SharedGap,
  TutoringRequest,
} from "@/lib/types";

interface ModalTutoriaProps {
  open: boolean;
  onClose: () => void;
  availableCount: number;
  selectedGap: SharedGap | null;
  onCreated: (tutoria: TutoringRequest) => void;
}

const REWARDS: { value: RecompensaTutoria; label: string; emoji: string }[] = [
  { value: "CAFE", label: "Café", emoji: "☕" },
  { value: "ALMUERZO", label: "Almuerzo", emoji: "🥪" },
  { value: "AGRADECIMIENTO", label: "Agradecimiento", emoji: "⭐" },
];

export function ModalTutoria({
  open,
  onClose,
  availableCount,
  selectedGap,
  onCreated,
}: ModalTutoriaProps) {
  const [tema, setTema] = useState("Integrales por partes");
  const [puntoEncuentro, setPuntoEncuentro] = useState("Biblioteca Piso 2");
  const [recompensa, setRecompensa] = useState<RecompensaTutoria>("CAFE");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/tutorias", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tema,
          puntoEncuentro,
          recompensa,
          diaSemana: selectedGap?.diaSemana ?? 2,
          horaInicio: selectedGap?.horaInicio ?? 12,
          horaFin: selectedGap?.horaFin ?? 14,
          solicitanteNombre: "Héctor",
        }),
      });

      const data = (await response.json()) as {
        tutoria?: TutoringRequest;
        error?: string;
      };

      if (!response.ok || !data.tutoria) {
        setError(data.error ?? "No se pudo publicar la solicitud.");
        return;
      }

      onCreated(data.tutoria);
      onClose();
    } catch {
      setError("Error de conexión al publicar la tutoría.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-tutoria-titulo"
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl">
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {availableCount} libres ahora
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2
          id="modal-tutoria-titulo"
          className="mt-4 text-2xl font-bold tracking-tight text-slate-900"
        >
          Tutoría flash
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Un tema, un hueco y alguien que te ayuda.
          {selectedGap
            ? ` (${selectedGap.diaNombre} ${formatHour(selectedGap.horaInicio)}–${formatHour(selectedGap.horaFin)})`
            : ""}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="tema-tutoria"
              className="block text-sm font-semibold text-slate-800"
            >
              ¿Qué tema necesitas?
            </label>
            <input
              id="tema-tutoria"
              type="text"
              required
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ej. Integrales por partes"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="ubicacion-tutoria"
              className="block text-sm font-semibold text-slate-800"
            >
              Ubicación
            </label>
            <input
              id="ubicacion-tutoria"
              type="text"
              required
              value={puntoEncuentro}
              onChange={(e) => setPuntoEncuentro(e.target.value)}
              placeholder="Ej. Biblioteca Piso 2"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Invita algo a cambio
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {REWARDS.map((item) => {
                const active = recompensa === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRecompensa(item.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Publicando..."
              : "Publicar a estudiantes libres ahora"}
          </button>

          <p className="text-center text-xs text-slate-400">
            Solo lo verán estudiantes disponibles.
          </p>
        </form>
      </div>
    </div>
  );
}
