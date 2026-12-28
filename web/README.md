# Gym tracker web app

A React front end with its API on Cloudflare Workers and its data in Cloudflare D1.

## Run it on your PC

Needs Node 22.18 or newer.

```sh
npm install
npm run dev
```

Open the address it prints. The database is a local one in `.cloudflare/`, and
there is no login: you are `dev@example.com`, set in `.env.development`.

`npm test` runs the tests, the API ones against a real local D1.

## Put it online

1. Log in with `npx cf auth login`.
2. Create the database with `npx cf d1 create --name gym-tracker` and put the id
   it prints in `database.ts`.
3. Create its tables with `npm run db:remote`.
4. Run `npm run deploy`. The site is up, but its API still refuses everyone.
5. In the Cloudflare dashboard, open the Worker's Access tab and choose "Protect
   this Worker behind Access". The "Cloudflare account" policy lets in only
   members of your Cloudflare account. To allow one email address instead, edit
   the policy in Zero Trust.
6. Copy the application's audience tag (AUD) and your team domain, such as
   `https://your-team.cloudflareaccess.com`, into `cloudflare.config.ts`.
7. Run `npm run deploy` again.

Later, a new file in `migrations/` needs `npm run db:remote` before the deploy.

## How it fits together

- `src/` is the React app, `worker/` the API and `shared/` what both use.
- Cloudflare Access handles login, through your Cloudflare account or a one-time
  code by email, so the app stores no passwords. The free Workers plan allows 10 ms of CPU per request,
  which is too little to hash a password safely. The API also checks the token
  Access adds to each request (`worker/access.ts`).
- The first login creates the five days with a starter plan. Its weights are
  placeholders.
- Exercises are matched by name, so bench press on two days shares one history.
