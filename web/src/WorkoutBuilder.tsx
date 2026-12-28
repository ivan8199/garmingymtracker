import { useEffect, useState } from "react";
import type { PlannedExercise, WorkoutDay } from "../shared/plan.ts";
import { ExerciseEditor } from "./ExerciseEditor.tsx";
import { ExerciseList } from "./ExerciseList.tsx";
import { plural } from "./format.ts";
import { editExercise, estimateMinutes, isFull, newExercise } from "./planEdits.ts";
import type { SaveStatus } from "./usePlan.ts";

interface Props {
  days: WorkoutDay[];
  status: SaveStatus;
  onChange: (dayId: string, exercises: PlannedExercise[]) => void;
  onRetry: () => void;
}

// The open day is in the address (#pull), so a refresh or bookmark keeps it
const slug = (day: WorkoutDay) => `#${day.name.toLowerCase()}`;

function useHash() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const update = () => setHash(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return hash;
}

export function WorkoutBuilder({ days, status, onChange, onRetry }: Props) {
  const hash = useHash();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{ dayId: string; name: string; before: PlannedExercise[] }>();

  const day = days.find((d) => slug(d) === hash) ?? days[0];
  if (!day) {
    return null;
  }
  const { exercises } = day;
  const selected = exercises.find((e) => e.id === selectedId) ?? exercises[0];
  const mainSets = exercises.reduce((sum, e) => sum + e.mainSets, 0);
  const names = [...new Set(days.flatMap((d) => d.exercises.map((e) => e.name)))].sort();

  const change = (next: PlannedExercise[]) => {
    setRemoved(undefined);
    onChange(day.id, next);
  };
  const add = () => {
    const exercise = newExercise(exercises.at(-1)?.muscleGroup ?? "Chest");
    change([...exercises, exercise]);
    setSelectedId(exercise.id);
    setAddedId(exercise.id);
  };
  const remove = (exercise: PlannedExercise) => {
    const index = exercises.indexOf(exercise);
    onChange(day.id, exercises.toSpliced(index, 1));
    setSelectedId((exercises[index + 1] ?? exercises[index - 1])?.id ?? null);
    setRemoved({ dayId: day.id, name: exercise.name, before: exercises });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{day.name} day</h1>
          <p className="muted">
            {plural(exercises.length, "exercise")}, {plural(mainSets, "main set")}, about{" "}
            {plural(estimateMinutes(exercises), "minute")}
          </p>
        </div>
        <SaveNote status={status} onRetry={onRetry} />
      </div>

      <nav className="days" aria-label="Workout days">
        {days.map((d) => (
          <a key={d.id} href={slug(d)} aria-current={d === day ? "page" : undefined}>
            {d.name}
          </a>
        ))}
      </nav>

      <div className="columns">
        <section className="card list-card" aria-label="Exercises">
          <ExerciseList
            exercises={exercises}
            selectedId={selected?.id}
            onSelect={setSelectedId}
            onReorder={change}
          />
          {removed?.dayId === day.id && (
            <p className="undo" role="status">
              Removed {removed.name}.{" "}
              <button className="link" onClick={() => change(removed.before)}>
                Undo
              </button>
            </p>
          )}
          <button className="add" onClick={add} disabled={isFull(exercises)}>
            Add exercise
          </button>
        </section>

        {selected && (
          <ExerciseEditor
            key={selected.id}
            exercise={selected}
            names={names}
            focusName={selected.id === addedId}
            onChange={(edit) => change(editExercise(exercises, selected.id, edit))}
            onRemove={() => remove(selected)}
          />
        )}
      </div>
    </>
  );
}

function SaveNote({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  return (
    <div className="save-note" role="status">
      {status === "saving" && "Saving…"}
      {status === "saved" && "All changes saved"}
      {status === "failed" && (
        <>
          Your last changes aren't saved.{" "}
          <button className="link" onClick={onRetry}>
            Try again
          </button>
        </>
      )}
      {status === "signed-out" && (
        <>
          You're logged out, so your last changes aren't saved.{" "}
          <a href="/" target="_blank" rel="noreferrer">
            Log in in a new tab
          </a>
          , then{" "}
          <button className="link" onClick={onRetry}>
            save again
          </button>
        </>
      )}
    </div>
  );
}
