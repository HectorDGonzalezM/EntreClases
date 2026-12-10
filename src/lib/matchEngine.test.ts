import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAvailabilityVector,
  computeGroupMatch,
  groupSharedGaps,
  intersectAvailability,
  toBlockIndex,
} from "./matchEngine";
import { DEMO_GROUPS } from "./demoData";
import { TOTAL_WEEK_BLOCKS } from "./types";

test("buildAvailabilityVector marca bloques ocupados con 0 y libres con 1", () => {
  const vector = buildAvailabilityVector([
    {
      id: "c1",
      diaSemana: 0,
      horaInicio: 8,
      horaFin: 10,
      materia: "Cálculo II",
      aula: "Aula 302",
    },
  ]);

  assert.equal(vector.length, TOTAL_WEEK_BLOCKS);
  assert.equal(vector[toBlockIndex(0, 8)], 0);
  assert.equal(vector[toBlockIndex(0, 9)], 0);
  assert.equal(vector[toBlockIndex(0, 10)], 1);
});

test("intersectAvailability realiza conjunción bit a bit", () => {
  const v1 = buildAvailabilityVector([
    { id: "1", diaSemana: 2, horaInicio: 8, horaFin: 12, materia: "A", aula: "1" },
  ]);
  const v2 = buildAvailabilityVector([
    { id: "2", diaSemana: 2, horaInicio: 14, horaFin: 16, materia: "B", aula: "2" },
  ]);

  const shared = intersectAvailability([v1, v2]);
  const wednesdayGaps = groupSharedGaps(shared, 2).filter((g) => g.diaSemana === 2);

  assert.equal(wednesdayGaps[0]?.horaInicio, 12);
  assert.equal(wednesdayGaps[0]?.horaFin, 14);
});

test("computeGroupMatch detecta el hueco compartido del grupo demo", () => {
  const group = DEMO_GROUPS[0];
  const result = computeGroupMatch(group.id, group.miembros, 2);

  const wednesdayTwoHourGap = result.sharedGaps.find(
    (g) => g.diaSemana === 2 && g.horaInicio === 12 && g.horaFin === 14
  );

  assert.ok(wednesdayTwoHourGap, "Debe detectar el hueco del miércoles 12:00-14:00");
});
