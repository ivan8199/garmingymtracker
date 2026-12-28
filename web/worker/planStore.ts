import type { PlannedExercise, WorkoutDay } from "../shared/plan.ts";
import { STARTER_PLAN } from "./starterPlan.ts";

interface PlannedExerciseRow {
  id: string;
  day_id: string;
  name: string;
  muscle_group: PlannedExercise["muscleGroup"];
  equipment: PlannedExercise["equipment"];
  warmup_sets: number;
  main_sets: number;
  target_reps: number;
  weight: number;
  set_weights: string | null;
  rest_seconds: number;
  auto_progression: number;
}

/** The user's id. The first sign-in creates the user with the starter plan. */
export async function findOrCreateUser(db: D1Database, email: string): Promise<string> {
  const find = () =>
    db.prepare("SELECT id FROM users WHERE email = ?").bind(email).first<string>("id");
  const existing = await find();
  if (existing) {
    return existing;
  }

  const userId = crypto.randomUUID();
  const statements = [
    db.prepare("INSERT INTO users (id, email) VALUES (?, ?)").bind(userId, email),
  ];
  STARTER_PLAN.forEach((day, position) => {
    const dayId = crypto.randomUUID();
    statements.push(
      db
        .prepare("INSERT INTO workout_days (id, user_id, name, position) VALUES (?, ?, ?, ?)")
        .bind(dayId, userId, day.name, position),
      ...insertExercises(
        db,
        userId,
        dayId,
        day.exercises.map((e) => ({ ...e, id: crypto.randomUUID() })),
      ),
    );
  });
  try {
    await db.batch(statements);
    return userId;
  } catch (error) {
    // Two first requests at once: the other one created the user
    const winner = await find();
    if (winner) {
      return winner;
    }
    throw error;
  }
}

export async function loadDays(db: D1Database, userId: string): Promise<WorkoutDay[]> {
  const [days, exercises] = await db.batch([
    db
      .prepare("SELECT id, name FROM workout_days WHERE user_id = ? ORDER BY position")
      .bind(userId),
    db
      .prepare(
        `SELECT p.*, e.name FROM planned_exercises p
         JOIN exercises e ON e.id = p.exercise_id
         JOIN workout_days d ON d.id = p.day_id
         WHERE d.user_id = ? ORDER BY p.position`,
      )
      .bind(userId),
  ]);
  const rows = exercises!.results as PlannedExerciseRow[];
  return (days!.results as { id: string; name: string }[]).map((day) => ({
    ...day,
    exercises: rows.filter((row) => row.day_id === day.id).map(fromRow),
  }));
}

/** Replaces all exercises of a day. Returns false when the user has no such day. */
export async function saveDay(
  db: D1Database,
  userId: string,
  dayId: string,
  exercises: PlannedExercise[],
): Promise<boolean> {
  const day = await db
    .prepare("SELECT id FROM workout_days WHERE id = ? AND user_id = ?")
    .bind(dayId, userId)
    .first();
  if (!day) {
    return false;
  }
  await db.batch([
    db.prepare("DELETE FROM planned_exercises WHERE day_id = ?").bind(dayId),
    ...insertExercises(db, userId, dayId, exercises),
    // Names no day uses any more, such as a typo that was corrected
    db
      .prepare(
        `DELETE FROM exercises WHERE user_id = ?
         AND id NOT IN (SELECT exercise_id FROM planned_exercises)`,
      )
      .bind(userId),
    db
      .prepare(
        "UPDATE workout_days SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?",
      )
      .bind(dayId),
  ]);
  return true;
}

function insertExercises(
  db: D1Database,
  userId: string,
  dayId: string,
  exercises: PlannedExercise[],
): D1PreparedStatement[] {
  return exercises.flatMap((e, position) => [
    db
      .prepare(
        `INSERT INTO exercises (id, user_id, name) VALUES (?, ?, ?)
         ON CONFLICT (user_id, name) DO UPDATE SET name = excluded.name`,
      )
      .bind(crypto.randomUUID(), userId, e.name),
    db
      .prepare(
        `INSERT INTO planned_exercises (id, day_id, exercise_id, position, muscle_group,
           equipment, warmup_sets, main_sets, target_reps, weight, set_weights, rest_seconds,
           auto_progression)
         VALUES (?, ?, (SELECT id FROM exercises WHERE user_id = ? AND name = ?),
           ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        e.id,
        dayId,
        userId,
        e.name,
        position,
        e.muscleGroup,
        e.equipment,
        e.warmupSets,
        e.mainSets,
        e.targetReps,
        e.weight,
        e.setWeights && JSON.stringify(e.setWeights),
        e.restSeconds,
        e.autoProgression ? 1 : 0,
      ),
  ]);
}

function fromRow(row: PlannedExerciseRow): PlannedExercise {
  return {
    id: row.id,
    name: row.name,
    muscleGroup: row.muscle_group,
    equipment: row.equipment,
    warmupSets: row.warmup_sets,
    mainSets: row.main_sets,
    targetReps: row.target_reps,
    weight: row.weight,
    setWeights: row.set_weights === null ? null : JSON.parse(row.set_weights),
    restSeconds: row.rest_seconds,
    autoProgression: row.auto_progression === 1,
  };
}
