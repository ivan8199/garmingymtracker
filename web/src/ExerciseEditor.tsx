import { useEffect, useRef, useState } from "react";
import {
  type Equipment,
  LIMITS,
  minWeight,
  MUSCLE_GROUPS,
  type MuscleGroup,
  type PlannedExercise,
} from "../shared/plan.ts";
import { BarbellDrawing } from "./BarbellDrawing.tsx";
import { clock, parseClock, parseNumber } from "./format.ts";
import { NumberField } from "./NumberField.tsx";
import { describeLoad, kg } from "./weights.ts";

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  bar: "Barbell",
  dumbbell: "Dumbbells",
  machine: "Machine or cable",
};

interface Props {
  exercise: PlannedExercise;
  /** Names already in the plan, offered while typing */
  names: string[];
  focusName: boolean;
  onChange: (change: Partial<PlannedExercise>) => void;
  onRemove: () => void;
}

export function ExerciseEditor({ exercise, names, focusName, onChange, onRemove }: Props) {
  const { equipment, setWeights } = exercise;
  const heaviest = setWeights ? Math.max(...setWeights) : exercise.weight;
  const weightField = {
    format: kg,
    parse: parseNumber,
    step: equipment === "dumbbell" ? 1 : 2.5,
    min: minWeight(equipment),
    max: LIMITS.weight.max,
  };

  return (
    <section className="card" aria-label={`Edit ${exercise.name}`}>
      <NameInput
        name={exercise.name}
        names={names}
        focus={focusName}
        onChange={(name) => onChange({ name })}
      />

      <div className="selects">
        <label>
          <span className="muted">Muscle group</span>
          <select
            value={exercise.muscleGroup}
            onChange={(e) => onChange({ muscleGroup: e.target.value as MuscleGroup })}
          >
            {MUSCLE_GROUPS.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="muted">Equipment</span>
          <select
            value={equipment}
            onChange={(e) => onChange({ equipment: e.target.value as Equipment })}
          >
            {Object.entries(EQUIPMENT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="load">
        {equipment === "bar" && <BarbellDrawing weight={heaviest} />}
        <p>{describeLoad(equipment, heaviest)}</p>
      </div>

      {setWeights ? (
        setWeights.map((weight, i) => (
          <NumberField
            key={i}
            {...weightField}
            label={`Set ${i + 1} weight${equipment === "dumbbell" ? " per hand" : ""}`}
            value={weight}
            onChange={(w) => onChange({ setWeights: setWeights.with(i, w) })}
          />
        ))
      ) : (
        <NumberField
          {...weightField}
          label={equipment === "dumbbell" ? "Weight per hand" : "Weight"}
          value={exercise.weight}
          onChange={(weight) => onChange({ weight })}
        />
      )}
      <NumberField
        label="Warm-up sets"
        value={exercise.warmupSets}
        {...LIMITS.warmupSets}
        onChange={(warmupSets) => onChange({ warmupSets })}
      />
      <NumberField
        label="Main sets"
        value={exercise.mainSets}
        {...LIMITS.mainSets}
        onChange={(mainSets) => onChange({ mainSets })}
      />
      <NumberField
        label="Reps"
        value={exercise.targetReps}
        {...LIMITS.targetReps}
        onChange={(targetReps) => onChange({ targetReps })}
      />
      <NumberField
        label="Rest before the watch vibrates"
        value={exercise.restSeconds}
        {...LIMITS.restSeconds}
        step={15}
        format={clock}
        parse={parseClock}
        onChange={(restSeconds) => onChange({ restSeconds })}
      />

      <label className="check">
        <input
          type="checkbox"
          checked={setWeights === null}
          onChange={(e) =>
            onChange(
              e.target.checked
                ? { setWeights: null, weight: heaviest }
                : { setWeights: Array(exercise.mainSets).fill(exercise.weight) },
            )
          }
        />
        Same weight for every set
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={exercise.autoProgression}
          onChange={(e) => onChange({ autoProgression: e.target.checked })}
        />
        Suggest 2.5 kg more after I hit every rep
      </label>
      <button className="remove" onClick={onRemove}>
        Remove exercise
      </button>
    </section>
  );
}

function NameInput(props: {
  name: string;
  names: string[];
  focus: boolean;
  onChange: (name: string) => void;
}) {
  const [draft, setDraft] = useState(props.name);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (props.focus) {
      input.current?.select();
    }
  }, [props.focus]);

  const commit = () => {
    const name = draft.trim() || props.name;
    setDraft(name);
    if (name !== props.name) {
      props.onChange(name);
    }
  };
  return (
    <label className="name">
      <span className="muted">Exercise</span>
      <input
        ref={input}
        type="text"
        list="exercise-names"
        autoComplete="off"
        maxLength={LIMITS.nameLength}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
      />
      <datalist id="exercise-names">
        {props.names.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
    </label>
  );
}
