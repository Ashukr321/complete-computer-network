"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import type { NavCategory } from "@/lib/nav";

/** Every typed word must appear somewhere in the item (cmdk's fuzzy default is too loose). */
export function wordFilter(_value: string, search: string, keywords?: string[]) {
  const hay = (keywords ?? []).join(" ").toLowerCase();
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  return terms.every((t) => hay.includes(t)) ? 1 : 0;
}

export default function SearchPalette({
  nav,
  open,
  onOpenChange,
}: {
  nav: NavCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search topics"
      filter={wordFilter}
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950"
    >
      <Command.Input
        autoFocus
        placeholder="Search topics…"
        className="w-full border-b border-neutral-200 bg-transparent px-4 py-3 text-base outline-none placeholder:text-neutral-500 dark:border-neutral-800"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto overscroll-contain p-2">
        <Command.Empty className="px-3 py-6 text-center text-sm text-neutral-500">No topics found.</Command.Empty>
        {nav.map((cat) => (
          <Command.Group key={cat.slug} heading={cat.title}>
            {cat.docs.map((d) => (
              <Command.Item
                key={d.slug}
                value={d.slug}
                keywords={[d.title, d.group ?? "", cat.title]}
                onSelect={() => {
                  onOpenChange(false);
                  router.push(`/docs/${d.slug}`);
                }}
                className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-sm"
              >
                <FileText aria-hidden className="size-4 shrink-0 text-neutral-500" />
                <span className="min-w-0 flex-1 truncate">{d.title}</span>
                {d.group && <span className="shrink-0 truncate text-xs text-neutral-500">{d.group}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
