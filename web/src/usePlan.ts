import { useCallback, useEffect, useRef, useState } from "react";
import type { PlannedExercise, WorkoutDay } from "../shared/plan.ts";
import { loadPlan, saveDay, SignedOutError } from "./api.ts";

export type SaveStatus = "idle" | "saving" | "saved" | "failed" | "signed-out";

const SAVE_DELAY_MS = 600;

/** Loads the plan and saves each changed day shortly after the last change. */
export function usePlan() {
  const [email, setEmail] = useState("");
  const [days, setDays] = useState<WorkoutDay[] | null>(null);
  const [loadError, setLoadError] = useState<"failed" | "signed-out" | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  // The newest unsaved exercises of each changed day
  const unsaved = useRef(new Map<string, PlannedExercise[]>());
  const timer = useRef<number>(undefined);
  const saving = useRef(false);

  useEffect(() => {
    loadPlan().then(
      (plan) => {
        setEmail(plan.email);
        setDays(plan.days);
      },
      (error) => setLoadError(error instanceof SignedOutError ? "signed-out" : "failed"),
    );
  }, []);

  // One request at a time, so an older version can't overwrite a newer one
  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (saving.current) {
      return;
    }
    saving.current = true;
    setStatus("saving");
    try {
      for (let next; (next = unsaved.current.entries().next().value); ) {
        const [dayId, exercises] = next;
        await saveDay(dayId, exercises);
        if (unsaved.current.get(dayId) === exercises) {
          unsaved.current.delete(dayId);
        }
      }
      setStatus("saved");
    } catch (error) {
      setStatus(error instanceof SignedOutError ? "signed-out" : "failed");
    } finally {
      saving.current = false;
    }
  }, []);

  const changeDay = useCallback(
    (dayId: string, exercises: PlannedExercise[]) => {
      setDays((all) => all && all.map((d) => (d.id === dayId ? { ...d, exercises } : d)));
      unsaved.current.set(dayId, exercises);
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = window.setTimeout(save, SAVE_DELAY_MS);
    },
    [save],
  );

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (unsaved.current.size > 0) {
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return { email, days, loadError, status, changeDay, retrySave: save };
}
