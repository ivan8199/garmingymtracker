import { env, exports } from "cloudflare:workers";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Plan, PlannedExercise } from "../shared/plan.ts";

const TEAM = "https://test-team.cloudflareaccess.com";
let privateKey: CryptoKey;

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  privateKey = pair.privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "test", alg: "RS256" };
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ keys: [jwk] }));
});

function token(email: string, { audience = "test-aud", expires = "1h", key = privateKey } = {}) {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: "RS256", kid: "test" })
    .setIssuer(TEAM)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(expires)
    .sign(key);
}

async function call(path: string, jwt?: string, body?: unknown) {
  return exports.default.fetch(
    new Request(`https://gym.example${path}`, {
      method: body === undefined ? "GET" : "PUT",
      headers: jwt ? { "Cf-Access-Jwt-Assertion": jwt } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}

async function loadPlan(jwt: string): Promise<Plan> {
  const response = await call("/api/plan", jwt);
  expect(response.status).toBe(200);
  return response.json();
}

function squat(changes: Partial<PlannedExercise> = {}): PlannedExercise {
  return {
    id: crypto.randomUUID(),
    name: "Front squat",
    muscleGroup: "Legs",
    equipment: "bar",
    warmupSets: 1,
    mainSets: 3,
    targetReps: 5,
    weight: 62.5,
    setWeights: null,
    restSeconds: 180,
    autoProgression: false,
    ...changes,
  };
}

describe("login", () => {
  it("refuses requests without a valid Access token", async () => {
    const stranger = await generateKeyPair("RS256");
    const refused = [
      undefined,
      "nonsense",
      await token("a@example.com", { audience: "another-app" }),
      await token("a@example.com", { expires: "-1h" }),
      await token("a@example.com", { key: stranger.privateKey }),
      await token(""),
    ];
    for (const jwt of refused) {
      expect((await call("/api/plan", jwt)).status).toBe(401);
    }
  });

  it("creates the five days once, also when two first requests race", async () => {
    const jwt = await token("New@Example.com");
    const [first, second] = await Promise.all([loadPlan(jwt), loadPlan(jwt)]);
    expect(first.email).toBe("new@example.com");
    expect(first.days.map((d) => d.name)).toEqual(["Push", "Pull", "Legs", "Upper", "Lower"]);
    expect(first.days[0]!.exercises[0]).toMatchObject({ name: "Bench press", weight: 40 });
    expect(second).toEqual(first);
  });
});

describe("saving a day", () => {
  it("stores exercises in order and leaves other days alone", async () => {
    const jwt = await token("save@example.com");
    const before = await loadPlan(jwt);
    const push = before.days[0]!;
    const exercises = [
      squat({ setWeights: [60, 62.5, 65] }),
      ...push.exercises.slice(0, 2).reverse(),
    ];
    expect((await call(`/api/days/${push.id}`, jwt, { exercises })).status).toBe(204);

    const after = await loadPlan(jwt);
    expect(after.days[0]!.exercises).toEqual(exercises);
    expect(after.days.slice(1)).toEqual(before.days.slice(1));
  });

  it("shares one exercise between days and drops names nobody uses", async () => {
    const jwt = await token("names@example.com");
    const [push] = (await loadPlan(jwt)).days;
    const names = async () =>
      (
        await env.DB.prepare(
          "SELECT e.name FROM exercises e JOIN users u ON u.id = e.user_id WHERE u.email = ?",
        )
          .bind("names@example.com")
          .all<{ name: string }>()
      ).results.map((r) => r.name);

    await call(`/api/days/${push!.id}`, jwt, { exercises: [squat({ name: "Bnch press" })] });
    expect(await names()).toContain("Bnch press");

    await call(`/api/days/${push!.id}`, jwt, { exercises: [squat({ name: "bench press" })] });
    const now = await names();
    expect(now).not.toContain("Bnch press");
    expect(now.filter((n) => n.toLowerCase() === "bench press")).toHaveLength(1);
  });

  it("refuses another user's day", async () => {
    const mine = await loadPlan(await token("owner@example.com"));
    const other = await token("other@example.com");
    const response = await call(`/api/days/${mine.days[0]!.id}`, other, { exercises: [] });
    expect(response.status).toBe(404);
    expect(await loadPlan(await token("owner@example.com"))).toEqual(mine);
  });

  it("refuses invalid exercises", async () => {
    const jwt = await token("invalid@example.com");
    const before = await loadPlan(jwt);
    const twin = squat();
    const invalid = [
      [squat({ name: "  " })],
      [squat({ weight: 10 })],
      [squat({ setWeights: [60] })],
      [squat({ targetReps: 2.5 })],
      [twin, twin],
    ];
    for (const exercises of invalid) {
      expect((await call(`/api/days/${before.days[0]!.id}`, jwt, { exercises })).status).toBe(400);
    }
    expect(await loadPlan(jwt)).toEqual(before);
  });
});
