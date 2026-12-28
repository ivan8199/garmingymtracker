CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE workout_days (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  name TEXT NOT NULL,
  position INTEGER NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (user_id, position)
);

-- One row per exercise name, so bench press on push day and on upper day
-- share one history.
CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id),
  name TEXT NOT NULL COLLATE NOCASE,
  UNIQUE (user_id, name)
);

CREATE TABLE planned_exercises (
  id TEXT PRIMARY KEY,
  day_id TEXT NOT NULL REFERENCES workout_days (id),
  exercise_id TEXT NOT NULL REFERENCES exercises (id),
  position INTEGER NOT NULL,
  muscle_group TEXT NOT NULL,
  equipment TEXT NOT NULL CHECK (equipment IN ('bar', 'dumbbell', 'machine')),
  warmup_sets INTEGER NOT NULL,
  main_sets INTEGER NOT NULL,
  target_reps INTEGER NOT NULL,
  -- In kg. A bar weight includes the bar, a dumbbell weight is per hand.
  weight REAL NOT NULL,
  -- JSON array with one weight per main set, or NULL when they all use `weight`
  set_weights TEXT,
  rest_seconds INTEGER NOT NULL,
  auto_progression INTEGER NOT NULL
);

CREATE INDEX planned_exercises_day ON planned_exercises (day_id, position);
CREATE INDEX planned_exercises_exercise ON planned_exercises (exercise_id);
