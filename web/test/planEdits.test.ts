import { describe, expect, it } from "vitest";
import type { MuscleGroup, PlannedExercise } from "../shared/plan.ts";
import { clock, parseClock, parseNumber } from "../src/format.ts";
import { editExercise, moveExercise, moveGroup, newExercise } from "../src/planEdits.ts";
import { describeLoad, describeWeight, platesPerSide } from "../src/weights.ts";

const exercise = (id: string, muscleGroup: MuscleGroup): PlannedExercise => ({
  ...newExercise(muscleGroup),
  id,
});
const day = [
  exercise("bench", "Chest"),
  exercise("fly", "Chest"),
  exercise("press", "Shoulders"),
  exercise("dip", "Triceps"),
];
const ids = (exercises: PlannedExercise[]) => exercises.map((e) => e.id).join(" ");

describe("ordering", () => {
  it("moves an exercise within its muscle group only", () => {
    expect(ids(moveExercise(day, "fly", -1))).toBe("fly bench press dip");
    expect(ids(moveExercise(day, "fly", 1))).toBe("bench fly press dip");
  });

  it("moves a whole muscle group", () => {
    expect(ids(moveGroup(day, "Shoulders", -1))).toBe("press bench fly dip");
    expect(ids(moveGroup(day, "Triceps", 1))).toBe("bench fly press dip");
  });

  it("keeps groups together when an exercise changes group", () => {
    expect(ids(editExercise(day, "bench", { muscleGroup: "Triceps" }))).toBe("bench dip fly press");
  });
});

describe("editing", () => {
  const edit = (from: Partial<PlannedExercise>, change: Partial<PlannedExercise>) =>
    editExercise([{ ...day[0]!, ...from }], "bench", change)[0]!;

  it("keeps one weight per main set", () => {
    const from = { mainSets: 2, setWeights: [40, 45] };
    expect(edit(from, { mainSets: 3 }).setWeights).toEqual([40, 45, 45]);
    expect(edit(from, { mainSets: 1 }).setWeights).toEqual([40]);
  });

  it("raises weights to the empty bar when switching to a barbell", () => {
    const changed = edit({ weight: 8, mainSets: 2, setWeights: [8, 30] }, { equipment: "bar" });
    expect(changed.weight).toBe(20);
    expect(changed.setWeights).toEqual([20, 30]);
  });
});

describe("weights", () => {
  it("splits a bar into plates per side", () => {
    expect(platesPerSide(42.5)).toEqual({ plates: [10, 1.25], missing: 0 });
    expect(platesPerSide(120)).toEqual({ plates: [25, 25], missing: 0 });
    expect(platesPerSide(20)).toEqual({ plates: [], missing: 0 });
    expect(describeLoad("bar", 41)).toContain("can't make the last 1 kg");
  });

  it("describes ranges and pairs of dumbbells", () => {
    expect(describeWeight({ ...day[0]!, setWeights: [40, 42.5] })).toBe("40 to 42.5 kg");
    expect(describeWeight({ ...day[0]!, equipment: "dumbbell", weight: 18 })).toBe("2 × 18 kg");
  });
});

describe("typed values", () => {
  it("reads what people type", () => {
    expect(parseNumber("42,5 kg")).toBe(42.5);
    expect(parseNumber("lots")).toBeNaN();
    expect(parseClock("1:30")).toBe(90);
    expect(parseClock("90")).toBe(90);
    expect(clock(605)).toBe("10:05");
  });
});
