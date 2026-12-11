"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-mono text-sm text-red-500">Error</p>
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-neutral-600 dark:text-neutral-400">Try again, or go back to the topic list.</p>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={reset} className="rounded-md border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700">
          Try again
        </button>
        <Link href="/" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
          Home
        </Link>
      </div>
    </main>
  );
}
