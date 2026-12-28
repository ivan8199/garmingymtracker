// The workout plan as the API sends it and the builder edits it.

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Core",
] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const EQUIPMENT = ["bar", "dumbbell", "machine"] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const BAR_WEIGHT = 20;

export const LIMITS = {
  nameLength: 60,
  exercisesPerDay: 30,
  weight: { min: 0, max: 500 },
  warmupSets: { min: 0, max: 5 },
  mainSets: { min: 1, max: 8 },
  targetReps: { min: 1, max: 30 },
  restSeconds: { min: 15, max: 600 },
} as const;

export interface PlannedExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  warmupSets: number;
  mainSets: number;
  targetReps: number;
  /** In kg. A bar weight includes the bar, a dumbbell weight is per hand. */
  weight: number;
  /** One weight per main set, or null when every set uses `weight`. */
  setWeights: number[] | null;
  restSeconds: number;
  autoProgression: boolean;
}

export interface WorkoutDay {
  id: string;
  name: string;
  exercises: PlannedExercise[];
}

export interface Plan {
  email: string;
  days: WorkoutDay[];
}

export function minWeight(equipment: Equipment): number {
  return equipment === "bar" ? BAR_WEIGHT : LIMITS.weight.min;
}
