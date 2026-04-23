/**
 * Server component: shows a clear warning when Supabase env is missing
 * (common cause of failed requests on /).
 */
export function SupabaseConfigBanner() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const placeholder =
    !url ||
    !key ||
    url.includes("your_supabase") ||
    key.includes("your_supabase") ||
    key.includes("your_publishable");

  if (!placeholder) return null;

  return (
    <div
      className="border-b border-amber-300 bg-amber-100 px-4 py-3 text-center text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/90 dark:text-amber-100"
      role="status"
    >
      <strong className="font-semibold">Supabase not configured.</strong> Copy{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        supabase/env.local.example
      </code>{" "}
      to{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        .env.local
      </code>{" "}
      at the project root and set your real{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        NEXT_PUBLIC_SUPABASE_URL
      </code>{" "}
      and{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      </code>{" "}
      (Settings → API Keys → Publishable; legacy projects can use{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        NEXT_PUBLIC_SUPABASE_ANON_KEY
      </code>
      ). Restart{" "}
      <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
        npm run dev
      </code>{" "}
      after saving.
    </div>
  );
}
