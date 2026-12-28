import type { Plan, PlannedExercise } from "../shared/plan.ts";

export class SignedOutError extends Error {}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      // Makes Cloudflare Access answer an expired login with 401, not a redirect
      "X-Requested-With": "XMLHttpRequest",
    },
  });
  if (response.status === 401) {
    throw new SignedOutError();
  }
  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}`);
  }
  return response;
}

export async function loadPlan(): Promise<Plan> {
  return (await request("/api/plan")).json();
}

export async function saveDay(dayId: string, exercises: PlannedExercise[]): Promise<void> {
  await request(`/api/days/${dayId}`, { method: "PUT", body: JSON.stringify({ exercises }) });
}
