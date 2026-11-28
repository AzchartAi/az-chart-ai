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

## Local parity

```bash
cd web && npm ci && npm run export
cd .. && npm run verify
python3 -m http.server 8080
```

The served tree is `app-next/`; the Vercel build copies the same export to `.vercel_output/app-next/`.
