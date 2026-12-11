import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="text-neutral-600 dark:text-neutral-400">That topic doesn&apos;t exist (yet).</p>
      <Link href="/" className="mt-2 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black">
        Back to all topics
      </Link>
    </main>
  );
}
