import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Markdown from "@/components/Markdown";
import { assetUrl, getAllDocs, getDoc, getNeighbours } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllDocs().map((d) => ({ slug: d.slug.split("/") }));
}

type Props = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) return {};
  const title = `${doc.title} — ${doc.categoryTitle}`;
  const url = `/docs/${doc.slug}`;
  return {
    title,
    description: doc.description || SITE.description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description: doc.description || SITE.description, url, section: doc.categoryTitle },
  };
}

const caption = (rel: string) => rel.split("/").pop()!.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");

export default async function DocPage({ params }: Props) {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) notFound();
  const { prev, next } = getNeighbours(doc.slug);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-neutral-500">
        <Link href="/" className="hover:text-neutral-900 dark:hover:text-neutral-100">
          {SITE.shortName}
        </Link>
        {[doc.categoryTitle, doc.group].filter(Boolean).map((c) => (
          <span key={c} className="flex items-center gap-1">
            <ChevronRight aria-hidden className="size-3.5" />
            {c}
          </span>
        ))}
        <ChevronRight aria-hidden className="size-3.5" />
        <span className="text-neutral-900 dark:text-neutral-100">{doc.title}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{doc.title}</h1>

      <article className="prose prose-neutral mt-6 max-w-5xl dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-pre:bg-neutral-100 prose-pre:text-neutral-800 dark:prose-pre:bg-neutral-900 dark:prose-pre:text-neutral-200 prose-table:text-sm prose-th:whitespace-nowrap">
        {doc.body.trim() ? <Markdown doc={doc} /> : !doc.images.length && <p className="text-neutral-500">This topic is still being written.</p>}

        {doc.images.map((rel) => (
          <figure key={rel}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(rel)} alt={caption(rel)} loading="lazy" className="mx-auto rounded-lg" />
            <figcaption className="text-center capitalize">{caption(rel)}</figcaption>
          </figure>
        ))}

        {doc.visualizations.map((rel) => (
          <div key={rel} className="not-prose my-6">
            <iframe
              src={assetUrl(rel)}
              title={caption(rel)}
              sandbox="allow-scripts"
              loading="lazy"
              className="h-[70vh] w-full rounded-lg border border-neutral-200 dark:border-neutral-800"
            />
            <a href={assetUrl(rel)} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-1 text-sm text-accent">
              <Maximize2 aria-hidden className="size-3.5" /> Open full screen
            </a>
          </div>
        ))}
      </article>

      <nav aria-label="Pagination" className="mt-12 grid gap-3 border-t border-neutral-200 pt-6 sm:grid-cols-2 dark:border-neutral-800">
        {prev ? (
          <Link href={`/docs/${prev.slug}`} className="group rounded-lg border border-neutral-200 p-4 hover:border-accent dark:border-neutral-800">
            <span className="flex items-center gap-1 text-xs text-neutral-500">
              <ChevronLeft aria-hidden className="size-3.5" /> Previous
            </span>
            <span className="mt-1 block font-medium group-hover:text-accent">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/docs/${next.slug}`} className="group rounded-lg border border-neutral-200 p-4 text-right hover:border-accent dark:border-neutral-800">
            <span className="flex items-center justify-end gap-1 text-xs text-neutral-500">
              Next <ChevronRight aria-hidden className="size-3.5" />
            </span>
            <span className="mt-1 block font-medium group-hover:text-accent">{next.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
