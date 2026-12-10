import {
  AvailabilityVector,
  ClassBlock,
  DAYS_OF_WEEK,
  FIRST_HOUR,
  GroupMatchResult,
  HOURS_PER_DAY,
  SharedGap,
  StudentMember,
  TOTAL_WEEK_BLOCKS,
} from "./types";

/**
 * Convierte un par (día, hora) en el índice plano dentro de la matriz binaria de 60 bloques.
 */
export function toBlockIndex(diaSemana: number, hora: number): number {
  const hourOffset = hora - FIRST_HOUR;
  if (
    diaSemana < 0 ||
    diaSemana >= DAYS_OF_WEEK.length ||
    hourOffset < 0 ||
    hourOffset >= HOURS_PER_DAY
  ) {
    return -1;
  }
  return diaSemana * HOURS_PER_DAY + hourOffset;
}

/**
 * Construye el vector binario de disponibilidad semanal de un estudiante.
 * Valor 1 = bloque libre ("hueco"), valor 0 = bloque ocupado por clase.
 */
export function buildAvailabilityVector(blocks: ClassBlock[]): AvailabilityVector {
  const vector: AvailabilityVector = Array(TOTAL_WEEK_BLOCKS).fill(1);

  for (const block of blocks) {
    const start = Math.max(FIRST_HOUR, block.horaInicio);
    const end = Math.min(FIRST_HOUR + HOURS_PER_DAY, block.horaFin);

    for (let hour = start; hour < end; hour += 1) {
      const idx = toBlockIndex(block.diaSemana, hour);
      if (idx !== -1) {
        vector[idx] = 0;
      }
    }
  }

  return vector;
}

/**
 * Calcula el cruce de disponibilidad mediante conjunción lógica bit a bit:
 * HuecoCompartido = V1 ∧ V2 ∧ ... ∧ Vn
 */
export function intersectAvailability(
  vectors: AvailabilityVector[]
): AvailabilityVector {
  if (vectors.length === 0) {
    return Array(TOTAL_WEEK_BLOCKS).fill(0);
  }

  return Array.from({ length: TOTAL_WEEK_BLOCKS }, (_, idx) => {
    const allFree = vectors.every((vec) => vec[idx] === 1);
    return allFree ? 1 : 0;
  });
}

/**
 * Agrupa bloques consecutivos libres dentro de un mismo día en intervalos legibles.
 */
export function groupSharedGaps(
  sharedVector: AvailabilityVector,
  minHours = 1
): SharedGap[] {
  const gaps: SharedGap[] = [];

  for (let day = 0; day < DAYS_OF_WEEK.length; day += 1) {
    let runStart: number | null = null;

    for (let offset = 0; offset <= HOURS_PER_DAY; offset += 1) {
      const isFree =
        offset < HOURS_PER_DAY &&
        sharedVector[day * HOURS_PER_DAY + offset] === 1;

      if (isFree && runStart === null) {
        runStart = FIRST_HOUR + offset;
      } else if (!isFree && runStart !== null) {
        const runEnd = FIRST_HOUR + offset;
        const duration = runEnd - runStart;
        if (duration >= minHours) {
          gaps.push({
            diaSemana: day,
            diaNombre: DAYS_OF_WEEK[day],
            horaInicio: runStart,
            horaFin: runEnd,
            duracionHoras: duration,
          });
        }
        runStart = null;
      }
    }
  }

  return gaps;
}

/**
 * Ejecuta el motor de intersección completo para un grupo de estudio.
 */
export function computeGroupMatch(
  grupoId: string,
  miembros: StudentMember[],
  minHours = 2
): GroupMatchResult {
  const vectors = miembros.map((m) => buildAvailabilityVector(m.bloques));
  const sharedVector = intersectAvailability(vectors);
  const sharedGaps = groupSharedGaps(sharedVector, minHours);

  const bestGap =
    sharedGaps.length > 0
      ? [...sharedGaps].sort((a, b) => b.duracionHoras - a.duracionHoras)[0]
      : null;

  return {
    grupoId,
    totalMiembros: miembros.length,
    sharedVector,
    sharedGaps,
    bestGap,
  };
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}
