import { BAR_WEIGHT, type Equipment, type PlannedExercise } from "../shared/plan.ts";

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

/** The plates for one side of the bar, and any weight they can't make up. */
export function platesPerSide(barAndPlates: number): { plates: number[]; missing: number } {
  let left = (barAndPlates - BAR_WEIGHT) / 2;
  const plates: number[] = [];
  for (const plate of PLATES) {
    while (left >= plate) {
      plates.push(plate);
      left -= plate;
    }
  }
  return { plates, missing: Math.max(0, left) };
}

export const kg = (weight: number) => `${Number(weight.toFixed(2))} kg`;

export function describeWeight(exercise: PlannedExercise): string {
  const weights = exercise.setWeights ?? [exercise.weight];
  const lowest = Math.min(...weights);
  const highest = Math.max(...weights);
  const range = lowest === highest ? kg(lowest) : `${kg(lowest).replace(" kg", "")} to ${kg(highest)}`;
  return exercise.equipment === "dumbbell" ? `2 × ${range}` : range;
}

export function describeLoad(equipment: Equipment, weight: number): string {
  if (equipment === "dumbbell") {
    return `Two ${kg(weight)} dumbbells`;
  }
  if (equipment === "machine") {
    return `${kg(weight)} on the stack`;
  }
  const { plates, missing } = platesPerSide(weight);
  const load = plates.length
    ? `${BAR_WEIGHT} kg bar + ${plates.join(" + ")} kg on each side`
    : `${BAR_WEIGHT} kg bar, no plates`;
  return missing ? `${load}. Your plates can't make the last ${kg(missing * 2)}.` : load;
}
