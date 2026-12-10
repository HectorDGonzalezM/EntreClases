export const DAYS_OF_WEEK = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
] as const;

export const FIRST_HOUR = 8;
export const HOURS_PER_DAY = 12; // 08:00 a 20:00
export const TOTAL_WEEK_BLOCKS = DAYS_OF_WEEK.length * HOURS_PER_DAY; // 60 bloques

export type Bit = 0 | 1;
export type AvailabilityVector = Bit[]; // longitud 60 (1 = libre, 0 = ocupado)

export type EstadoTutoria =
  | "BORRADOR"
  | "PUBLICADA"
  | "ACEPTADA"
  | "FINALIZADA";

export type RecompensaTutoria = "CAFE" | "ALMUERZO" | "AGRADECIMIENTO";

export interface ClassBlock {
  id: string;
  diaSemana: number; // 0 = Lunes .. 4 = Viernes
  horaInicio: number; // 8..19
  horaFin: number; // 9..20
  materia: string;
  aula: string;
  ownerName?: string;
}

export interface StudentMember {
  id: string;
  nombre: string;
  iniciales: string;
  carrera: string;
  semestre: number;
  reputacion: number;
  color: string;
  bloques: ClassBlock[];
}

export interface StudyGroup {
  id: string;
  nombre: string;
  materia: string;
  codigoInvite: string;
  miembros: StudentMember[];
}

export interface SharedGap {
  diaSemana: number;
  diaNombre: string;
  horaInicio: number;
  horaFin: number;
  duracionHoras: number;
}

export interface GroupMatchResult {
  grupoId: string;
  totalMiembros: number;
  sharedVector: AvailabilityVector;
  sharedGaps: SharedGap[];
  bestGap: SharedGap | null;
}

export interface TutoringRequest {
  id: string;
  tema: string;
  puntoEncuentro: string;
  recompensa: RecompensaTutoria;
  estado: EstadoTutoria;
  diaSemana: number;
  horaInicio: number;
  horaFin: number;
  solicitanteNombre: string;
  tutorNombre?: string;
  createdAt: string;
}
