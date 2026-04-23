# Supabase (workshop)

Everything specific to the Supabase project for this app lives here.

| Path | Purpose |
|------|---------|
| `migrations/` | SQL to run in the Supabase SQL editor (or via [Supabase CLI](https://supabase.com/docs/guides/cli) `db push`) |
| `env.local.example` | Example env vars — copy to the **repository root** as `.env.local` |

The Next.js app reads `NEXT_PUBLIC_*` variables from `.env.local` at the project root, not from this folder.

Object paths in Storage follow `{request_id}/{filename}` inside the `invoices` bucket (see app code).
