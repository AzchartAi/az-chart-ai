# AZ Chart.ai — Vercel production readiness

The repository builds as a deterministic static export. Vercel can deploy it without a server runtime.

## Deploy

1. Import the repository into Vercel.
2. Framework preset: **Other** (root `vercel.json` pins `installCommand`, `buildCommand`, and `outputDirectory`).
3. Add the optional environment variables from `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_MCP_ENDPOINT`
4. Deploy. The portal is served at `/app-next/`, with `/` redirected there.

When Supabase variables are absent the app runs in local-first demo mode: authentication, analytics, alerts, paper trades, and workspace settings persist in `localStorage` with the same UI and data contracts.

## Optional 24/7 paper-bot sync + Cron

The terminal remains local-first. To let pending/opened paper orders settle while the browser is closed:

1. In Vercel, open **Storage → Create Database → KV (Upstash)** and connect it to this project. Vercel sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` for Serverless Functions.
2. Add a random `CRON_SECRET` environment variable. Vercel Cron sends it to `/api/cron/factory`; the function rejects mismatched Bearer tokens.
3. Deploy. `vercel.json` schedules `/api/cron/factory` once daily at 03:17 UTC because Hobby plans reject more frequent cron expressions. On Pro/Enterprise, change `crons[].schedule` to `*/15 * * * *` for near-real-time settlement.
4. Open the terminal once. The browser generates a random device id, mirrors the paper account/journal/batch state to `/api/sync`, and applies cron settlements back through the existing UI events.

The cron only processes devices whose browser heartbeat is older than two minutes, so an open tab remains the active engine. It fetches public Binance prices, runs the same pure `paperEngine` settlement, settles the journal, and can send the existing Telegram summary. It does not store exchange API keys and does not place real orders.

Server pure modules are generated from the web sources with `npm run build:server`; generated CommonJS files live in `api/_lib` so Vercel does not need to compile cross-directory TypeScript.

## Local parity

```bash
cd web && npm ci && npm run export
cd .. && npm run verify
python3 -m http.server 8080
```

The served tree is `app-next/`; the Vercel build copies the same export to `.vercel_output/app-next/`.
The API functions live in root `api/` and are deployed by Vercel alongside the static output.
