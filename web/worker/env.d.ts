interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
}

interface ImportMetaEnv {
  readonly VITE_DEV_USER_EMAIL?: string;
}
