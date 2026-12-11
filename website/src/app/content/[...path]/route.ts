import fs from "node:fs";
import path from "node:path";
import { CONTENT_ROOT, listAssets } from "@/lib/content";

// Only the repo's own images/visualizations are servable; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return listAssets().map((rel) => ({ path: rel.split("/") }));
}

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
};

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const rel = (await ctx.params).path.map(decodeURIComponent).join("/");
  if (!listAssets().includes(rel)) return new Response("Not found", { status: 404 });
  const data = fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, rel));
  return new Response(data, {
    headers: {
      "Content-Type": TYPES[path.extname(rel).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
