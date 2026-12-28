import type { PlannedExercise } from "../shared/plan.ts";
import { clock, plural } from "./format.ts";
import { groupExercises, moveExercise, moveGroup } from "./planEdits.ts";
import { describeWeight } from "./weights.ts";

interface Props {
  exercises: PlannedExercise[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onReorder: (exercises: PlannedExercise[]) => void;
}

export function ExerciseList({ exercises, selectedId, onSelect, onReorder }: Props) {
  const groups = groupExercises(exercises);
  if (groups.length === 0) {
    return <p className="empty">No exercises yet. Add the first one to plan this day.</p>;
  }
  return groups.map(({ muscleGroup, exercises: inGroup }, groupIndex) => (
    <div key={muscleGroup}>
      <div className="group-head">
        <h2>{muscleGroup}</h2>
        {groups.length > 1 && (
          <MoveButtons
            name={muscleGroup}
            first={groupIndex === 0}
            last={groupIndex === groups.length - 1}
            onMove={(step) => onReorder(moveGroup(exercises, muscleGroup, step))}
          />
        )}
      </div>
      <ul>
        {inGroup.map((e, index) => (
          <li key={e.id} className={e.id === selectedId ? "selected" : undefined}>
            <button
              className="exercise"
              aria-pressed={e.id === selectedId}
              onClick={() => onSelect(e.id)}
            >
              <span>
                <span className="exercise-name">{e.name}</span>
                <span className="muted">
                  {e.warmupSets > 0 && `${plural(e.warmupSets, "warm-up")}, then `}
                  {e.mainSets} × {e.targetReps}, rest {clock(e.restSeconds)}
                </span>
              </span>
              <span className="exercise-weight">{describeWeight(e)}</span>
            </button>
            <MoveButtons
              name={e.name}
              first={index === 0}
              last={index === inGroup.length - 1}
              onMove={(step) => onReorder(moveExercise(exercises, e.id, step))}
            />
          </li>
        ))}
      </ul>
    </div>
  ));
}

function MoveButtons(props: {
  name: string;
  first: boolean;
  last: boolean;
  onMove: (step: -1 | 1) => void;
}) {
  return (
    <span className="move">
      <button
        aria-label={`Move ${props.name} up`}
        disabled={props.first}
        onClick={() => props.onMove(-1)}
      >
        <Chevron path="M4 11l5-5 5 5" />
      </button>
      <button
        aria-label={`Move ${props.name} down`}
        disabled={props.last}
        onClick={() => props.onMove(1)}
      >
        <Chevron path="M4 7l5 5 5-5" />
      </button>
    </span>
  );
}

function Chevron({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={path} />
    </svg>
  );
}
