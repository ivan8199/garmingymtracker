import { useId, useState } from "react";
import { parseNumber } from "./format.ts";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  parse?: (text: string) => number;
  onChange: (value: number) => void;
}

/** A value to step with − and +, or to type. */
export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  parse = parseNumber,
  onChange,
}: Props) {
  const id = useId();
  // What is being typed, or null when nobody is typing
  const [draft, setDraft] = useState<string | null>(null);

  const set = (next: number) => {
    const allowed = Math.min(max, Math.max(min, next));
    if (allowed !== value) {
      onChange(allowed);
    }
  };
  const commit = () => {
    const typed = draft === null ? NaN : parse(draft);
    setDraft(null);
    if (!Number.isNaN(typed)) {
      // Weights go to 0.25 kg, everything else is whole
      set(step % 1 ? Math.round(typed * 4) / 4 : Math.round(typed));
    }
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="stepper">
        <button aria-label={`Less: ${label}`} disabled={value <= min} onClick={() => set(value - step)}>
          −
        </button>
        <input
          id={id}
          type="text"
          autoComplete="off"
          value={draft ?? format(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
        <button aria-label={`More: ${label}`} disabled={value >= max} onClick={() => set(value + step)}>
          +
        </button>
      </div>
    </div>
  );
}
