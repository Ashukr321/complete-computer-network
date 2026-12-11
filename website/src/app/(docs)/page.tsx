import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllDocs, getCategories } from "@/lib/content";
import { groupDocs, toNav } from "@/lib/nav";
import { SITE } from "@/lib/site";

export default function HomePage() {
  const nav = toNav(getCategories());
  const topics = nav.flatMap((c) => groupDocs(c.docs).flatMap((g) => (g.group ? [g.docs[0]] : g.docs)));
  const first = getAllDocs()[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <section>
        <span className="inline-block rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
          {topics.length} topics · {nav.length} categories
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">{SITE.name}</h1>
        <p className="mt-4 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">{SITE.description}</p>
        {first && (
          <Link
            href={`/docs/${first.slug}`}
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Start reading <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </section>

      <section aria-label="Categories" className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {nav.map((cat) => (
          <div key={cat.slug} className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800 dark:bg-neutral-950">
            <h2 className="font-semibold">{cat.title}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {groupDocs(cat.docs).flatMap((g) =>
                (g.group ? [{ ...g.docs[0], label: g.group }] : g.docs.map((d) => ({ ...d, label: d.title }))).map((d) => (
                  <li key={d.slug}>
                    <Link href={`/docs/${d.slug}`} className="text-neutral-600 hover:text-accent dark:text-neutral-400">
                      {d.label}
                    </Link>
                  </li>
                )),
              )}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
