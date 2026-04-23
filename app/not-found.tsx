import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Request not found
        </h1>
        <p className="mt-2 max-w-md text-zinc-600 dark:text-zinc-400">
          This invoice request does not exist or the link is invalid.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block text-sm font-medium text-zinc-900 underline underline-offset-2 dark:text-zinc-100"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
