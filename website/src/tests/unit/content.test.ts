// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_ROOT, getAllDocs, getDoc, listAssets, IGNORED_IMAGES, IMAGE_EXTS } from "@/lib/content";
import { wordFilter } from "@/components/SearchPalette";

const imagesOnPages = (root: string) => new Set(getAllDocs(root).flatMap((d) => [...d.linkedImages, ...d.images]));

describe("real notes", () => {
  const docs = getAllDocs(CONTENT_ROOT);

  it("loads every topic", () => {
    expect(docs.length).toBeGreaterThan(200);
  });

  it("slugs are unique and URL-safe, every doc has a title", () => {
    const slugs = docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
    }
  });

  it("no doc is titled Concept", () => {
    expect(docs.filter((d) => d.title.toLowerCase() === "concept")).toEqual([]);
  });

  it("root README becomes the Overview page first", () => {
    expect(docs[0].title).toBe("Overview");
    expect(docs[0].file).toBe("README.md");
  });

  it("a missing file returns undefined", () => {
    expect(getDoc("network-layer/does-not-exist", CONTENT_ROOT)).toBeUndefined();
  });

  it("every repo image appears on at least one page", () => {
    const shown = imagesOnPages(CONTENT_ROOT);
    const images = listAssets(CONTENT_ROOT).filter((a) => IMAGE_EXTS.some((e) => a.toLowerCase().endsWith(e)));
    expect(images.filter((i) => !shown.has(i) && !IGNORED_IMAGES.includes(i))).toEqual([]);
  });

  it("no asset from website/, .git or .claude is servable", () => {
    expect(listAssets(CONTENT_ROOT).filter((a) => /^(website|\.git|\.claude)\//.test(a))).toEqual([]);
  });
});

describe("fixture repo", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  const write = (rel: string, data = "") => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), data);
  };
  write("README.md", "# Notes\n\nRoot readme paragraph that is long enough.\n");
  write("01_Intro/README.md", "# Intro readme\n\nSee [b](sub-topic/b.md) and [gone](missing.md). ![x](linked%20pic.png)\n");
  write("01_Intro/linked pic.png");
  write("01_Intro/validation-vs-sanitization.md", "# Validation\n\nBody text that is long enough here.\n");
  write("01_Intro/validation.svg");
  write("01_Intro/stray.png");
  write("01_Intro/concept.md", "# Concept\n\nWhatever text that is long enough.\n");
  write("01_Intro/sub-topic/b.md", "");
  write("01_Intro/only-images/diagram.png");
  write("01_Intro/viz.html", "<p>hi</p>");
  write("website/secret.png");
  write(".claude/x.png");
  const docs = getAllDocs(root);
  const bySlug = (s: string) => docs.find((d) => d.slug === s);

  it("README maps to its folder URL, root README to the overview", () => {
    expect(bySlug("intro")?.file).toBe("01_Intro/README.md");
    expect(bySlug("intro/overview")?.file).toBe("README.md");
  });

  it("README/concept take the folder name, never 'Concept'", () => {
    expect(bySlug("intro")?.title).toBe("Intro");
    expect(bySlug("intro/concept")?.title).toBe("Intro");
  });

  it("sub-folder becomes a group", () => {
    expect(bySlug("intro/sub-topic/b")?.group).toBe("Sub Topic");
  });

  it("places images: linked, name match, stray, image-only folder", () => {
    expect(bySlug("intro")?.linkedImages).toContain("01_Intro/linked pic.png");
    expect(bySlug("intro/validation-vs-sanitization")?.images).toContain("01_Intro/validation.svg");
    expect(bySlug("intro")?.images).toContain("01_Intro/stray.png");
    expect(bySlug("intro/only-images")?.images).toEqual(["01_Intro/only-images/diagram.png"]);
    expect(bySlug("intro")?.visualizations).toEqual(["01_Intro/viz.html"]);
    const shown = imagesOnPages(root);
    for (const img of listAssets(root).filter((a) => !a.endsWith(".html"))) expect(shown.has(img)).toBe(true);
  });

  it("never serves website/ or .claude assets", () => {
    expect(listAssets(root).some((a) => a.startsWith("website/") || a.startsWith(".claude/"))).toBe(false);
  });
});

describe("search filter", () => {
  it("requires every typed word", () => {
    expect(wordFilter("x", "cors", ["Web Security Overview"])).toBe(0);
    expect(wordFilter("x", "tcp hand", ["TCP 3-Way Handshake", "Transport Layer"])).toBe(1);
  });
});
