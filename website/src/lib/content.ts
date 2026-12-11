import fs from "node:fs";
import path from "node:path";

/**
 * Build-time loader for the markdown notes that live in the repo root (one level above `website/`).
 * Every page is prerendered, so these fs calls never run on the production server.
 */

export const CONTENT_ROOT = path.resolve(
  /*turbopackIgnore: true*/ process.env.CONTENT_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), ".."),
);

export const IMAGE_EXTS = [".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif"];
export const ASSET_EXTS = [...IMAGE_EXTS, ".html"];
const SKIP_DIRS = new Set(["website", "node_modules", ".git", ".claude", ".next", ".vercel"]);

/** Repo-relative image paths that belong to no page. Ask before adding anything here. */
export const IGNORED_IMAGES: string[] = [];

export type Doc = {
  slug: string; // e.g. "network-layer/icmp/notes"
  title: string;
  navLabel: string; // shorter label used inside a sidebar group
  description: string;
  body: string; // markdown without the title H1
  file: string | null; // repo-relative path of the .md (null for image-only pages)
  category: string;
  categoryTitle: string;
  group: string | null;
  linkedImages: string[]; // repo-relative images referenced from the body
  images: string[]; // repo-relative images auto-placed on this page
  visualizations: string[]; // repo-relative .html files embedded on this page
};

export type Category = { slug: string; title: string; docs: Doc[] };

const ACRONYMS: Record<string, string> = Object.fromEntries(
  [
    "API", "ARP", "ATM", "BGP", "CDN", "CIDR", "CORS", "CSRF", "DHCP", "DNS", "FTP", "HTTP", "HTTPS",
    "ICANN", "ICMP", "IGMP", "IMAP", "IP", "LAN", "MAC", "NAT", "NIC", "OSI", "OSPF", "P2P", "PAT",
    "POP3", "RARP", "RBAC", "RIP", "SDN", "SMTP", "SSL", "TCP", "TLS", "UDP", "VPN", "WAF", "WAN",
    "WEP", "WPA", "XSS", "JWT", "URL", "CSS", "HTML", "JSON",
  ].map((a) => [a.toLowerCase(), a]),
);
Object.assign(ACRONYMS, { qos: "QoS", ipv4: "IPv4", ipv6: "IPv6", qa: "Q&A", vs: "vs" });
const SMALL = new Set(["and", "or", "of", "the", "in", "on", "to", "a", "an", "for", "its"]);

export const stripPrefix = (name: string) => name.replace(/\.md$/i, "").replace(/^\d+[-_.\s]*/, "");
export const slugify = (name: string) =>
  stripPrefix(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function humanize(name: string): string {
  const words = stripPrefix(name).replace(/tcp[-_ ]ip/i, "tcp/ip").split(/[-_\s]+/).filter(Boolean);
  return words
    .map((w, i) => {
      const lw = w.toLowerCase();
      if (lw === "tcp/ip") return "TCP/IP";
      if (ACRONYMS[lw]) return ACRONYMS[lw];
      if (i > 0 && SMALL.has(lw)) return lw;
      return lw.charAt(0).toUpperCase() + lw.slice(1);
    })
    .join(" ");
}

const words = (name: string) =>
  name.toLowerCase().replace(/\.[a-z0-9]+$/, "").split(/[^a-z0-9]+/).filter(Boolean);
const read = (abs: string) => fs.readFileSync(/*turbopackIgnore: true*/ abs, "utf8");
const list = (abs: string) =>
  fs.readdirSync(/*turbopackIgnore: true*/ abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));

/** First H1 → title (if ≤60 chars). The H1 is always removed from the body so a page never shows two. */
function splitTitle(md: string): { h1: string | null; body: string } {
  const m = md.match(/^\s*#\s+(.+?)\s*#*\s*$/m);
  if (!m || md.slice(0, m.index).trim()) return { h1: null, body: md };
  return { h1: m[1].trim(), body: md.slice((m.index ?? 0) + m[0].length).replace(/^\s+/, "") };
}

export function describe(body: string): string {
  const blocks = body.replace(/```[\s\S]*?```/g, "").split(/\n\s*\n/);
  for (const raw of blocks) {
    const b = raw.trim();
    if (!b || /^(#|>|\||[-*+]\s|\d+\.\s|<|!\[|---)/.test(b)) continue;
    const text = b
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length < 20 || /^[^\w(]/.test(text)) continue; // skip emoji link lines etc.
    return text.length <= 160 ? text : text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
  }
  return "";
}

/** Images referenced in markdown (`![](…)`, `<img src>`), resolved to repo-relative paths. */
export function findLinkedImages(md: string, fileDir: string): string[] {
  const out = new Set<string>();
  const srcs = [
    ...md.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g),
    ...md.matchAll(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi),
  ].map((m) => m[1]);
  for (const src of srcs) {
    const rel = resolveRepoPath(fileDir, src);
    if (rel && IMAGE_EXTS.includes(path.extname(rel).toLowerCase())) out.add(rel);
  }
  return [...out];
}

/** Resolve a relative href from a repo folder; returns a repo-relative posix path or null if external/outside. */
export function resolveRepoPath(fromDir: string, href: string): string | null {
  if (/^([a-z]+:|\/\/|#|\/)/i.test(href)) return null;
  let clean = href.split(/[?#]/)[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    /* keep raw */
  }
  const joined = path.posix.normalize(path.posix.join(fromDir, clean));
  if (joined.startsWith("..") || joined === ".") return null;
  return joined.replace(/\/$/, "");
}

/** Every asset file (images + html) in the repo, outside website/.git/etc. */
const assetCache = new Map<string, string[]>();
export function listAssets(root = CONTENT_ROOT): string[] {
  const cached = assetCache.get(root);
  if (cached) return cached;
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const e of list(path.join(/*turbopackIgnore: true*/ root, rel))) {
      if (e.name.startsWith(".") || SKIP_DIRS.has(e.name)) continue;
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(childRel);
      else if (ASSET_EXTS.includes(path.extname(e.name).toLowerCase())) out.push(childRel);
    }
  };
  walk("");
  assetCache.set(root, out);
  return out;
}

let cache: { root: string; categories: Category[] } | null = null;

export function getCategories(root = CONTENT_ROOT): Category[] {
  if (cache?.root === root) return cache.categories;
  const categories = buildCategories(root);
  cache = { root, categories };
  return categories;
}

function buildCategories(root: string): Category[] {
  const categories: Category[] = [];
  const docsByDir = new Map<string, Doc[]>(); // repo-relative folder → docs whose file lives there
  const docByFile = new Map<string, Doc>();

  const topDirs = list(root).filter((e) => e.isDirectory() && /^\d+[-_]/.test(e.name) && !SKIP_DIRS.has(e.name));

  for (const top of topDirs) {
    const cat: Category = { slug: slugify(top.name), title: humanize(top.name), docs: [] };

    const walk = (rel: string, slugParts: string[], group: string | null) => {
      const entries = list(path.join(/*turbopackIgnore: true*/ root, rel)).filter((e) => !e.name.startsWith("."));
      const mdFiles = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".md"));
      // README first, then the main note (concept/notes), then the rest alphabetically
      const rank = (n: string) => ["readme.md", "concept.md", "notes.md"].indexOf(n.toLowerCase()) >>> 0;
      mdFiles.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name));
      const dirs = entries.filter((e) => e.isDirectory() && !SKIP_DIRS.has(e.name));
      const folderName = rel.split("/").pop() as string;

      for (const f of mdFiles) {
        const fileRel = `${rel}/${f.name}`;
        const lower = f.name.toLowerCase();
        const isIndex = lower === "readme.md";
        const { h1, body } = splitTitle(read(path.join(/*turbopackIgnore: true*/ root, fileRel)));
        let title: string;
        if (isIndex || lower === "concept.md") title = humanize(folderName);
        else if (h1 && h1.length <= 60) title = h1;
        else title = group ? `${group} — ${humanize(f.name)}` : humanize(f.name);
        const navLabel = group && title.includes(" — ") ? title.split(" — ").pop()!.replace("Interview Questions & Answers", "Interview Q&A") : title;
        const doc: Doc = {
          slug: [...slugParts, ...(isIndex ? [] : [slugify(f.name)])].join("/"),
          title,
          navLabel,
          description: describe(body),
          body,
          file: fileRel,
          category: cat.slug,
          categoryTitle: cat.title,
          group,
          linkedImages: findLinkedImages(body, rel),
          images: [],
          visualizations: [],
        };
        cat.docs.push(doc);
        docByFile.set(fileRel, doc);
        docsByDir.set(rel, [...(docsByDir.get(rel) ?? []), doc]);
      }

      // a folder with images but no markdown still gets a page so its diagrams show
      if (!mdFiles.length && rel !== top.name) {
        const hasImages = entries.some((e) => e.isFile() && IMAGE_EXTS.includes(path.extname(e.name).toLowerCase()));
        if (hasImages) {
          const doc: Doc = {
            slug: slugParts.join("/"),
            title: humanize(folderName),
            navLabel: humanize(folderName),
            description: `Diagrams for ${humanize(folderName)}.`,
            body: "",
            file: null,
            category: cat.slug,
            categoryTitle: cat.title,
            group,
            linkedImages: [],
            images: [],
            visualizations: [],
          };
          cat.docs.push(doc);
          docsByDir.set(rel, [doc]);
        }
      }

      for (const d of dirs) walk(`${rel}/${d.name}`, [...slugParts, slugify(d.name)], group ?? humanize(d.name));
    };

    walk(top.name, [cat.slug], null);
    categories.push(cat);
  }

  // root README → "Overview" page at the top of the first category
  const rootReadme = list(root).find((e) => e.isFile() && e.name.toLowerCase() === "readme.md");
  if (rootReadme && categories[0]) {
    const first = categories[0];
    const { body } = splitTitle(read(path.join(/*turbopackIgnore: true*/ root, rootReadme.name)));
    const doc: Doc = {
      slug: `${first.slug}/overview`,
      title: "Overview",
      navLabel: "Overview",
      description: describe(body),
      body,
      file: rootReadme.name,
      category: first.slug,
      categoryTitle: first.title,
      group: null,
      linkedImages: findLinkedImages(body, ""),
      images: [],
      visualizations: [],
    };
    first.docs.unshift(doc);
    docByFile.set(rootReadme.name, doc);
    docsByDir.set("", [doc]);
  }

  placeAssets(root, docsByDir);
  docFileIndex = docByFile;
  return categories;
}

let docFileIndex = new Map<string, Doc>();

/** Nearest docs for a folder: the folder itself, else its closest ancestor that has docs. */
function nearestDocs(dir: string, docsByDir: Map<string, Doc[]>): Doc[] {
  let d = dir;
  for (;;) {
    const docs = docsByDir.get(d);
    if (docs?.length) return docs;
    if (!d) return [];
    d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "";
  }
}
const preferIndex = (docs: Doc[]) => docs.find((d) => d.file?.toLowerCase().endsWith("readme.md")) ?? docs[0];

function placeAssets(root: string, docsByDir: Map<string, Doc[]>) {
  const allDocs = [...docsByDir.values()].flat();
  const linkedAnywhere = new Set(allDocs.flatMap((d) => d.linkedImages));

  for (const asset of listAssets(root)) {
    if (IGNORED_IMAGES.includes(asset)) continue;
    const dir = asset.includes("/") ? asset.slice(0, asset.lastIndexOf("/")) : "";
    const candidates = nearestDocs(dir, docsByDir);
    if (!candidates.length) continue;

    if (asset.toLowerCase().endsWith(".html")) {
      preferIndex(candidates).visualizations.push(asset);
      continue;
    }

    // image whose file-name words all appear in a doc's file name also shows on that doc
    const iw = words(path.posix.basename(asset));
    let placed = false;
    for (const doc of candidates) {
      if (!doc.file || doc.linkedImages.includes(asset)) continue;
      const dw = new Set(words(path.posix.basename(doc.file)));
      if (iw.length && iw.every((w) => dw.has(w))) {
        doc.images.push(asset);
        placed = true;
      }
    }
    // unlinked & unmatched → nearest doc (README preferred)
    if (!placed && !linkedAnywhere.has(asset)) preferIndex(candidates).images.push(asset);
  }
}

export const getAllDocs = (root = CONTENT_ROOT) => getCategories(root).flatMap((c) => c.docs);
export const getDoc = (slug: string, root = CONTENT_ROOT) => getAllDocs(root).find((d) => d.slug === slug);

/** Map a markdown href (relative to a doc's file) to a site URL, or null to render as plain text. */
export function resolveHref(doc: Doc, href: string, root = CONTENT_ROOT): string | null {
  if (/^([a-z]+:|\/\/)/i.test(href) || href.startsWith("#")) return href;
  getCategories(root);
  const dir = doc.file?.includes("/") ? doc.file.slice(0, doc.file.lastIndexOf("/")) : "";
  const rel = resolveRepoPath(dir, href);
  if (!rel) return null;
  const hash = href.includes("#") ? href.slice(href.indexOf("#")) : "";
  const target = docFileIndex.get(rel) ?? docFileIndex.get(`${rel}/README.md`) ?? docFileIndex.get(`${rel}/readme.md`);
  if (target) return `/docs/${target.slug}${hash}`;
  if (ASSET_EXTS.includes(path.extname(rel).toLowerCase()) && listAssets(root).includes(rel)) return assetUrl(rel);
  return null;
}

export const assetUrl = (rel: string) => `/content/${rel.split("/").map(encodeURIComponent).join("/")}`;

export function getNeighbours(slug: string) {
  const docs = getAllDocs();
  const i = docs.findIndex((d) => d.slug === slug);
  return { prev: i > 0 ? docs[i - 1] : null, next: i >= 0 && i < docs.length - 1 ? docs[i + 1] : null };
}

