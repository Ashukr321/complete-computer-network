"use client";

import { useEffect, useId, useRef } from "react";
import { useTheme } from "@/lib/useTheme";

/** Renders a mermaid diagram; the source stays visible as a <pre> until (or unless) the svg is ready. */
export default function Mermaid({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    let cancelled = false;
    import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: theme === "dark" ? "dark" : "default",
        fontFamily: "inherit",
      });
      try {
        const { svg } = await mermaid.render(`${id}-${theme}`, chart);
        if (!cancelled && ref.current) ref.current.innerHTML = svg;
      } catch (err) {
        if (ref.current) ref.current.dataset.error = String(err);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [chart, theme, id]);

  return (
    <figure className="not-prose my-6 overflow-x-auto rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <div ref={ref} className="mermaid-svg" data-mermaid />
      <pre className="overflow-x-auto font-mono text-xs text-neutral-500">{chart}</pre>
    </figure>
  );
}
