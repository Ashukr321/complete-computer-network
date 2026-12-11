"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { groupDocs, type NavCategory } from "@/lib/nav";
import { cn } from "@/lib/site";

export default function Sidebar({ nav, onNavigate }: { nav: NavCategory[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  // undefined = follow the current page (auto-open); true/false = the reader toggled it
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <nav aria-label="Topics" className="flex flex-col gap-0.5 px-3 py-3 text-sm">
      {nav.map((cat) => {
        const isActive = pathname.startsWith(`/docs/${cat.slug}/`) || pathname === `/docs/${cat.slug}`;
        const open = toggled[cat.slug] ?? isActive;
        const listId = `cat-${cat.slug}`;
        return (
          <div key={cat.slug}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => setToggled((t) => ({ ...t, [cat.slug]: !open }))}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left font-semibold transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900",
                isActive ? "text-neutral-950 dark:text-white" : "text-neutral-700 dark:text-neutral-300",
              )}
            >
              <span>{cat.title}</span>
              <ChevronRight
                aria-hidden
                className={cn("size-4 shrink-0 text-neutral-500 transition-transform duration-300", open && "rotate-90")}
              />
            </button>
            <div
              id={listId}
              inert={!open}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out",
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="mt-0.5 mb-2 ml-2 border-l border-neutral-200 pl-2 dark:border-neutral-800">
                  {groupDocs(cat.docs).map((g, gi) => (
                    <div key={gi}>
                      {g.group && (
                        <div className="mt-2 px-2 pb-0.5 text-sm font-semibold tracking-wide text-neutral-500 [font-variant-caps:all-small-caps] first:mt-1">
                          {g.group}
                        </div>
                      )}
                      <ul>
                        {g.docs.map((d) => {
                          const href = `/docs/${d.slug}`;
                          const active = pathname === href;
                          return (
                            <li key={d.slug}>
                              <Link
                                href={href}
                                onClick={onNavigate}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                  "block rounded-md px-2 py-1 transition-colors",
                                  active
                                    ? "bg-accent/15 font-medium text-accent"
                                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100",
                                )}
                              >
                                {d.navLabel}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
