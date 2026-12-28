// Changes to a day's exercise list. A day keeps each muscle group's exercises
// together, so every group has one heading.

import {
  LIMITS,
  minWeight,
  type MuscleGroup,
  type PlannedExercise,
} from "../shared/plan.ts";

export interface Group {
  muscleGroup: MuscleGroup;
  exercises: PlannedExercise[];
}

export function groupExercises(exercises: PlannedExercise[]): Group[] {
  const groups: Group[] = [];
  for (const exercise of exercises) {
    const group = groups.find((g) => g.muscleGroup === exercise.muscleGroup);
    if (group) {
      group.exercises.push(exercise);
    } else {
      groups.push({ muscleGroup: exercise.muscleGroup, exercises: [exercise] });
    }
  }
  return groups;
}

const ungroup = (groups: Group[]) => groups.flatMap((g) => g.exercises);

function swapped<T>(list: T[], index: number, step: -1 | 1): T[] {
  const item = list[index];
  const neighbour = list[index + step];
  if (item === undefined || neighbour === undefined) {
    return list;
  }
  const result = [...list];
  result[index] = neighbour;
  result[index + step] = item;
  return result;
}

/** Moves an exercise one place within its muscle group. */
export function moveExercise(exercises: PlannedExercise[], id: string, step: -1 | 1) {
  return ungroup(
    groupExercises(exercises).map((g) => ({
      ...g,
      exercises: swapped(
        g.exercises,
        g.exercises.findIndex((e) => e.id === id),
        step,
      ),
    })),
  );
}

export function moveGroup(exercises: PlannedExercise[], muscleGroup: MuscleGroup, step: -1 | 1) {
  const groups = groupExercises(exercises);
  return ungroup(
    swapped(
      groups,
      groups.findIndex((g) => g.muscleGroup === muscleGroup),
      step,
    ),
  );
}

/** Applies a change and keeps weights and groups consistent with it. */
export function editExercise(
  exercises: PlannedExercise[],
  id: string,
  change: Partial<PlannedExercise>,
) {
  return ungroup(
    groupExercises(exercises.map((e) => (e.id === id ? consistent({ ...e, ...change }) : e))),
  );
}

function consistent(exercise: PlannedExercise): PlannedExercise {
  const atLeastMinimum = (w: number) => Math.max(w, minWeight(exercise.equipment));
  const { setWeights, mainSets } = exercise;
  return {
    ...exercise,
    weight: atLeastMinimum(exercise.weight),
    // An added set starts at the weight of the last one
    setWeights:
      setWeights &&
      Array.from({ length: mainSets }, (_, i) =>
        atLeastMinimum(setWeights[i] ?? setWeights.at(-1) ?? exercise.weight),
      ),
  };
}

export function newExercise(muscleGroup: MuscleGroup): PlannedExercise {
  return {
    id: crypto.randomUUID(),
    name: "New exercise",
    muscleGroup,
    equipment: "machine",
    warmupSets: 0,
    mainSets: 3,
    targetReps: 10,
    weight: 20,
    setWeights: null,
    restSeconds: 90,
    autoProgression: true,
  };
}

const SECONDS_PER_SET = 40;

/** Rough length of a day: every set takes 40 seconds plus its rest. */
export function estimateMinutes(exercises: PlannedExercise[]): number {
  const seconds = exercises.reduce(
    (sum, e) => sum + (e.warmupSets + e.mainSets) * (SECONDS_PER_SET + e.restSeconds),
    0,
  );
  return Math.round(seconds / 60);
}

export const isFull = (exercises: PlannedExercise[]) => exercises.length >= LIMITS.exercisesPerDay;
