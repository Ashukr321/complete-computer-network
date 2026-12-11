import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import Mermaid from "./Mermaid";
import { assetUrl, listAssets, resolveHref, resolveRepoPath, type Doc } from "@/lib/content";

type HastNode = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };
/** react-markdown passes its hast `node`; keep it off the DOM. */
function dom<T extends object>(props: T): Omit<T, "node"> {
  const copy = { ...props } as T & { node?: unknown };
  delete copy.node;
  return copy;
}
const textOf = (n: HastNode): string => (n.type === "text" ? (n.value ?? "") : (n.children ?? []).map(textOf).join(""));

export default function Markdown({ doc }: { doc: Doc }) {
  const dir = doc.file?.includes("/") ? doc.file.slice(0, doc.file.lastIndexOf("/")) : "";

  const components: Components = {
    a(props) {
      const { href, children, ...rest } = dom(props);
      const url = href ? resolveHref(doc, href) : null;
      if (!url) return <span>{children}</span>; // link to a missing note → plain text, not a 404
      if (url.startsWith("/docs/")) return <Link href={url}>{children}</Link>;
      if (url.startsWith("/") || url.startsWith("#")) return <a href={url} {...rest}>{children}</a>;
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" {...rest}>
          {children}
        </a>
      );
    },
    img(props) {
      const { src, alt, ...rest } = dom(props);
      let url = typeof src === "string" ? src : "";
      const rel = url ? resolveRepoPath(dir, url) : null;
      if (rel && listAssets().includes(rel)) url = assetUrl(rel);
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={url} alt={alt ?? ""} loading="lazy" {...rest} />;
    },
    table(props) {
      const rest = dom(props);
      return (
        <div className="overflow-x-auto">
          <table {...rest} />
        </div>
      );
    },
    pre({ node, children, ...rest }) {
      const code = (node as HastNode | undefined)?.children?.[0];
      const cls = code?.tagName === "code" ? (code.properties?.className as string[] | undefined) : undefined;
      if (code && cls?.includes("language-mermaid")) return <Mermaid chart={textOf(code).trim()} />;
      return <pre {...rest}>{children}</pre>;
    },
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
      {doc.body}
    </ReactMarkdown>
  );
}
