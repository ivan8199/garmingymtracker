import { Hono } from "hono";
import type { Plan } from "../shared/plan.ts";
import { signedInEmail } from "./access.ts";
import { findOrCreateUser, loadDays, saveDay } from "./planStore.ts";
import { saveDayBody } from "./schema.ts";

const app = new Hono<{ Bindings: Env; Variables: { email: string; userId: string } }>();

app.use("/api/*", async (c, next) => {
  const email = await signedInEmail(c.req.raw, c.env);
  if (!email) {
    return c.json({ error: "Not signed in" }, 401);
  }
  c.set("email", email);
  c.set("userId", await findOrCreateUser(c.env.DB, email));
  await next();
});

app.get("/api/plan", async (c) => {
  const plan: Plan = { email: c.get("email"), days: await loadDays(c.env.DB, c.get("userId")) };
  return c.json(plan);
});

app.put("/api/days/:id", async (c) => {
  const body = saveDayBody.safeParse(await c.req.json().catch(() => null));
  if (!body.success) {
    return c.json({ error: body.error.issues[0]?.message ?? "Invalid day" }, 400);
  }
  const saved = await saveDay(c.env.DB, c.get("userId"), c.req.param("id"), body.data.exercises);
  return saved ? c.body(null, 204) : c.json({ error: "No such day" }, 404);
});

app.notFound((c) => c.json({ error: "Not found" }, 404));

export default app;
