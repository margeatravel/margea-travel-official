// Types for blog-core.js (plain JS so the Node prerender script can import it)
export interface BlogFaq { q: string; a: string }
export interface BlogSource { url: string; title: string }
export interface BlogPostData {
  lang: "es" | "en";
  translationKey: string;
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  categorySlug: string;
  tags: string[];
  destinations: string[];
  primaryKeyword: string;
  author: string;
  datePublished: string;
  dateModified: string;
  readingMinutes: number;
  coverImage: { src: string; alt: string };
  tldr: string[];
  cta: { type: string; text: string; button: string; url: string; whatsapp: string };
  faq: BlogFaq[];
  sources: BlogSource[];
  bodyHtml: string;
  wordCount: number;
}
type Lang = "es" | "en";
export const SITE_URL: string;
export const WHATSAPP_URL: string;
export const WHATSAPP_DISPLAY: string;
export const LOGO_URL: string;
export const URL_PLACEHOLDERS: Record<string, string>;
export const UI: Record<Lang, Record<string, string>>;
export function slugify(text: string): string;
export function resolvePlaceholders(text: string): string;
export function renderMarkdown(md: string): string;
export function postUrl(post: BlogPostData): string;
export function categoryUrl(lang: Lang, category: string): string;
export function parsePost(raw: string, sourceName?: string): BlogPostData;
export function sortPosts(posts: BlogPostData[]): BlogPostData[];
export function findTranslation(posts: BlogPostData[], post: BlogPostData): BlogPostData | null;
export function relatedPosts(posts: BlogPostData[], post: BlogPostData, n?: number): BlogPostData[];
export function absoluteImage(src: string): string;
export function postJsonLd(post: BlogPostData): Record<string, unknown>[];
export function formatDate(date: string, lang: Lang): string;
