import type { Equipment, MuscleGroup, PlannedExercise } from "../shared/plan.ts";

function exercise(
  muscleGroup: MuscleGroup,
  name: string,
  equipment: Equipment,
  weight: number,
  warmupSets: number,
  mainSets: number,
  targetReps: number,
  restSeconds: number,
): Omit<PlannedExercise, "id"> {
  return {
    name,
    muscleGroup,
    equipment,
    weight,
    warmupSets,
    mainSets,
    targetReps,
    restSeconds,
    setWeights: null,
    autoProgression: true,
  };
}

/** What a new user starts with. The weights are placeholders to edit. */
export const STARTER_PLAN = [
  {
    name: "Push",
    exercises: [
      exercise("Chest", "Bench press", "bar", 40, 2, 3, 10, 120),
      exercise("Chest", "Incline dumbbell press", "dumbbell", 18, 1, 3, 10, 120),
      exercise("Chest", "Dumbbell fly", "dumbbell", 12, 0, 3, 12, 90),
      exercise("Shoulders", "Overhead press", "bar", 27.5, 1, 3, 8, 120),
      exercise("Shoulders", "Lateral raise", "dumbbell", 7, 0, 3, 15, 60),
      exercise("Triceps", "Cable pushdown", "machine", 30, 0, 3, 12, 60),
      exercise("Triceps", "Overhead extension", "machine", 25, 0, 3, 12, 60),
    ],
  },
  {
    name: "Pull",
    exercises: [
      exercise("Back", "Deadlift", "bar", 85, 3, 2, 6, 180),
      exercise("Back", "Barbell row", "bar", 45, 1, 3, 10, 120),
      exercise("Back", "Lat pulldown", "machine", 50, 0, 3, 10, 90),
      exercise("Back", "Seated row", "machine", 45, 0, 3, 10, 90),
      exercise("Biceps", "Barbell curl", "bar", 25, 0, 3, 10, 90),
      exercise("Biceps", "Hammer curl", "dumbbell", 10, 0, 3, 12, 60),
    ],
  },
  {
    name: "Legs",
    exercises: [
      exercise("Legs", "Squat", "bar", 70, 3, 3, 8, 180),
      exercise("Legs", "Leg press", "machine", 120, 1, 3, 10, 150),
      exercise("Legs", "Romanian deadlift", "bar", 60, 1, 3, 10, 120),
      exercise("Legs", "Leg curl", "machine", 35, 0, 2, 12, 90),
      exercise("Legs", "Calf raise", "machine", 60, 0, 2, 15, 60),
    ],
  },
  {
    name: "Upper",
    exercises: [
      exercise("Chest", "Bench press", "bar", 40, 2, 3, 10, 120),
      exercise("Chest", "Incline dumbbell press", "dumbbell", 16, 0, 3, 10, 120),
      exercise("Back", "Barbell row", "bar", 42.5, 1, 3, 10, 120),
      exercise("Back", "Lat pulldown", "machine", 47.5, 0, 3, 10, 90),
      exercise("Shoulders", "Overhead press", "bar", 25, 0, 3, 8, 120),
      exercise("Shoulders", "Lateral raise", "dumbbell", 7, 0, 3, 15, 60),
      exercise("Biceps", "Barbell curl", "bar", 25, 0, 3, 10, 60),
      exercise("Triceps", "Cable pushdown", "machine", 30, 0, 3, 12, 60),
    ],
  },
  {
    name: "Lower",
    exercises: [
      exercise("Legs", "Squat", "bar", 65, 2, 3, 10, 180),
      exercise("Legs", "Hip thrust", "bar", 80, 1, 3, 10, 150),
      exercise("Legs", "Leg extension", "machine", 45, 0, 3, 12, 90),
      exercise("Legs", "Leg curl", "machine", 35, 0, 2, 12, 90),
      exercise("Legs", "Calf raise", "machine", 60, 0, 2, 15, 60),
    ],
  },
];
