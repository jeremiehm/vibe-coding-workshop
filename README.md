# Invoice Request Platform

Two-page workshop app: a business submits a request on `/`, then shares `/client/[id]` with the client to upload an invoice (PDF, JPG, PNG). Data lives in Supabase (PostgreSQL + Storage).

Stack: Next.js (App Router), TypeScript, Tailwind CSS, Supabase.

## Getting started

1. Copy environment variables:

   ```bash
   cp supabase/env.local.example .env.local
   ```

   Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project (**Settings → API Keys** → Publishable). Older projects can use `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead.

2. Install and run:

   ```bash
   npm install
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Supabase checklist

SQL for the table, RLS policies, and Storage lives in **`supabase/migrations/001_workshop_schema.sql`**. Run it in the Supabase SQL editor (or apply with the Supabase CLI).

For the app as written, the `invoices` bucket is **public** so `getPublicUrl` works for `file_url`. To use a private bucket instead, switch the code to signed URLs.

Files are stored at `{request_id}/{filename}` inside the `invoices` bucket.

See **`supabase/README.md`** for a short overview of that folder.

## Project structure

- `app/page.tsx` — business request form
- `app/client/[id]/page.tsx` — client upload page
- `lib/supabase/` — Supabase browser/client helpers (`createClient`, table & bucket names)
- `supabase/` — migrations, env example (`supabase/env.local.example`)
- `.env.local` — secrets at repo root (not committed)

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Supabase documentation](https://supabase.com/docs)
