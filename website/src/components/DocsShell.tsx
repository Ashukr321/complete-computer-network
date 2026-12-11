"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Network, PanelLeft, Search, Sun, X } from "lucide-react";
import Sidebar from "./Sidebar";
import SearchPalette from "./SearchPalette";
import type { NavCategory } from "@/lib/nav";
import { SITE, cn } from "@/lib/site";
import { toggleTheme, useModKey, useTheme } from "@/lib/useTheme";

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <Network aria-hidden className="size-5 text-accent" />
      <span title={SITE.name}>{SITE.shortName}</span>
    </Link>
  );
}

export default function DocsShell({ nav, children }: { nav: NavCategory[]; children: React.ReactNode }) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mod = useModKey();
  const theme = useTheme();

  const toggleSidebar = () => (isDesktop() ? setDesktopOpen((o) => !o) : setMobileOpen((o) => !o));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (mod && e.code === "KeyB") {
        e.preventDefault();
        if (isDesktop()) setDesktopOpen((o) => !o);
        else setMobileOpen((o) => !o);
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      } else if (!mod && !e.altKey && !isTyping(e.target) && e.code === "Slash") {
        e.preventDefault();
        if (e.shiftKey) {
          if (isDesktop()) setDesktopOpen((o) => !o);
          else setMobileOpen((o) => !o);
        } else setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh">
      {/* desktop sidebar: width animates 16rem ↔ 0, inner wrapper keeps its width so links don't reflow */}
      <aside
        aria-label="Sidebar"
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-neutral-200 transition-[width,visibility] duration-300 ease-in-out lg:block dark:border-neutral-800",
          desktopOpen ? "visible w-64 border-r" : "invisible w-0",
        )}
      >
        <div className="flex h-full w-64 flex-col">
          <div className="flex h-14 shrink-0 items-center px-5">
            <Logo />
          </div>
          <div className="flex-1 overflow-y-auto">
            <Sidebar nav={nav} />
          </div>
        </div>
      </aside>

      {/* mobile drawer */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", !mobileOpen && "pointer-events-none")} inert={!mobileOpen}>
        <div
          aria-hidden
          onClick={() => setMobileOpen(false)}
          className={cn("absolute inset-0 bg-black/60 transition-opacity duration-300", mobileOpen ? "opacity-100" : "opacity-0")}
        />
        <aside
          aria-label="Sidebar"
          className={cn(
            "absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-neutral-200 bg-white transition-transform duration-300 ease-in-out dark:border-neutral-800 dark:bg-black",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between px-4">
            <Logo />
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMobileOpen(false)}
              className="rounded-md p-2 hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <Sidebar nav={nav} onNavigate={() => setMobileOpen(false)} />
          </div>
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-neutral-200 bg-white/80 px-3 backdrop-blur sm:px-4 dark:border-neutral-800 dark:bg-black/80">
          <button
            type="button"
            aria-label="Toggle sidebar"
            title={`Toggle sidebar (${mod} B)`}
            onClick={toggleSidebar}
            className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
          >
            <PanelLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-full max-w-xs items-center gap-2 rounded-md border border-neutral-200 px-3 text-sm text-neutral-500 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
          >
            <Search aria-hidden className="size-4" />
            <span className="flex-1 text-left">Search topics…</span>
            <kbd className="hidden rounded border border-neutral-200 px-1.5 font-mono text-[11px] sm:inline dark:border-neutral-700">
              {mod} K
            </kbd>
          </button>
          <div className="flex-1" />
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
          >
            {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
        </header>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <SearchPalette nav={nav} open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
