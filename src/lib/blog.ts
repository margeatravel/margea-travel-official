// Loads every Markdown post in content/blog/{es,en} at build time.
import { parsePost, sortPosts } from "./blog-core.js";
import type { Language } from "@/components/LanguageToggle";

export type BlogPost = ReturnType<typeof parsePost>;

const files = import.meta.glob("/content/blog/*/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const allPosts: BlogPost[] = sortPosts(
  Object.entries(files)
    .filter(([path]) => !path.split("/").pop()!.startsWith("_"))
    .map(([path, raw]) => parsePost(raw, path))
);

export const postsByLang = (lang: Language) => allPosts.filter((p) => p.lang === lang);

export const getPost = (lang: Language, slug: string) =>
  allPosts.find((p) => p.lang === lang && p.slug === slug) || null;

export * from "./blog-core.js";
