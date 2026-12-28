import { z } from "zod";
import {
  EQUIPMENT,
  LIMITS,
  minWeight,
  MUSCLE_GROUPS,
  type PlannedExercise,
} from "../shared/plan.ts";

const whole = ({ min, max }: { min: number; max: number }) => z.number().int().min(min).max(max);
const weight = z.number().min(LIMITS.weight.min).max(LIMITS.weight.max);

const plannedExercise: z.ZodType<PlannedExercise> = z
  .object({
    id: z.uuid(),
    name: z.string().trim().min(1).max(LIMITS.nameLength),
    muscleGroup: z.enum(MUSCLE_GROUPS),
    equipment: z.enum(EQUIPMENT),
    warmupSets: whole(LIMITS.warmupSets),
    mainSets: whole(LIMITS.mainSets),
    targetReps: whole(LIMITS.targetReps),
    weight,
    setWeights: z.array(weight).nullable(),
    restSeconds: whole(LIMITS.restSeconds),
    autoProgression: z.boolean(),
  })
  .refine((e) => e.setWeights === null || e.setWeights.length === e.mainSets, {
    message: "setWeights needs one weight per main set",
  })
  .refine((e) => [e.weight, ...(e.setWeights ?? [])].every((w) => w >= minWeight(e.equipment)), {
    message: "A bar can't weigh less than the empty bar",
  });

export const saveDayBody = z.object({
  exercises: z
    .array(plannedExercise)
    .max(LIMITS.exercisesPerDay)
    .refine((list) => new Set(list.map((e) => e.id)).size === list.length, {
      message: "Exercise ids must be unique",
    }),
});
