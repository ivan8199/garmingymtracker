import { usePlan } from "./usePlan.ts";
import { WorkoutBuilder } from "./WorkoutBuilder.tsx";

export function App() {
  const plan = usePlan();
  return (
    <>
      <header className="top-bar">
        <div className="top-bar-inner">
          <span className="brand">Gym tracker</span>
          {plan.email && (
            <div className="account">
              <span>{plan.email}</span>
              {/* Cloudflare Access serves this address, so it doesn't exist in development */}
              {import.meta.env.PROD && <a href="/cdn-cgi/access/logout">Log out</a>}
            </div>
          )}
        </div>
      </header>
      <main>
        {plan.days ? (
          <WorkoutBuilder
            days={plan.days}
            status={plan.status}
            onChange={plan.changeDay}
            onRetry={plan.retrySave}
          />
        ) : plan.loadError ? (
          <div className="notice" role="alert">
            <p>
              {plan.loadError === "signed-out"
                ? "You're logged out."
                : "Your workouts couldn't be loaded."}
            </p>
            <button className="primary" onClick={() => location.reload()}>
              {plan.loadError === "signed-out" ? "Log in" : "Try again"}
            </button>
          </div>
        ) : (
          <p className="notice">Loading your workouts…</p>
        )}
      </main>
    </>
  );
}
