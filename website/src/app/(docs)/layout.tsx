import DocsShell from "@/components/DocsShell";
import { getCategories } from "@/lib/content";
import { toNav } from "@/lib/nav";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell nav={toNav(getCategories())}>{children}</DocsShell>;
}
