// Applies new files in migrations/ to the live database, or with --local to the
// one on this computer. The cf command only takes the database's id.
import { spawnSync } from "node:child_process";
import { DATABASE_ID } from "../database.ts";

const local = process.argv.includes("--local") ? " --local" : "";
const { status } = spawnSync(`npx cf d1 migrations apply ${DATABASE_ID}${local}`, {
  shell: true,
  stdio: "inherit",
});
process.exit(status ?? 1);
