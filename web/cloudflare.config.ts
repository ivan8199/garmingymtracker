import { bindings, defineConfig } from "cf/config";
import { DATABASE_ID } from "./database.ts";

export default defineConfig({
  worker: {
    name: "gym-tracker",
    compatibilityDate: "2026-12-01",
    entrypoint: "worker/index.ts",
    observability: { enabled: true },
    assets: {
      notFoundHandling: "single-page-application",
      // Only the API runs the Worker. Everything else is a static file.
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: bindings.d1({ name: "gym-tracker", id: DATABASE_ID }),
      // Both come from the Cloudflare Access application, see README.md. They are
      // not secret. While they are empty, the deployed API refuses everyone.
      ACCESS_TEAM_DOMAIN: bindings.text(""),
      ACCESS_AUD: bindings.text(""),
    },
  },
});
