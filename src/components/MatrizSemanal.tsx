"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { formatHour, toBlockIndex } from "@/lib/matchEngine";
import {
  DAYS_OF_WEEK,
  FIRST_HOUR,
  HOURS_PER_DAY,
  SharedGap,
  StudentMember,
} from "@/lib/types";

interface MatrizSemanalProps {
  miembros: StudentMember[];
  sharedVector: (0 | 1)[];
  sharedGaps: SharedGap[];
  onSelectGap: (gap: SharedGap) => void;
}

interface CellClassSummary {
  materia: string;
  aula: string;
  owners: string[];
}

export function MatrizSemanal({
  miembros,
  sharedVector,
  sharedGaps,
  onSelectGap,
}: MatrizSemanalProps) {
  const [showFullDay, setShowFullDay] = useState(false);
  const visibleHoursCount = showFullDay ? HOURS_PER_DAY : 9; // 08:00-17:00 compacto o 08:00-20:00 completo

  const gapStartsMap = useMemo(() => {
    const map = new Map<string, SharedGap>();
    for (const gap of sharedGaps) {
      map.set(`${gap.diaSemana}-${gap.horaInicio}`, gap);
    }
    return map;
  }, [sharedGaps]);

  const gapCoveredSet = useMemo(() => {
    const set = new Set<string>();
    for (const gap of sharedGaps) {
      for (let h = gap.horaInicio; h < gap.horaFin; h += 1) {
        set.add(`${gap.diaSemana}-${h}`);
      }
    }
    return set;
  }, [sharedGaps]);

  function getCellClasses(dayIndex: number, hour: number): CellClassSummary[] {
    const grouped = new Map<string, CellClassSummary>();

    for (const member of miembros) {
      const match = member.bloques.find(
        (b) =>
          b.diaSemana === dayIndex && b.horaInicio <= hour && hour < b.horaFin
      );
      if (!match) continue;

      const key = `${match.materia}::${match.aula}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.owners.push(member.nombre);
      } else {
        grouped.set(key, {
          materia: match.materia,
          aula: match.aula,
          owners: [member.nombre],
        });
      }
    }

    return Array.from(grouped.values());
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="w-20 px-3 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Hora
              </th>
              {DAYS_OF_WEEK.map((day, idx) => (
                <th
                  key={day}
                  className={`px-2.5 py-3 text-sm font-semibold ${
                    idx === 2 ? "text-blue-600" : "text-slate-800"
                  }`}
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: visibleHoursCount }, (_, offset) => {
              const hour = FIRST_HOUR + offset;
              return (
                <tr key={hour} className="align-top">
                  <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-slate-400">
                    {formatHour(hour)}–{formatHour(hour + 1)}
                  </td>

                  {DAYS_OF_WEEK.map((_, dayIndex) => {
                    const cellKey = `${dayIndex}-${hour}`;
                    const gapStart = gapStartsMap.get(cellKey);
                    const isCoveredByGap = gapCoveredSet.has(cellKey);
                    const idx = toBlockIndex(dayIndex, hour);
                    const isSingleFree = idx !== -1 && sharedVector[idx] === 1;
                    const classes = getCellClasses(dayIndex, hour);

                    if (gapStart) {
                      return (
                        <td key={cellKey} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectGap(gapStart)}
                            className="group flex w-full flex-col rounded-xl bg-emerald-500 px-3 py-2.5 text-left text-white shadow-sm transition hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                          >
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide">
                              <Sparkles className="h-3.5 w-3.5" />
                              Todos libres
                            </span>
                            <span className="mt-0.5 text-xs font-medium text-emerald-50">
                              {formatHour(gapStart.horaInicio)}–
                              {formatHour(gapStart.horaFin)} ·{" "}
                              {gapStart.duracionHoras}h
                            </span>
                            <span className="mt-1 text-[11px] text-emerald-100 opacity-90 group-hover:underline">
                              Clic para pedir tutoría o estudio
                            </span>
                          </button>
                        </td>
                      );
                    }

                    if (isCoveredByGap) {
                      return (
                        <td key={cellKey} className="p-1.5">
                          <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-700">
                            Continúa hueco compartido
                          </div>
                        </td>
                      );
                    }

                    if (classes.length > 0) {
                      return (
                        <td key={cellKey} className="p-1.5">
                          <div className="space-y-1">
                            {classes.slice(0, 2).map((item) => {
                              const ownerLabel =
                                item.owners.length === miembros.length
                                  ? "Todo el grupo"
                                  : item.owners.join(" y ");

                              return (
                                <div
                                  key={`${item.materia}-${item.aula}`}
                                  className="rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 py-2"
                                >
                                  <p className="text-xs font-semibold text-slate-800">
                                    {item.materia} · {item.aula}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-slate-500">
                                    {ownerLabel}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      );
                    }

                    return (
                      <td key={cellKey} className="p-1.5">
                        <div className="flex h-12 items-center rounded-xl px-3 text-xs text-slate-400">
                          {isSingleFree ? (
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                              Libre (1h)
                            </span>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
            Clases del grupo
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Hueco compartido
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowFullDay((prev) => !prev)}
          className="font-medium text-blue-600 hover:underline"
        >
          {showFullDay
            ? "Ver jornada compacta (08:00–17:00)"
            : "Ver matriz completa de 12h (hasta 20:00)"}
        </button>
      </div>
    </div>
  );
}
