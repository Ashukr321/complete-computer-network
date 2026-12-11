import type { Category } from "./content";

export type NavDoc = { slug: string; title: string; navLabel: string; group: string | null };
export type NavCategory = { slug: string; title: string; docs: NavDoc[] };

/** Serializable subset of the content tree for client components. */
export const toNav = (cats: Category[]): NavCategory[] =>
  cats.map((c) => ({
    slug: c.slug,
    title: c.title,
    docs: c.docs.map(({ slug, title, navLabel, group }) => ({ slug, title, navLabel, group })),
  }));

/** Consecutive docs sharing a group, in order: [{ group: null, docs }, { group: "OSI Model", docs }, …]. */
export function groupDocs(docs: NavDoc[]) {
  const out: { group: string | null; docs: NavDoc[] }[] = [];
  for (const d of docs) {
    const last = out.at(-1);
    if (last && last.group === d.group) last.docs.push(d);
    else out.push({ group: d.group, docs: [d] });
  }
  return out;
}
